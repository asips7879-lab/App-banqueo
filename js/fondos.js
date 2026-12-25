// Fondo vivo del cuarto de Hemi (la tarjeta .cuarto del Inicio), uno por etapa, con las láminas de Jorge. Es más ancho que
// la tarjeta y sigue a Hemi cuando camina (js/paseo.js). Las piezas las fabrica docs/hemi/recorte/campus.py.
// Todo va en píxeles de la lámina (2000 × 1125); en pantalla, cada uno mide --u (css).

// Cada personaje: caja, de campus.py [ancho, alto, dónde empiezan las piernas, cuánto avanza por ciclo]; mide, su tamaño
// en k = 1 (el dibujo siempre mira a la derecha); va, su sendero; carril, cuánto más abajo camina; desde, por dónde empieza (0 a 1).
// Cada punto de un sendero: x, y de los pies, y k, el tamaño según lo lejos que está.
const FONDOS = [
  {
    // Cachimbo: el campus al atardecer
    dir: 'img/fondos/cachimbo/',
    senderos: {
      // del borde izquierdo, por delante de la banca y detrás de la jardinera, hasta la puerta de la derecha
      avenida: [
        [-150, 925, 1.55],
        [410, 828, 1.2],
        [1118, 705, 0.75],
        [1325, 662, 0.6],
        [1352, 602, 0.36],
      ],
      // del arco de la izquierda, por el sendero de ladrillo, a la torre
      sendero: [
        [140, 628, 0.42],
        [195, 660, 0.55],
        [290, 712, 0.76],
        [410, 768, 1],
        [560, 802, 1.13],
        [1112, 700, 0.72],
        [1085, 652, 0.55],
        [905, 610, 0.36],
      ],
      // de la derecha a la izquierda, por el ladrillo que bordea la jardinera
      jardin: [
        [2130, 893, 1.42],
        [1500, 826, 1.18],
        [1010, 776, 1],
        [560, 806, 1.1],
        [-150, 905, 1.46],
      ],
      // la vereda de los arcos
      arcos: [
        [140, 628, 0.5],
        [420, 640, 0.6],
        [720, 634, 0.58],
        [905, 610, 0.44],
      ],
    },
    lejos: [
      { quien: 'lila', caja: [140, 111, 72, 43], mide: 0.9, va: 'arcos', desde: 0.55 },
      { quien: 'linfocito', caja: [75, 85, 51, 35], mide: 1, va: 'arcos', vuelve: true, desde: 0.2 },
    ],
    cerca: [
      { quien: 'amarillos', caja: [225, 145, 85, 52], mide: 0.55, va: 'avenida', vuelve: true, desde: 0.42 },
      { quien: 'sol', caja: [70, 76, 43, 34], mide: 0.95, va: 'sendero', desde: 0.05 },
      { quien: 'espinosa', caja: [245, 207, 142, 69], mide: 0.563, va: 'sendero', desde: 0.5 },
    ],
    // por delante de la jardinera
    delante: [
      { quien: 'azul', caja: [120, 137, 88, 53], mide: 0.72, va: 'jardin', vuelve: true, desde: 0.3 },
      { quien: 'gorra', caja: [200, 145, 97, 53], mide: 0.68, va: 'jardin', carril: 18, desde: 0.35 },
    ],
    // conversan en su sitio: x, y y k
    quietos: [
      { quien: 'banca', caja: [200, 180, 106, 0], mide: 0.64, en: [780, 742, 1] },
      { quien: 'rojos', caja: [130, 87, 53, 0], mide: 0.9, en: [1742, 688, 0.68] },
    ],
    // lo que tapa a la gente: archivo y caja en la lámina
    farol: ['farol', 258, 405, 432, 325],
    jardinera: ['jardinera', 1128, 632, 432, 168],
  },
];
const CICLO = 900; // milisegundos de dos pasos; el mismo del css (gente-pasos)
const K_MAX = 1.55; // se dibujan a este tamaño y de ahí se achican, para que no se vean borrosos

// En porcentajes de su propio tamaño: con las medidas del cuarto, Chrome no corrige lo que ya está animando si cambia
const enLamina = ({ caja: [w, h], mide }, x, y) =>
  `${((x / (w * mide * K_MAX) - 0.5) * 100).toFixed(2)}% ${((y / (h * mide * K_MAX) - 0.96) * 100).toFixed(2)}%`;

// El recorrido de un personaje: de lejos avanza menos, para que los pies no resbalen
function recorrido(g, senderos) {
  const { caja, mide, va, vuelve, carril = 0 } = g,
    puntos = vuelve ? [...senderos[va]].reverse() : senderos[va],
    paso = (caja[3] * mide) / CICLO, // por milisegundo, en k = 1
    cuadros = [];
  let ms = 0,
    lado = 1;
  const pon = ([x, y, k], opacity) =>
    cuadros.push({
      ms,
      translate: enLamina(g, x, y + carril * k),
      scale: `${(lado * k) / K_MAX} ${k / K_MAX}`,
      opacity,
    });
  puntos.slice(1).forEach((b, i) => {
    const a = puntos[i],
      n = 6,
      lados = b[0] < a[0] ? -1 : 1;
    if (lados !== lado || !i) {
      lado = lados;
      pon(a, i ? 1 : 0); // al doblar se voltea de golpe
    }
    for (let j = 1; j <= n; j++) {
      const p = a.map((v, e) => v + ((b[e] - v) * j) / n);
      // lo que sube o baja en la lámina es camino hacia el fondo: se ve más corto de lo que es
      const largo = Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.5) / n;
      ms += largo / (paso * (p[2] - ((b[2] - a[2]) * 0.5) / n));
      pon(p, i === puntos.length - 2 && j === n ? 0 : 1);
    }
  });
  return { ms, cuadros: cuadros.map(({ ms: t, ...c }) => ({ offset: t / ms, ...c })) };
}

const personaje = (dir, g) => {
  const {
    quien,
    caja: [w, h, piernas, avance],
    mide,
    en,
  } = g;
  return `<div class="gente${en ? ' quieta' : ''}" data-quien="${quien}" data-avance="${avance * mide * K_MAX}" style="--w:${w * mide * K_MAX};--h:${h * mide * K_MAX};--piernas:${piernas / h}${en ? `;translate:${enLamina(g, en[0], en[1])};scale:${en[2] / K_MAX}` : ''}"><span><img src="${dir}${quien}-pasos.webp" alt=""></span><img src="${dir}${quien}.webp" alt=""></div>`;
};

function fondoHtml(etapa) {
  const f = FONDOS[etapa];
  if (!f) return '';
  const tapa = ([n, x, y, w, h]) =>
    `<img class="tapa" src="${f.dir}${n}.webp" alt="" style="--x:${x};--y:${y};--w:${w};--h:${h}">`;
  const gente = (lista) => lista.map((g) => personaje(f.dir, g)).join('');
  return `<div class="paisaje" aria-hidden="true">
   <div class="capa-fondo cielo"><img src="${f.dir}cielo.webp" alt="">${[1, 2, 3].map((n) => `<img class="ave" src="${f.dir}ave-${n}.webp" alt="">`).join('')}</div>
   <div class="capa-fondo campus"><img src="${f.dir}campus.webp" alt="">${gente(f.lejos)}${tapa(f.farol)}${gente(f.quietos)}${gente(f.cerca)}${tapa(f.jardinera)}${gente(f.delante)}${'<i class="hoja"></i>'.repeat(5)}</div>
  </div>`;
}

// Pone a caminar a la gente. El reloj es el de la página: si el Inicio se vuelve a dibujar, siguen donde iban.
function animarFondo(cuarto, etapa) {
  const f = FONDOS[etapa];
  if (!f) return;
  for (const g of [...f.lejos, ...f.cerca, ...f.delante]) {
    const { ms, cuadros } = recorrido(g, f.senderos),
      a = cuarto
        .querySelector(`[data-quien="${g.quien}"]`)
        .animate(cuadros, { duration: ms, iterations: Infinity });
    if (sinMovimiento()) {
      a.pause();
      a.currentTime = ms * g.desde;
    } else a.startTime = -ms * g.desde;
  }
}
