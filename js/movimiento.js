// Movimiento de Hemi: dobla brazos y piernas y mueve cuerpo y cara cuadro a cuadro, con los tiempos medidos en los
// videos de Jorge (saludo, salto y celebración). El dibujo es el de js/mascota.js; aquí solo cambian sus trazos.
//
// Para que se vea fluido: 1) las curvas entre poses no frenan en cada una (pista); 2) la muñeca y la mano llegan un
// poco después que el codo; 3) los pies quedan en el piso y la rodilla cede cuando el cuerpo baja; 4) la mochila y lo
// de la cabeza siguen al cuerpo con retraso.
// Solo mueve a Hemi con la clase «vivo», a la vista y sin «reducir movimiento». Las poses de la tienda con su propia
// animación (clase anim-…) y el charco de las botas siguen en css/estilos.css.

// ---------- Poses de los brazos ----------
const reflejo = (ps) => ps.map(([x, y]) => [235 - x, y]);
const enLosDos = (i) => ({ i, d: reflejo(i) });
const POSES_BRAZO = {
  abajo: { i: BRAZOS.caidos.i, d: BRAZOS.caidos.d },
  atras: enLosDos([
    [54, 122],
    [32, 130],
    [20, 150],
  ]),
  afuera: enLosDos([
    [53, 118],
    [34, 120],
    [8, 112],
  ]),
  alto: enLosDos([
    [54, 112],
    [26, 98],
    [26, 58],
  ]),
  // saludo: la mano hacia afuera y hacia la cabeza
  saludoFuera: {
    i: [
      [52, 118],
      [24, 122],
      [11, 82],
    ],
    giro: -10,
  },
  saludoDentro: {
    i: [
      [52, 118],
      [22, 112],
      [29, 71],
    ],
    giro: 6,
  },
  // puño recogido antes de celebrar
  recoge: enLosDos([
    [54, 122],
    [18, 140],
    [22, 108],
  ]),
};
// En el aire, con las rodillas dobladas y las puntas hacia abajo
const PIERNAS_AIRE = {
  i: [
    [99, 160],
    [90, 184],
    [99, 203],
  ],
  d: [
    [137, 160],
    [133, 187],
    [143, 205],
  ],
  zapatos: [
    [99, 204, -48, -1],
    [144, 206, 48, 1],
  ],
};

// ---------- Partituras ----------
// Cada pista es una lista [segundo, valor]. y, x, r: el cuerpo baja, se corre y se inclina (grados); s: se aplasta;
// pies: cuánto se despegan; aire: 0 de pie, 1 con las piernas en el aire; pata: vaivén de las piernas en el aire;
// punta: levanta la punta del pie derecho; i, d: [segundo, pose, giro del brazo], donde 'R' es la pose del dibujo;
// boca: cuánto se abre; cejas: cuánto bajan; gi, gd: guante de cada mano ('R': el del dibujo).
const SALTO = {
  y: [
    [0, 0],
    [0.22, 9],
    [0.42, 13],
    [0.5, 11],
    [0.58, 0],
    [0.68, -13],
    [0.8, -23],
    [0.93, -27],
    [1.06, -23],
    [1.18, -13],
    [1.28, 0],
    [1.38, 12],
    [1.48, 17],
    [1.62, 14],
    [1.85, 5],
    [2.1, 0],
  ],
  r: [
    [0, 0],
    [0.42, -6],
    [0.58, -3],
    [0.93, 8],
    [1.28, 1],
    [1.48, -4],
    [2.1, 0],
  ],
  s: [
    [0, 0],
    [0.42, 0.035],
    [0.62, -0.03],
    [0.93, 0],
    [1.24, -0.02],
    [1.46, 0.045],
    [1.75, -0.01],
    [2.1, 0],
  ],
  pies: [
    [0.58, 0],
    [0.7, -9],
    [0.82, -18],
    [0.93, -21],
    [1.04, -18],
    [1.16, -9],
    [1.27, 0],
  ],
  aire: [
    [0.56, 0],
    [0.86, 1],
    [1, 1],
    [1.27, 0],
  ],
  i: [
    [0, 'abajo'],
    [0.42, 'atras'],
    [0.62, 'afuera'],
    [0.86, 'alto'],
    [1.04, 'alto', 4],
    [1.32, 'afuera'],
    [1.55, 'atras'],
    [2.1, 'abajo'],
  ],
  boca: [
    [0, 1],
    [0.42, 0.78],
    [0.9, 1.22],
    [1.42, 0.8],
    [2.1, 1],
  ],
  cejas: [
    [0, 0],
    [0.42, 2],
    [0.9, -4],
    [1.45, 1.5],
    [2.1, 0],
  ],
};
const desde = (t0, claves) => claves.map(([t, ...v]) => [red2(t + t0), ...v]);
const red2 = (n) => Math.round(n * 100) / 100;
// Salto tras salto. alto: los brazos en el punto más alto; recogido: al agacharse
const saltando = (i, d) => ({
  dur: 2.1,
  ...SALTO,
  pata: [
    [0.5, -6],
    [0.93, 6],
    [1.3, -4],
  ],
  i,
  d,
});
const A_LO_ALTO = (recogido, giro = 0) => [
  [0, recogido, giro],
  [0.42, recogido],
  [0.8, 'R', 6],
  [0.98, 'R', -7],
  [1.14, 'R', 5],
  [1.5, recogido],
];

const PARTITURAS = {
  // Saluda, baja el brazo, sonríe con la boca cerrada, y da un salto
  sonriente: {
    dur: 9.2,
    inicio: 8.5,
    y: [[0, -1], [0.35, 0], [2.9, 0], [3.4, 1.5], [3.9, 0], ...desde(5.4, SALTO.y), [8.2, 0], [8.7, 2]],
    x: [
      [0, 4],
      [2.8, 5],
      [3.6, 0],
      [8.5, 0],
      [8.8, -1],
    ],
    r: [
      [0, 6.5],
      [0.35, 4.5],
      [0.7, 7.5],
      [1.05, 5.5],
      [1.4, 7],
      [1.75, 5.5],
      [2.1, 7],
      [2.8, 5],
      [3.6, 0],
      [4.5, -1.5],
      ...desde(5.4, SALTO.r),
      [8.2, 0],
      [8.7, -2],
    ],
    s: desde(5.4, SALTO.s),
    pies: desde(5.4, SALTO.pies),
    aire: desde(5.4, SALTO.aire),
    i: [
      [0, 'saludoDentro'],
      [0.35, 'saludoFuera'],
      [0.7, 'saludoDentro'],
      [1.05, 'saludoFuera'],
      [1.4, 'saludoDentro'],
      [1.75, 'saludoFuera'],
      [2.1, 'saludoDentro'],
      [2.45, 'saludoFuera'],
      [2.75, 'saludoDentro', -4],
      [3.2, 'afuera', -8],
      [3.65, 'abajo', -4],
      [4.1, 'abajo', 2],
      [4.7, 'abajo'],
      ...desde(5.4, SALTO.i),
      [8.45, 'abajo'],
      [8.86, 'afuera', -8],
    ],
    d: [[0, 'R'], [2, 'R', -3], [4.4, 'R', 3], [5.4, 'R'], ...desde(5.4, SALTO.i.slice(1, -1)), [7.45, 'R']],
    gd: [
      [0, 'R'],
      [5.75, 'abierta'],
      [7.15, 'R'],
    ],
    boca: [
      [0, 1],
      [0.5, 1.12],
      [0.9, 0.85],
      [1.3, 1.1],
      [1.8, 0.8],
      [2.2, 1.06],
      [2.9, 0.95],
      [3.5, 0.35],
      [5.2, 0.35],
      ...desde(5.4, SALTO.boca),
      [8.2, 1],
    ],
    cerrada: [3.5, 5.3],
    cejas: [[0, -2.5], [2.6, -1], [3.4, 0.6], ...desde(5.4, SALTO.cejas), [8.4, 0]],
  },
  saltando: saltando(A_LO_ALTO('afuera', -6), [[0, 'R']]),
  euforico: saltando(A_LO_ALTO('recoge'), A_LO_ALTO('recoge')),
  celebrando: saltando(A_LO_ALTO('recoge'), [
    [0, 'R'],
    [0.9, 'R', 5],
  ]),
  // Serio: respira con impaciencia y golpea el piso con la punta del pie
  serio: {
    dur: 6,
    y: [
      [0, 0],
      [1.6, -1.5],
      [3, 1],
      [4.4, -1],
    ],
    r: [
      [0, -1.6],
      [2.6, 1.6],
      [3.4, 2.2],
      [5, -1],
    ],
    punta: [0, 0.45, 0.9, 1.35].flatMap((t) => [
      [red2(3 + t), 0],
      [red2(3.16 + t), 15],
      [red2(3.3 + t), 0],
    ]),
    i: [
      [0, 'R'],
      [1.6, 'R', 5],
      [3, 'R', -3],
      [4.4, 'R', 4],
    ],
    d: [
      [0, 'R'],
      [1.6, 'R', -5],
      [3, 'R', 3],
      [4.4, 'R', -4],
    ],
    cejas: [
      [0, 0],
      [2.6, 0],
      [3.1, 1.6],
      [4.6, 1.4],
      [5.2, 0],
    ],
  },
  // Pensando: ladea la cabeza de a pocos y se golpea la barbilla
  pensando: {
    dur: 6.4,
    y: [
      [0, 0],
      [1.6, -1.6],
      [3.2, 1.4],
      [4.8, -1],
    ],
    r: [
      [0, -4],
      [1.4, -4.6],
      [2.6, 3.4],
      [4.8, 4],
      [5.6, -3.4],
    ],
    x: [
      [0, -2],
      [2.6, 2],
      [4.8, 2],
    ],
    i: [
      [0, 'R'],
      [0.3, 'R', 5],
      [0.55, 'R'],
      [0.85, 'R', 5],
      [1.1, 'R'],
      [3.4, 'R'],
      [3.7, 'R', 5],
      [3.95, 'R'],
    ],
    d: [
      [0, 'R', 4],
      [2.8, 'R', -6],
      [5.4, 'R', 5],
    ],
    cejas: [
      [0, 0],
      [2.4, 0],
      [3, -3.4],
      [4.6, -3],
      [5.2, 0],
    ],
  },
  // Enojado: se hincha, y resopla con un pisotón
  enojado: {
    dur: 3,
    y: [
      [0, 1],
      [1, -3.4],
      [1.35, -4],
      [1.62, 9],
      [1.86, 3],
      [2.05, 6],
      [2.5, 2],
    ],
    x: [
      [0, 0],
      [0.9, 0],
      [1, -1.4],
      [1.08, 1.4],
      [1.16, -1.4],
      [1.24, 1.4],
      [1.32, -1],
      [1.4, 0],
    ],
    r: [
      [0, 0],
      [1.2, 3],
      [1.62, -5],
      [2.1, -2.6],
      [2.6, 0],
    ],
    s: [
      [0, 0],
      [1.2, -0.03],
      [1.62, 0.045],
      [1.9, -0.01],
      [2.3, 0],
    ],
    i: [
      [0, 'R'],
      [1.2, 'R', 9],
      [1.62, 'R', -8],
      [2.2, 'R', 2],
    ],
    d: [
      [0, 'R'],
      [1.2, 'R', -9],
      [1.62, 'R', 8],
      [2.2, 'R', -2],
    ],
    boca: [
      [0, 0.9],
      [1.2, 0.72],
      [1.62, 1.16],
      [2.1, 1.02],
    ],
    cejas: [
      [0, 0],
      [1.2, 0.8],
      [1.62, -1],
      [2.2, 0],
    ],
  },
  // Indignado: brazos cruzados, voltea y golpea con el pie
  indignado: {
    dur: 5,
    y: [
      [0, 0],
      [1.4, -2.6],
      [1.9, 2.6],
      [2.6, 0],
    ],
    r: [
      [0, -2],
      [1.4, -3],
      [2, 3.4],
      [3.8, 3],
    ],
    punta: [0, 0.4, 0.8, 1.2, 1.6].flatMap((t) => [
      [red2(2.3 + t), 0],
      [red2(2.44 + t), 16],
      [red2(2.58 + t), 0],
    ]),
    i: [
      [0, 'R'],
      [1.4, 'R', -3],
      [2, 'R', 2],
    ],
    d: [
      [0, 'R'],
      [1.4, 'R', 3],
      [2, 'R', -2],
    ],
    boca: [
      [0, 1],
      [1.4, 1.12],
      [2, 0.86],
    ],
    cejas: [
      [0, 0],
      [1.4, -1],
      [2, 0.8],
    ],
  },
  // Triste: suspira; se levanta apenas y cae, con los brazos colgando
  triste: {
    dur: 5.6,
    y: [
      [0, 6],
      [1.7, -1],
      [2.1, -1.6],
      [3.1, 8],
      [4.2, 6.6],
    ],
    r: [
      [0, 2],
      [1.9, -1.4],
      [3.3, 4],
      [4.6, 2.6],
    ],
    i: [
      [0, 'R', -4],
      [1.9, 'R', 5],
      [3, 'R', -7],
      [3.9, 'R', 3],
      [4.7, 'R', -3],
    ],
    d: [
      [0, 'R', -4],
      [1.9, 'R', 5],
      [3, 'R', -7],
      [3.9, 'R', 3],
      [4.7, 'R', -3],
    ],
    boca: [
      [0, 0.9],
      [2, 1.12],
      [3.1, 0.8],
    ],
    cejas: [
      [0, 0],
      [2, -1.4],
      [3.2, 1],
    ],
  },
  // Muy triste: solloza a sacudidas y toma aire
  muy_triste: {
    dur: 3.4,
    y: [
      [0, 2],
      [0.22, -1.6],
      [0.44, 3],
      [0.66, -1],
      [0.88, 4],
      [1.1, 0],
      [1.32, 5],
      [2.5, -3],
      [3, -2],
    ],
    r: [
      [0, -2],
      [1.3, 2.6],
      [2.6, -2.6],
    ],
    s: [
      [0, 0.012],
      [0.22, -0.014],
      [0.44, 0.016],
      [0.66, -0.012],
      [0.88, 0.02],
      [1.1, -0.01],
      [1.32, 0.024],
      [2.5, -0.02],
    ],
    i: [
      [0, 'R'],
      [1.3, 'R', 3],
      [2.6, 'R', -3],
    ],
    d: [
      [0, 'R'],
      [1.3, 'R', -3],
      [2.6, 'R', 3],
    ],
    boca: [
      [0, 1.04],
      [0.22, 0.86],
      [0.44, 1.1],
      [0.66, 0.88],
      [0.88, 1.12],
      [1.1, 0.9],
      [1.32, 1.14],
      [2.5, 0.8],
    ],
    cejas: [
      [0, 0],
      [1.3, 1],
      [2.5, -1.4],
    ],
  },
  cansado: {
    dur: 6,
    y: [
      [0, 3],
      [2, -0.5],
      [3.4, 8],
      [3.9, 7],
      [4.2, 2],
    ],
    r: [
      [0, 1],
      [2, -1],
      [3.4, 5],
      [3.9, 4.4],
      [4.25, -1],
    ],
    i: [
      [0, 'R', 3],
      [2, 'R', -3],
      [3.6, 'R', 6],
      [4.4, 'R', -7],
    ],
    d: [
      [0, 'R', 3],
      [2, 'R', -3],
      [3.6, 'R', 6],
      [4.4, 'R', -7],
    ],
    boca: [
      [0, 0.9],
      [2, 1.1],
      [3.4, 0.76],
    ],
  },
  // Agotado y obnubilado: se tambalean
  agotado: {
    dur: 5,
    y: [
      [0, 4],
      [1.25, 1],
      [2.5, 5],
      [3.75, 1],
    ],
    x: [
      [0, -5],
      [2.5, 5],
    ],
    r: [
      [0.3, -5],
      [2.8, 5],
    ],
    i: [
      [0.6, 'R', 10],
      [3.1, 'R', -10],
    ],
    d: [
      [0.6, 'R', 10],
      [3.1, 'R', -10],
    ],
    boca: [
      [0, 0.85],
      [2.5, 1.1],
    ],
  },
  obnubilado: {
    dur: 3.2,
    y: [
      [0, 2],
      [0.8, -5],
      [1.6, 2],
      [2.4, -5],
    ],
    x: [
      [0, -7],
      [1.6, 7],
    ],
    r: [
      [0.2, -8],
      [1.8, 7],
    ],
    aire: [[0, 1]],
    pata: [
      [0, -12],
      [1.6, 12],
    ],
    i: [
      [0.3, 'R', 16],
      [1.1, 'R', -6],
      [1.9, 'R', -16],
    ],
    d: [
      [0.3, 'R', 14],
      [1.1, 'R', 2],
      [1.9, 'R', -16],
    ],
    boca: [
      [0, 0.86],
      [1.6, 1.1],
    ],
    cejas: [
      [0, 0],
      [1.6, -2],
    ],
  },
  dormido: {
    dur: 5.4,
    y: [
      [0, 5],
      [2.2, 0],
      [3.2, 3],
    ],
    r: [
      [0, 5],
      [2.2, 1.6],
      [3.6, 5.6],
    ],
    s: [
      [0, 0.012],
      [2.2, -0.028],
      [3.6, 0.014],
    ],
    i: [
      [0, 'R'],
      [2.4, 'R', 4],
    ],
    d: [
      [0, 'R'],
      [2.4, 'R', 4],
    ],
  },
  // Cualquier otra pose: respira y se balancea
  calma: {
    dur: 5,
    y: [
      [0, 0],
      [1.4, -2],
      [2.6, 2.4],
      [3.8, -1],
    ],
    r: [
      [0, -2],
      [2.5, 2],
    ],
    i: [
      [0, 'R', -2],
      [2.5, 'R', 3],
    ],
    d: [
      [0, 'R', -2],
      [2.5, 'R', 3],
    ],
  },
};
// Con el porta-suero solo respira: si saltara o se inclinara, las ruedas se despegarían del piso. Los pasos, en `pasos`
PARTITURAS.suero = {
  dur: 4.4,
  y: [[0, 0]],
  d: PARTITURAS.calma.d.map(([t, ...v]) => [t * 0.88, ...v]),
};
PARTITURAS.feliz = { ...PARTITURAS.sonriente, cerrada: null };

// ---------- Curvas ----------
// Curva que pasa por todas las claves sin pararse en ellas ni pasarse de largo (Hermite monótona), en bucle.
function pista(claves, dur) {
  const T = claves.map((c) => c[0]),
    V = claves.map((c) => [c[1]].flat()),
    n = T.length;
  if (n === 1) return () => V[0];
  const largo = T.map((t, i) => (T[(i + 1) % n] - t + dur) % dur || dur);
  const sube = V.map((v, i) => v.map((x, j) => (V[(i + 1) % n][j] - x) / largo[i]));
  const pendiente = V.map((v, i) =>
    v.map((_, j) => {
      const a = sube[(i + n - 1) % n][j],
        b = sube[i][j];
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    }),
  );
  return (t) => {
    t = ((t % dur) + dur) % dur;
    let i = T.findLastIndex((x) => x <= t);
    if (i < 0) i = n - 1;
    const h = largo[i],
      u = ((t - T[i] + dur) % dur) / h,
      w = 1 - u,
      sig = (i + 1) % n;
    return V[i].map(
      (v, j) =>
        w * w * (1 + 2 * u) * v +
        u * u * (3 - 2 * u) * V[sig][j] +
        u * w * h * (w * pendiente[i][j] - u * pendiente[sig][j]),
    );
  };
}

const RAD = Math.PI / 180;
const cubica = (ps) => {
  if (ps.length !== 3) return ps.length === 4 ? ps : cubica([ps[0], ps[ps.length >> 1], ps.at(-1)]);
  const [a, b, c] = ps,
    entre = (p) => [p[0] + ((b[0] - p[0]) * 2) / 3, p[1] + ((b[1] - p[1]) * 2) / 3];
  return [a, entre(a), entre(c), c];
};
// Un brazo como [hombro x, y, (ángulo, distancia) × 3, giro de la mano]: así la mano viaja en arco. Los ángulos van
// siempre por fuera del cuerpo: el izquierdo de −60° a 300° y el derecho de −120° a 240°.
function aPolar(ps, izq, giro) {
  const [[hx, hy], ...resto] = cubica(ps),
    min = izq ? -60 : -120;
  return [
    hx,
    hy,
    ...resto.flatMap(([x, y]) => {
      const a = Math.atan2(y - hy, x - hx) / RAD;
      return [((((a - min) % 360) + 360) % 360) + min, Math.hypot(x - hx, y - hy)];
    }),
    giro,
  ];
}
const giroMano = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD + 90;
const limita = (v, m) => Math.max(-m, Math.min(m, v));

// ---------- Esqueleto de un Hemi ----------
const numeros = (txt) => (txt || '').match(/-?[\d.]+/g)?.map(Number) || [];
function armarBrazo(g, izq, part) {
  if (!g) return null;
  const mano = g.querySelector('.hemi-mano');
  const n = numeros(mano.dataset.brazo),
    ps = Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]),
    giro0 = +mano.dataset.giro,
    c = cubica(ps),
    propio = giro0 - giroMano(c[2], c[3]);
  // Con algo en la mano no la suelta: se queda en su pose y acompaña
  const libre = !mano.querySelector('[data-accesorio]');
  const lado = izq ? 'i' : 'd';
  const claves = (libre && part[lado]) || [[0, 'R']];
  const pose = ([t, id, giro = 0]) => {
    const v =
      id === 'R'
        ? aPolar(ps, izq, propio)
        : aPolar(POSES_BRAZO[id][lado], izq, (izq ? 1 : -1) * (POSES_BRAZO[id].giro || 0));
    return [t, v.map((x, i) => (i === 2 || i === 4 || i === 6 ? x + giro : x))];
  };
  const guantes = (libre && part['g' + lado]) || null;
  const propios = guantes && [...mano.children];
  const otros = {};
  guantes?.forEach(([, tipo]) => {
    if (tipo === 'R' || otros[tipo]) return;
    mano.insertAdjacentHTML('beforeend', guante(...ps.at(-1), giro0, tipo, !izq));
    otros[tipo] = mano.lastElementChild;
  });
  return {
    curva: pista(claves.map(pose), part.dur),
    trazos: [...g.children].slice(0, 3),
    manga: g.querySelector('.hemi-manga'),
    mano,
    muneca: ps.at(-1),
    giro0,
    izq,
    guantes,
    propios,
    otros,
  };
}

function armarHemi(svg) {
  const de = (c) => svg.querySelector('.hemi-' + c);
  // el martillazo y la linterna ya traen su propia secuencia (css): el resto del cuerpo, en calma
  let part =
    (!svg.querySelector('.martillo-golpea, .linterna-apunta') && PARTITURAS[svg.dataset.mueve]) ||
    PARTITURAS.calma;
  if (svg.querySelector('.suero-inclina')) part = PARTITURAS.suero;
  // brazos cruzados: no cuelgan ni se separan
  if (svg.dataset.indignado) part = { ...part, i: PARTITURAS.indignado.i, d: PARTITURAS.indignado.d };
  const suelta = (nombre, v = 0) => pista(part[nombre]?.length ? part[nombre] : [[0, v]], part.dur);
  const boca = de('boca');
  // «sonriente» descansa con la boca cerrada
  let cerrada = null;
  if (boca && part.cerrada) {
    boca.insertAdjacentHTML('beforeend', `<g style="display:none">${bocaHemi('cerrada', 0)}</g>`);
    cerrada = boca.lastElementChild;
  }
  const pose = PIERNAS[svg.dataset.piernas];
  const corre = pose === PIERNAS.correr || pose === PIERNAS.volar;
  // con el martillo hay dos juegos de piernas: el de la patada lo mueve el css
  const grupoPiernas = de('piernas').querySelector('.martillo-de-pie') || de('piernas');
  const piernas = [...grupoPiernas.querySelectorAll('.hemi-pierna')],
    pies = [...grupoPiernas.querySelectorAll('.hemi-pie')]; // medias y calzado: varios pares
  return {
    svg,
    part,
    curvas: Object.fromEntries(
      ['y', 'x', 'r', 's', 'pies', 'aire', 'pata', 'punta', 'cejas']
        .map((n) => [n, suelta(n)])
        .concat([['boca', suelta('boca', 1)]]),
    ),
    // Las poses de correr no pisan: si la partitura no salta, van siempre en el aire
    corre,
    volando: corre && !part.aire,
    piso: corre ? PIERNAS.quieto : pose,
    aire: corre ? pose : PIERNAS_AIRE,
    todo: de('todo'),
    sombra: de('sombra'),
    grupoPiernas,
    // con botas altas las piernas no se doblan
    piernas: piernas.length === 2 && pies.length % 2 === 0 ? piernas.map((g) => [...g.children]) : null,
    pies,
    brazos: [armarBrazo(de('brazo-i'), true, part), armarBrazo(de('brazo-d'), false, part)].filter(Boolean),
    mochila: de('mochila'),
    cabeza: svg.querySelector('.hemi-cabeza:not(.hemi-pelo)'),
    boca,
    cerrada,
    cejas: svg.querySelectorAll('.hemi-cejas'),
    // porta-suero: las dos piernas y el cuerpo de perfil
    inclina: svg.querySelector('.suero-paseo') && de('inclina'),
    zancadas: [...svg.querySelectorAll('.suero-zancada')].map((g) => ({
      trazos: [...g.querySelector('.hemi-pierna').children],
      pie: g.querySelector('.hemi-pie'),
    })),
    perfil: svg.querySelector('.suero-cuerpo'),
  };
}

// Rodilla a la que llegan muslo y canilla de largos a y b, del mismo lado que en el dibujo
function doblar(cadera, tobillo, a, b, lado) {
  const dx = tobillo[0] - cadera[0],
    dy = tobillo[1] - cadera[1],
    d = Math.hypot(dx, dy) || 1,
    m = (a * a - b * b + d * d) / (2 * d),
    alto = Math.sqrt(Math.max(0, a * a - m * m)) * lado,
    k = d > a + b ? (d * a) / (a + b) : m;
  return [cadera[0] + (dx * k - dy * alto) / d, cadera[1] + (dy * k + dx * alto) / d];
}
// Una pierna de perfil en el momento t (0 a 1) de su ciclo: medio apoyada (el pie va hacia atrás) y medio en el aire.
// w: 1 caminando, 0 de pie
function zancada(t, w) {
  const aire = t >= 0.5,
    s = aire ? t * 2 - 1 : t * 2;
  const giro =
      w *
      (aire
        ? 26 - 42 * s * s * (3 - 2 * s)
        : s < 0.25
          ? 64 * s - 16
          : s > 0.65
            ? 26 * ((s - 0.65) / 0.35) ** 2
            : 0),
    x = 103 + 24 * w * (aire ? -Math.cos(Math.PI * s) : 1 - 2 * s) + (1 - w) * (t < 0.5 ? -3 : 5),
    sube = (aire ? 9 * w * Math.sin(Math.PI * s) : 0) + Math.sin(Math.abs(giro) * RAD) * (giro > 0 ? 14 : 5);
  const cadera = [104, 158 + 1.6 * w * Math.cos(4 * Math.PI * t)],
    tobillo = [x, SUELO - 1 - sube];
  return { ps: [cadera, doblar(cadera, tobillo, 26, 27, -1), tobillo], zapato: [x, SUELO - sube, giro, 1] };
}
// Pasos del paseo con el porta-suero (css, suero-pasea: 12 s; camina del 12 al 42 % y del 56 al 86 %): en qué parte
// del ciclo va (0,9 s) y con cuánta fuerza
function pasos(h) {
  h.paseo ||= h.inclina?.getAnimations().find((a) => a.animationName === 'suero-pasea');
  if (!h.paseo) return { t: 0, w: 0 };
  const u = (h.paseo.currentTime % 12000) / 12000,
    de = u < 0.5 ? 0.12 : 0.56,
    w = Math.max(0, Math.min(1, (u - de) / 0.02, (de + 0.3 - u) / 0.02));
  return { t: (((u - de) * 12) / 0.9 + 100) % 1, w: w * w * (3 - 2 * w) };
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mezcla = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);

// Pone a Hemi como va en el segundo t de su partitura
function moverHemi(h, t) {
  const c = (n, dt = 0) => h.curvas[n](t - dt)[0];
  const respira = Math.sin((t * 2 * Math.PI) / 3.1);
  const y = c('y') - respira * 0.9,
    x = c('x'),
    r = c('r'),
    s = c('s') + respira * 0.007;
  const vy = (c('y') - c('y', 0.06)) / 0.06, // unidades por segundo; negativo, sube
    vr = (c('r', 0.05) - c('r', 0.15)) / 0.1;

  // Cuerpo: gira y se aplasta desde abajo del centro
  const [px, py] = [118, 150],
    cos = Math.cos(r * RAD),
    sen = Math.sin(r * RAD),
    [ex, ey] = [1 + s, 1 - s];
  const m = [cos * ex, sen * ex, -sen * ey, cos * ey];
  m.push(px + x - m[0] * px - m[2] * py, py + y - m[1] * px - m[3] * py);
  const mover = (p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  h.todo.style.transform = `matrix(${m.map((v) => v.toFixed(4)).join(',')})`;

  // Piernas: van en coordenadas del piso, así que se deshace la transformación del cuerpo
  const aire = h.volando ? 1 : c('aire'),
    sube = c('pies');
  if (h.piernas || !h.corre) {
    const det = m[0] * m[3] - m[1] * m[2],
      inv = [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det],
      baja = h.piernas ? 0 : sube;
    inv.push(-(inv[0] * m[4] + inv[2] * (m[5] - baja)), -(inv[1] * m[4] + inv[3] * (m[5] - baja)));
    h.grupoPiernas.style.transform = `matrix(${inv.map((v) => v.toFixed(4)).join(',')})`;
  }
  const andar = pasos(h);
  if (h.piernas) {
    const pata = c('pata'),
      punta = c('punta');
    ['i', 'd'].forEach((lado, n) => {
      const [c0, k0, t0] = h.piso[lado],
        z = h.piso.zapatos[n];
      // de frente con el porta-suero: levanta un pie y luego el otro
      const paso = andar.w * Math.max(0, Math.sin(2 * Math.PI * (andar.t + n / 2)));
      const cadera = mover(c0),
        tobillo = [t0[0] + (n ? 5 : -5) * paso, t0[1] + sube - 11 * paso];
      const signo =
        Math.sign((t0[0] - c0[0]) * (k0[1] - c0[1]) - (t0[1] - c0[1]) * (k0[0] - c0[0])) || (n ? -1 : 1);
      let ps = [cadera, doblar(cadera, tobillo, dist(c0, k0), dist(k0, t0), signo), tobillo],
        zapato = [
          z[0] + (n ? 5 : -5) * paso,
          z[1] + sube - 11 * paso,
          z[2] + (n ? -punta : 0) + (n ? 16 : -16) * paso,
        ];
      if (aire > 0) {
        const ang = (n ? -pata : pata) * RAD,
          base = h.aire[lado][0];
        const gira = ([a, b]) =>
          mover([
            base[0] + (a - base[0]) * Math.cos(ang) - (b - base[1]) * Math.sin(ang),
            base[1] + (a - base[0]) * Math.sin(ang) + (b - base[1]) * Math.cos(ang),
          ]);
        const za = h.aire.zapatos[n];
        ps = ps.map((q, i) => mezcla(q, gira(h.aire[lado][i]), aire));
        // si en el aire apunta hacia el otro lado, el zapato gira hasta quedar igual (180° − giro)
        zapato = mezcla(zapato, [...gira(za), za[2] + r + ang / RAD], aire);
      }
      const d = trazoPierna(ps);
      h.piernas[n].forEach((e) => e.setAttribute('d', d));
      const dir = aire > 0.5 ? h.aire.zapatos[n][3] : z[3];
      const pie = enPie(...zapato, dir);
      for (let i = n; i < h.pies.length; i += 2) h.pies[i].setAttribute('transform', pie);
    });
  }
  h.zancadas.forEach((g, n) => {
    const z = zancada((andar.t + (n ? 0 : 0.5)) % 1, andar.w),
      d = trazoPierna(z.ps);
    g.trazos.forEach((e) => e.setAttribute('d', d));
    g.pie.setAttribute('transform', enPie(...z.zapato));
  });
  if (h.perfil)
    h.perfil.style.transform = `translateY(${(1.6 * andar.w * Math.cos(4 * Math.PI * andar.t)).toFixed(2)}px)`;
  const alto = Math.max(0, -c('pies')) / 21;
  h.sombra.style.transform = `translate(${118 + x * 0.5}px,218px) scale(${1 - alto * 0.3 + Math.max(0, y) * 0.004}) translate(-118px,-218px)`;
  h.sombra.style.opacity = 1 - alto * 0.45;

  // Brazos: el codo va a tiempo, la muñeca llega 0,05 s después y la mano se queda atrás al barrer
  for (const b of h.brazos) {
    const v = b.curva(t),
      w = b.curva(t - 0.05),
      z = b.curva(t - 0.13);
    const peso = limita(vy * 0.07, 9) * (b.izq ? 1 : -1); // al subir el cuerpo, los brazos pesan
    const punto = (q, i, extra) => {
      const a = (q[i] + extra) * RAD;
      return [v[0] + Math.cos(a) * q[i + 1], v[1] + Math.sin(a) * q[i + 1]];
    };
    const ps = [[v[0], v[1]], punto(v, 2, peso * 0.3), punto(v, 4, peso * 0.7), punto(w, 6, peso)];
    const giro = giroMano(ps[2], ps[3]) + v[8] + limita((z[6] - w[6]) * 0.7, 30);
    trazosExtremidad(ps, 6.4).forEach((d, i) => b.trazos[i].setAttribute('d', d));
    if (b.manga) {
      if (b.manga.dataset.largo)
        trazosManga(ps, +b.manga.dataset.largo).forEach((d, i) => b.manga.children[i].setAttribute('d', d));
      else b.manga.setAttribute('transform', giroManga(ps));
    }
    const [mx, my] = b.muneca;
    b.mano.setAttribute(
      'transform',
      `translate(${ps[3][0].toFixed(2)} ${ps[3][1].toFixed(2)}) rotate(${(giro - b.giro0).toFixed(2)}) translate(${-mx} ${-my})`,
    );
    if (b.guantes) {
      const u = ((t % h.part.dur) + h.part.dur) % h.part.dur,
        tipo = b.guantes.findLast(([desde]) => desde <= u)[1];
      b.propios.forEach((e) => (e.style.display = tipo === 'R' ? '' : 'none'));
      for (const id in b.otros) b.otros[id].style.display = id === tipo ? '' : 'none';
    }
  }

  // Lo que sigue al cuerpo con retraso
  if (h.mochila)
    h.mochila.style.transform = `translate(180px,108px) rotate(${limita(vy * 0.05 - vr * 0.05, 7).toFixed(2)}deg) translate(-180px,-108px)`;
  if (h.cabeza) h.cabeza.style.transform = `translateY(${limita(-vy * 0.03, 3).toFixed(2)}px)`;
  h.cejas.forEach((e) => (e.style.transform = `translateY(${c('cejas').toFixed(2)}px)`));
  if (h.boca) {
    const abre = c('boca'),
      u = ((t % h.part.dur) + h.part.dur) % h.part.dur,
      calla = h.cerrada && u >= h.part.cerrada[0] && u < h.part.cerrada[1];
    if (h.cerrada && calla !== h.calla) {
      h.calla = calla;
      for (const e of h.boca.children) e.style.display = (e === h.cerrada) === calla ? '' : 'none';
    }
    h.boca.style.transform = calla
      ? ''
      : `translate(118px,112px) scale(${(1 + (1 - abre) * 0.25).toFixed(3)},${abre.toFixed(3)}) translate(-118px,-112px)`;
  }
}

// ---------- Reloj ----------
// Un solo reloj para todos los Hemis a la vista; se detiene cuando no queda ninguno.
(() => {
  const hemis = new Map(); // svg → { h, desde, visible }
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  let corriendo = 0;
  const visibles = new IntersectionObserver((es) =>
    es.forEach((e) => {
      const x = hemis.get(e.target);
      if (x) x.visible = e.isIntersecting;
    }),
  );
  const cuadro = (ahora) => {
    let quedan = false;
    for (const [svg, x] of hemis)
      if (!svg.isConnected) {
        hemis.delete(svg);
        visibles.unobserve(svg);
      } else if (svg.classList.contains('vivo')) {
        quedan = true;
        if (x.visible) moverHemi(x.h, (ahora - x.desde) / 1000 + (x.h.part.inicio || 0));
      }
    corriendo = quedan && !calma.matches ? requestAnimationFrame(cuadro) : 0;
  };
  const buscar = () => {
    if (calma.matches) return;
    let hay = false;
    for (const svg of document.querySelectorAll('svg.mascot.vivo:not([class*="anim-"])')) {
      if (!hemis.has(svg)) {
        if (svg.querySelector('.botas-charco')) continue;
        svg.classList.add('fluido');
        hemis.set(svg, { h: armarHemi(svg), desde: performance.now(), visible: true });
        visibles.observe(svg);
      }
      hay = true;
    }
    if (hay && !corriendo) corriendo = requestAnimationFrame(cuadro);
  };
  new MutationObserver(buscar).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
  calma.addEventListener('change', buscar);
})();
