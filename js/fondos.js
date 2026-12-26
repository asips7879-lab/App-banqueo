// Fondo vivo del cuarto de Hemi (la tarjeta .cuarto del Inicio), uno por etapa, con las láminas de Jorge. Es más ancho que
// la tarjeta y sigue a Hemi cuando camina (js/paseo.js). Las piezas las fabrican docs/hemi/recorte/campus.py (Cachimbo),
// laboratorio.py (Externo), hospital.py (Interno) y piso.py (Residente). Todo va en píxeles de la lámina (2000 × 1125); en
// pantalla, cada uno mide --u (css).

// `escena`, de atrás hacia delante. Hay cinco clases:
// - Quien camina: caja, que imprime el recortador [ancho, alto, dónde empiezan las piernas, cuánto avanza por ciclo]; mide, su
//   tamaño en k = 1 (el dibujo siempre mira a la derecha); va, su sendero; carril, cuánto más abajo camina; desde, por dónde
//   empieza (0 a 1). Con `en` en vez de `va`, conversa en su sitio: x, y y k. Con `deja`, sale del puesto de ese otro, vuelve
//   y se queda `queda` milisegundos. Con `cada`, sale una vez en ese tiempo. ciclo, si da los pasos más lento que CICLO. Si no
//   tiene `cada` y su sendero termina donde empieza, da vueltas sin parar.
// - Lo que rueda: rueda, su vuelta, con el segundo delante de cada punto; va en dos copias, y `cerca` es la que pasa por delante.
// - Quien trabaja en su sitio: hace, su animación (css); giro, sus grados, y dura, sus segundos; sitio, su caja en la lámina;
//   eje, alrededor de qué punto; y partes, lo que mueve aparte: [nombre, caja dentro de la suya, eje, grados, segundos].
// - Una hoja de puerta: abre, de qué segundo a qué segundo de `cada`, y hacia qué lado se recoge.
// - Lo que tapa a la gente: archivo y caja en la lámina.
// Cada punto de un sendero: x, y de los pies, y k, el tamaño según lo lejos que está.
const AMBULANCIA = {
  quien: 'ambulancia',
  caja: [330, 182, 0, 0],
  mide: 0.66,
  rueda: 'glorieta',
  cada: 48000,
  desde: 40 / 48,
};
// cuándo se abre el ascensor de Residente
const ASCENSOR = {
  abre: [
    [0.5, 9],
    [45, 50.6],
  ],
  cada: 60000,
  desde: 28.5 / 60,
};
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
  {
    // Interno: la entrada del hospital, de día
    lugar: 'interno',
    sueltos: '<i class="hoja"></i>'.repeat(5),
    senderos: {
      // de la puerta, por la vereda y detrás del letrero, al parque de la izquierda
      parque: [
        [985, 664, 0.36],
        [930, 683, 0.43],
        [800, 712, 0.62],
        [590, 722, 0.68],
        [400, 713, 0.62],
        [250, 700, 0.55],
        [165, 680, 0.44],
        [215, 656, 0.36],
        [340, 640, 0.3],
        [420, 632, 0.27],
      ],
      // del borde izquierdo, por la plaza, y de rampa a rampa hasta la puerta
      plaza: [
        [-250, 1014, 1.5],
        [0, 985, 1.42],
        [440, 930, 1.3],
        [860, 895, 1.2],
        [1285, 830, 1.03],
        [1065, 682, 0.42],
        [1000, 664, 0.36],
      ],
      // de la derecha, por la calle, a la puerta
      calle: [
        [2220, 733, 0.76],
        [1900, 748, 0.8],
        [1700, 783, 0.9],
        [1500, 802, 0.95],
        [1290, 796, 0.94],
        [1065, 682, 0.42],
        [1000, 664, 0.36],
      ],
      paradero: [
        [1690, 660, 0.36],
        [1790, 688, 0.45],
        [1960, 712, 0.55],
        [2070, 720, 0.58],
      ],
      // segundo, x, y y k
      glorieta: [
        [0, 1307, 679, 0.85],
        [2, 1180, 688, 0.9],
        [3.2, 1045, 702, 1],
        [4, 978, 719, 1.1],
        [4.5, 965, 735, 1.2],
        [5.3, 1030, 760, 1.33],
        [6.3, 1190, 782, 1.47],
        [7.3, 1390, 792, 1.53],
        [8.3, 1590, 784, 1.5],
        [9.2, 1750, 764, 1.4],
        [9.9, 1850, 742, 1.28],
        [10.4, 1872, 726, 1.17],
        [11, 1820, 706, 1.05],
        [12, 1670, 687, 0.92],
        [13, 1500, 676, 0.87],
        [14, 1380, 676, 0.85],
        [15.2, 1307, 679, 0.85],
      ],
    },
    // Cada 48 s: la ambulancia da la vuelta (del 0 al 15), entra la camilla (11), llega la familia (22), sale quien va con
    // muletas (26) y sale la silla (29). La app se abre en el 40. Así nadie está en la calle cuando pasa la ambulancia y
    // siempre hay alguien a la izquierda.
    escena: [
      { quien: 'bata', hace: 'mece', giro: 2, dura: 2.6, sitio: [1100, 609, 30, 62] },
      { quien: 'bata-ella', hace: 'mece', giro: 3, dura: 1.9, sitio: [1164, 609, 23, 56] },
      { quien: 'bata-el', hace: 'mece', giro: -2, dura: 2.3, sitio: [1184, 607, 25, 58] },
      { quien: 'celeste', hace: 'baila', dura: 2.4, sitio: [1520, 614, 24, 36] },
      {
        quien: 'paramedico',
        caja: [80, 111, 74, 44],
        mide: 1.5,
        va: 'paradero',
        vuelve: true,
        desde: 0.3,
      },
      {
        quien: 'doctor',
        caja: [144, 230, 164, 116],
        mide: 0.92,
        va: 'parque',
        vuelve: true,
        cada: 24000,
        desde: 21 / 24,
      },
      {
        quien: 'muletas',
        caja: [224, 283, 138, 80],
        mide: 0.93,
        ciclo: 1500,
        va: 'parque',
        carril: 10,
        cada: 48000,
        desde: 14 / 48,
      },
      ['letrero', 364, 630, 294, 120],
      ['farol', 653, 538, 37, 207],
      ['banca', 689, 696, 127, 54],
      AMBULANCIA,
      ['isla', 1177, 558, 431, 158],
      { ...AMBULANCIA, cerca: true },
      { quien: 'camilla', caja: [616, 442, 246, 176], mide: 0.5, va: 'calle', cada: 48000, desde: 29 / 48 },
      ['muro', 1600, 728, 400, 144],
      {
        quien: 'silla',
        caja: [304, 362, 202, 144],
        mide: 0.59,
        va: 'plaza',
        vuelve: true,
        carril: -12,
        cada: 48000,
        desde: 11 / 48,
      },
      { quien: 'familia', caja: [244, 189, 118, 88], mide: 0.86, va: 'plaza', cada: 48000, desde: 18 / 48 },
    ],
  },
  {
    // Residente: el piso de hospitalización, con su central de enfermería
    lugar: 'residente',
    sueltos:
      '<i class="burbuja"></i>'.repeat(3) +
      '<i class="gota"></i>'.repeat(2) +
      '<i class="latido"></i>' +
      '<i class="zeta">z</i>'.repeat(3),
    senderos: {
      // del ascensor, por delante del mostrador, a la puerta del fondo del pasillo
      ronda: [
        [1811, 684, 0.72],
        [1870, 770, 0.95],
        [1880, 868, 1.07],
        [1690, 908, 1.11],
        [1240, 912, 1.12],
        [1100, 880, 1.08],
        [1075, 780, 0.98],
        [1078, 700, 0.8],
        [1100, 645, 0.6],
        [1156, 590, 0.38],
      ],
      // del ascensor a la cama de la sala, y de vuelta
      visita: [
        [1811, 684, 0.72],
        [1870, 770, 0.95],
        [1880, 872, 1.07],
        [1690, 918, 1.12],
        [700, 924, 1.13],
        [480, 896, 1.09],
        [425, 868, 1.06],
        [480, 896, 1.09],
        [700, 924, 1.13],
        [1690, 918, 1.12],
        [1880, 872, 1.07],
        [1870, 770, 0.95],
        [1811, 684, 0.72],
      ],
      // entre la sala de espera y el pasillo
      sala: [
        [330, 800, 1],
        [450, 848, 1.05],
        [700, 870, 1.07],
        [940, 850, 1.05],
        [700, 870, 1.07],
        [450, 848, 1.05],
        [330, 800, 1],
      ],
      // del fondo del pasillo a la salida, a la izquierda
      alta: [
        [1156, 590, 0.34],
        [1082, 640, 0.52],
        [1062, 700, 0.74],
        [1015, 790, 0.95],
        [930, 890, 1.1],
        [740, 940, 1.17],
        [300, 965, 1.21],
        [-260, 1000, 1.27],
      ],
      // de lado a lado, por delante de todos
      frente: [
        [-260, 1004, 1.28],
        [300, 968, 1.22],
        [900, 946, 1.18],
        [1700, 950, 1.18],
        [2260, 985, 1.25],
      ],
    },
    // turno de 60 s; el fondo abre en el segundo 28,5: la silla sale del pasillo y la enfermera vuelve de la cama
    escena: [
      {
        quien: 'taza',
        hace: 'mece',
        giro: 5,
        dura: 2.4,
        sitio: [66.4, 626.1, 83.2, 89.4],
        eje: '60% 88%',
        partes: [
          ['pie1', 46.7, 79.9, 18.6, 28.7, 6.2, 3.9, 26, 0.7],
          ['pie2', 68.6, 78.8, 19.7, 21.4, 6.8, 3.9, -26, 0.9],
        ],
      },
      { quien: 'lee', hace: 'mece', giro: 3, dura: 3.2, sitio: [145.1, 570.4, 111.9, 173.2], eje: '42% 70%' },
      { quien: 'dormido', hace: 'estira', dura: 2.2, sitio: [375.2, 534.4, 76.5, 82.1], eje: '45% 88%' },
      { quien: 'azul', hace: 'mece', giro: 2, dura: 2.8, sitio: [785.7, 539.2, 109.1, 248.1] },
      {
        quien: 'telefono',
        hace: 'mece',
        giro: 4,
        dura: 1.6,
        sitio: [1315, 533.2, 95.1, 119.2],
        eje: '45% 98%',
      },
      ['monitor', 1376, 585, 100, 67],
      {
        quien: 'computa',
        hace: 'mece',
        giro: 3,
        dura: 2.6,
        sitio: [1502.9, 511.9, 82.7, 147.9],
        partes: [['brazo', 34.9, 107.4, 47.8, 18.6, 6.8, 7.9, 6, 0.2]],
      },
      { quien: 'lejano', hace: 'mece', giro: 6, dura: 1.9, sitio: [1659.2, 534.4, 54.6, 65.2] },
      {
        quien: 'vendado',
        hace: 'mece',
        giro: 4,
        dura: 2.9,
        sitio: [1887.5, 594.6, 75.9, 95.6],
        eje: '50% 88%',
        partes: [
          ['pie1', -1.7, 83.2, 19.1, 26.4, 12.4, 3.9, 28, 0.8],
          ['pie2', 15.8, 86.1, 19.7, 30.9, 12.4, 3.9, -28, 1],
        ],
      },
      { ...ASCENSOR, hoja: 'puerta-izq', sitio: [1775, 445, 34, 225], eje: 'left' },
      { ...ASCENSOR, hoja: 'puerta-der', sitio: [1806, 440, 32, 239], eje: 'right' },
      { quien: 'doc', caja: [204, 388, 266, 120], mide: 0.594, va: 'sala', desde: 0.62 },
      { quien: 'lentes', caja: [136, 311, 210, 96], mide: 0.736, va: 'ronda', cada: 60000, desde: 27 / 60 },
      {
        quien: 'tabla',
        caja: [232, 444, 292, 136],
        mide: 0.515,
        va: 'visita',
        cada: 60000,
        desde: 23.5 / 60,
      },
      ['esquina', 1767, 603, 22, 66],
      { quien: 'silla', caja: [326, 375, 212, 120], mide: 0.66, va: 'alta', cada: 60000, desde: 5 / 60 },
      {
        quien: 'familia',
        caja: [476, 421, 242, 112],
        mide: 0.54,
        va: 'frente',
        cada: 60000,
        desde: 47.5 / 60,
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
  const { caja, mide, va, vuelve, cada, ciclo = CICLO, carril = 0 } = g,
    puntos = vuelve ? [...senderos[va]].reverse() : senderos[va],
    paso = (caja[3] * mide) / ciclo, // por milisegundo, en k = 1
    cuadros = [];
  // el que da vueltas o sale de su puesto termina donde empieza: no aparece de a pocos
  const orilla = !cada && `${puntos[0]}` === `${puntos.at(-1)}` ? 1 : 0;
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
  const queda = cada ? cada - ms : (g.queda ?? 0);
  const fuera = ms / (ms + queda); // la parte del ciclo en que no está en su puesto
  if (queda) {
    pon(puntos.at(-1), 0);
    ms += queda;
    pon(puntos.at(-1), 0);
  }
  return { ms, fuera, cuadros: cuadros.map(({ ms: t, ...c }) => ({ offset: t / ms, ...c })) };
}

// La vuelta de lo que rueda: une los puntos con curvas, mira a donde va y se angosta al doblar
function vuelta({ rueda, cada, cerca = false, ...g }, senderos) {
  const ruta = senderos[rueda],
    n = 6,
    cuadros = [];
  const rapidez = (i, e) =>
    ruta[i - 1] && ruta[i + 1] ? (ruta[i + 1][e] - ruta[i - 1][e]) / (ruta[i + 1][0] - ruta[i - 1][0]) : 0;
  const puntos = ruta.slice(1).flatMap((b, i) => {
    const a = ruta[i],
      s = b[0] - a[0];
    return Array.from({ length: n }, (_, j) => {
      const f = j / n;
      return a.map((v, e) =>
        e
          ? v * (2 * f ** 3 - 3 * f ** 2 + 1) +
            rapidez(i, e) * s * (f ** 3 - 2 * f ** 2 + f) +
            b[e] * (3 * f ** 2 - 2 * f ** 3) +
            rapidez(i + 1, e) * s * (f ** 3 - f ** 2)
          : v + s * f,
      );
    });
  });
  puntos.push(ruta.at(-1), [cada / 1000, ...ruta.at(-1).slice(1)]);
  let lado = 0;
  puntos.forEach(([t, x, y, k], i) => {
    const antes = puntos[i - 1] ?? [t, x, y],
      luego = puntos[i + 1] ?? [t, x, y],
      dx = luego[1] - antes[1];
    const ancho = Math.max(0.5, Math.abs(dx) / Math.hypot(dx, (luego[2] - antes[2]) * 2.5) || 1);
    const pon = () =>
      cuadros.push({
        offset: (t * 1000) / cada,
        translate: enLamina(g, x, y),
        scale: `${(lado * ancho * k) / K_MAX} ${k / K_MAX}`,
        opacity: +(lado > 0 === cerca),
      });
    const va = Math.sign(luego[1] - x) || lado;
    if (lado && va !== lado) pon(); // al doblar se voltea de golpe y pasa a la otra copia
    lado = va;
    pon();
  });
  return { ms: cada, cuadros };
}

// Una hoja que se recoge hacia su lado y vuelve
function puerta({ abre, cada }) {
  const pon = (s, x) => ({ offset: (s * 1000) / cada, scale: `${x} 1` });
  const cuadros = abre.flatMap(([a, b]) => [pon(a, 1), pon(a + 0.7, 0.12), pon(b - 0.7, 0.12), pon(b, 1)]);
  return { ms: cada, cuadros: [pon(0, 1), ...cuadros, pon(cada / 1000, 1)] };
}

const personaje = (dir, g) => {
  const {
    quien,
    caja: [w, h, piernas, avance],
    mide,
    ciclo = CICLO,
    en,
    rueda,
  } = g;
  return `<div class="gente${en ? ' quieta' : ''}" data-quien="${quien}" data-avance="${avance * mide * K_MAX}" style="--w:${w * mide * K_MAX};--h:${h * mide * K_MAX};--piernas:${piernas / h};--ciclo:${ciclo}ms${en ? `;translate:${enLamina(g, en[0], en[1])};scale:${en[2] / K_MAX}` : ''}">${rueda ? '' : `<span><img src="${dir}${quien}-pasos.webp" alt=""></span>`}<img src="${dir}${quien}.webp" alt="">${rueda ? '<i class="sirena"></i><i class="sirena azul"></i>' : ''}</div>`;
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
        : p.hoja
          ? `<img class="tapa puerta" src="${dir}${p.hoja}.webp" alt="" style="${caja(...p.sitio)};transform-origin:${p.eje}">`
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
  const anima = (pieza, cuadros, ms, desde) => {
    const a = pieza.animate(cuadros, { duration: ms, iterations: Infinity });
    if (sinMovimiento()) {
      a.pause();
      a.currentTime = ms * desde;
    } else a.startTime = -ms * desde;
  };
  const delCss = cuarto.querySelector('.paisaje').getAnimations({ subtree: true });
  for (const a of delCss) a.startTime = 0;
  const piezas = [...cuarto.querySelector('.escena').children].slice(1); // sin la lámina, en el orden de `escena`
  f.escena.forEach((g, i) => {
    if (!g.va && !g.rueda && !g.abre) return;
    const { ms, fuera, cuadros } = (g.abre ? puerta : g.rueda ? vuelta : recorrido)(g, f.senderos);
    anima(piezas[i], cuadros, ms, g.desde);
    if (g.deja)
      anima(
        cuarto.querySelector(`[data-quien="${g.deja}"]`),
        [{ opacity: 0 }, { opacity: 0, offset: fuera }, { opacity: 1, offset: fuera }, { opacity: 1 }],
        ms,
        g.desde,
      );
  });
}
