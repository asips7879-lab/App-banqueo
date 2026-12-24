// Arranque: navegación, encabezado, rutas por hash (#inicio, #banquear…) y atajos de teclado.
// Se carga al final, cuando ya existen todas las vistas.

const IC = {
  inicio: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  banquear: 'M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z M8 9h8 M8 13h6',
  repaso: 'M4 12a8 8 0 0114-5l2-2v6h-6l2-2a5 5 0 10.9 6',
  tienda: 'M4 8h16l-1 12H5z M8 8a4 4 0 018 0',
  progreso: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  ajustes: 'M12 8a4 4 0 100 8 4 4 0 000-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3',
};
const TABS = [
  ['inicio', 'Inicio'],
  ['banquear', 'Banquear'],
  ['repaso', 'Repaso'],
  ['tienda', 'Tienda'],
  ['progreso', 'Progreso'],
  ['ajustes', 'Ajustes'],
];
function renderNav(v) {
  $('#nav').innerHTML = TABS.map(
    ([id, n]) =>
      `<a href="#${id}" class="${v === id ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[id]}"/></svg>${n}</a>`,
  ).join('');
}
function header() {
  const li = levelInfo(S.xp);
  $('#h-lvl').textContent = 'Nv ' + li.l;
  $('#h-coins').textContent = S.coins;
}

function route() {
  // Vuelta desde un enlace del correo (confirmar la cuenta o crear una contraseña nueva)
  const retorno = Nube.leerRetorno();
  if (retorno) return atenderRetorno(retorno);
  // Con la nube configurada, sin sesión solo se ve la pantalla de cuenta (js/vistas/cuenta.js)
  if (Nube.activa() && !Nube.sesion()) return vCuenta();
  // Falta guardar la contraseña nueva: el progreso que llega de la nube no debe tapar el formulario
  if (Nube.activa() && document.body.classList.contains('sin-sesion')) return;
  document.body.classList.remove('sin-sesion');
  const view = vistaActual();
  // Los resultados de una sesión terminada se cierran al ir a otra vista: al volver, Banquear empieza de cero.
  if (Q && Q.finished && view !== 'banquear') Q = null;
  ensureDaily();
  renderNav(PESTANA_DE[view] || view);
  header();
  VIEWS[view]();
  actualizarAlarma(view); // cartel "Hora de repasar" (js/vistas/alarma.js)
  window.scrollTo(0, 0);
}
// Vista pedida en el hash (#inicio, #banquear…); si no existe, Inicio.
function vistaActual() {
  const v = (location.hash || '#inicio').slice(1);
  return VIEWS[v] ? v : 'inicio';
}

const VIEWS = {
  inicio: vInicio,
  banquear: vBanquear,
  repaso: vRepaso,
  tienda: vTienda,
  progreso: vProgreso,
  ajustes: vAjustes,
  cuaderno: vCuaderno, // se entra desde Repaso
  armario: vArmario, // se entra desde Inicio, con Hemi
};
// Vistas sin pestaña propia: qué pestaña queda marcada en la navegación.
const PESTANA_DE = { cuaderno: 'repaso', armario: 'inicio' };
window.addEventListener('hashchange', route);
document.addEventListener('keydown', (e) => {
  if (
    !Q ||
    Q.finished ||
    !$('#opts') ||
    /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
    e.target.closest('dialog')
  )
    return;
  const k = e.key.toUpperCase();
  if (LET.includes(k)) pick(k);
  else if ('12345'.includes(k) && k) pick(LET[+k - 1]);
  else if (k === 'S') setConf(Q.conf === 'seguro' ? 'dudo' : 'seguro');
  else if (e.key === 'Enter') {
    e.preventDefault();
    doConfirm();
  }
});
function atenderRetorno(retorno) {
  if (retorno === 'recuperar') return vCuenta('nueva');
  if (retorno.error) return vCuenta(Nube.sesion() ? 'nueva' : 'recuperar', retorno.error);
  entrarALaApp();
  toast('¡Listo! Tu correo quedó confirmado');
}

// Arranque: avisos de la nube y primera vista.
function arrancar() {
  Nube.iniciar({
    // Llegó progreso de otro dispositivo: se vuelve a dibujar (salvo en medio de una pregunta)
    cambioDesdeNube: () => {
      if (!Q || Q.finished) route();
      else header();
    },
    sesionVencida: (m) => vCuenta('entrar', m),
    cuentaNueva: () =>
      toast(`Regalo de bienvenida: ${REGALO_BIENVENIDA.sulfato} pastillas de sulfato ferroso en tu botiquín`),
  });
  route();
  if (regaloRecibido && !Nube.activa())
    toast(`Regalo de bienvenida: ${REGALO_BIENVENIDA.sulfato} pastillas de sulfato ferroso en tu botiquín`);
  if (Nube.sesion()) Nube.sincronizar();
}
arrancar();
