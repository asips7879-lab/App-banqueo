// Paseo de Hemi por su cuarto (la tarjeta .cuarto del Inicio): lo lleva de un punto a otro con una animación del
// navegador. Los pasos los da js/movimiento.js según lo que avanza (anda.tramo), para que el pie apoyado no resbale, y
// el CSS lo pone de perfil (clases gira, camina e izq). Pasea solo, y el estudiante lo guía (abajo).

const PASEO = {
  velocidad: 85, // unidades de Hemi (240 a lo ancho) por segundo
  pausa: 6, // segundos parado, como mínimo; si no, lo que dura su partitura
  giro: 220, // milisegundos en voltear hacia donde va
  guiado: 120, // velocidad cuando lo guían
  toque: 1200, // milisegundos que camina, como mínimo, cuando lo guían: unos pasos
  impulso: 400, // milisegundos en tomar esa velocidad, y en frenar
  inclina: 12, // grados que hay que inclinar el celular para que camine
  endereza: 8, // y a los que se detiene
  dedo: 150, // milisegundos en saber si el dedo lo guía o baja la página
  quietos: ['dormido', 'agotado'],
};
let lugarHemi = 0.5; // 0, a la izquierda del cuarto; 1, a la derecha. La cámara del fondo va igual (--camara)
let relojPaseo = 0;

const sitioLibre = (anda) => anda.parentElement.clientWidth - anda.offsetWidth - anda.offsetLeft;
function dondeEsta(anda) {
  // recién detenido (idle), su tramo ya no dice nada
  if (!anda.tramo || anda.tramo.anim.playState === 'idle')
    return +getComputedStyle(anda).getPropertyValue('--lugar');
  const { desde, hasta, anim } = anda.tramo;
  return desde + (hasta - desde) * anim.effect.getComputedTiming().progress;
}

// Toma velocidad en `impulso` milisegundos y la mantiene. Sin linear(), arranca de golpe
const parejo = (dura) => {
  const f = PASEO.impulso / dura,
    puntos = [0, 0.25, 0.5, 0.75, 1].map((p) => `${(f * p * p) / (2 - f)} ${f * p * 100}%`),
    easing = `linear(${puntos}, 1)`;
  return CSS.supports('transition-timing-function', easing) ? easing : 'linear';
};
// guia, si lo guían (abajo): 'lleva', a paso parejo, o 'frena', los últimos pasos de los que venía dando
async function caminar(anda, hasta, velocidad = PASEO.velocidad, guia) {
  const desde = dondeEsta(anda),
    svg = anda.querySelector('svg.mascot'),
    cuarto = anda.parentElement,
    ancho = cuarto.clientWidth,
    // el fondo lo sigue; al ir al casillero (ocupado) se queda quieto
    capas = anda.ocupado ? [] : [...cuarto.querySelectorAll('.capa-fondo')],
    campo = capas.length ? Math.min(capas[0].offsetWidth - ancho, ancho * 1.2) : 0, // --campo, en el css
    largo = (Math.abs(hasta - desde) * (sitioLibre(anda) + campo) * 240) / anda.offsetWidth;
  if (largo < 4) return;
  const frena = guia === 'frena',
    dura = Math.max(700, (largo / velocidad) * 1000);
  const en = (x) => ({ translate: `calc((100cqw - var(--hemi) - var(--saliente)) * ${x})` });
  const tiempo = {
    delay: frena ? 0 : PASEO.giro,
    duration: frena ? PASEO.impulso : dura,
    easing: frena
      ? 'cubic-bezier(0.33, 0.67, 0.67, 1)'
      : guia
        ? parejo(dura)
        : 'cubic-bezier(0.35, 0, 0.65, 1)',
    fill: 'both',
  };
  const anim = anda.animate([en(desde), en(hasta)], tiempo),
    camara = capas.map((c) =>
      c.animate(
        [desde, hasta].map((x) => ({ translate: `calc(var(--campo) * var(--sigue) * ${0.5 - x})` })),
        tiempo,
      ),
    ),
    nube = anda.querySelector('.nube-hemi'); // lo que dice va con él (--lugar, en el css)
  if (nube)
    camara.push(
      nube.animate(
        [desde, hasta].map((x) => ({ '--lugar': x })),
        tiempo,
      ),
    );
  let andado = 0;
  if (frena) {
    const { tramo } = anda;
    andado = tramo.andado + tramo.largo * tramo.anim.effect.getComputedTiming().progress; // sigue el paso en que venía
    tramo.anim.cancel();
  }
  anda.tramo = { anim, camara, largo, desde, hasta, andado, frena };
  svg.classList.toggle('izq', hasta < desde);
  svg.classList.add('gira');
  setTimeout(() => anda.tramo?.anim === anim && svg.classList.add('camina'), PASEO.giro);
  try {
    await anim.finished;
    anda.style.setProperty('--lugar', hasta);
    if (capas.length) cuarto.style.setProperty('--camara', hasta);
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
  anda.lado = 0;
  const x = dondeEsta(anda);
  anda.style.setProperty('--lugar', x);
  anda.parentElement.style.setProperty('--camara', x);
  anda.tramo?.anim.cancel();
}

const puedeCaminar = (animo) => !sinMovimiento() && !PASEO.quietos.includes(animo);
// Hace lo suyo parado (saluda, salta…) y después cruza el cuarto, una y otra vez
function pasear(anda) {
  clearTimeout(relojPaseo);
  const svg = anda.querySelector('svg.mascot');
  if (anda.lado || svg.dataset.indignado || !puedeCaminar(svg.dataset.animo)) return;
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

// ---------- El estudiante lo guía ----------
// anda.lado: hacia dónde lo llevan, -1 (izquierda), 1 (derecha) o 0. Va hasta el borde del dibujo mientras no lo suelten.
// aMano: con el puntero o las flechas, que mandan sobre la inclinación
let relojGuia = 0;
function guiar(anda, lado, aMano = false) {
  const svg = anda.querySelector('svg.mascot');
  if (viaje || !anda.isConnected || !puedeCaminar(svg.dataset.animo)) return;
  clearTimeout(relojGuia);
  if (aMano || anda.lado !== lado) anda.guiadoDesde = performance.now(); // otro toque, otros pasos
  anda.aMano = aMano;
  if (anda.lado === lado) return;
  detener(anda);
  if ('va' in svg) dejarGesto(anda);
  anda.ocupado = false;
  anda.lado = lado;
  caminar(anda, lado > 0 ? 1 : 0, PASEO.guiado, 'lleva');
}
// Da el último paso, se queda ahí y después pasea por su cuenta
async function alto(anda) {
  const { lado, tramo } = anda;
  anda.lado = 0;
  if (tramo) {
    const paso = (PASEO.guiado * PASEO.impulso) / 2000, // unidades en que frena
      hasta = dondeEsta(anda) + (lado * paso * Math.abs(tramo.hasta - tramo.desde)) / tramo.largo;
    if (hasta > 0 && hasta < 1) await caminar(anda, hasta, PASEO.guiado, 'frena');
    else await tramo.anim.finished.catch(() => {}); // ya llega al borde
  }
  if (anda.isConnected && !anda.ocupado) pasear(anda);
}
// Lo sueltan: si fue solo un toque, termina sus pasos
function soltar(anda) {
  clearTimeout(relojGuia);
  relojGuia = setTimeout(
    () => anda.isConnected && anda.lado && alto(anda), // si no, ya lo detuvo otra cosa
    PASEO.toque - (performance.now() - anda.guiadoDesde),
  );
}

// Los extremos del cuarto
const ladosHtml = () =>
  [
    ['izq', 'izquierda'],
    ['der', 'derecha'],
  ]
    .map(([c, n]) => `<button type="button" class="lado ${c}" aria-label="Caminar a la ${n}"></button>`)
    .join('');
function enlazarLados(anda) {
  anda.parentElement.querySelectorAll('.lado').forEach((b, i) => {
    let dedo = 0;
    const va = () => {
      dedo = 0;
      guiar(anda, i ? 1 : -1, true);
    };
    b.onpointerdown = (e) => {
      if (e.button > 0) return;
      b.setPointerCapture(e.pointerId); // Hemi puede quedar debajo del puntero
      if (e.pointerType === 'mouse') va();
      else dedo = setTimeout(va, PASEO.dedo);
    };
    b.onpointerup = () => {
      if (dedo) {
        clearTimeout(dedo);
        va();
      }
      soltar(anda);
    };
    b.onpointercancel = () => {
      clearTimeout(dedo);
      dedo = 0;
      soltar(anda);
    };
    b.oncontextmenu = (e) => e.preventDefault(); // mantener presionado, en táctiles
    b.onclick = (e) => {
      if (e.detail) return; // con el puntero, ya está
      va();
      soltar(anda);
    };
  });
}

// Las flechas del teclado
const FLECHAS = { ArrowLeft: -1, ArrowRight: 1 };
document.addEventListener('keydown', (e) => {
  const lado = FLECHAS[e.key],
    anda = $('.cuarto .anda');
  if (!lado || !anda || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (!e.target.closest('dialog')) guiar(anda, lado, true);
});
document.addEventListener('keyup', (e) => {
  const anda = $('.cuarto .anda');
  if (anda?.lado && anda.lado === FLECHAS[e.key]) soltar(anda);
});
// Si la ventana pierde el foco, nadie avisa que soltaron la tecla
window.addEventListener('blur', () => {
  const anda = $('.cuarto .anda');
  if (anda?.lado) soltar(anda);
});

// La inclinación del celular. Grados que baja el lado derecho de la pantalla, girada `angulo` (echado, 90 o 270); sale de
// la gravedad, porque gamma a secas da saltos con el celular casi vertical
function inclinacion({ beta, gamma }, angulo = screen.orientation?.angle ?? 0) {
  const [b, g, a] = [beta, gamma, angulo].map((x) => (x * Math.PI) / 180);
  return (Math.asin(Math.cos(a) * Math.cos(b) * Math.sin(g) + Math.sin(a) * Math.sin(b)) * 180) / Math.PI;
}
function alInclinar(e) {
  const anda = $('.cuarto .anda');
  if (e.gamma === null) return; // sin sensor
  if (faltaPermiso) sinPreguntar(); // ya avisa: no hacía falta
  if (!anda) return;
  if ((anda.lado && anda.aMano) || 'va' in anda.querySelector('svg.mascot')) return; // termina su gesto
  const grados = inclinacion(e),
    lado = Math.abs(grados) > (anda.lado ? PASEO.endereza : PASEO.inclina) ? Math.sign(grados) : 0;
  if (lado) guiar(anda, lado);
  else if (anda.lado) soltar(anda);
}
// El iPhone y Chrome en Android piden permiso, y solo después de tocar algo: para eso es el botón
let faltaPermiso = typeof window.DeviceOrientationEvent?.requestPermission === 'function';
function sinPreguntar() {
  faltaPermiso = false;
  $('#inclinar-btn')?.remove();
}
function oirInclinacion() {
  window.removeEventListener('deviceorientation', alInclinar); // con el permiso recién dado hay que volver a pedirla
  window.addEventListener('deviceorientation', alInclinar);
}
async function pedirInclinar() {
  const r = await DeviceOrientationEvent.requestPermission(); // granted, denied o, si no contestó, prompt
  if (r !== 'prompt') sinPreguntar();
  if (r === 'granted') oirInclinacion();
  return r;
}
oirInclinacion();
if (faltaPermiso) pedirInclinar().catch(() => {}); // si ya lo había dado, no vuelve a preguntar
const inclinarHtml = () =>
  faltaPermiso && matchMedia('(pointer: coarse)').matches
    ? `<button type="button" class="ayuda-btn" id="inclinar-btn">Mover a ${esc(S.name)} al inclinar</button>`
    : '';
function enlazarInclinar() {
  const boton = $('#inclinar-btn');
  if (boton)
    boton.onclick = async () =>
      toast(
        (await pedirInclinar().catch(() => 'prompt')) === 'granted'
          ? `¡Listo! Inclina el celular y ${S.name} camina`
          : `Sin ese permiso, mantén presionado un lado del cuarto y ${S.name} camina`,
      );
}
