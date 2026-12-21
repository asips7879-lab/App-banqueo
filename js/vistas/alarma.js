// Alarma de repaso: mientras la lista de repaso del día tenga pendientes, todas las vistas salvo Repaso y
// Ajustes (y Banquear con una sesión en curso) muestran encima el cartel "Hora de repasar". No se cierra:
// su único botón lleva al repaso.

const vistaLibre = (view) => view === 'repaso' || view === 'ajustes' || (view === 'banquear' && !!Q);

function cartelAlarma() {
  let d = document.getElementById('alarma');
  if (d) return d;
  d = document.createElement('dialog');
  d.id = 'alarma';
  d.className = 'alarma';
  d.setAttribute('role', 'alertdialog');
  d.setAttribute('aria-labelledby', 'alarma-titulo');
  d.setAttribute('aria-describedby', 'alarma-texto');
  d.innerHTML = `<div class="alarma-barra" id="alarma-titulo">Hora de repasar</div>
 <div class="alarma-cuerpo"><img src="img/hemi-pixel.png" alt="" width="96" height="96">
  <div><p id="alarma-texto">Click en "A repasar" para continuar.</p>
   <button type="button" class="alarma-btn">A repasar</button></div></div>`;
  d.querySelector('button').onclick = () => (location.hash = '#repaso');
  // Ni Escape ni ningún otro gesto lo cierra
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') e.preventDefault();
  });
  d.addEventListener('cancel', (e) => e.preventDefault());
  // Si el sistema lo cierra igual (gesto "Atrás" de Android), vuelve a abrirse; no en la pantalla de cuenta.
  d.addEventListener('close', () => {
    if (!document.body.classList.contains('sin-sesion')) actualizarAlarma(vistaActual());
  });
  document.body.appendChild(d);
  return d;
}
function abrirAlarma() {
  if ($('#celebra')) return; // espera a que se cierre el video del logro
  const d = cartelAlarma();
  if (!d.open) d.showModal();
  d.querySelector('button').focus();
}
let esperaAlarma = 0;
function cerrarAlarma() {
  clearTimeout(esperaAlarma);
  const d = document.getElementById('alarma');
  if (d && d.open) d.close();
}
// route() la llama después de pintar cada vista. En Inicio, con Hemi indignado, primero se le ve a él unos
// 2 segundos y después sale el cartel.
function actualizarAlarma(view) {
  clearTimeout(esperaAlarma);
  if (vistaLibre(view) || !dueList().length) cerrarAlarma();
  else if (view === 'inicio' && indignado()) esperaAlarma = setTimeout(abrirAlarma, 2000);
  else abrirAlarma();
}
