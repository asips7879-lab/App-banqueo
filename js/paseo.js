// Paseo de Hemi por su cuarto (la tarjeta .cuarto del Inicio): lo lleva de un punto a otro con una animación del
// navegador. Los pasos los da js/movimiento.js según lo que avanza (anda.tramo), para que el pie apoyado no resbale, y
// el CSS lo pone de perfil (clases gira, camina e izq).

const PASEO = {
  velocidad: 85, // unidades de Hemi (240 a lo ancho) por segundo
  pausa: 6, // segundos parado, como mínimo; si no, lo que dura su partitura
  giro: 220, // milisegundos en voltear hacia donde va
  quietos: ['dormido', 'agotado'],
};
let lugarHemi = 0.5; // 0, a la izquierda del cuarto; 1, a la derecha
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
    largo = (Math.abs(hasta - desde) * sitioLibre(anda) * 240) / anda.offsetWidth;
  if (largo < 4) return;
  const en = (x) => ({ translate: `calc((100cqw - var(--hemi) - var(--saliente)) * ${x})` });
  const anim = anda.animate([en(desde), en(hasta)], {
    delay: PASEO.giro,
    duration: Math.max(700, (largo / velocidad) * 1000),
    easing: 'cubic-bezier(0.35, 0, 0.65, 1)',
    fill: 'both',
  });
  anda.tramo = { anim, largo, desde, hasta };
  svg.classList.toggle('izq', hasta < desde);
  svg.classList.add('gira');
  setTimeout(() => anda.tramo?.anim === anim && svg.classList.add('camina'), PASEO.giro);
  try {
    await anim.finished;
    anda.style.setProperty('--lugar', hasta);
    if (anda.isConnected) lugarHemi = hasta;
    anim.cancel();
  } catch (e) {} // lo detuvieron a medio camino
  if (anda.tramo.anim !== anim) return; // ya va a otro lado
  anda.tramo = null;
  svg.classList.remove('camina', 'gira');
}
// Se queda donde está y deja de pasear
function detener(anda) {
  clearTimeout(relojPaseo);
  anda.ocupado = true;
  anda.style.setProperty('--lugar', dondeEsta(anda));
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
