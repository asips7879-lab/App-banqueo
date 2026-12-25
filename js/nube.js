// Cuentas y sincronización con Supabase (fase 5), sin librerías: se usa su API HTTP con fetch.
//
// - Sin configuración (js/config.js vacío) la app queda en modo local, como antes de la fase 5.
// - Con configuración, hay que tener cuenta: sin sesión solo se ve la pantalla de entrar o crear cuenta.
// - El progreso se guarda primero en el dispositivo (funciona sin conexión) y se sube a la tabla
//   "progreso" de Supabase (una fila por usuario: datos, rev). Cada subida pide "solo si la nube sigue en
//   la revisión que conozco"; si otro dispositivo subió algo antes, se combinan los dos (js/fusion.js).
// - En el dispositivo se recuerda la última versión sincronizada (base) para saber qué cambió aquí.

const Nube = (() => {
  const cfg = () => window.NUBE_CONFIG || {};
  const activa = () => !!(cfg().url && cfg().clave);
  const K_SESION = KEY + ':sesion';
  const K_SYNC = KEY + ':nube';

  // ---------- Almacenamiento del dispositivo ----------
  const leer = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (e) {
      return null;
    }
  };
  const escribir = (k, v) => {
    try {
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
  // dueno: cuenta a la que pertenece el progreso guardado aquí; rev y base: última versión sincronizada;
  // ultima: hora de la última sincronización; error: '' | 'conexion' | mensaje
  let meta = Object.assign({ dueno: '', rev: 0, base: null, ultima: 0, error: '' }, leer(K_SYNC));
  const guardarMeta = () => escribir(K_SYNC, meta);
  const sesion = () => (activa() ? leer(K_SESION) : null);

  // ---------- HTTP ----------
  class ErrorNube extends Error {
    constructor(estado, datos) {
      super('nube ' + estado);
      this.estado = estado;
      this.datos = datos || {};
    }
  }
  async function pedir(ruta, { metodo = 'GET', cuerpo, token, prefer } = {}) {
    const h = { apikey: cfg().clave, 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    if (prefer) h.Prefer = prefer;
    const r = await fetch(cfg().url.replace(/\/+$/, '') + ruta, {
      method: metodo,
      headers: h,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
    const texto = await r.text();
    let datos = null;
    try {
      datos = texto ? JSON.parse(texto) : null;
    } catch (e) {}
    if (!r.ok) throw new ErrorNube(r.status, datos);
    return datos;
  }
  const sinConexion = (e) => !(e instanceof ErrorNube);

  // Mensaje para la persona a partir de un error de Supabase.
  function mensaje(e) {
    if (sinConexion(e)) return 'No hay conexión. Revisa tu internet e inténtalo de nuevo.';
    const d = e.datos,
      c = d.error_code || d.code || '',
      m = String(d.msg || d.error_description || d.message || d.error || '').toLowerCase();
    if (c === 'invalid_credentials' || m.includes('invalid login')) return 'Correo o contraseña incorrectos.';
    if (c === 'email_not_confirmed' || m.includes('not confirmed'))
      return 'Aún no confirmas tu correo: abre el enlace que te enviamos y vuelve a entrar.';
    if (c === 'user_already_exists' || c === 'email_exists' || m.includes('already registered'))
      return 'Ya existe una cuenta con ese correo. Entra o recupera tu contraseña.';
    if (c === 'weak_password' || m.includes('password should'))
      return 'La contraseña es muy débil: usa al menos 8 caracteres, con letras y números.';
    if (c === 'same_password') return 'La contraseña nueva tiene que ser distinta de la anterior.';
    if (e.estado === 429 || c.includes('rate_limit'))
      return 'Demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo.';
    if (c === 'email_address_invalid' || m.includes('invalid email') || m.includes('validate email'))
      return 'Ese correo no es válido.';
    return 'No se pudo completar. Inténtalo de nuevo en un momento.';
  }

  // ---------- Sesión ----------
  // Guarda la sesión que devuelve Supabase (tokens y datos básicos de la cuenta).
  function fijarSesion(s) {
    const u = s.user || {};
    escribir(K_SESION, {
      access_token: s.access_token,
      refresh_token: s.refresh_token,
      expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
      usuario: { id: u.id, correo: u.email, nombre: (u.user_metadata || {}).usuario || '' },
    });
  }
  let alVencer = () => {};
  // Token vigente (lo renueva si está por vencer). Si la sesión ya no sirve, la cierra.
  async function token() {
    const s = sesion();
    if (!s) throw new ErrorNube(401, { msg: 'sin sesión' });
    if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    try {
      const n = await pedir('/auth/v1/token?grant_type=refresh_token', {
        metodo: 'POST',
        cuerpo: { refresh_token: s.refresh_token },
      });
      fijarSesion(n);
      return n.access_token;
    } catch (e) {
      if (!sinConexion(e) && e.estado >= 400 && e.estado < 500) {
        cerrarLocal();
        alVencer('Tu sesión terminó. Vuelve a entrar.');
      }
      throw e;
    }
  }
  // Adónde vuelve la persona desde los enlaces de los correos (confirmar cuenta, nueva contraseña).
  const retorno = () => encodeURIComponent(location.href.split('#')[0]);

  async function registrar({ usuario, correo, clave }) {
    const r = await pedir('/auth/v1/signup?redirect_to=' + retorno(), {
      metodo: 'POST',
      cuerpo: { email: correo, password: clave, data: { usuario } },
    });
    const s = r && r.access_token ? r : r && r.session;
    if (s && s.access_token) {
      fijarSesion(s);
      return 'adentro';
    }
    return 'confirmar'; // Supabase envió un correo para confirmar la cuenta
  }
  async function entrar({ correo, clave }) {
    fijarSesion(
      await pedir('/auth/v1/token?grant_type=password', {
        metodo: 'POST',
        cuerpo: { email: correo, password: clave },
      }),
    );
  }
  const recuperar = (correo) =>
    pedir('/auth/v1/recover?redirect_to=' + retorno(), { metodo: 'POST', cuerpo: { email: correo } });
  async function nuevaClave(clave) {
    await pedir('/auth/v1/user', { metodo: 'PUT', token: await token(), cuerpo: { password: clave } });
  }

  // Vuelta desde un enlace del correo: #access_token=…&type=recovery|signup… o #error=…
  // Devuelve 'recuperar' | 'confirmada' | { error } | null y deja la dirección limpia.
  function leerRetorno() {
    if (!activa() || !/(access_token|error_description)=/.test(location.hash)) return null;
    const p = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search + '#inicio');
    if (p.get('error_description'))
      return {
        error: /expired|invalid/i.test(p.get('error_description'))
          ? 'El enlace ya venció o ya se usó. Pide uno nuevo.'
          : 'No se pudo usar el enlace. Pide uno nuevo.',
      };
    fijarSesion({
      access_token: p.get('access_token'),
      refresh_token: p.get('refresh_token'),
      expires_at: +p.get('expires_at') || 0,
      expires_in: +p.get('expires_in') || 3600,
      user: {},
    });
    return p.get('type') === 'recovery' ? 'recuperar' : 'confirmada';
  }
  // Completa los datos de la cuenta (después de volver desde un enlace del correo).
  async function completarUsuario() {
    const s = sesion();
    if (!s || s.usuario.id) return;
    const u = await pedir('/auth/v1/user', { token: await token() });
    s.usuario = { id: u.id, correo: u.email, nombre: (u.user_metadata || {}).usuario || '' };
    escribir(K_SESION, s);
  }

  // Cierra la sesión en este dispositivo y borra el progreso guardado aquí (ya está en la nube).
  function cerrarLocal() {
    escribir(K_SESION, null);
    escribir(K_SYNC, null);
    meta = { dueno: '', rev: 0, base: null, ultima: 0, error: '' };
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
    guardarEnojo(null);
    S = def();
    Q = null;
  }
  async function salir() {
    const s = sesion();
    if (s) pedir('/auth/v1/logout', { metodo: 'POST', token: s.access_token }).catch(() => {});
    cerrarLocal();
  }
  async function borrarCuenta() {
    await pedir('/rest/v1/rpc/borrar_mi_cuenta', { metodo: 'POST', token: await token(), cuerpo: {} });
    cerrarLocal();
  }

  // ---------- Sincronización ----------
  const hayCambios = () => firma(S) !== firma(meta.base);
  const tieneProgreso = (d) =>
    !!d && (d.total > 0 || d.xp > 0 || (d.cuaderno || []).length > 0 || (d.owned || []).length > 0);
  // Reemplaza el progreso del dispositivo por el de la nube (o el combinado) y lo deja como base.
  function aplicar(datos, rev) {
    cargarEstado(JSON.parse(JSON.stringify(datos)));
    guardarLocal();
    meta.base = JSON.parse(JSON.stringify(S));
    meta.rev = rev;
  }
  let alCambiarDesdeNube = () => {},
    alCuentaNueva = () => {};
  let enCurso = null,
    otraVez = false,
    temporizador = 0;

  // Una vuelta de sincronización. Devuelve false (nada cambió aquí), true (el progreso del dispositivo
  // cambió por la nube) o 'nueva' (primera vez de una cuenta nueva en la nube).
  async function vuelta() {
    const tk = await token();
    const uid = sesion().usuario.id;
    // Progreso de otra cuenta: ya está en su nube; aquí se empieza con el de esta cuenta.
    if (meta.dueno && meta.dueno !== uid) {
      S = def();
      meta = { dueno: '', rev: 0, base: null, ultima: 0, error: '' };
    }
    for (let intento = 0; intento < 4; intento++) {
      const filas = await pedir(`/rest/v1/progreso?select=datos,rev&user_id=eq.${uid}`, { token: tk });
      const remoto = filas && filas[0];
      if (!remoto) {
        // Primera vez de esta cuenta en la nube: sube lo que hay en el dispositivo (con el regalo de
        // bienvenida si aún no lo tenía)
        const nueva = !tieneProgreso(S);
        migrar();
        guardarLocal();
        const datos = JSON.parse(JSON.stringify(S));
        try {
          await pedir('/rest/v1/progreso', {
            metodo: 'POST',
            token: tk,
            prefer: 'return=minimal',
            cuerpo: { user_id: uid, datos, rev: 1 },
          });
        } catch (e) {
          if (e.estado === 409) continue; // otro dispositivo la creó justo ahora
          throw e;
        }
        meta.dueno = uid;
        meta.base = datos;
        meta.rev = 1;
        return nueva ? 'nueva' : false;
      }
      let datos;
      if (!meta.dueno) {
        // Primera vez de esta cuenta en este dispositivo
        meta.dueno = uid;
        if (!tieneProgreso(S)) {
          aplicar(remoto.datos, remoto.rev);
          return true;
        }
        // Progreso de antes de tener cuenta: se suma al de la cuenta (el regalo no se cuenta dos veces)
        datos = fusionar(progresoNuevo(), S, remoto.datos);
      } else if (remoto.rev === meta.rev) {
        if (!hayCambios()) return false; // todo al día
        datos = JSON.parse(JSON.stringify(S)); // solo cambió este dispositivo
      } else if (!hayCambios()) {
        aplicar(remoto.datos, remoto.rev); // solo cambió la nube
        return true;
      } else datos = fusionar(meta.base, S, remoto.datos); // cambiaron los dos
      const actual = firma(S);
      const hecho = await pedir(`/rest/v1/progreso?user_id=eq.${uid}&rev=eq.${remoto.rev}`, {
        metodo: 'PATCH',
        token: tk,
        prefer: 'return=representation',
        cuerpo: { datos, rev: remoto.rev + 1 },
      });
      if (!hecho || !hecho.length) continue; // otro dispositivo subió algo antes: otra vuelta
      const combinado = firma(datos) !== actual;
      if (firma(S) === actual) {
        // Nadie tocó el progreso mientras se subía
        if (combinado) aplicar(datos, remoto.rev + 1);
        else {
          meta.base = datos;
          meta.rev = remoto.rev + 1;
        }
      } else {
        // Hubo cambios durante la subida: se combinan con lo subido y quedan para la próxima vuelta
        const nuevo = fusionar(JSON.parse(actual), S, datos);
        meta.base = datos;
        meta.rev = remoto.rev + 1;
        cargarEstado(nuevo);
        guardarLocal();
        otraVez = true;
      }
      return combinado;
    }
    throw new ErrorNube(409, { msg: 'conflicto' });
  }

  async function sincronizar() {
    if (!sesion()) return;
    if (enCurso) {
      otraVez = true;
      return enCurso;
    }
    enCurso = (async () => {
      try {
        await completarUsuario();
        const cambio = await vuelta();
        meta.error = '';
        meta.ultima = Date.now();
        guardarMeta();
        if (cambio === 'nueva') alCuentaNueva();
        if (cambio) alCambiarDesdeNube();
      } catch (e) {
        meta.error = sinConexion(e) ? 'conexion' : mensaje(e);
      } finally {
        guardarMeta();
        enCurso = null;
        actualizarEstado();
        if (otraVez && sesion()) {
          otraVez = false;
          programar(300);
        }
      }
    })();
    return enCurso;
  }
  function programar(ms = 1500) {
    clearTimeout(temporizador);
    temporizador = setTimeout(sincronizar, ms);
  }

  // Texto del estado de la sincronización (Ajustes).
  function estado() {
    if (!sesion()) return '';
    if (enCurso) return 'Sincronizando…';
    if (meta.error === 'conexion')
      return 'Sin conexión: tu progreso se guarda en este dispositivo y se subirá al volver internet.';
    if (meta.error) return 'No se pudo sincronizar: ' + meta.error;
    if (hayCambios()) return 'Hay cambios por subir…';
    if (!meta.ultima) return 'Todavía no se sincroniza.';
    const min = Math.round((Date.now() - meta.ultima) / 60000);
    return '✓ Sincronizado ' + (min < 1 ? 'hace un momento' : `hace ${min} min`);
  }
  function actualizarEstado() {
    const e = document.getElementById('nube-estado');
    if (e) e.textContent = estado();
  }

  // Arranque: avisos de cambios y sincronización al volver la conexión o al volver a la app.
  function iniciar({ cambioDesdeNube, sesionVencida, cuentaNueva }) {
    alCambiarDesdeNube = cambioDesdeNube;
    alVencer = sesionVencida;
    alCuentaNueva = cuentaNueva;
    if (!activa()) return;
    window.addEventListener('online', () => sincronizar());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') sincronizar();
    });
    setInterval(() => {
      if (document.visibilityState === 'visible' && (meta.error || hayCambios())) sincronizar();
    }, 30000);
  }

  return {
    activa,
    sesion,
    registrar,
    entrar,
    recuperar,
    nuevaClave,
    leerRetorno,
    salir,
    borrarCuenta,
    sincronizar,
    programar,
    estado,
    iniciar,
    mensaje,
    hayCambios: () => activa() && !!sesion() && hayCambios(),
  };
})();

// Cada vez que se guarda el progreso, se programa una subida a la nube.
function nubeCambio() {
  if (Nube.sesion()) Nube.programar();
}
