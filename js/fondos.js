// Fondo vivo del cuarto de Hemi (la tarjeta .cuarto del Inicio), uno por etapa, con las láminas de Jorge. Es más ancho que
// la tarjeta y sigue a Hemi cuando camina (js/paseo.js). Las piezas las fabrican docs/hemi/recorte/campus.py (Cachimbo) y
// laboratorio.py (Externo). Todo va en píxeles de la lámina (2000 × 1125); en pantalla, cada uno mide --u (css).

// `escena`, de atrás hacia delante. Hay tres clases:
// - Quien camina: caja, que imprime el recortador [ancho, alto, dónde empiezan las piernas, cuánto avanza por ciclo]; mide, su
//   tamaño en k = 1 (el dibujo siempre mira a la derecha); va, su sendero; carril, cuánto más abajo camina; desde, por dónde
//   empieza (0 a 1). Con `en` en vez de `va`, conversa en su sitio: x, y y k. Con `deja`, sale del puesto de ese otro, vuelve
//   y se queda `queda` milisegundos.
// - Quien trabaja en su sitio: hace, su animación (css); giro, sus grados, y dura, sus segundos; sitio, su caja en la lámina;
//   eje, alrededor de qué punto; y partes, lo que mueve aparte: [nombre, caja dentro de la suya, eje, grados, segundos].
// - Lo que tapa a la gente: archivo y caja en la lámina.
// Cada punto de un sendero: x, y de los pies, y k, el tamaño según lo lejos que está.
const FONDOS = [
  {
    // Cachimbo: el campus al atardecer
    lugar: 'cachimbo',
    sueltos: '<i class="hoja"></i>'.repeat(5),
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
    escena: [
      { quien: 'lila', caja: [140, 111, 72, 43], mide: 0.9, va: 'arcos', desde: 0.55 },
      { quien: 'linfocito', caja: [75, 85, 51, 35], mide: 1, va: 'arcos', vuelve: true, desde: 0.2 },
      ['farol', 258, 405, 432, 325],
      { quien: 'banca', caja: [200, 180, 106, 0], mide: 0.64, en: [780, 742, 1] },
      { quien: 'rojos', caja: [130, 87, 53, 0], mide: 0.9, en: [1742, 688, 0.68] },
      { quien: 'amarillos', caja: [225, 145, 85, 52], mide: 0.55, va: 'avenida', vuelve: true, desde: 0.42 },
      { quien: 'sol', caja: [70, 76, 43, 34], mide: 0.95, va: 'sendero', desde: 0.05 },
      { quien: 'espinosa', caja: [245, 207, 142, 69], mide: 0.563, va: 'sendero', desde: 0.5 },
      ['jardinera', 1128, 632, 432, 168],
      { quien: 'azul', caja: [120, 137, 88, 53], mide: 0.72, va: 'jardin', vuelve: true, desde: 0.3 },
      { quien: 'gorra', caja: [200, 145, 97, 53], mide: 0.68, va: 'jardin', carril: 18, desde: 0.35 },
    ],
  },
  {
    // Externo: el laboratorio de prácticas, de día
    lugar: 'externo',
    sueltos: '<i class="burbuja"></i>'.repeat(4) + '<i class="gota"></i><i class="pagina"></i>',
    senderos: {
      // de la campana al pasillo del centro, por detrás de la mesa del lavadero, y de vuelta
      pasillo: [
        [1468, 702, 1],
        [1380, 706, 1.02],
        [1130, 724, 1.08],
        [975, 785, 1.3],
        [1130, 724, 1.08],
        [1380, 706, 1.02],
        [1468, 702, 1],
      ],
    },
    escena: [
      {
        quien: 'profe',
        hace: 'pasea',
        dura: 13,
        sitio: [1282, 489, 78, 140],
        eje: '45% 100%',
        partes: [['brazo', -47, 15, 68, 72, 58, 54, 12, 0.8]],
      },
      {
        quien: 'lector1',
        hace: 'mece',
        giro: 5,
        dura: 2.6,
        sitio: [1097, 545, 80, 76],
        eje: '37% 94%',
        partes: [['pies', 40, 62, 27, 40, 10, 7, 26, 0.9]],
      },
      {
        quien: 'lector2',
        hace: 'mece',
        giro: 4,
        dura: 3.4,
        sitio: [1174, 549, 61, 76],
        eje: '48% 94%',
        partes: [['brazo', 44, 25, 44, 40, 7, 26, 14, 1.9]],
      },
      {
        quien: 'pipeta',
        hace: 'mece',
        giro: 4,
        dura: 2.2,
        sitio: [752, 525, 73, 83],
        partes: [['brazo', 57, 7, 34, 42, 7, 34, 16, 1.1]],
      },
      ['ocular-mesa', 766, 580, 48, 34],
      { quien: 'chispa', hace: 'baila', dura: 1.5, sitio: [842, 526, 86, 87] },
      {
        quien: 'gafas',
        hace: 'mece',
        giro: 2,
        dura: 2.8,
        sitio: [1421, 529, 81, 177],
        partes: [['brazo', 52, 41, 41, 47, 8, 37, 16, 0.7]],
      },
      {
        quien: 'gafas-anda',
        caja: [88, 178, 119, 77],
        mide: 1,
        va: 'pasillo',
        desde: 0.55,
        deja: 'gafas',
        queda: 13000,
      },
      ['mesa-centro', 1142, 611, 205, 151],
      { quien: 'micro', hace: 'mira', giro: 4, dura: 6, sitio: [1314, 559, 117, 183], eje: '58% 96%' },
      ['ocular-centro', 1297, 611, 43, 59],
      { quien: 'lila', hace: 'mece', giro: 3, dura: 3.8, sitio: [1464, 590, 149, 142], eje: '27% 86%' },
      {
        quien: 'matraz',
        hace: 'mece',
        giro: 4,
        dura: 1.7,
        sitio: [1656, 551, 101, 113],
        partes: [['brazo', -47, 5, 58, 66, 53, 57, 16, 0.45]],
      },
      ['matraz-mesa', 1688, 633, 37, 57],
      { quien: 'mochila', hace: 'estira', dura: 1.6, sitio: [1782, 534, 127, 206] },
      { quien: 'lentes', hace: 'mira', giro: -4, dura: 7.5, sitio: [313, 539, 144, 177] },
      ['ocular-ventana', 412, 605, 56, 68],
      {
        quien: 'escribe',
        hace: 'mece',
        giro: 3,
        dura: 2.4,
        sitio: [479, 566, 132, 121],
        partes: [['brazo', 18, 81, 59, 44, 6, 32, 7, 0.22]],
      },
      {
        quien: 'pincho',
        hace: 'brinca',
        dura: 3.2,
        sitio: [686, 644, 112, 130],
        partes: [['brazo', -31, 39, 52, 25, 47, 19, 22, 0.4]],
      },
    ],
  },
];
const CICLO = 900; // milisegundos de dos pasos; el mismo del css (gente-pasos)
const K_MAX = 1.55; // se dibujan a este tamaño y de ahí se achican, para que no se vean borrosos

// En porcentajes de su propio tamaño: con las medidas del cuarto, Chrome no corrige lo que ya está animando si cambia
const enLamina = ({ caja: [w, h], mide }, x, y) =>
  `${((x / (w * mide * K_MAX) - 0.5) * 100).toFixed(2)}% ${((y / (h * mide * K_MAX) - 0.96) * 100).toFixed(2)}%`;

// El recorrido de un personaje: de lejos avanza menos, para que los pies no resbalen
function recorrido(g, senderos) {
  const { caja, mide, va, vuelve, carril = 0, queda = 0 } = g,
    puntos = vuelve ? [...senderos[va]].reverse() : senderos[va],
    paso = (caja[3] * mide) / CICLO, // por milisegundo, en k = 1
    cuadros = [];
  const orilla = queda ? 1 : 0; // el que sale de su puesto no aparece de a pocos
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
      pon(a, i ? 1 : orilla); // al doblar se voltea de golpe
    }
    for (let j = 1; j <= n; j++) {
      const p = a.map((v, e) => v + ((b[e] - v) * j) / n);
      // lo que sube o baja en la lámina es camino hacia el fondo: se ve más corto de lo que es
      const largo = Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.5) / n;
      ms += largo / (paso * (p[2] - ((b[2] - a[2]) * 0.5) / n));
      pon(p, i === puntos.length - 2 && j === n ? orilla : 1);
    }
  });
  const fuera = ms / (ms + queda); // la parte del ciclo en que no está en su puesto
  if (queda) {
    pon(puntos.at(-1), 0);
    ms += queda;
    pon(puntos.at(-1), 0);
  }
  return { ms, fuera, cuadros: cuadros.map(({ ms: t, ...c }) => ({ offset: t / ms, ...c })) };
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

const caja = (x, y, w, h) => `--x:${x};--y:${y};--w:${w};--h:${h}`;
const animada = (giro = 0, dura) => `--giro:${giro}deg;--dura:${dura}s`;

const trabaja = (dir, { quien, hace, giro, dura, sitio, eje = '50% 96%', partes = [] }) =>
  `<div class="trabaja ${hace}" data-quien="${quien}" style="${caja(...sitio)};${animada(giro, dura)};transform-origin:${eje}"><img src="${dir}${quien}.webp" alt="">${partes
    .map(
      ([n, x, y, w, h, ex, ey, grados, segundos]) =>
        `<img class="parte" src="${dir}${quien}-${n}.webp" alt="" style="${caja(x, y, w, h)};${animada(grados, segundos)};transform-origin:${(ex / w) * 100}% ${(ey / h) * 100}%">`,
    )
    .join('')}</div>`;

function fondoHtml(etapa) {
  const f = FONDOS[etapa];
  if (!f) return '';
  const dir = `img/fondos/${f.lugar}/`;
  const pieza = (p) =>
    p.hace
      ? trabaja(dir, p)
      : p.quien
        ? personaje(dir, p)
        : `<img class="tapa" src="${dir}${p[0]}.webp" alt="" style="${caja(...p.slice(1))}">`;
  return `<div class="paisaje ${f.lugar}" aria-hidden="true">
   <div class="capa-fondo cielo"><img src="${dir}cielo.webp" alt="">${[1, 2, 3].map((n) => `<img class="ave" src="img/fondos/ave-${n}.webp" alt="">`).join('')}</div>
   <div class="capa-fondo escena"><img src="${dir}escena.webp" alt="">${f.escena.map(pieza).join('')}${f.sueltos}</div>
  </div>`;
}

// Pone a caminar a la gente. El reloj de todos es el de la página: si el Inicio se vuelve a dibujar, siguen donde iban.
function animarFondo(cuarto, etapa) {
  const f = FONDOS[etapa];
  if (!f) return;
  const anima = (quien, cuadros, ms, desde) => {
    const a = cuarto
      .querySelector(`[data-quien="${quien}"]`)
      .animate(cuadros, { duration: ms, iterations: Infinity });
    if (sinMovimiento()) {
      a.pause();
      a.currentTime = ms * desde;
    } else a.startTime = -ms * desde;
  };
  const delCss = cuarto.querySelector('.paisaje').getAnimations({ subtree: true });
  for (const a of delCss) a.startTime = 0;
  for (const g of f.escena.filter((p) => p.va)) {
    const { ms, fuera, cuadros } = recorrido(g, f.senderos);
    anima(g.quien, cuadros, ms, g.desde);
    if (g.deja)
      anima(
        g.deja,
        [{ opacity: 0 }, { opacity: 0, offset: fuera }, { opacity: 1, offset: fuera }, { opacity: 1 }],
        ms,
        g.desde,
      );
  }
}
