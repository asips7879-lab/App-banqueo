// Vista Ajustes (#ajustes): nombre de la mascota, copia de seguridad, Cuaderno de errores y reinicio.

function vAjustes() {
  $('#view').innerHTML = `<h1>Ajustes</h1>${tarjetaCuenta()}<div class="grid">
 <form class="card" id="fname"><h2>Tu mascota</h2><label for="mn">Nombre</label><input id="mn" value="${esc(S.name)}" maxlength="20"><button class="btn" style="margin-top:10px">Guardar</button></form>
 <div class="card"><h2>Copia de seguridad</h2><p class="small mute">${Nube.sesion() ? 'Tu progreso se guarda en tu cuenta y en este dispositivo. Esta copia es un respaldo extra: guárdala donde quieras y pégala abajo para restaurarla.' : 'Tu progreso vive en este navegador. Copia este texto para guardarlo o pasarlo a otro dispositivo, y pégalo abajo para restaurarlo.'}</p>
  <textarea id="bk" readonly>${esc(JSON.stringify(S))}</textarea><button class="btn alt" id="cp" style="margin-top:8px">Copiar</button>
  <label for="imp" style="margin-top:12px">Restaurar</label><textarea id="imp" placeholder="Pega aquí tu copia"></textarea><button class="btn" id="doimp" style="margin-top:8px">Restaurar progreso</button></div></div>
 ${tarjetaCuaderno()}
 <div class="card" style="margin-top:14px"><h2>Zona peligrosa</h2><button class="btn red" id="rst">Borrar todo mi progreso</button><div id="rstc"></div></div>`;
  $('#fname').onsubmit = (e) => {
    e.preventDefault();
    S.name = $('#mn').value.trim() || 'Hemi';
    save();
    toast('Ahora se llama ' + S.name);
  };
  const copy = (txt) => {
    try {
      navigator.clipboard.writeText(txt).then(
        () => toast('Copiado'),
        () => toast('Selecciona y copia manualmente'),
      );
    } catch (e) {
      toast('Selecciona y copia manualmente');
    }
  };
  $('#cp').onclick = () => copy($('#bk').value);
  $('#doimp').onclick = () => {
    try {
      const o = JSON.parse($('#imp').value);
      if (typeof o !== 'object' || o.xp === undefined) throw 0;
      cargarEstado(o);
      save();
      toast('Progreso restaurado');
      route();
    } catch (e) {
      toast('Ese texto no es una copia válida');
    }
  };
  enlazarCuenta();
  const repasoAjustes = listaRepasoCuaderno();
  // con repaso pendiente no se empieza otra sesión (el cartel "Hora de repasar" bloquea el resto)
  const pendiente = dueList().length > 0;
  $('#cu-repasar').disabled = !repasoAjustes.length || pendiente;
  if (pendiente)
    $('#cu-aviso').innerHTML = '<p class="small mute">Termina tu repaso de hoy para repasar el cuaderno.</p>';
  $('#cu-repasar').onclick = () => empezarConAviso(shuffle(repasoAjustes), 'cuaderno', $('#cu-aviso'));
  $('#rst').onclick = () => {
    $('#rstc').innerHTML =
      '<p>Se perderán nivel, monedas, misiones, repaso y lo que tengas en el botiquín (el regalo de bienvenida no se repite). Tu cuaderno de errores se conserva. ¿Seguro?</p><button class="btn red" id="rsy">Sí, borrar</button>';
    $('#rsy').onclick = () => {
      const cuaderno = S.cuaderno;
      S = def();
      S.cuaderno = cuaderno;
      S.regaloBienvenida = true; // el regalo es uno por usuario
      save();
      toast('Progreso reiniciado');
      location.hash = '#inicio';
      route();
    };
  };
}

// Tarjeta del Cuaderno de errores en Ajustes (antes "Agregar pregunta propia").
function tarjetaCuaderno() {
  const n = S.cuaderno.length,
    deBanco = S.cuaderno.filter((e) => e.origen === 'banco').length;
  return `<div class="card" id="cu-card" style="margin-top:14px"><h2>Cuaderno de errores</h2>
 <p class="small mute">Guarda preguntas del banco o de otras fuentes, con tu propia explicación, y repásalas junto con las que fallaste. Solo tú las ves.</p>
 <p><b>${n}</b> pregunta${n === 1 ? '' : 's'} guardada${n === 1 ? '' : 's'}${n ? ` (${deBanco} del banco · ${n - deBanco} externa${n - deBanco === 1 ? '' : 's'})` : ''}</p>
 <div class="row"><a class="btn" href="#cuaderno" style="text-decoration:none">Abrir mi cuaderno</a><button class="btn alt" id="cu-repasar">Repasar cuaderno</button></div><div id="cu-aviso"></div></div>`;
}

// Tarjeta "Tu cuenta" (fase 5): estado de la sincronización, cerrar sesión y borrar la cuenta.
function tarjetaCuenta() {
  const s = Nube.sesion();
  if (!s) return '';
  const u = s.usuario || {};
  return `<div class="card cuenta-ajustes" id="tu-cuenta"><h2>Tu cuenta</h2>
  <p><b>${esc(u.nombre || 'Sin nombre')}</b> · <span class="mute">${esc(u.correo || '')}</span></p>
  <p class="small" id="nube-estado" aria-live="polite">${esc(Nube.estado())}</p>
  <div class="row"><button class="btn alt" id="nube-sync">Sincronizar ahora</button><button class="btn alt" id="nube-salir">Cerrar sesión</button></div>
  <div id="nube-salir-c"></div>
  <details class="cu-borrar"><summary>Borrar mi cuenta</summary>
   <p class="small">Se borran tu cuenta y todo tu progreso, en la nube y en este dispositivo. No se puede deshacer.</p>
   <button class="btn red" id="nube-borrar">Borrar mi cuenta para siempre</button><div id="nube-borrar-c"></div></details></div>`;
}
function enlazarCuenta() {
  if (!$('#tu-cuenta')) return;
  $('#nube-sync').onclick = async () => {
    await Nube.sincronizar();
    route();
  };
  const salir = async () => {
    await Nube.salir();
    vCuenta('entrar', 'Cerraste tu sesión.', 'ok');
  };
  $('#nube-salir').onclick = async () => {
    if (Nube.hayCambios()) await Nube.sincronizar();
    if (!Nube.hayCambios()) return salir();
    $('#nube-salir-c').innerHTML =
      '<p class="small">Hay progreso que aún no se subió a tu cuenta (¿sin conexión?). Si sales ahora, se pierde.</p><button class="btn red" id="nube-salir-si">Salir igual</button>';
    $('#nube-salir-si').onclick = salir;
  };
  $('#nube-borrar').onclick = () => {
    $('#nube-borrar-c').innerHTML =
      '<p class="small"><b>¿Seguro?</b> Esto no se puede deshacer.</p><button class="btn red" id="nube-borrar-si">Sí, borrar mi cuenta</button>';
    $('#nube-borrar-si').onclick = async () => {
      try {
        await Nube.borrarCuenta();
        vCuenta('entrar', 'Tu cuenta y tus datos se borraron.', 'ok');
      } catch (e) {
        toast(Nube.mensaje(e));
      }
    };
  };
}
