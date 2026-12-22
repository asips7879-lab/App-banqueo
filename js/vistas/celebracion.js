// Ventana del logro con video («Banco de sangre») o escenas («Ferritina», «Célula madre»): sale al instante, encima de todo, como
// una pausa de la app. «Saltar» o Esc pasan al cierre (foto fija, premio y «Continuar»). Con movimiento reducido o
// si algo no carga, va directo al cierre. Mientras está abierta, el reloj del simulacro no corre.

let celebraDesde = 0;
function celebrar(l, premio) {
  // Dos logros a la vez: la segunda ventana espera a que se cierre la primera
  const abierta = $('#celebra');
  if (abierta) return abierta.addEventListener('close', () => celebrar(l, premio));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const d = document.createElement('dialog');
  d.id = 'celebra';
  d.className = 'celebra';
  d.setAttribute('aria-labelledby', 'celebra-titulo');
  // El foco empieza en el cuadro y no en «Saltar»: un Enter por costumbre no se salta el video (sale una vez)
  d.innerHTML = `<div class="celebra-marco" tabindex="-1" autofocus>${
    quieto
      ? ''
      : (l.video
          ? `<video src="${l.video}" playsinline preload="auto" aria-label="${esc(l.describe)}"></video>`
          : `<div class="celebra-escenas" data-logro="${l.id}" role="img" aria-label="${esc(l.describe)}">${l.escenas.map((f) => `<img src="${f}" alt="">`).join('')}</div>`) +
        `<button type="button" class="celebra-btn celebra-saltar">Saltar</button>
  <button type="button" class="celebra-btn celebra-sonido" hidden>Activar sonido</button>`
  }
  <div class="celebra-fin" hidden><h2 id="celebra-titulo">¡Logro: ${esc(l.n)}!</h2>
   <p class="celebra-premio" id="celebra-premio">${esc(premio.join(' · '))}</p><p id="celebra-puestos">${itemsDe(l).length > 1 ? 'Hemi ya los lleva puestos.' : 'Hemi ya lo lleva puesto.'}</p>
   <button type="button" class="btn celebra-ok" aria-describedby="celebra-premio celebra-puestos">Continuar</button></div></div>`;
  const v = d.querySelector('video'),
    fin = d.querySelector('.celebra-fin');
  const alCierre = () => {
    if (!fin.hidden) return;
    if (v) v.pause();
    d.querySelectorAll('video, .celebra-escenas, .celebra-btn').forEach((e) => e.remove());
    fin.insertAdjacentHTML('beforebegin', `<img src="${l.foto}" alt="${esc(l.alt)}">`);
    fin.hidden = false;
    d.querySelector('.celebra-ok').focus();
  };
  const atras = () => (fin.hidden ? alCierre() : d.close());
  d.querySelector('.celebra-ok').onclick = () => d.close();
  // Esc (y el gesto «Atrás» de Android) no cierra de golpe: primero lleva al cierre.
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    atras();
  });
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    atras();
  });
  d.addEventListener('close', () => {
    if (Q && Q.end) Q.end += Date.now() - celebraDesde;
    d.remove();
    if (!document.body.classList.contains('sin-sesion')) actualizarAlarma(vistaActual());
  });
  // Los avisos que ya estaban quedarían detrás del cartel: salen de nuevo al cerrarlo (ver toast)
  const avisos = [...$('#toasts').children].map((t) => (t.remove(), t.textContent));
  document.body.appendChild(d);
  celebraDesde = Date.now();
  d.showModal();
  avisos.forEach(toast);
  if (quieto) return alCierre();
  d.querySelector('.celebra-saltar').onclick = alCierre;
  if (!v) {
    // Las escenas (css: .celebra-escenas) arrancan cuando están todas; la última avisa al terminar
    const caja = d.querySelector('.celebra-escenas'),
      imgs = [...caja.children];
    imgs.at(-1).addEventListener('animationend', alCierre);
    Promise.all(imgs.map((i) => i.decode())).then(() => caja.classList.add('corre'), alCierre);
    return;
  }
  const sonido = d.querySelector('.celebra-sonido');
  sonido.onclick = () => {
    v.muted = false;
    sonido.hidden = true;
  };
  v.addEventListener('ended', alCierre);
  v.addEventListener('error', alCierre);
  // Si el navegador no deja empezar con sonido, sigue sin sonido y ofrece activarlo.
  v.play().catch(() => {
    v.muted = true;
    sonido.hidden = false;
    v.play().catch(alCierre);
  });
}
