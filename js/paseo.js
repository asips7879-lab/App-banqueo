// Paseo de Hemi por su cuarto (la tarjeta .cuarto del Inicio): lo lleva de un punto a otro con una animación del
// navegador. Los pasos los da js/movimiento.js según lo que avanza (anda.tramo), para que el pie apoyado no resbale, y
// el CSS lo pone de perfil (clases gira, camina e izq).

const PASEO = {
  velocidad: 85, // unidades de Hemi (240 a lo ancho) por segundo
  pausa: 6, // segundos parado, como mínimo; si no, lo que dura su partitura
  giro: 220, // milisegundos en voltear hacia donde va
  quietos: ['dormido', 'agotado'],
};
let lugarHemi = 0.5; // 0, a la izquierda del cuarto; 1, a la derecha. La cámara del fondo va igual (--camara)
let relojPaseo = 0;

const sitioLibre = (anda) => anda.parentElement.clientWidth - anda.offsetWidth - anda.offsetLeft;
function dondeEsta(anda) {
  if (!anda.tramo) return +getComputedStyle(anda).getPropertyValue('--lugar');
  const { desde, hasta, anim } = anda.tramo;
  return desde + (hasta - desde) * anim.effect.getComputedTiming().progress;
}

async function caminar(anda, hasta, velocidad = PASEO.velocidad) {
  const desde = dondeEsta(anda),
    svg = anda.querySelector('svg.mascot'),
    cuarto = anda.parentElement,
    ancho = cuarto.clientWidth,
    // el fondo lo sigue; al ir al casillero (ocupado) se queda quieto
    capas = anda.ocupado ? [] : [...cuarto.querySelectorAll('.capa-fondo')],
    campo = capas.length ? Math.min(capas[0].offsetWidth - ancho, ancho * 1.2) : 0, // --campo, en el css
    largo = (Math.abs(hasta - desde) * (sitioLibre(anda) + campo) * 240) / anda.offsetWidth;
  if (largo < 4) return;
  const en = (x) => ({ translate: `calc((100cqw - var(--hemi) - var(--saliente)) * ${x})` });
  const tiempo = {
    delay: PASEO.giro,
    duration: Math.max(700, (largo / velocidad) * 1000),
    easing: 'cubic-bezier(0.35, 0, 0.65, 1)',
    fill: 'both',
  };
  // Plaqui cambia de lado cuando Hemi ya le hizo sitio en el borde (40 unidades). La curva arranca como 2,7·t²
  const sitio = (sitioLibre(anda) * Math.abs(hasta - desde) * 240) / anda.offsetWidth;
  anda.style.setProperty(
    '--vuelta',
    `${Math.round(tiempo.delay + tiempo.duration * Math.min(0.5, Math.sqrt(40 / sitio / 2.7)))}ms`,
  );
  const anim = anda.animate([en(desde), en(hasta)], tiempo),
    camara = capas.map((c) =>
      c.animate(
        [desde, hasta].map((x) => ({ translate: `calc(var(--campo) * var(--sigue) * ${0.5 - x})` })),
        tiempo,
      ),
    );
  anda.tramo = { anim, camara, largo, desde, hasta };
  svg.classList.toggle('izq', hasta < desde);
  svg.classList.add('gira');
  setTimeout(() => anda.tramo?.anim === anim && svg.classList.add('camina'), PASEO.giro);
  try {
    await anim.finished;
    anda.style.setProperty('--lugar', hasta);
    if (camara.length) cuarto.style.setProperty('--camara', hasta);
    if (anda.isConnected) lugarHemi = hasta;
    anim.cancel();
  } catch (e) {} // lo detuvieron a medio camino
  camara.forEach((a) => a.cancel());
  if (anda.tramo.anim !== anim) return; // ya va a otro lado
  anda.tramo = null;
  svg.classList.remove('camina', 'gira');
}
// Se queda donde está y deja de pasear
function detener(anda) {
  clearTimeout(relojPaseo);
  anda.ocupado = true;
  const x = dondeEsta(anda);
  anda.style.setProperty('--lugar', x);
  anda.parentElement.style.setProperty('--camara', x);
  anda.tramo?.anim.cancel();
}

// Hace lo suyo parado (saluda, salta…) y después cruza el cuarto, una y otra vez
function pasear(anda) {
  clearTimeout(relojPaseo);
  const svg = anda.querySelector('svg.mascot');
  if (sinMovimiento() || svg.dataset.indignado || PASEO.quietos.includes(svg.dataset.animo)) return;
  const { dur, vueltas = 1 } = partituraDe(svg);
  relojPaseo = setTimeout(
    async () => {
      const azar = Math.random() * 0.2;
      if (anda.isConnected) await caminar(anda, dondeEsta(anda) < 0.5 ? 1 - azar : azar);
      if (anda.isConnected && !anda.ocupado) pasear(anda);
    },
    Math.max(PASEO.pausa, dur * vueltas) * 1000,
  );
}
