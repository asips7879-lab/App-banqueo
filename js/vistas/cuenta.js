// Pantallas de cuenta (fase 5): entrar, crear cuenta, recuperar la contraseña y poner una nueva.
// Con la nube configurada (js/config.js), sin sesión solo se ve esta pantalla.
//   vCuenta(modo, aviso)  modo: 'entrar' | 'crear' | 'recuperar' | 'nueva' | 'revisa-correo'

const AVISO_PRIVACIDAD = `<p><b>Qué datos guardamos.</b> Tu nombre de usuario, tu correo y tu progreso de estudio: respuestas, repaso, cuaderno de errores, monedas, accesorios y premios.</p>
<p><b>Para qué.</b> Solo para que uses tu cuenta y tu progreso en todos tus dispositivos. No se venden ni se comparten con terceros, ni se usan para publicidad.</p>
<p><b>Dónde.</b> En Supabase, un servicio de base de datos con servidores fuera del Perú. Desde la app, solo tú puedes ver y cambiar tu progreso; el administrador de Banqueo JorG tiene acceso técnico a la base de datos únicamente para mantenerla.</p>
<p><b>Tus derechos.</b> Puedes ver tu progreso, corregirlo y borrar tu cuenta con todos tus datos cuando quieras (Ajustes → Tu cuenta), de acuerdo con la Ley N.° 29733 de Protección de Datos Personales y su reglamento.</p>
<p><b>Responsable.</b> Banqueo JorG (Jorge). Contacto: <span class="pendiente">correo de contacto por confirmar</span>.</p>`;

function vCuenta(modo = 'entrar', aviso = '', tipo = 'error') {
  cerrarAlarma();
  document.body.classList.add('sin-sesion');
  $('#nav').innerHTML = '';
  const T = {
    entrar: ['Entra a tu cuenta', 'Tu progreso te espera en todos tus dispositivos.'],
    crear: ['Crea tu cuenta', 'Así tu progreso se guarda y lo ves en tu celular y en tu PC.'],
    recuperar: ['Recupera tu contraseña', 'Te enviaremos un enlace a tu correo para crear una nueva.'],
    nueva: ['Crea una contraseña nueva', 'Escríbela dos veces para no equivocarte.'],
    'revisa-correo': ['Revisa tu correo', ''],
  }[modo];
  const campo = (id, texto, tipo, auto, extra = '') =>
    `<label for="${id}">${texto}</label><input id="${id}" type="${tipo}" autocomplete="${auto}" required ${extra}>`;
  const formularios = {
    entrar:
      campo('cu-correo', 'Correo', 'email', 'email', 'inputmode="email"') +
      campo('cu-clave', 'Contraseña', 'password', 'current-password') +
      `<button class="btn" id="cu-ok">Entrar</button>
       <p class="cu-enlaces"><a href="#" data-modo="recuperar">¿Olvidaste tu contraseña?</a></p>
       <p class="cu-enlaces">¿Primera vez aquí? <a href="#" data-modo="crear">Crea tu cuenta</a></p>`,
    crear:
      campo('cu-usuario', 'Nombre de usuario', 'text', 'username', 'minlength="2" maxlength="30"') +
      campo('cu-correo', 'Correo', 'email', 'email', 'inputmode="email"') +
      campo('cu-clave', 'Contraseña (mínimo 8 caracteres)', 'password', 'new-password', 'minlength="8"') +
      campo('cu-clave2', 'Repite la contraseña', 'password', 'new-password', 'minlength="8"') +
      `<details class="cu-privacidad"><summary>Aviso de privacidad</summary>${AVISO_PRIVACIDAD}</details>
       <label class="cu-check"><input type="checkbox" id="cu-acepto" required> Leí y acepto el aviso de privacidad</label>
       <button class="btn" id="cu-ok">Crear cuenta</button>
       <p class="cu-enlaces">¿Ya tienes cuenta? <a href="#" data-modo="entrar">Entra</a></p>`,
    recuperar:
      campo('cu-correo', 'Correo de tu cuenta', 'email', 'email', 'inputmode="email"') +
      `<button class="btn" id="cu-ok">Enviar enlace</button>
       <p class="cu-enlaces"><a href="#" data-modo="entrar">Volver a entrar</a></p>`,
    nueva:
      campo(
        'cu-clave',
        'Contraseña nueva (mínimo 8 caracteres)',
        'password',
        'new-password',
        'minlength="8"',
      ) +
      campo('cu-clave2', 'Repite la contraseña', 'password', 'new-password', 'minlength="8"') +
      `<button class="btn" id="cu-ok">Guardar contraseña</button>`,
    'revisa-correo': `<p>${esc(aviso)}</p><p class="small mute">Si no lo ves, busca en "Spam" o "Promociones".</p>
       <button class="btn alt" type="button" data-modo="entrar">Ir a entrar</button>`,
  };
  $('#view').innerHTML = `<section class="cuenta card">
  <div class="cu-hemi">${hemi({ animo: modo === 'entrar' ? 'sonriente' : 'pensando', cls: 'vivo mira' })}</div>
  <h1>${T[0]}</h1>${T[1] ? `<p class="mute">${T[1]}</p>` : ''}
  <form id="cu-form" novalidate>
   <div id="cu-error" class="cu-error ${tipo === 'ok' ? 'cu-bien' : ''}" role="alert" ${aviso && modo !== 'revisa-correo' ? '' : 'hidden'}>${esc(modo === 'revisa-correo' ? '' : aviso)}</div>
   ${formularios[modo]}
  </form></section>`;
  document.querySelectorAll('[data-modo]').forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        vCuenta(a.dataset.modo);
      }),
  );
  const error = (m) => {
    const e = $('#cu-error');
    e.classList.remove('cu-bien');
    e.textContent = m;
    e.hidden = !m;
  };
  const v = (id) => ($('#' + id) ? $('#' + id).value.trim() : '');
  $('#cu-form').onsubmit = async (e) => {
    e.preventDefault();
    if (modo === 'revisa-correo') return;
    const correo = v('cu-correo'),
      clave = $('#cu-clave') ? $('#cu-clave').value : '';
    // Validación en la página (mensajes claros antes de ir a la nube)
    if (modo === 'crear' && v('cu-usuario').length < 2)
      return error('Escribe un nombre de usuario (al menos 2 letras).');
    if (modo !== 'nueva' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo))
      return error('Escribe un correo válido.');
    if (modo !== 'recuperar' && modo !== 'entrar' && clave.length < 8)
      return error('La contraseña debe tener al menos 8 caracteres.');
    if (modo === 'entrar' && !clave) return error('Escribe tu contraseña.');
    if ((modo === 'crear' || modo === 'nueva') && clave !== $('#cu-clave2').value)
      return error('Las dos contraseñas no son iguales.');
    if (modo === 'crear' && !$('#cu-acepto').checked)
      return error('Para crear tu cuenta, acepta el aviso de privacidad.');
    error('');
    const boton = $('#cu-ok'),
      texto = boton.textContent;
    boton.disabled = true;
    boton.textContent = 'Un momento…';
    try {
      if (modo === 'entrar') {
        await Nube.entrar({ correo, clave });
        return entrarALaApp();
      }
      if (modo === 'crear') {
        const r = await Nube.registrar({ usuario: v('cu-usuario'), correo, clave });
        if (r === 'adentro') return entrarALaApp();
        return vCuenta(
          'revisa-correo',
          `Te enviamos un correo a ${correo} para confirmar tu cuenta. Abre el enlace y luego entra con tu correo y contraseña.`,
        );
      }
      if (modo === 'recuperar') {
        await Nube.recuperar(correo);
        return vCuenta(
          'revisa-correo',
          `Si ${correo} tiene una cuenta, te llegará un enlace para crear una contraseña nueva.`,
        );
      }
      if (modo === 'nueva') {
        await Nube.nuevaClave(clave);
        toast('Contraseña guardada');
        return entrarALaApp();
      }
    } catch (err) {
      error(Nube.mensaje(err));
      boton.disabled = false;
      boton.textContent = texto;
    }
  };
}

// Después de entrar: la app normal, y en segundo plano trae el progreso de la cuenta.
function entrarALaApp() {
  document.body.classList.remove('sin-sesion');
  if (location.hash && location.hash !== '#inicio') location.hash = '#inicio';
  else route();
  Nube.sincronizar();
}
