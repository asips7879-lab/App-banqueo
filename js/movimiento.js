// Movimiento de Hemi: dobla brazos y piernas y mueve cuerpo y cara cuadro a cuadro, con los tiempos medidos en los
// videos de Jorge (saludo, salto y celebración). El dibujo es el de js/mascota.js; aquí solo cambian sus trazos.
//
// Para que se vea fluido: 1) las curvas entre poses no frenan en cada una (pista); 2) la muñeca y la mano llegan un
// poco después que el codo; 3) los pies quedan en el piso y la rodilla cede cuando el cuerpo baja; 4) la mochila y lo
// de la cabeza siguen al cuerpo con retraso.
// Solo mueve a Hemi con la clase «vivo», a la vista y sin «reducir movimiento». Es el estilo de todos los accesorios: una
// pose nueva (`anim-…` en POSE_TIENDA) lleva aquí su partitura en POSES_FLUIDAS; en css/estilos.css van solo los efectos.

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
  // pulseras de hierro: las muñecas delante para mirarlas y los puños abajo, juntando fuerza
  miraMunecas: enLosDos([
    [54, 124],
    [22, 150],
    [38, 122],
  ]),
  cargaPoder: enLosDos([
    [54, 124],
    [18, 134],
    [32, 162],
  ]),
  cirujano: { i: BRAZOS.cirujano.i, d: BRAZOS.cirujano.d },
  // aureola: las manos abiertas frente al pecho, a punto de juntarse
  casiJuntas: {
    i: [
      [55, 122],
      [30, 148],
      [56, 166],
      [86, 158],
    ],
    d: [
      [181, 122],
      [206, 148],
      [170, 166],
      [140, 158],
    ],
    giro: -60,
  },
  // traje EPP: la palma de un borde al otro del visor, por arriba y de vuelta por abajo
  visorMedio: {
    i: [
      [55, 126],
      [-2, 172],
      [8, 118],
      [88, 100],
    ],
    giro: -24,
  },
  visorDerecha: {
    i: [
      [55, 126],
      [-4, 184],
      [18, 116],
      [126, 106],
    ],
    giro: 0,
  },
  visorAbajo: {
    i: [
      [55, 126],
      [-8, 190],
      [4, 112],
      [122, 124],
    ],
    giro: 0,
  },
  visorMedioAbajo: {
    i: [
      [55, 126],
      [-6, 180],
      [4, 112],
      [90, 122],
    ],
    giro: -24,
  },
  visorVuelta: {
    i: [
      [55, 126],
      [-6, 166],
      [0, 112],
      [66, 118],
    ],
    giro: -50,
  },
  // N95: la agarra por el borde y la jala hacia afuera
  n95Agarra: {
    i: [
      [55, 121],
      [30, 152],
      [66, 146],
    ],
  },
  n95Jala: {
    i: [
      [55, 121],
      [26, 146],
      [44, 136],
    ],
  },
  // martillazo en la rodilla: por fuera, cayendo y golpe
  diplomaSube: {
    i: [
      [55, 121],
      [40, 132],
      [28, 98],
    ],
  },
  diplomaAlto: {
    i: [
      [55, 121],
      [30, 112],
      [23, 66],
    ],
  },
  bisturiGira: {
    i: [
      [55, 122],
      [34, 138],
      [14, 112],
    ],
  },
  bisturiAlto: {
    i: [
      [55, 121],
      [34, 110],
      [21, 70],
    ],
  },
  martilloFuera: {
    i: [
      [55, 122],
      [46, 130],
      [22, 126],
    ],
  },
  martilloCae: {
    i: [
      [55, 122],
      [20, 116],
      [22, 140],
    ],
  },
  martillazo: {
    i: [
      [55, 122],
      [20, 116],
      [35, 130],
    ],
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
// punta: levanta la punta del pie derecho; i, d: [segundo, pose, giro del brazo], donde 'R' es la pose del dibujo y
// admite además [corre x, corre y, giro de la mano];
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
// Saltitos en cada [segundo, altura], agachándose antes y al caer (al menos 0,5 s entre uno y otro)
// prettier-ignore
const brincos = (saltos) => ({
  y: [[0, 0], ...saltos.flatMap(([t, h]) => desde(t, [[-0.24, 4], [0, -h], [0.24, 4]])), [red2(saltos.at(-1)[0] + 0.55), 0]],
  s: [[0, 0], ...saltos.flatMap(([t]) => desde(t, [[-0.24, 0.03], [0, -0.02], [0.24, 0.03]])), [red2(saltos.at(-1)[0] + 0.55), 0]],
  pies: saltos.flatMap(([t, h]) => desde(t, [[-0.17, 0], [0, -h], [0.17, 0]])),
});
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
    pausa: 4.4, // quieto, con la boca cerrada: ahí cabe un suspiro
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
// Al caminar por su cuarto (js/paseo.js), de frente: los brazos cuelgan y se balancean con los pasos
PARTITURAS.paseo = {
  dur: 4.4,
  y: [[0, 0]],
  i: [[0, 'abajo']],
  d: PARTITURAS.suero.d,
  paseo: true,
};
PARTITURAS.feliz = { ...PARTITURAS.sonriente, cerrada: null };

// Ambo de sala de operaciones: estira un guante de látex, lo suelta (¡plac!), hace lo mismo con el otro y queda con las
// manos arriba, como cirujano. reposo: de dónde salen y adónde vuelven los brazos
// prettier-ignore
const ponerseGuantes = (dur, reposo) => ({
  dur,
  y: [[0, 0], [0.5, -2], [1.05, 2.4], [1.24, -3.4], [1.5, 0], [2.05, 2.4], [2.24, -3.4], [2.6, -1.6], [3.2, -2.4], [dur - 0.2, 0]],
  r: [[0, -4], [0.5, 0], [1.05, -4], [1.24, 2], [1.5, 1], [2.05, 4], [2.24, -2], [2.8, 0], [dur, -4]],
  i: [[0, reposo], [0.45, 'cirujano', -3], [0.7, 'cirujano'], [1.1, 'cirujano', 9], [1.24, 'cirujano', -7], [1.5, 'cirujano'], [2.4, 'cirujano', 2], [2.9, 'cirujano', -4],
    [dur - 0.75, 'cirujano'], [dur - 0.1, reposo]],
  d: [[0, reposo], [0.45, 'cirujano', 3], [1.5, 'cirujano'], [1.7, 'cirujano'], [2.1, 'cirujano', -9], [2.24, 'cirujano', 7], [2.5, 'cirujano'], [2.9, 'cirujano', 4],
    [dur - 0.75, 'cirujano'], [dur - 0.1, reposo]],
  gi: [[0, 'blanca'], [0.65, 'estira'], [1.2, 'plac'], [1.6, 'abierta'], [dur - 0.4, reposo === 'R' ? 'R' : 'blanca']],
  gd: [[0, 'blanca'], [1.65, 'estira'], [2.2, 'plac'], [2.6, 'abierta'], [dur - 0.4, reposo === 'R' ? 'R' : 'blanca']],
  cejas: [[0, 0], [1.05, 1.4], [1.24, -3.4], [1.6, 0], [2.05, 1.4], [2.24, -3.4], [2.9, -2], [dur - 0.2, 0]],
});
PARTITURAS.guantes = { ...ponerseGuantes(4, 'R'), vueltas: 1 }; // en la primera pregunta
const SUELTO = [
  [0, 'R', -3],
  [0.5, 'R', 4],
];
const alCompas = (dur, claves = SUELTO) => claves.map(([t, ...v]) => [red2(t * dur), ...v]);
// N95 de batalla: la agarra, se la quita y queda colgando; la marca se borra a los 5 s. repite (la tienda): se la vuelve a
// poner. quita: 0, en la cara; 1, en la mano. cuelga: cuánto se mece
// prettier-ignore
const quitarseN95 = (dur, repite) => ({
  dur,
  tienda: true, // usa la mano que la sostiene
  y: [[0, 0], [0.5, 0.6], [0.98, 2], [1.25, -3.5], [1.7, 0], [2.2, 1.6], [2.8, -2], [3.6, 1], [4.6, -1.2], [dur - 0.4, 0]],
  r: [[0, 0], [0.78, -2], [0.98, -3], [1.28, 4], [1.8, 1], [2.8, -1], [3.8, 1.4], [4.8, -1], [dur - 0.4, 0]],
  i: [[0, 'abajo'], [0.4, 'abajo', 4], [0.78, 'n95Agarra'], [0.98, 'n95Agarra', -3], [1.18, 'n95Jala', 4], [1.5, 'R', -8], [1.75, 'R', 5], [2, 'R'], [3.2, 'R', 4], [4.4, 'R', -2], [5.6, 'R', 3],
    ...(repite ? [[6.5, 'R', -3], [6.85, 'n95Jala'], [7.1, 'n95Agarra'], [7.35, 'n95Agarra', -2], [7.7, 'abajo']] : [[dur - 0.001, 'R']])],
  d: alCompas(dur),
  gi: [[0, 'abierta'], [0.6, 'pinza'], [1.3, 'R'], ...(repite ? [[6.7, 'pinza'], [7.5, 'abierta']] : [])],
  quita: [[0, 0], [0.98, 0], [1.3, 1], ...(repite ? [[6.7, 1], [7.2, 0]] : [[dur - 0.001, 1]])],
  cuelga: [[1.3, -28], [1.62, 14], [2.05, -10], [2.5, 6], [3, -4], [3.7, 3], [4.6, -2.4], [5.6, 2.4], ...(repite ? [[6.4, -14]] : [[6.2, 0], [dur - 0.001, 0]])],
  marca: [[0, 0], [0.97, 0], [0.98, 1], [5, 1], [6.1, 0]],
  cejas: [[0, 0], [0.78, 1.6], [0.98, 2], [1.3, -4], [2, -2], [2.8, -3], [4, -1], [dur - 0.4, 0]],
  boca: [[0, 1], [1, 0.8], [1.35, 1.2], [2.2, 0.9], [2.9, 1.12], [4, 1]],
});
PARTITURAS.n95 = { ...quitarseN95(6.6), vueltas: 1 }; // al terminar un examen
// Bisturí dorado: lo mira, dos vueltas entre los dedos y arriba. bisturi: giro en la mano (al final vuelve a 0 sin
// desenrollarse)
// prettier-ignore
const sacarBisturi = {
  dur: 4.4,
  tienda: true, // usa la mano que lo sostiene
  y: [[0, 0], [0.8, 1.6], [1.8, 2.8], [2.15, -4], [2.8, -3], [3.8, 0.8]],
  r: [[0, 0], [0.8, -3], [1.8, -2.4], [2.2, 3], [3.1, 2], [3.9, 0]],
  s: [[0, 0], [1.8, 0.02], [2.15, -0.025], [2.8, 0], [3.8, 0.006]],
  i: [[0, 'R'], [0.6, 'R', 3], [0.95, 'bisturiGira'], [1.4, 'bisturiGira', 3], [1.8, 'bisturiGira', -4], [2.2, 'bisturiAlto', 3], [2.5, 'bisturiAlto'], [3.3, 'bisturiAlto', 2], [3.9, 'R', -3]],
  d: alCompas(4.4),
  bisturi: [[0, 0], [0.9, 0], [1, -40], [1.8, -700], [2.1, -728], [2.4, -744], [3.3, -744], [3.9, -720], [4.398, -720], [4.399, 0]],
  cejas: [[0, 0], [0.8, 2], [1.8, 1.4], [2.2, -4], [3.3, -3], [4, 0]],
  boca: [[0, 1], [2.1, 0.8], [2.5, 1.12], [3.3, 1.05], [4, 1]],
};
PARTITURAS.bisturi = { ...sacarBisturi, vueltas: 1 }; // al acertar una difícil
// Escudo anti-preguntas trampa: espera la X, el golpe lo empuja a los 0,9 s y se recompone (la X y la cara: css, .visor-rebota)
// prettier-ignore
PARTITURAS.visor = {
  dur: 3,
  vueltas: 1, // al fallar una pregunta; en la tienda, sin parar
  y: [[0, 0], [0.8, 0.6], [0.98, -2.4], [1.25, 1.2], [1.7, 0]],
  x: [[0, 0], [0.78, 0], [0.98, 6], [1.22, -2], [1.5, 0]],
  r: [[0, 0], [0.78, -1.5], [0.98, 7], [1.24, -3], [1.52, 1.2], [1.85, 0]],
  i: [[0, 'R'], [0.9, 'R'], [1.02, 'R', -8], [1.3, 'R', 4], [1.7, 'R']],
  d: [[0, 'R'], [0.9, 'R'], [1.02, 'R', 8], [1.3, 'R', -4], [1.7, 'R']],
  cejas: [[0, 0], [0.8, -2.5], [1, -1], [1.4, 0]],
};
// Bigote de morsa sabia: le agrega a una partitura un suspiro (toma aire, sopla, se desinfla), en su `pausa` o al final.
// Las cortas dan dos vueltas antes, para que no suspire tan seguido. bigote: 0, caído; 1, levantado por el viento
const SUSPIRO = 3.2;
// prettier-ignore
const SUSPIRA = {
  y: [[0.8, -4], [1.15, 2], [1.9, 5], [2.7, 0.5]],
  x: [[0.8, 1], [1.9, -1.5]],
  r: [[0.8, 2.4], [1.2, -1.5], [1.9, -2.6], [2.7, 0]],
  s: [[0.8, -0.03], [1.15, 0.012], [1.9, 0.035], [2.7, 0]],
  cejas: [[0.8, -3.5], [1.3, 0.5], [2, 1.6], [2.7, 0]],
  bigote: [[0.3, 0], [0.85, -0.12], [0.96, -0.1], [1.2, 1], [1.3, 0.92], [1.42, 1.05], [1.54, 0.93], [1.66, 1.05], [1.78, 0.94], [1.93, 1], [2.3, 0],
    [2.42, -0.14], [2.65, 0.05], [2.9, 0]],
};
const BRAZOS_SUSPIRA = [
  [0.8, 8],
  [1.9, -6],
  [2.8, 0],
];
function conSuspiro(p) {
  const vueltas = p.pausa || p.dur > 8 ? 1 : 2,
    dur = p.dur * vueltas,
    t0 = p.pausa ?? dur;
  const con = (claves, suyas = []) => {
    const todas = Array.from({ length: vueltas }, (_, i) => desde(i * p.dur, claves)).flat(),
      antes = todas.filter(([t]) => t < t0),
      reposo = (p.pausa ? antes.at(-1) || todas.at(-1) : claves[0]).slice(1); // como está al empezar; el suspiro se suma a eso
    const suma = ([t, mas]) =>
      typeof reposo[0] === 'string'
        ? [red2(t0 + t), reposo[0], (reposo[1] || 0) + mas, ...reposo.slice(2)]
        : [red2(t0 + t), reposo[0] + mas];
    return [
      ...antes,
      [t0, ...reposo],
      ...suyas.map(suma),
      ...(p.pausa
        ? [
            [red2(t0 + SUSPIRO), ...reposo],
            ...desde(
              SUSPIRO,
              todas.filter(([t]) => t > t0),
            ),
          ]
        : []),
    ];
  };
  const nueva = { ...p, dur: dur + SUSPIRO, suspiro: t0 };
  for (const n in p) if (Array.isArray(p[n]?.[0])) nueva[n] = con(p[n]);
  for (const n in SUSPIRA) nueva[n] = con(p[n]?.length ? p[n] : [[0, 0]], SUSPIRA[n]);
  for (const n of ['i', 'd']) if (p[n]) nueva[n] = con(p[n], BRAZOS_SUSPIRA);
  if (p.cerrada) nueva.cerrada = p.cerrada.map((t) => (t > t0 ? t + SUSPIRO : t));
  nueva.inicio = p.pausa ? p.inicio + SUSPIRO : p.dur * (vueltas - 1);
  return nueva;
}
// Diploma: lo mira, lo levanta, lo abre, lo muestra con el pecho inflado y lo enrolla. diploma: se suelta el lazo (0 a 1), el
// rollo se pone de lado (a 2), baja el rodillo (a 3) y cae el sello (a 4)
// prettier-ignore
const abrirDiploma = {
  dur: 5.6,
  tienda: true, // usa la mano que lo sostiene
  y: [[0, 0], [0.7, -1.6], [1.3, 1.6], [1.8, -2], [2.5, 0], [2.95, -4], [3.7, -3.4], [4.4, -2.6], [5, 1]],
  x: [[0, 0], [0.9, 0], [1.5, 7], [4.6, 7], [5.2, 0]],
  r: [[0, 0], [0.7, -3], [1.3, -2], [1.9, 2], [2.95, 4], [3.7, 3], [4.4, 3.4], [5.1, 0]],
  s: [[0, 0], [1.3, 0.016], [1.8, -0.01], [2.6, 0], [2.95, -0.024], [3.7, -0.02], [4.4, -0.02], [5.1, 0.006]],
  i: [[0, 'R'], [0.6, 'R', 4], [1.05, 'R', 2], [1.45, 'diplomaSube', 14], [1.8, 'diplomaAlto', 4], [2.5, 'diplomaAlto', 1], [2.95, 'diplomaAlto', -2], [3.7, 'diplomaAlto', 1], [4.5, 'diplomaAlto'], [4.95, 'diplomaSube', 12], [5.35, 'R', 2]],
  d: alCompas(5.6),
  diploma: [[0, 0], [0.9, 0], [1.3, 1], [1.8, 2], [2.5, 3], [2.65, 3], [2.95, 4], [4.4, 4], [4.6, 3], [5, 2], [5.25, 1], [5.5, 0]],
  cejas: [[0, -1], [0.7, -4], [1.3, -2], [2.5, -1], [2.95, -4], [3.8, -3], [4.6, 0]],
  boca: [[0, 1], [0.7, 1.1], [2.5, 0.95], [2.95, 1.16], [3.7, 1.06], [4.6, 1]],
};
PARTITURAS.diploma = { ...abrirDiploma, vueltas: 1 }; // en los resultados, con 14 o más
// Accesorios con su propia secuencia
// prettier-ignore
Object.assign(PARTITURAS, {
  // Toma impulso, se golpea la rodilla y la pierna patea (8 s, con la estrella y las chispas del css)
  martillo: {
    ...PARTITURAS.calma,
    dur: 8,
    y: [[0, 0], [1.2, -2], [1.62, 3], [2, 2], [2.2, -2.4], [2.9, -1], [4.4, 1.6], [6.2, -1.6]],
    r: [[0, 0], [1.2, 4], [1.62, -4], [2, -3.4], [2.3, 3], [3, 1], [4.8, -2], [6.6, 2]],
    i: [[0, 'R'], [0.5, 'R'], [0.95, 'R', 13], [1.1, 'R', 10], [1.34, 'martilloFuera'], [1.52, 'martilloCae'], [1.63, 'martillazo'], [1.74, 'martillazo', -3],
      [1.98, 'martillazo'], [2.12, 'martilloCae'], [2.3, 'martilloFuera'], [2.62, 'R', 4], [3, 'R', -2], [4.8, 'R', 3], [6.6, 'R', -2]],
    d: alCompas(8),
    patea: [[1.64, 0], [1.9, 1], [2.1, 0.8], [2.35, 1], [2.9, 0]],
    cejas: [[0, 0], [1.2, -2], [1.66, 1.6], [2.2, -3.6], [3, -1], [3.6, 0]],
    boca: [[0, 1], [1.2, 0.8], [1.7, 1.15], [2.6, 1.1], [3.4, 1]],
  },
  // Pasea la luz de un lado a otro y se detiene a alumbrarse los ojos (9 s: css, .linterna-apunta)
  linterna: {
    ...PARTITURAS.calma,
    dur: 9,
    y: [[0, 0], [1.4, -1.6], [2.8, 1.4], [4, 0], [6.7, 0], [7.8, -1.6]],
    r: [[0, 0], [0.54, 2], [1.08, -2], [1.62, 2], [2.16, -2], [3, 0], [6.7, 0], [7.8, 1.6]],
    i: [[0, 'R'], [0.54, 'R', 9], [1.08, 'R', -6], [1.62, 'R', 9], [2.16, 'R', -6], [2.7, 'R'], [6.7, 'R'], [7.8, 'R', 3]],
    d: alCompas(9),
  },
  // Botas de jebe: dos saltos en el charco; el segundo, más alto (3,6 s, con el chapuzón del css)
  charco: {
    dur: 3.6,
    vueltas: 2, // en los resultados; en la tienda, sin parar
    y: [[0, 0], [0.25, 8], [0.42, 0], [0.65, -17], [0.88, 0], [1.04, 10], [1.26, 4], [1.46, 10], [1.6, -8], [1.8, -25], [2, -8], [2.12, 4], [2.22, 13], [2.5, 3], [2.8, -1], [3.2, 0]],
    r: [[0, 0], [0.25, 2], [0.65, -5], [1.04, 1], [1.46, -2], [1.8, 6], [2.22, 0], [2.8, 0]],
    s: [[0, 0], [0.25, 0.035], [0.5, -0.025], [0.65, 0], [0.86, -0.02], [1.04, 0.045], [1.26, 0], [1.46, 0.04], [1.62, -0.03], [1.8, 0], [2.02, -0.02], [2.2, 0.055], [2.5, -0.01], [2.8, 0]],
    pies: [[0.4, 0], [0.65, -15], [0.9, 0], [1.52, 0], [1.8, -22], [2.08, 0]],
    aire: [[0.4, 0], [0.65, 0.5], [0.9, 0], [1.52, 0], [1.8, 0.8], [2.08, 0]],
    i: [[0, 'R'], [0.25, 'R', -14], [0.65, 'R', 10], [1.04, 'R', -12], [1.46, 'R', -14], [1.8, 'R', 13], [2.22, 'R', -13], [2.6, 'R', 4], [3, 'R']],
    d: [[0, 'R'], [0.25, 'R', 8], [0.65, 'R', -24], [1.04, 'R', 6], [1.46, 'R', 8], [1.8, 'R', -34], [2.22, 'R', 8], [2.6, 'R', -4], [3, 'R']],
    cejas: [[0, 0], [0.25, 1.5], [0.65, -4], [1.46, 1], [1.8, -4.5], [2.3, -1], [3, 0]],
    boca: [[0, 1], [0.25, 0.8], [0.65, 1.2], [1.04, 0.85], [1.8, 1.25], [2.22, 0.85], [2.8, 1]],
  },
});
// Zapatos de graduación: tap-tap con la derecha y tap-tap con la izquierda. Los pies van aparte (golpeDe), para que también
// zapatee con el terno, que mueve los brazos a su modo
// prettier-ignore
PARTITURAS.zapateo = {
  dur: 2.4,
  y: [[0, 0], [0.24, -2], [0.4, 1.6], [0.56, -1.6], [0.72, 2], [1.2, 0], [1.44, -2], [1.6, 1.6], [1.76, -1.6], [1.92, 2]],
  x: [[0, 0], [0.3, -4], [0.72, -4], [1.2, 0], [1.5, 4], [1.92, 4]],
  r: [[0, 0], [0.3, -4], [0.72, -3], [1.2, 0], [1.5, 4], [1.92, 3]],
  i: [[0, 'R'], [0.24, 'R', 6], [0.4, 'R', -5], [0.56, 'R', 6], [0.72, 'R', -5], [1.44, 'R', 10], [1.6, 'R', 1], [1.76, 'R', 10], [1.92, 'R', 1]],
  d: [[0, 'R'], [0.24, 'R', -10], [0.4, 'R', -1], [0.56, 'R', -10], [0.72, 'R', -1], [1.44, 'R', -6], [1.6, 'R', 5], [1.76, 'R', -6], [1.92, 'R', 5]],
  cejas: [[0, 0], [0.24, -3], [0.72, 0], [1.44, -3], [1.92, 0]],
  boca: [[0, 1], [0.4, 1.12], [0.9, 0.95], [1.6, 1.12], [2.1, 0.95]],
};
// Cuánto levanta la punta (0 a 1) y cuánto se ven las rayitas del golpe, para el pie derecho; el izquierdo, media vuelta después
const PUNTA_TAP = pista(
  [
    [0, 0],
    [0.24, 1],
    [0.4, 0],
    [0.56, 1],
    [0.72, 0],
  ],
  2.4,
);
const RAYAS_TAP = pista(
  [
    [0.37, 0],
    [0.43, 1],
    [0.52, 0],
    [0.69, 0],
    [0.75, 1],
    [1, 0],
  ],
  2.4,
);
// Poses de la tienda (clase anim-…). paso: camina en el sitio, trote: corre; los dos, segundos por ciclo
// prettier-ignore
const POSES_FLUIDAS = {
  guantes: ponerseGuantes(5, 'abajo'),
  n95: quitarseN95(8, true),
  bisturi: sacarBisturi,
  diploma: abrirDiploma,
  visor: PARTITURAS.visor,
  // Patines: en la tienda patina en su sitio; en el cuarto de Inicio hace `entrada`: cruza (cruzar), vuelve, frena y saluda.
  // patina y frena: cuánto llevan las piernas de cada cosa (EMPUJE)
  patina: {
    dur: 2.2,
    y: [[0, 2], [0.55, -1], [1.1, 2], [1.65, -1]],
    r: [[0, -8], [1.1, -11]],
    i: [[0, 'afuera', 12], [1.1, 'afuera', -14]],
    d: [[0, 'afuera', 14], [1.1, 'afuera', -12]],
    patina: [[0, 1]],
    estela: [[0, 1]],
    entrada: {
      dur: 4.6,
      hasta: 4,
      cruza: true,
      y: [[0, 2], [0.27, -1], [0.55, 2], [0.82, -1], [1.1, 2], [1.37, -1], [1.65, 2], [1.92, -1], [2.3, 1], [2.7, 3], [3.1, 1], [3.45, -2], [3.8, 0], [4, 0]],
      r: [[0, -9], [2, -10], [2.3, -4], [2.65, 10], [3, 7], [3.35, -4], [3.7, 0], [4, 0]],
      i: [[0, 'afuera', 12], [0.55, 'afuera', -14], [1.1, 'afuera', 12], [1.65, 'afuera', -14], [2.3, 'afuera', 4], [2.65, 'afuera', -22], [3.1, 'afuera', 10], [3.7, 'R'], [4, 'R']],
      d: [[0, 'afuera', 14], [0.55, 'afuera', -12], [1.1, 'afuera', 14], [1.65, 'afuera', -12], [2.3, 'afuera'], [2.65, 'afuera', 20], [3.1, 'afuera', -10], [3.7, 'R'], [4, 'R']],
      cejas: [[0, 0], [2.6, -3], [3.4, 0], [4, 0]],
      patina: [[0, 1], [2.2, 1], [2.6, 0], [4, 0]],
      frena: [[0, 0], [2.25, 0], [2.6, 1], [3.05, 1], [3.4, 0], [4, 0]],
      estela: [[0, 1], [2.1, 1], [2.6, 0], [4, 0]],
    },
  },
  // se inclina a mirar por el monóculo mientras el ojo crece (css, la misma vuelta)
  monoculo: {
    dur: 5,
    y: [[0, 0], [0.5, -2], [0.9, 2.4], [3.8, 2], [4.4, 0]],
    x: [[0, 0], [0.5, -1], [0.95, 3], [3.8, 3], [4.4, 0]],
    r: [[0, -1], [0.5, -3], [0.95, 4], [2.4, 3], [3.8, 4.4], [4.4, -1]],
    i: [[0, 'R'], [0.95, 'R', 4], [3.8, 'R', 2], [4.4, 'R', -2]],
    d: [[0, 'R'], [0.95, 'R', -5], [2.6, 'R', 3], [4.4, 'R']],
  },
  suspiro: conSuspiro({ dur: 2, pausa: 0.8, inicio: 0, i: [[0, 'R']], d: [[0, 'R']] }),
  piensa: PARTITURAS.pensando,
  porra: PARTITURAS.celebrando,
  charco: PARTITURAS.charco,
  zapateo: PARTITURAS.zapateo,
  senala: {
    dur: 3.4,
    y: [[0, 0], [0.4, 2.5], [0.7, -2.5], [1, 1], [1.3, -2.5], [1.8, 0], [2.6, -1]],
    r: [[0, 2], [0.4, 3], [0.7, -3], [1.3, -3.5], [2.4, 1]],
    i: alCompas(3.4),
    d: [[0, 'R', 2], [0.4, 'R', 9], [0.7, 'R', -10, 0, -4], [1, 'R', 4], [1.3, 'R', -10, 0, -4], [1.8, 'R'], [2.6, 'R', 3]],
    cejas: [[0, 0], [0.4, 1], [0.7, -3.4], [1.6, -3], [2.4, 0]],
    boca: [[0, 0.9], [0.7, 1.12], [1, 0.95], [1.3, 1.12], [2.2, 0.9]],
  },
  peina: {
    dur: 2.8,
    y: [[0, 0], [0.7, -1.6], [1.4, 1.2], [2.1, -1]],
    r: [[0, -2.5], [1.4, 2.5]],
    i: alCompas(2.8),
    d: [[0, 'R', -6], [1.1, 'R', 6, -3, 3], [1.5, 'R', 5, -3, 3]],
    cejas: [[0, 0], [1.2, -2.6], [1.8, -2.6], [2.4, 0]],
  },
  gorra: {
    dur: 3.4,
    y: [[0, 0], [1.4, -1], [1.85, 3.4], [2.3, -1.4], [2.7, 0]],
    r: [[0, 1], [1.4, 2.4], [1.85, -5.5], [2.4, 1.4]],
    i: alCompas(3.4),
    d: [[0, 'R'], [1.4, 'R', 2], [1.8, 'R', -12], [2.2, 'R', 4], [2.6, 'R']],
    cejas: [[0, 0], [1.4, 0], [1.9, -3], [2.6, 0]],
  },
  magia: {
    dur: 3.4,
    y: [[0, 0], [1, 2], [1.5, -2.4], [1.9, 2], [2.4, -1]],
    r: [[0, 1], [0.9, 3.4], [1.8, -5], [2.5, 1]],
    i: [[0, 'R'], [0.9, 'R', 12], [1.7, 'R', -9], [2.4, 'R', -3]],
    d: [[0, 'R'], [1.3, 'R', 2], [1.7, 'R', -12], [2.1, 'R', 4], [2.6, 'R']],
    cejas: [[0, 0], [1.2, 1], [1.8, -3.6], [2.6, 0]],
  },
  ajusta: {
    dur: 2.4,
    y: [[0, 0], [0.6, -1.6], [1.2, 0.6], [1.8, -1.6]],
    r: [[0, -2.2], [1.2, 2.2]],
    i: [[0, 'R', -5], [1.2, 'R', 5]],
    d: [[0, 'R', 5], [1.2, 'R', -5]],
    cejas: [[0, 0], [0.6, -2.4], [1.4, 0]],
  },
  baile: {
    dur: 1.4,
    paso: 1.4,
    x: [[0, 5], [0.7, -5]],
    y: [[0, -1], [0.35, 3], [0.7, -1], [1.05, 3]],
    r: [[0, 6], [0.7, -6]],
    s: [[0, -0.02], [0.35, 0.03], [0.7, -0.02], [1.05, 0.03]],
    i: [[0, 'R', -10], [0.7, 'R', 13]],
    d: [[0, 'R', 12], [0.7, 'R', -11]],
    boca: [[0, 1.1], [0.35, 0.9], [0.7, 1.1], [1.05, 0.9]],
    cejas: [[0, -2], [0.35, 0], [0.7, -2], [1.05, 0]],
  },
  camina: {
    dur: 1.1,
    paso: 1.1,
    x: [[0, 2], [0.55, -2]],
    y: [[0, -1.6], [0.28, 2], [0.55, -1.6], [0.83, 2]],
    r: [[0, 3], [0.55, -3]],
    i: [[0, 'R', -8], [0.55, 'R', 9]],
    d: [[0, 'R', 6], [0.55, 'R', -7]],
  },
  rock: {
    dur: 1.2,
    y: [[0, 4], [0.3, -1.6], [0.6, 4], [0.9, -1.6]],
    r: [[0, -5], [0.6, 5]],
    s: [[0, 0.025], [0.3, -0.015], [0.6, 0.025], [0.9, -0.015]],
    punta: [[0, 0], [0.3, 15], [0.6, 0], [0.9, 15]],
    i: [[0, 'R', 4], [0.3, 'R', -4], [0.6, 'R', 4], [0.9, 'R', -4]],
    d: [[0, 'R', -10], [0.3, 'R', 5], [0.6, 'R', -10], [0.9, 'R', 5]],
    boca: [[0, 1.1], [0.3, 0.9], [0.6, 1.1], [0.9, 0.9]],
    cejas: [[0, 1], [0.3, -2.4], [0.6, 1], [0.9, -2.4]],
  },
  // Saca pecho hacia un lado y hacia el otro
  presume: {
    dur: 4,
    y: [[0, 1.6], [0.9, -3], [1.7, -2], [2, 1.6], [2.9, -3], [3.7, -2]],
    r: [[0, 0], [0.9, -4], [1.6, -4], [2.9, 4], [3.6, 4]],
    x: [[0, 0], [0.9, -2.5], [1.6, -2.5], [2.9, 2.5], [3.6, 2.5]],
    s: [[0, 0.015], [0.9, -0.015], [2, 0.015], [2.9, -0.015]],
    i: [[0, 'R', 0, 0, 2], [0.9, 'R', 0, -1, -1], [2, 'R', 0, 0, 2], [2.9, 'R', 0, -1, -1]],
    d: [[0, 'R', 0, 0, 2], [0.9, 'R', 0, 1, -1], [2, 'R', 0, 0, 2], [2.9, 'R', 0, 1, -1]],
    cejas: [[0, 0], [0.9, -3], [1.6, -3], [2, 0], [2.9, -3], [3.6, -3]],
    boca: [[0, 0.9], [1, 1.08], [2, 0.9], [3, 1.08]],
  },
  // Terno de sustentación: con la otra mano en la cintura, toma la solapa, le da dos tirones (css: solapa-tira) y saca pecho
  solapa: {
    dur: 5,
    y: [[0, 1], [0.8, 0], [1.3, 1.4], [1.62, -1.6], [2, 1], [2.32, -2.6], [2.9, -3.4], [3.7, -2.8], [4.4, 1]],
    r: [[0, 0], [0.9, 2], [1.62, -1], [2, 1], [2.32, -3], [3, -4], [3.7, -3.6], [4.4, 0]],
    s: [[0, 0.01], [1.3, 0.014], [2.32, -0.014], [3.2, -0.02], [4.4, 0.01]],
    i: [[0, 'abajo'], [0.4, 'atras'], [0.95, 'R'], [1.3, 'R', 0, 0, 0], [1.62, 'R', 0, -4, 3], [2, 'R'], [2.32, 'R', 0, -5, 4], [2.75, 'R'], [3.4, 'R', 0, 0, -1], [3.8, 'atras'], [4.3, 'abajo']],
    d: [[0, 'R', 0, 0, 1.6], [2.32, 'R', 0, 1, -1], [3.2, 'R', 0, 1, -1.4], [4.4, 'R', 0, 0, 1.6]],
    gi: [[0, 'suelta'], [0.7, 'R'], [3.6, 'suelta']],
    cejas: [[0, 0], [1.3, 1], [2.32, -3.4], [3.4, -4], [4.3, 0]],
    boca: [[0, 0.9], [2, 0.85], [2.5, 1.12], [3.4, 1.12], [4.4, 0.9]],
  },
  // Traje EPP: el visor se empaña, no ve nada, lo limpia de ida por arriba y de vuelta por abajo, y sonríe (css, .epp-*: el
  // mismo reloj)
  empana: {
    dur: 6,
    y: [[0, 0], [0.9, 1.4], [1.6, 0], [2.1, 1], [3, -0.6], [3.9, 1], [4.4, -2.6], [5, -1], [5.6, 0]],
    r: [[0, 0], [0.8, -2.4], [1.5, 2], [2.1, -1.4], [3, 1.8], [3.9, -1.4], [4.5, -2], [5.4, 0]],
    s: [[0, 0], [0.9, 0.012], [1.6, 0], [2.2, 0.006], [3.9, 0.01], [4.4, -0.02], [5.2, 0]],
    i: [[0, 'abajo'], [1.35, 'abajo'], [2.12, 'R'], [2.55, 'visorMedio'], [2.95, 'visorDerecha'], [3.2, 'visorAbajo'], [3.56, 'visorMedioAbajo'], [3.95, 'visorVuelta'], [4.8, 'abajo']],
    d: [[0, 'R'], [1, 'R', -4], [2.2, 'R'], [3, 'R', -4], [4.4, 'R', -8], [5.4, 'R']],
    gi: [[0, 'suelta'], [1.7, 'R'], [4.3, 'suelta']],
    cejas: [[0, 0], [0.8, -2], [1.5, 3], [2.4, 1.5], [3.8, 0], [4.4, -3.6], [5.2, -3], [5.8, 0]],
    boca: [[0, 1], [0.8, 0.8], [1.5, 0.66], [3.6, 0.8], [4.4, 1.14], [5.2, 1.1], [5.9, 1]],
  },
  // Aura de 20/20: se transforma (secuencia de Jorge; css, .poder-*). Le sale el pelo dorado y se pone serio, con los
  // puños abajo; a los 2,2 s grita y tiembla, y a los 3,7 s, con los ojos en blanco, alza los dos puños
  veinte: {
    dur: 6.4,
    x: [[0, 0], [2.2, 0], ...Array.from({ length: 36 }, (_, n) => [red2(2.3 + n * 0.08), n % 2 ? 1 : -1]), [5.3, 0]],
    y: [[0, 0], [0.45, 2], [0.8, -4], [1.2, 0.6], [2, 5], [2.4, -6], [2.9, 0], [3.5, 4], [3.95, -7], [4.5, -2], [5.3, -2], [6, 0]],
    s: [[0, 0], [0.45, 0.02], [0.8, -0.03], [1.2, 0], [2, 0.035], [2.4, -0.035], [2.9, 0], [3.5, 0.025], [3.95, -0.035], [4.5, 0], [6, 0]],
    i: [[0, 'abajo'], [0.8, 'abajo', 8], [2, 'abajo', 5], [2.4, 'abajo', 15], [3.4, 'abajo', 11], [3.95, 'R', 5], [4.4, 'R'], [4.9, 'R', 4], [5.3, 'R'], [6, 'abajo']],
    d: [[0, 'abajo'], [0.8, 'abajo', -8], [2, 'abajo', -5], [2.4, 'abajo', -15], [3.4, 'abajo', -11], [3.95, 'R', -5], [4.4, 'R'], [4.9, 'R', -4], [5.3, 'R'], [6, 'abajo']],
    gi: [[0, 'suelta'], [0.5, 'R'], [5.8, 'suelta']],
    gd: [[0, 'suelta'], [0.5, 'R'], [5.8, 'suelta']],
  },
  // Estetoscopio dorado: toma la campana, se escucha tres latidos (css, esteto-ausculta) y la suelta
  ausculta: {
    dur: 5,
    y: [[0, 0], [1.1, 1.6], [1.5, 0.6], [2.3, 1.6], [3.1, 0.6], [3.7, 1.2], [4.4, -1.4]],
    r: [[0, 0], [1.1, 4], [3.5, 5], [4.3, -1]],
    s: [[0, 0], [1.4, 0.008], [1.5, -0.012], [1.9, 0.004], [2.3, -0.012], [2.7, 0.004], [3.1, -0.012], [3.6, 0]],
    i: [[0, 'abajo'], [0.4, 'atras'], [1, 'R'], [1.5, 'R', 0, 0, -0.6], [2.3, 'R', 0, 0, 0.4], [3.1, 'R', 0, 0, -0.6], [3.6, 'R'], [4, 'atras'], [4.5, 'abajo']],
    d: alCompas(5),
    gi: [[0, 'suelta'], [0.7, 'R'], [3.8, 'suelta']],
    cejas: [[0, 0], [1.2, -2.6], [3.4, -3.4], [4.3, 0]],
    boca: [[0, 0.95], [1.5, 0.9], [3.6, 1.1], [4.5, 1]],
  },
  gafas: {
    dur: 3.6,
    y: [[0, 0], [1.6, 1], [2.1, -2], [2.7, 0]],
    r: [[0, 1.6], [1.6, 2.4], [2.1, -3], [2.9, 0]],
    i: alCompas(3.6),
    d: [[0, 'R'], [1.6, 'R', 1], [2, 'R', -7], [2.4, 'R', 2], [2.8, 'R']],
    cejas: [[0, 0], [1.7, 0.6], [2.2, -3.4], [3, 0]],
  },
  cool: {
    dur: 4.6,
    y: [[0, 0], [1.2, -2], [2.3, 0.6], [3.4, -1.6]],
    r: [[0, -3.6], [2.3, 1.4]],
    cejas: [[0, 0], [1, 0], [1.4, -3.4], [2.4, -3], [2.9, 0]],
  },
  cirujano: {
    dur: 2,
    y: [[0, 0.8], [0.5, -1.4], [1, 0.8], [1.5, -1.4]],
    r: [[0, -2], [1, 2]],
    i: [[0, 'R', -6], [1, 'R', 6]],
    d: [[0, 'R', 6], [1, 'R', -6]],
  },
  pecho: {
    dur: 3.4,
    y: [[0, 0], [1.2, 0.6], [1.7, -2.6], [2.6, -2], [3, 0]],
    r: [[0, 1.4], [1.6, -2.4], [2.6, -2]],
    i: alCompas(3.4),
    d: [[0, 'R'], [1.4, 'R', -8], [1.65, 'R', 1], [1.95, 'R', -7], [2.2, 'R', 1], [2.6, 'R']],
    cejas: [[0, 0], [1.4, 0], [1.8, -2.8], [2.8, 0]],
  },
  escucha: {
    dur: 4.4,
    y: [[0, 0], [1.3, 1.6], [2.9, 1.2], [3.7, -1]],
    r: [[0, 0], [1.3, 5], [2.9, 5], [3.7, -1]],
    i: alCompas(4.4),
    d: [[0, 'R'], [1.5, 'R', -5], [1.8, 'R', 1], [2.2, 'R', -5], [2.6, 'R', 1], [3.6, 'R']],
    cejas: [[0, 0], [1.4, -3.4], [2.9, -3], [3.6, 0]],
  },
  bostezo: {
    dur: 5,
    y: [[0, 1], [1.9, -3.4], [2.7, -3], [3.5, 3.4], [4.3, 1.4]],
    r: [[0, 0], [1.9, -3], [2.6, 2.4], [3.6, 0]],
    s: [[0, 0.01], [1.9, -0.045], [2.7, -0.04], [3.5, 0.035], [4.3, 0.01]],
    i: [[0, 'R', -16], [1.7, 'R', 5], [2, 'R', 9], [2.4, 'R', 4], [3.5, 'R', -24], [4.4, 'R', -18]],
    d: [[0, 'R', 16], [1.7, 'R', -5], [2, 'R', -9], [2.4, 'R', -4], [3.5, 'R', 24], [4.4, 'R', 18]],
    boca: [[0, 0.62], [1.7, 1.2], [2.6, 1.2], [3.4, 0.6]],
    cejas: [[0, 0], [1.8, -4], [2.7, -3.6], [3.5, 0]],
  },
  corre: {
    dur: 0.68,
    trote: 0.68,
    y: [[0, 1], [0.17, -5], [0.34, 1], [0.51, -5]],
    r: [[0, -3], [0.34, -5]],
    s: [[0, 0.02], [0.17, -0.02], [0.34, 0.02], [0.51, -0.02]],
    pies: [[0, -1], [0.17, -6], [0.34, -1], [0.51, -6]],
    i: [[0, 'R', 16], [0.34, 'R', -16]],
    d: [[0, 'R', -15], [0.34, 'R', 17]],
  },
  vuela: {
    dur: 3,
    y: [[0, -4], [0.8, -13], [1.5, -6], [2.3, -14]],
    x: [[0, -2], [1.5, 3]],
    r: [[0, -9], [0.8, -5], [1.5, -8], [2.3, -4]],
    pies: [[0, -8], [0.8, -18], [1.5, -10], [2.3, -19]],
    pata: [[0, -6], [0.75, 6], [1.5, -6], [2.25, 6]],
    i: [[0, 'R', -4], [1.5, 'R', 5]],
    d: [[0, 'R', 4], [1.5, 'R', -4]],
  },
  sorbo: {
    dur: 4.2,
    y: [[0, 0], [1.4, 0.8], [2, -1.4], [2.8, -1], [3.4, 2], [3.8, 0]],
    r: [[0, 1], [1.4, 2.4], [2.1, -2.6], [2.8, -2.6], [3.5, 1.4]],
    i: alCompas(4.2),
    d: [[0, 'R'], [1.3, 'R', 1], [2, 'R', 0, -31, 0, -16], [2.8, 'R', 0, -31, -2, -24], [3.5, 'R', 2, 0, 2]],
    boca: [[0, 1], [1.4, 1], [2, 0.7], [2.8, 0.7], [3.5, 1.12]],
    cejas: [[0, 0], [1.4, 0], [2.1, 1.4], [2.8, 1.4], [3.4, -3.4], [3.9, -1]],
  },
  pesa: {
    dur: 2.6,
    y: [[0, 2], [0.5, 6], [1.1, -3], [1.7, -2], [2.2, 3]],
    r: [[0, 1], [0.5, 2], [1.1, -2], [1.4, 0.6], [1.7, -1.6]],
    s: [[0, 0.01], [0.5, 0.045], [1.1, -0.03], [1.7, -0.02]],
    i: [[0, 'R', 0, 0, 4], [0.5, 'R', -5, 0, 10], [1.1, 'R', 2, 0, -5], [1.4, 'R', -1, 0, -3], [1.7, 'R', 2, 0, -5]],
    d: [[0, 'R', 0, 0, 4], [0.5, 'R', 5, 0, 10], [1.1, 'R', -2, 0, -5], [1.4, 'R', 1, 0, -3], [1.7, 'R', -2, 0, -5]],
    boca: [[0, 0.9], [0.5, 0.75], [1.1, 1.15], [1.8, 1.05]],
    cejas: [[0, 0], [0.5, 3], [1.1, -3], [1.8, -2]],
  },
  muestra: {
    dur: 3,
    y: [[0, 0], [0.4, 2.4], [0.8, -2.6], [1.3, 0.6], [2, -1]],
    r: [[0, 0], [0.4, -2], [0.8, 3.4], [1.6, 2], [2.4, -1]],
    i: alCompas(3),
    d: [[0, 'R'], [0.4, 'R', 9], [0.8, 'R', -13], [1.2, 'R', 4], [1.6, 'R', -3], [2.2, 'R', 2]],
    cejas: [[0, 0], [0.4, 1], [0.9, -3.4], [1.8, -2], [2.4, 0]],
  },
  // Anota dos renglones y mira lo que escribió
  anota: {
    dur: 4,
    y: [[0, 0.6], [1.9, 1.4], [2.6, -1.6], [3.4, -1]],
    r: [[0, 2], [1.9, 3], [2.7, -3], [3.4, -2.4]],
    i: [
      [0, 'R'],
      ...Array.from({ length: 9 }, (_, n) => [
        red2(0.2 + n * 0.19),
        'R',
        0,
        -3 + (n % 5) * 2.4,
        (n < 5 ? -3 : 1) + (n % 2) * 2.4,
      ]),
      [2.4, 'R', -6, -4, 2],
      [3.4, 'R', -5, -4, 2],
    ],
    d: [[0, 'R', 1], [1.9, 'R', -1], [2.7, 'R', -4], [3.4, 'R', -3]],
    cejas: [[0, 1], [1.9, 1], [2.6, -3.4], [3.4, -3]],
  },
  poder: {
    dur: 1.2,
    x: Array.from({ length: 12 }, (_, n) => [red2(n * 0.1), n % 2 ? 0.9 : -0.9]),
    y: [[0, 1], [0.6, -2]],
    s: [[0, 0.02], [0.3, -0.005], [0.6, 0.015], [0.9, -0.005]],
    i: [[0, 'R', -4], [0.3, 'R', 4], [0.6, 'R', -4], [0.9, 'R', 4]],
    d: [[0, 'R', -4], [0.3, 'R', 4], [0.6, 'R', -4], [0.9, 'R', 4]],
    boca: [[0, 1], [0.6, 1.14]],
    cejas: [[0, 0], [0.6, -2.4]],
  },
  // La mano baja pegada a la melena; el guiño lo pone el css a los 1,5 s
  melena: {
    dur: 2.6,
    y: [[0, 0], [0.5, 1], [1.45, -1.6], [2.1, -1.2]],
    r: [[0, 1], [1.45, -3], [2.1, -3]],
    i: [[0, 'R'], [0.26, 'R'], [1.43, 'R', -20, 0.8, 10.7], [2.08, 'R', -20, 0.8, 10.7]],
    cejas: [[0, 0], [1.4, -2], [2, -2]],
  },
  // El puño busca dentro del afro y muestra lo que sacó (EFECTOS.saca, uno por vuelta: css)
  afro: {
    dur: 2,
    y: [[0, 0.6], [0.32, 1.4], [0.84, -1.8], [1.5, -1.4]],
    r: [[0, 1.6], [0.32, 2.4], [0.84, -2.4], [1.5, -2]],
    i: [[0, 'R'], [0.16, 'R', 3], [0.32, 'R', -1], [0.84, 'R', -34, 3.4, 8.4], [1.56, 'R', -34, 3.4, 8.4]],
    cejas: [[0, 1], [0.32, 1.4], [0.9, -3], [1.5, -2.4]],
  },
  // Dos saltitos cuando el líquido llega arriba (css, termo-nivel)
  termometro: {
    dur: 4.8,
    y: [[0, 0], [1.4, -1.4], [2.45, 4], [2.7, -8], [2.98, 4], [3.26, -8], [3.55, 4], [4, 0]],
    r: [[0, -1.6], [2, 1.6], [2.7, -2.4], [3.26, 2.4], [4, 0]],
    s: [[0, 0], [2.45, 0.03], [2.7, -0.02], [2.98, 0.03], [3.26, -0.02], [3.55, 0.03], [4, 0]],
    pies: [[2.52, 0], [2.7, -8], [2.9, 0], [3.06, 0], [3.26, -8], [3.46, 0]],
    d: [[0, 'R'], [2.45, 'R', 0, 0, 2], [2.7, 'R', 0, 2, -3], [2.98, 'R', 0, 0, 2], [3.26, 'R', 0, 2, -3], [3.6, 'R']],
    cejas: [[0, 0], [2.3, -1.6], [2.7, -4], [3.4, -3.4], [4, 0]],
    boca: [[0, 0.9], [2.5, 1], [2.7, 1.15], [3.4, 1.1], [4, 0.9]],
  },
  // Poses por escenas (`fases` en POSE_TIENDA): el número de un brazo es el de su escena. El brazo cruza de una a otra
  // mientras el css cambia guante, ojos y efecto
  medalla: {
    dur: 4,
    ...brincos([[2.3, 7], [2.8, 8], [3.3, 5]]),
    r: [[0, 1], [0.3, 3], [0.6, -4], [0.9, -1], [1.2, -3.4], [1.75, 2], [2.3, -3.4], [2.8, 3.4], [3.3, -2]],
    i: [[0.25, 0, -4], [0.55, 0, 8], [0.85, 0, -4], [1.15, 0, 6], [1.76, 0], [2.26, 1, -4], [2.55, 1, 6], [2.8, 1, -5], [3.05, 1, 6], [3.3, 1, -4], [3.74, 1]],
    d: [[0.25, 0], [0.55, 0, 0, 1, -1], [1.76, 0], [2.26, 1, 4], [2.55, 1, -6], [2.8, 1, 5], [3.05, 1, -6], [3.3, 1, 4], [3.74, 1]],
    cejas: [[0, 0], [0.55, -3], [1.6, -1], [2.3, -4], [3.3, -3]],
    boca: [[0, 1], [0.55, 1.12], [1.6, 0.95], [2.3, 1.16], [2.55, 1], [2.8, 1.16], [3.6, 1]],
  },
  mewing: {
    dur: 6,
    y: [[0, 0], [0.9, -1.4], [1.8, 1.6], [2.4, -1.8], [3.4, -1], [3.9, 2], [4.4, -2.4], [5.2, 0.6]],
    r: [[0, 0], [0.4, 2.4], [1.6, 1.6], [2.4, -3.4], [3.6, -3], [4.3, 4], [4.7, 2], [5.1, 4], [5.6, 1.4]],
    i: [[0.26, 0], [0.7, 0, 2], [1.1, 0], [1.72, 0, -1], [2.28, 1], [2.9, 1, 2], [3.72, 1], [4.24, 2, 4], [4.5, 2, -7], [4.76, 2, 6], [5.02, 2, -7], [5.28, 2, 5], [5.7, 2, -2]],
    d: [[0.26, 0], [1.72, 0, 2], [2.28, 1], [3.72, 1, -2], [4.24, 2], [5.7, 2, 2]],
  },
  // En guardia, adelanta el escudo, aguanta el golpe temblando y celebra. escudo: [x, y, tamaño]
  escudo: {
    dur: 6,
    y: [[0, 0], [0.8, 2.4], [1.4, 3.4], [1.85, -1.6], [2.8, -1], [3.1, 4], [3.6, 3], [4.3, 3.4], [4.74, 4], [5, -7], [5.24, 4], [5.6, 0]],
    x: [[0, 0], [1.4, 3], [1.85, -5], [2.8, -5], [3.1, 4], [3.36, 1.6], [3.6, 3.4], [3.84, 1.6], [4.08, 3], [4.6, 0]],
    r: [[0, 1], [1.4, 3], [1.85, -5], [2.8, -4.4], [3.1, 5], [3.6, 4], [4.3, 4], [5, -3], [5.5, 1]],
    s: [[0, 0], [1.4, 0.02], [1.85, -0.02], [3.1, 0.035], [4.4, 0.02], [5, -0.02], [5.24, 0.03], [5.6, 0]],
    pies: [[4.82, 0], [5, -6.5], [5.18, 0]],
    escudo: [[0, [0, 0, 1]], [1.3, [1.5, 0, 0.98]], [1.86, [-6, -3, 1.12]], [2.9, [-6, -3, 1.12]], [3.12, [3, 0, 1.08]], [3.36, [-2.4, 0, 1.08]], [3.6, [3, 0, 1.08]], [3.84, [-2.4, 0, 1.08]], [4.08, [2.4, 0, 1.07]], [4.8, [0, 0, 1]]],
    d: [[0.26, 0], [1.4, 1, 3], [1.86, 1, -3], [3.1, 2, 4], [4.22, 2], [4.76, 3, -4], [5, 3, 5], [5.26, 3, -2], [5.74, 3]],
    cejas: [[0, 0], [1.86, 1.4], [3.1, 2], [4.3, 1], [4.9, -4], [5.6, -2]],
    boca: [[0, 0.9], [1.86, 1.1], [3.1, 0.75], [4.2, 0.8], [4.9, 1.15], [5.6, 1]],
  },
  // Sombrero de chalán: agarra el ala, lo levanta, hace la venia y se lo pone. sombrero: su centro desde la muñeca, giro y
  // tamaño, mientras lo tiene en la mano (enMano)
  chalan: {
    dur: 5,
    y: [[0, 0], [0.6, 0], [0.84, 0], [1, 3], [1.34, -3], [1.8, -1.4], [2.3, -2], [3, 4], [3.55, 4], [4.1, 0], [4.42, 0], [4.7, -1]],
    r: [[0, 0], [0.84, 0], [1.34, 2], [1.8, 1], [2.3, 2], [3, 8], [3.55, 8], [4.1, 0], [4.42, 0]],
    i: [[0, 'abajo'], [0.34, 0], [0.64, 1], [0.8, 1], [0.9, 1, -5], [1.3, 2, 2], [1.55, 2, -4], [1.8, 2, 4], [2.05, 2, -4], [2.3, 2], [2.58, 'afuera'], [2.88, 3], [3.6, 3], [3.9, 'afuera'], [4.2, 1], [4.38, 1], [4.7, 0]],
    d: alCompas(5),
    enMano: [0.72, 4.3],
    sombrero: [[0.8, [70, -10.6, 0, 1]], [0.92, [70, -14, -8, 1]], [1.04, [18, -20, -16, 0.92]], [1.24, [-41, -9, -26, 0.85]], [1.55, [-41.5, -6.1, -30, 0.85]], [1.8, [-40.3, -11.9, -22, 0.85]],
      [2.05, [-41.5, -6.1, -30, 0.85]], [2.3, [-41, -9, -26, 0.85]], [2.58, [8, -22, -50, 0.85]], [2.88, [60.5, 7.5, 14, 0.85]], [3.6, [60.5, 7.5, 14, 0.85]], [3.9, [14, -28, -50, 0.88]], [4.2, [70, -10.6, 0, 1]], [4.38, [70, -10.6, 0, 1]]],
    cejas: [[0, 0], [0.7, 1], [1.3, -4], [2.3, -3.4], [3, 0.6], [3.55, 0.6], [4.2, -2.4], [4.8, 0]],
    boca: [[0, 1], [2.5, 1], [3, 0.8], [3.6, 0.9], [4.2, 1.1], [4.8, 1]],
  },
  // Plaqui: la ve llegar, da un respingo cuando ella salta (css, plaqui-*) y se saludan
  plaqui: {
    dur: 5.2,
    y: [[0, 1], [0.9, 1.4], [1.35, 0.6], [1.75, -5], [2.15, 2.6], [2.5, -1], [3.4, 0.6], [4.4, -0.6], [5, 1]],
    x: [[0, -1], [1, -2], [2.2, -1], [3.4, -1.6], [4.6, -1]],
    r: [[0, -3], [0.9, -5], [1.7, -2], [2.4, -4], [3.4, -2], [4.3, -4], [5, -3]],
    s: [[0, 0], [1.35, 0.02], [1.75, -0.03], [2.15, 0.03], [2.6, 0], [5, 0]],
    i: [[0, 'abajo'], [0.9, 'abajo', -3], [1.75, 'abajo', 6], [2.1, 'abajo', -2], [2.55, 'saludoDentro'], [2.9, 'saludoFuera'], [3.25, 'saludoDentro'], [3.6, 'saludoFuera'], [3.95, 'saludoDentro'], [4.3, 'saludoFuera'], [4.75, 'abajo'], [5.1, 'abajo']],
    cejas: [[0, 0], [1, -2], [1.7, -4], [2.4, -2], [4.4, -2], [5, 0]],
    boca: [[0, 1], [2.55, 1], [2.6, 1], [3.1, 1.15], [4.4, 1.05], [5.1, 1]],
  },
  // Corona de hemoglobina: mira hacia arriba, da un respingo con cada gema (css, corona-hb-*) y saca pecho con las 4
  corona: {
    dur: 5.2,
    y: [[0, 1], [0.8, 0.4], [1, -1.4], [1.3, 0.4], [1.62, 0.2], [1.78, -1.8], [2.06, -2], [2.3, -2.2], [2.55, 2.4], [2.95, -4.4], [4.1, -3.4], [4.8, 1]],
    r: [[0, 0], [0.7, -4], [1.1, -4], [1.7, 0], [2.3, 4], [2.6, 0], [3.2, -2], [4, 2], [4.8, 0]],
    s: [[0, 0], [2.3, -0.01], [2.55, 0.02], [2.95, -0.035], [4.1, -0.028], [4.8, 0]],
    i: [[0, 'R', 0, 0, 2], [0.8, 'R', 0, 0, 1], [2.55, 'R', 0, 0, 2.4], [2.95, 'R', 0, -2, -2], [4.1, 'R', 0, -1, -1], [4.8, 'R', 0, 0, 2]],
    d: [[0, 'R', 0, 0, 2], [0.8, 'R', 0, 0, 1], [2.55, 'R', 0, 0, 2.4], [2.95, 'R', 0, 2, -2], [4.1, 'R', 0, 1, -1], [4.8, 'R', 0, 0, 2]],
    cejas: [[0, 0], [0.7, -3], [1.6, -3.4], [2.3, -4.4], [2.6, -1], [3, -3.6], [4.2, -3], [4.8, 0]],
    boca: [[0, 0.9], [0.9, 1], [2.3, 1.1], [2.59, 1.1], [2.6, 1], [3, 1.36], [4.2, 1.28], [5.19, 1.1]],
  },
  // Aureola: junta las palmas y mira al cielo mientras se enciende (css, aureola-enciende: el mismo reloj)
  aureola: {
    dur: 5,
    y: [[0, 0], [0.7, 1.6], [1.3, -1.6], [2.4, 0.4], [3.5, -1.4], [4.4, 0.6]],
    r: [[0, 0], [1.1, -2.4], [2.1, 2.2], [3.1, -2.4], [4, 1.6], [4.7, 0]],
    s: [[0, 0], [0.7, 0.01], [1.3, -0.012], [2.4, 0.004], [3.5, -0.01], [4.4, 0]],
    i: [[0, 'abajo'], [0.3, 'abajo'], [0.85, 'casiJuntas'], [1.12, 'R'], [2.1, 'R', 0, 0, -1], [3.1, 'R', 0, 0, 0.6], [4, 'R'], [4.22, 'casiJuntas'], [4.8, 'abajo']],
    d: [[0, 'abajo'], [0.3, 'abajo'], [0.85, 'casiJuntas'], [1.12, 'R'], [2.1, 'R', 0, 0, -1], [3.1, 'R', 0, 0, 0.6], [4, 'R'], [4.22, 'casiJuntas'], [4.8, 'abajo']],
    gi: [[0, 'suelta'], [1.06, 'R'], [4.06, 'suelta']],
    gd: [[0, 'suelta'], [1.06, 'R'], [4.06, 'suelta']],
    cejas: [[0, 0], [1.1, -3], [3.6, -2.4], [4.6, 0]],
    boca: [[0, 1], [1.2, 0.92], [4, 1]],
  },
  // Pulseras de hierro: las mira, junta fuerza agachándose, la suelta con los puños en alto y queda sereno
  hierro: {
    dur: 5,
    y: [[0, 0], [0.75, -1.4], [1.35, 0], [1.9, 7], [2.3, 9], [2.62, -5], [3.2, -4], [3.9, 1], [4.4, 0]],
    x: [[0, 0], [1.8, 0], [1.9, 0.7], [2, -0.7], [2.1, 0.8], [2.2, -0.8], [2.3, 0]],
    r: [[0, 0], [0.8, -2], [1.2, 2], [1.7, 0], [2.7, 0], [3.9, -2], [4.5, -1]],
    s: [[0, 0], [1.4, 0], [2.3, 0.04], [2.62, -0.03], [3.2, -0.01], [3.9, 0.01], [4.4, 0]],
    i: [[0, 'R'], [0.25, 'R'], [0.75, 'miraMunecas', -3], [1.35, 'miraMunecas', 4], [1.85, 'cargaPoder'], [2.3, 'cargaPoder', 3], [2.7, 'alto', 3], [3.2, 'alto', -4], [3.85, 'R'], [4.5, 'R', 2]],
    d: [[0, 'R'], [0.25, 'R'], [0.75, 'miraMunecas', 3], [1.35, 'miraMunecas', -4], [1.85, 'cargaPoder'], [2.3, 'cargaPoder', -3], [2.7, 'alto', -3], [3.2, 'alto', 4], [3.85, 'R'], [4.5, 'R', -2]],
    gi: [[0, 'R'], [0.5, 'abierta'], [1.6, 'R']],
    gd: [[0, 'R'], [0.5, 'abierta'], [1.6, 'R']],
    cejas: [[0, -1.4], [0.7, -3], [1.4, -2], [2.1, 1.4], [2.7, -4], [3.4, -3.4], [4.2, -1.4]],
    boca: [[0, 1], [0.7, 1], [1.7, 0.85], [2.2, 0.75], [2.7, 1.22], [3.3, 1.1], [4.2, 1]],
  },
  halo: {
    dur: 6,
    ...brincos([[1.86, 6], [3.36, 6], [4.8, 8], [5.34, 6]]),
    r: [[0, 0], [0.5, 3], [1.3, 2], [1.86, -3.4], [2.8, -3], [3.36, 2.4], [4.2, 1], [4.8, -3], [5.34, 3]],
    i: [[0.1, 'recoge'], [0.48, 0], [0.8, 0, 2], [1.24, 0], [1.76, 1, 5], [2.1, 1, -3], [2.4, 1, 3], [2.74, 1], [3.26, 2, 7], [3.56, 2, -4], [3.9, 2, 3], [4.24, 2], [4.76, 3, 5], [5.04, 3, -6], [5.34, 3, 6], [5.74, 3]],
    d: [[0.1, 'recoge'], [0.48, 0], [0.8, 0, -2], [1.24, 0], [1.76, 1], [2.74, 1], [3.26, 2], [4.24, 2], [4.76, 3, -5], [5.04, 3, 6], [5.34, 3, -6], [5.74, 3]],
    cejas: [[0, -3], [1.3, -2], [1.86, -4], [2.8, -2], [3.4, -1], [4.8, -4], [5.6, -3]],
    boca: [[0, 0.9], [0.5, 1.1], [1.4, 1], [1.86, 1.15], [3, 1], [3.36, 1.15], [4.8, 1.2], [5.6, 1]],
  },
};
// ---------- Reacciones al tocarlo (js/reacciones.js) ----------
// Una por gesto; van de principio a fin una sola vez. `aRitmo` las hace más lentas y débiles según su salud.
// prettier-ignore
const frota = (d = 1) => [[0, 'R'], [0.45, 'R', 0, 3 * d, 2], [0.62, 'R', 0, -3 * d, -2], [0.79, 'R', 0, 3 * d, 2], [0.96, 'R', 0, -3 * d, 0], [1.2, 'R']];
// prettier-ignore
const TOQUES_FLUIDOS = {
  mira: {
    dur: 1.4,
    y: [[0, 0], [0.14, -6], [0.4, 1], [1.1, 0]],
    x: [[0, 0], [0.16, 4], [0.7, 2], [1.2, 0]],
    r: [[0, 0], [0.16, 5], [0.6, 2], [1.2, 0]],
    i: [[0, 'R'], [0.45, 'R', 0, 0, -5], [0.67, 'R', 0, 0, 4], [0.9, 'R', 0, 0, -4], [1.2, 'R']],
    cejas: [[0, -1], [0.2, -4], [1, -2]],
  },
  sacude: {
    dur: 1.4,
    y: [[0, 0], [0.16, -4], [0.5, 0], [0.85, -2], [1.2, 0]],
    r: [[0, 0], [0.2, -5], [0.95, -3], [1.3, 0]],
    d: [[0, 'R', 0], [0.25, 'R', 7], [0.43, 'R', -8], [0.61, 'R', 8], [0.79, 'R', -8], [0.97, 'R', 7], [1.2, 'R', 0]],
    cejas: [[0, -1], [0.2, -4], [1, -2]],
  },
  ojoI: {
    dur: 1.4,
    y: [[0, 0], [0.16, 4], [0.5, 1], [1.2, 0]],
    r: [[0, 0], [0.16, 7], [0.7, 4], [1.2, 0]],
    i: frota(),
  },
  ojoD: {
    dur: 1.4,
    y: [[0, 0], [0.16, 4], [0.5, 1], [1.2, 0]],
    r: [[0, 0], [0.16, -7], [0.7, -4], [1.2, 0]],
    d: frota(-1),
  },
  mejillaI: {
    dur: 1.4,
    x: [[0, 0], [0.2, 9], [0.9, 7], [1.3, 0]],
    r: [[0, 0], [0.2, 8], [0.5, 5], [0.8, 8], [1.3, 0]],
    i: [[0, 'R'], [0.4, 'R', 6], [0.8, 'R', -4], [1.2, 'R']],
  },
  boca: {
    dur: 1.3,
    y: [[0, 0], [0.16, -7], [0.45, 2], [0.8, 0]],
    s: [[0, 0], [0.16, -0.03], [0.45, 0.025], [0.8, 0]],
    cejas: [[0, 0], [0.2, -5], [1, -3]],
  },
  // carcajada: rebota y se sacude agarrándose la barriga
  risa: {
    dur: 1.5,
    y: [[0, 0], ...Array.from({ length: 9 }, (_, n) => [red2(0.13 + n * 0.14), n % 2 ? 3 : -4]), [1.42, 0]],
    r: [[0, 0], [0.25, 6], [0.6, -5], [0.95, 6], [1.3, 0]],
    s: [[0, 0], ...Array.from({ length: 9 }, (_, n) => [red2(0.13 + n * 0.14), n % 2 ? 0.02 : -0.015]), [1.42, 0]],
    d: [[0, 'R'], [0.27, 'R', 0, 2, 2], [0.55, 'R', 0, -2, -1], [0.83, 'R', 0, 2, 2], [1.11, 'R', 0, -2, -1], [1.4, 'R']],
    boca: [[0, 1], ...Array.from({ length: 9 }, (_, n) => [red2(0.13 + n * 0.14), n % 2 ? 0.86 : 1.14]), [1.42, 1]],
  },
  agacha: {
    dur: 1.4,
    y: [[0, 0], [0.18, 9], [0.7, 7], [1.3, 0]],
    s: [[0, 0], [0.18, 0.04], [0.7, 0.03], [1.3, 0]],
    r: [[0, 0], [0.4, 2], [0.8, -2], [1.3, 0]],
    cejas: [[0, 0], [0.2, -4], [1, -3]],
  },
  brinca: {
    dur: 1.6,
    ...brincos([[0.42, 9], [0.95, 8]]),
    r: [[0, 0], [0.42, 5], [0.68, 2], [0.95, 5], [1.45, 0]],
    i: [[0, 'R'], [0.42, 'R', 10], [0.68, 'R', -8], [0.95, 'R', 10], [1.4, 'R']],
    d: [[0, 'R'], [0.42, 'R', -10], [0.68, 'R', 8], [0.95, 'R', -10], [1.4, 'R']],
  },
  // sin fuerzas para saltar: le tiemblan las rodillas
  tiembla: {
    dur: 1.4,
    y: [[0, 0], [0.3, 12], [0.55, 8], [0.75, 12], [1.3, 0]],
    x: [[0, 0], ...Array.from({ length: 7 }, (_, n) => [red2(0.25 + n * 0.12), n % 2 ? 4 : -4]), [1.2, 0]],
  },
  cuida: {
    dur: 1.4,
    x: [[0, 0], [0.22, -5], [0.9, -4], [1.3, 0]],
    r: [[0, 0], [0.22, -6], [0.6, -4], [0.9, -5], [1.3, 0]],
    d: [[0, 'R'], [0.5, 'R', 0, 0, 3], [0.75, 'R', 0, 0, -1], [1, 'R', 0, 0, 3], [1.3, 'R']],
  },
  // boquita abierta: toma aire, se estira y lo suelta
  bosteza: {
    dur: 1.5,
    y: [[0, 0], [0.6, -6], [0.95, -5], [1.4, 3]],
    s: [[0, 0], [0.6, -0.05], [0.95, -0.04], [1.4, 0.03]],
    boca: [[0, 0.4], [0.5, 1.15], [1, 1.1], [1.4, 0.5]],
    cejas: [[0, 0], [0.6, -6], [1.4, 0]],
  },
  // dormido: pega un salto
  susto: {
    dur: 1.3,
    ...brincos([[0.3, 14]]),
    i: [[0, 'R'], [0.35, 'R', 6], [0.55, 'R', -6], [0.75, 'R', 6], [1.1, 'R']],
    d: [[0, 'R'], [0.35, 'R', -6], [0.55, 'R', 6], [0.75, 'R', -6], [1.1, 'R']],
    cejas: [[0, 0], [0.3, -5], [1, -3]],
  },
  // Molesto
  manotazo: {
    dur: 1.3,
    x: [[0, 0], [0.18, 3], [0.36, -4], [0.8, -1], [1.2, 0]],
    r: [[0, 0], [0.18, 4], [0.36, -6], [0.8, -2], [1.2, 0]],
    i: [[0, 'R', 24], [0.2, 'R', 30], [0.42, 'R', -14], [0.62, 'R', 22], [0.84, 'R', -10], [1.2, 'R']],
  },
  niega: {
    dur: 1.5,
    y: [[0, 0], [0.3, -2], [1.3, 0]],
    r: [[0, 0], [0.3, 3], [0.7, -2], [1.1, 2], [1.4, 0]],
    i: [[0, 'R'], [0.3, 'R', -8], [0.52, 'R', 8], [0.74, 'R', -8], [0.96, 'R', 8], [1.3, 'R']],
  },
  fijo: { dur: 1.4, y: [[0, 0], [0.4, 4], [1, 4], [1.35, 0]], s: [[0, 0], [0.4, -0.03], [1, -0.03], [1.35, 0]], cejas: [[0, 0], [0.4, 2], [1.3, 0]] },
  voltea: {
    dur: 1.5,
    x: [[0, 0], [0.25, 6], [1.1, 6], [1.45, 0]],
    r: [[0, 0], [0.25, 9], [1.1, 8], [1.45, 0]],
    y: [[0, 0], [0.25, -4], [1.1, -3], [1.45, 0]],
  },
  cubre: {
    dur: 1.4,
    y: [[0, 0], [0.2, 6], [1, 5], [1.35, 0]],
    r: [[0, 0], [0.2, 4], [0.9, 5], [1.35, 0]],
    s: [[0, 0], [0.2, 0.03], [1, 0.02], [1.35, 0]],
  },
  hierve: {
    dur: 1.5,
    x: [[0, 0], ...Array.from({ length: 11 }, (_, n) => [red2(0.15 + n * 0.1), n % 2 ? 1.6 : -1.6]), [1.4, 0]],
    y: [[0, 0], [0.9, -5], [1.15, 5], [1.45, 0]],
    s: [[0, 0], [0.9, -0.03], [1.15, 0.03], [1.45, 0]],
  },
  zapatea: {
    dur: 1.5,
    r: [[0, 0], [0.4, 3], [1.1, 3], [1.45, 0]],
    punta: [0, 0.32, 0.64, 0.96].flatMap((t) => [[red2(0.12 + t), 0], [red2(0.24 + t), 18], [red2(0.36 + t), 0]]),
  },
  acomoda: {
    dur: 1.4,
    y: [[0, 0], [0.4, 2], [0.8, -2], [1.3, 0]],
    r: [[0, 0], [0.4, 4], [0.8, -2], [1.3, 0]],
    d: [[0, 'R'], [0.4, 'R', 3], [0.65, 'R', -3], [0.9, 'R', 3], [1.3, 'R']],
  },
};
const enEspejo = ({ x, r, i, ...part }) => ({
  ...part,
  x: x.map(([t, v]) => [t, -v]),
  r: r.map(([t, v]) => [t, -v]),
  d: i.map(([t, id, giro = 0]) => [t, id, -giro]),
});
TOQUES_FLUIDOS.mejillaD = enEspejo(TOQUES_FLUIDOS.mejillaI);
// La misma partitura `lento` veces más larga y con `fuerza` veces el movimiento
const aRitmo = ({ dur, ...pistas }, lento, fuerza) => ({
  dur: red2(dur * lento),
  ...Object.fromEntries(
    Object.entries(pistas).map(([n, claves]) => [
      n,
      claves.map(([t, v, ...mas]) => [
        red2(t * lento),
        typeof v === 'string' ? v : n === 'boca' ? 1 + (v - 1) * fuerza : v * fuerza,
        ...mas.map((m) => m * fuerza),
      ]),
    ]),
  ),
});
const animDe = (svg) => [...svg.classList].find((c) => c.startsWith('anim-'))?.slice(5);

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
const dibujado = (g, izq) => {
  const mano = g.querySelector('.hemi-mano'),
    n = numeros(mano.dataset.brazo),
    ps = Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]),
    giro0 = +mano.dataset.giro,
    c = cubica(ps);
  return {
    mano,
    ps,
    giro0,
    polar: (dx, dy, gira) =>
      aPolar(
        c.map(([x, y], i) => [x + dx * [0, 0.35, 0.8, 1][i], y + dy * [0, 0.35, 0.8, 1][i]]),
        izq,
        giro0 - giroMano(c[2], c[3]) + gira,
      ),
  };
};
function armarBrazo(g, izq, part, escenas) {
  const propio = dibujado(g, izq),
    { mano, ps, giro0 } = propio;
  // Con algo en la mano no la suelta: se queda en su pose y acompaña (la tienda y las secuencias propias cuentan con ello)
  const libre = part.tienda || !mano.querySelector('[data-accesorio]:not(.hemi-pulsera)');
  const lado = izq ? 'i' : 'd';
  const claves =
    (libre && part[lado]) ||
    // el porta-suero va apoyado en el piso
    (libre || mano.querySelector('.suero-inclina') ? [[0, 'R']] : alCompas(part.dur));
  // id: 'R', el brazo como está dibujado; un número, el de esa escena; un nombre, el de POSES_BRAZO
  const pose = ([t, id, giro = 0, dx = 0, dy = 0, gira = 0]) => {
    const v = POSES_BRAZO[id]
      ? aPolar(POSES_BRAZO[id][lado], izq, (izq ? 1 : -1) * (POSES_BRAZO[id].giro || 0))
      : (id === 'R' ? propio : escenas[id] || escenas[0]).polar(dx, dy, gira);
    return [t, v.map((x, i) => (i === 2 || i === 4 || i === 6 ? x + giro : x))];
  };
  const guantes = (libre && part['g' + lado]) || null;
  // lo de la muñeca no se cambia con el guante y queda encima
  const propios = guantes && [...mano.children].filter((e) => !e.matches('.hemi-pulsera'));
  const otros = {};
  guantes?.forEach(([, tipo]) => {
    if (tipo === 'R' || otros[tipo]) return;
    const ultimo = propios.at(-1);
    ultimo.insertAdjacentHTML('afterend', guante(...ps.at(-1), giro0, tipo, !izq, 'latex' in mano.dataset));
    otros[tipo] = ultimo.nextElementSibling;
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
    derechas: mano.querySelectorAll('.pulsera-fe'),
  };
}

// Con los patines puestos, de buen ánimo se desliza un poquito a los lados
const DESLIZA = pista(
  [
    [0, 0],
    [0.3, 0],
    [1.3, 9],
    [1.6, 9],
    [2.6, 0],
    [3.4, -9],
    [3.7, -9],
    [4.5, 0],
  ],
  4.6,
);
// Recorrido de la entrada, en unidades de Hemi desde su sitio: pasa de un lado al otro de su cuarto, hasta que tampoco se ve la
// estela, y vuelve por la derecha
function cruzar(svg) {
  const s = svg.getBoundingClientRect(),
    h = svg.closest('.cuarto').getBoundingClientRect(),
    e = s.width / 240,
    de = (h.right - s.left) / e + 30,
    a = (h.left - s.left) / e - 290;
  return (t) => [t < 1.55 ? de + ((a - de) * t) / 1.55 : t < 3 ? de * (1 - (t - 1.55) / 1.45) ** 2.2 : 0];
}
// Con qué partitura se mueve. calmado: ya acabó de saltar en el charco
function partituraDe(svg, calmado) {
  if (svg.partitura) return svg.partitura; // una reacción
  const suPose = POSES_FLUIDAS[animDe(svg)],
    tienda = (svg.closest('.cuarto') && suPose?.entrada) || suPose;
  const suya = Object.entries({
    charco: !calmado && '.botas-charco',
    martillo: '.martillo-golpea',
    linterna: '.linterna-apunta',
    suero: '.suero-inclina',
  }).find(([, c]) => c && svg.querySelector(c))?.[0];
  let part = PARTITURAS[suya || svg.dataset.mueve] || PARTITURAS.calma;
  if (suya !== 'suero' && (tienda || suya)) part = { ...(tienda || part), tienda: true };
  if (!suya && !tienda && !part.vueltas && svg.querySelector('.morsa-soplo')) part = conSuspiro(part);
  // brazos cruzados: no cuelgan ni se separan
  return cruzado(svg, part);
}
const cruzado = (svg, part) =>
  svg.dataset.indignado ? { ...part, i: PARTITURAS.indignado.i, d: PARTITURAS.indignado.d } : part;
function armarHemi(svg, calmado, part = partituraDe(svg, calmado)) {
  const de = (c) => svg.querySelector('.hemi-' + c);
  const conRuedas = de('alza');
  const suelta = (nombre, v = 0) => pista(part[nombre]?.length ? part[nombre] : [[0, v]], part.dur);
  const boca = de('boca');
  // «sonriente» descansa con la boca cerrada
  let cerrada = null;
  if (boca && part.cerrada) {
    boca.insertAdjacentHTML('beforeend', `<g style="display:none">${bocaHemi('cerrada', 0)}</g>`);
    cerrada = boca.lastElementChild;
  }
  const pose = PIERNAS[svg.dataset.piernas];
  // con botas de caña alta la pierna se dobla por encima de la bota
  const { cana } =
    svg.dataset.equip
      .split(' ')
      .map((id) => DIBUJO_ACC[id])
      .find((d) => d?.cana) || {};
  const conCana = (postura) => (cana ? conBotas(postura, cana) : postura);
  const corre = !part.paseo && (pose === PIERNAS.correr || pose === PIERNAS.volar);
  const grupoPiernas = de('piernas');
  const piernas = [...grupoPiernas.querySelectorAll('.hemi-pierna')],
    pies = [...grupoPiernas.querySelectorAll('.hemi-pie')]; // medias y calzado: varios pares
  return {
    svg,
    part,
    curvas: Object.fromEntries(
      ['y', 'x', 'r', 's', 'pies', 'aire', 'pata', 'punta', 'cejas', 'patea', 'patina', 'frena', 'estela']
        .map((n) => [n, suelta(n)])
        .concat([
          ['boca', suelta('boca', 1)],
          ['escudo', suelta('escudo', [0, 0, 1])],
          ['sombrero', suelta('sombrero')],
          ['quita', suelta('quita', 1)],
          ['bisturi', suelta('bisturi')],
          ['diploma', suelta('diploma')],
          ['cuelga', suelta('cuelga')],
          ['marca', suelta('marca')],
          ['bigote', suelta('bigote')],
          [
            'viaje',
            part.cruza
              ? cruzar(svg)
              : conRuedas && !part.tienda && !part.paseo && DE_BUENAS.includes(svg.dataset.mueve)
                ? DESLIZA
                : () => [0],
          ],
        ]),
    ),
    alza: conRuedas,
    alto: conRuedas && numeros(conRuedas.getAttribute('transform'))[1],
    estela: svg.querySelector('.patines-estela'),
    oxigeno: svg.querySelector('.oxigeno'),
    // Las poses de correr no pisan: si la partitura no salta, van siempre en el aire
    corre,
    volando: corre && !part.aire,
    cana,
    piso: conCana(corre || part.paso || part.paseo ? PIERNAS.quieto : pose),
    aire: conCana(
      corre
        ? pose
        : part.patea
          ? {
              ...PIERNAS.quieto,
              i: DIBUJO_ACC.martilloReflejos.golpe.pierna,
              zapatos: [DIBUJO_ACC.martilloReflejos.golpe.zapato, PIERNAS.quieto.zapatos[1]],
            }
          : PIERNAS_AIRE,
    ),
    todo: de('todo'),
    sombra: de('sombra'),
    grupoPiernas,
    piernas: piernas.length === 2 && pies.length % 2 === 0 ? piernas.map((g) => [...g.children]) : null,
    pies,
    // en las poses por escenas, cada lado tiene un brazo por escena y todos hacen el mismo recorrido
    brazos: ['i', 'd'].flatMap((lado) => {
      const izq = lado === 'i',
        gs = [...svg.querySelectorAll('.hemi-brazo-' + lado)],
        escenas = gs.map((g) => dibujado(g, izq));
      return gs.map((g, n) => ({
        ...armarBrazo(g, izq, part, escenas),
        // lo que saca del afro y el pulgar que sostiene el sombrero van con la mano
        lleva: izq ? svg.querySelector(`.hemi-efecto:has(.saca-1), .hemi-fase-${n} > .chalan-pulgar`) : null,
      }));
    }),
    rayas: svg.querySelectorAll('.zapato-tap'),
    escudo: de('brazo-escudo'),
    mochila: de('mochila'),
    cabeza: !part.enMano && svg.querySelector('.hemi-cabeza:not(.hemi-pelo)'),
    boca,
    bisturi: svg.querySelector('.bisturi-gira'),
    diploma:
      svg.querySelector('.diploma-abierto') &&
      ['cerrado', 'lazo', 'abierto', 'abierto rect', 'rodillo', 'sello'].map((n) =>
        svg.querySelector('.diploma-' + n),
      ),
    n95:
      svg.querySelector('.n95-cuelga') &&
      ['cara', 'frente', 'cuelga', 'marca'].map((n) => svg.querySelector('.n95-' + n)),
    cadena: svg.querySelector('.monoculo-cadena'),
    morsa: svg.querySelector('.morsa-caido') && {
      mitades: svg.querySelectorAll('.morsa-mitad'),
      ...Object.fromEntries(['caido', 'alto', 'soplo'].map((n) => [n, svg.querySelector('.morsa-' + n)])),
      fin: svg.querySelectorAll('.hemi-ojos-fin, .hemi-boca-fin'),
      cara: svg.querySelectorAll('.hemi-ojos, .hemi-boca'),
    },
    sombreros: part.enMano && [...svg.querySelectorAll('[data-centro]')],
    cerrada,
    cejas: svg.querySelectorAll('.hemi-cejas'),
    // porta-suero: las dos piernas y el cuerpo de perfil
    inclina: svg.querySelector('.suero-paseo') && de('inclina'),
    zancadas: [...svg.querySelectorAll('.suero-zancada')].map((g) => ({
      trazos: [...g.querySelector('.hemi-pierna').children],
      pie: g.querySelector('.hemi-pie'),
    })),
    perfil: svg.querySelector('.suero-cuerpo'),
    brazosPerfil: [...svg.querySelectorAll('.perfil-brazo')].map((g) => ({
      ...dibujado(g),
      trazos: [...g.children].slice(0, 3),
      manga: g.querySelector('.hemi-manga'),
      derechas: g.querySelectorAll('.pulsera-fe'),
    })),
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
// Pasos del paseo: en qué parte del ciclo va y con cuánta fuerza. En su cuarto, según lo que avanza (js/paseo.js: un
// ciclo son 96 unidades, lo que recorre el pie apoyado). En la tienda, con el porta-suero, un ciclo dura 0,9 s (css,
// suero-pasea: 12 s; camina del 12 al 42 % y del 56 al 86 %)
function pasos(h) {
  const { tramo } = h.svg.parentElement || {};
  if (tramo) {
    const { progress, activeDuration, delay } = tramo.anim.effect.getComputedTiming(),
      va = tramo.anim.currentTime - delay,
      w = Math.max(0, Math.min(1, va / 250, (activeDuration - va) / 250));
    const rueda = progress * tramo.largo;
    return {
      t: (rueda / 96) % 1,
      w: w * w * (3 - 2 * w),
      va: h.svg.classList.contains('izq') ? -rueda : rueda,
      rueda,
    };
  }
  h.paseo ||= h.inclina?.getAnimations().find((a) => a.animationName === 'suero-pasea');
  if (!h.paseo) return { t: 0, w: 0 };
  const u = (h.paseo.currentTime % 12000) / 12000,
    de = u < 0.5 ? 0.12 : 0.56,
    w = Math.max(0, Math.min(1, (u - de) / 0.02, (de + 0.3 - u) / 0.02));
  // con patines, lo que ruedan a la ida y a la vuelta (el paseo mide unas 57,6 unidades: vuelta y media)
  const ida = Math.max(0, Math.min(1, (u - 0.12) / 0.3)) * 57.6,
    vuelta = Math.max(0, Math.min(1, (u - 0.56) / 0.3)) * 57.6;
  return {
    t: (((u - de) * 12) / 0.9 + 100) % 1,
    w: w * w * (3 - 2 * w),
    va: ida - vuelta,
    rueda: ida + vuelta,
  };
}
// Una pierna al correr hacia la izquierda, medida desde la cadera [x, y]: pisa adelante, empuja atrás y vuelve doblada
function trote(t, cadera, sube) {
  const aire = t >= 0.42,
    s = aire ? (t - 0.42) / 0.58 : t / 0.42,
    u = s * s * (3 - 2 * s);
  const x = cadera[0] + (aire ? 27 - 57 * u : -30 + 57 * s),
    alto = aire ? 25 * Math.sin(Math.PI * s) ** 0.8 : 0,
    giro = aire ? -38 - 40 * Math.sin(Math.PI * Math.min(1, s * 1.5)) + 58 * u : 20 - 58 * s ** 1.6;
  const tobillo = [x, SUELO - 1 + sube - alto - (giro < 0 ? 5 * Math.sin(-giro * RAD) : 0)];
  return {
    ps: [cadera, doblar(cadera, tobillo, 25, 25, 1), tobillo],
    zapato: [x - 1, tobillo[1] + 1, giro, -1],
  };
}
// Una pierna al patinar hacia la izquierda: se desliza bajo el cuerpo, empuja hacia atrás, dobla y vuelve adelante.
// Desde la cadera: corrido, alto y giro del pie
const EMPUJE = pista(
  [
    [0, [-10, 0, 0]],
    [0.45, [0, 0, 0]],
    [0.6, [19, 3, -18]],
    [0.76, [41, 21, -64]],
    [0.86, [28, 22, -46]],
  ],
  1,
);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mezcla = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);

// Gira las ruedas de un patín según lo que avanzó, en unidades de Hemi (radio 6,1); `dir`, hacia dónde mira
const rodar = (pie, avance, dir) =>
  pie
    .querySelectorAll('.patin-rueda')
    .forEach((e) =>
      e.setAttribute(
        'transform',
        `rotate(${(((Math.sign(dir) * avance) / 6.109) * (180 / Math.PI)).toFixed(1)})`,
      ),
    );

// Dibuja un brazo doblado así, con su manga y su mano; devuelve cómo quedó puesta la mano
function ponerBrazo(b, ps, giro) {
  trazosExtremidad(ps, 6.4).forEach((d, i) => b.trazos[i].setAttribute('d', d));
  if (b.manga) {
    if (b.manga.dataset.largo)
      trazosManga(ps, +b.manga.dataset.largo, +b.manga.dataset.puno).forEach((d, i) =>
        b.manga.children[i]?.setAttribute('d', d),
      );
    else b.manga.setAttribute('transform', giroManga(ps));
  }
  const [mx, my] = b.muneca || b.ps.at(-1),
    [x, y] = ps.at(-1);
  const lleva = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(giro - b.giro0).toFixed(2)}) translate(${-mx} ${-my})`;
  b.mano.setAttribute('transform', lleva);
  return lleva;
}

// ---------- Estela de oxígeno ----------
// Las burbujas brotan donde está Hemi y se quedan en ese lugar del cuarto: suben, se asustan y revientan
const OXIGENO = {
  cada: 1.5, // parado, segundos entre una y otra
  trecho: 33, // andando, unidades de Hemi entre una y otra…
  seguidas: 0.3, // …y segundos, como mínimo
  susto: 0.95,
  pop: 0.45,
  // x, y, diámetro, segundos de vida, lo que sube por segundo y cara, por turnos
  parado: [
    [24, 160, 38, 5.4, 20, 'feliz'],
    [220, 192, 28, 3.2, 12, 'traviesa'],
    [22, 164, 32, 5.4, 20, 'traviesa'],
    [221, 190, 26, 3.2, 12, 'feliz'],
  ],
  andando: [
    [62, 124, 40, 3.1, 8, 'feliz'], // x, hacia atrás desde el centro
    [62, 162, 32, 3.1, 8, 'traviesa'],
    [62, 88, 28, 3.1, 8, 'traviesa'],
    [62, 143, 35, 3.1, 8, 'feliz'],
  ],
};
function brotar(o, capa, s, [x, y, d, vida, sube, cara]) {
  capa.insertAdjacentHTML(
    'beforeend',
    `<g class="oxigeno-burbuja" data-n="${o.n}"><g>${[cara, 'asustada', 'pop'].map(oxigenoImg).join('')}</g>` +
      '<text text-anchor="middle" font-size="15" font-weight="900" font-style="italic" fill="#0B5F58" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">¡pop!</text></g>',
  );
  o.burbujas.push({ g: capa.lastElementChild, n: o.n++, nace: s, x: x + o.piso, y, d, vida, sube });
  o.ultima = s;
}
// s: segundos del reloj; viaje: lo que se corre Hemi dentro de su dibujo (los patines)
function soplarOxigeno({ svg, oxigeno: capa }, s, viaje) {
  const { tramo } = svg.parentElement || {};
  if (!capa.estado) {
    const previa = svg.sigue?.querySelector('.oxigeno'); // el Hemi del gesto anterior le deja las suyas
    capa.replaceChildren(...(previa?.estado ? previa.children : []));
    capa.estado = previa?.estado;
  }
  const o = (capa.estado ||= { burbujas: [], n: 0, piso: 0, va: 0, lugar: viaje, brote: viaje, antes: s });
  // Empieza como si ya llevara un rato
  if (!o.n) for (let i = 3; i > 0; i--) brotar(o, capa, s - i * OXIGENO.cada, OXIGENO.parado[o.n % 4]);
  // Estuvo detenido: siguen donde iban
  const pasa = s - o.antes;
  if (pasa > 1) {
    o.ultima += pasa;
    for (const b of o.burbujas) b.nace += pasa;
  }
  o.antes = s;
  // Lo que Hemi lleva caminado por su cuarto (js/paseo.js)
  if (tramo !== o.tramo) Object.assign(o, { tramo, va: 0 });
  const va = tramo
    ? tramo.anim.effect.getComputedTiming().progress * tramo.largo * Math.sign(tramo.hasta - tramo.desde)
    : 0;
  o.piso += va - o.va;
  o.va = va;
  const lugar = o.piso + viaje,
    corrio = lugar - o.lugar,
    anda = Math.abs(corrio) > 25 * pasa; // los patines, parado, lo mecen más despacio
  o.lugar = lugar;
  if (anda && Math.abs(lugar - o.brote) > OXIGENO.trecho && s - o.ultima > OXIGENO.seguidas) {
    const [atras, ...otros] = OXIGENO.andando[o.n % 4];
    brotar(o, capa, s, [118 - Math.sign(corrio) * atras + viaje, ...otros]);
    o.brote = lugar;
  } else if (!anda && s - o.ultima > OXIGENO.cada) {
    const [x, ...otros] = OXIGENO.parado[o.n % 4];
    brotar(o, capa, s, [x + viaje, ...otros]);
    o.brote = lugar;
  }
  o.burbujas = o.burbujas.filter((b) => {
    const edad = s - b.nace,
      p = (edad - b.vida) / OXIGENO.pop, // reventando, de 0 a 1
      q = 1 + (edad - b.vida) / OXIGENO.susto, // asustada, de 0 a 1
      k = Math.min(1, edad / 0.4);
    if (p >= 1) return b.g.remove(); // undefined: sale de la lista
    const e = Math.min(edad, b.vida),
      x = b.x - o.piso + 3 * Math.sin(e * 1.9 + b.n) + (q > 0 && p <= 0 ? 1.1 * Math.sin(edad * 55) : 0),
      y = b.y - b.sube * e,
      infla = p > 0 ? 1.55 - 0.55 * (1 - p) ** 2 : 1 + 0.16 * Math.max(0, q),
      d = b.d * infla * (1 - (1 - k) ** 3 + 0.18 * Math.sin(k * Math.PI)),
      [burbuja, letras] = b.g.children,
      cara = p > 0 ? 2 : q > 0 ? 1 : 0;
    burbuja.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${d.toFixed(2)})`);
    [...burbuja.children].forEach((im, i) =>
      im.setAttribute('opacity', i === cara ? Math.min(1, 2.2 * (1 - Math.max(0, p))).toFixed(2) : 0),
    );
    letras.setAttribute('transform', `translate(${x.toFixed(2)} ${(y + 5 - 6 * Math.max(0, p)).toFixed(2)})`);
    letras.setAttribute('opacity', p > 0 ? Math.min(1, 2.5 * (1 - p)).toFixed(2) : 0);
    return true;
  });
}

// Pone a Hemi como va en el segundo t de su partitura
function moverHemi(h, t) {
  const c = (n, dt = 0) => h.curvas[n](t - dt)[0];
  const respira = Math.sin((t * 2 * Math.PI) / 3.1);
  const andar = h.part.paso ? { t: t / h.part.paso + 0.25, w: 1 } : pasos(h);
  if (h.alza) andar.w *= h.perfil ? 0.4 : 0; // con patines rueda: apenas mueve los pies
  const vaiven = h.part.paseo ? andar.w * Math.sin(2 * Math.PI * andar.t) : 0;
  const y = c('y') - respira * 0.9,
    x = c('x'),
    r = c('r') + 1.4 * vaiven,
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
  const viaje = c('viaje'),
    patina = c('patina'),
    frena = c('frena');
  let avance = 0;
  if (h.alza) {
    h.alza.style.transform = `translate(${viaje.toFixed(2)}px,${h.alto}px)`;
    if (h.estela) h.estela.style.opacity = c('estela').toFixed(2);
    // Cruzando, a su velocidad real los rayos se verían quietos: giran a la cuarta parte
    avance = h.part.cruza ? viaje / 4 : patina ? -60 * t : viaje + (andar.va || 0);
  }
  if (h.piernas) {
    const pata = c('pata'),
      punta = c('punta');
    ['i', 'd'].forEach((lado, n) => {
      const vuela = h.part.patea ? (n ? 0 : c('patea')) : aire;
      const [c0, k0, t0] = h.piso[lado],
        z = h.piso.zapatos[n];
      // de frente con el porta-suero: levanta un pie y luego el otro
      const paso = andar.w * Math.max(0, Math.sin(2 * Math.PI * (andar.t + n / 2)));
      // zapateo: sobre el talón y hacia afuera, con la punta arriba
      const tap = h.rayas.length ? PUNTA_TAP(t + (n ? 0 : 1.2))[0] : 0,
        afuera = (n ? 5 : -5) * paso + (n ? 7 : -7) * tap,
        alza = sube - 11 * paso - 3 * tap;
      h.rayas[n]?.setAttribute('opacity', RAYAS_TAP(t + (n ? 0 : 1.2))[0].toFixed(2));
      const cadera = mover(c0),
        tobillo = [t0[0] + afuera, t0[1] + alza];
      const signo =
        Math.sign((t0[0] - c0[0]) * (k0[1] - c0[1]) - (t0[1] - c0[1]) * (k0[0] - c0[0])) || (n ? -1 : 1);
      let ps = [cadera, doblar(cadera, tobillo, dist(c0, k0), dist(k0, t0), signo), tobillo],
        zapato = [
          z[0] + afuera,
          z[1] + alza,
          z[2] + (n ? -punta : 0) + (n ? 16 : -16) * paso + (n ? -28 : 28) * tap,
        ];
      if (vuela > 0) {
        const ang = (n ? -pata : pata) * RAD,
          base = h.aire[lado][0];
        const gira = ([a, b]) =>
          mover([
            base[0] + (a - base[0]) * Math.cos(ang) - (b - base[1]) * Math.sin(ang),
            base[1] + (a - base[0]) * Math.sin(ang) + (b - base[1]) * Math.cos(ang),
          ]);
        const za = h.aire.zapatos[n];
        ps = ps.map((q, i) => mezcla(q, gira(h.aire[lado][i]), vuela));
        // si en el aire apunta hacia el otro lado, el zapato gira hasta quedar igual (180° − giro)
        zapato = mezcla(zapato, [...gira(za), za[2] + r + ang / RAD], vuela);
      }
      if (h.part.trote)
        ({ ps, zapato } = trote((((t / h.part.trote + n / 2) % 1) + 1) % 1, mover(h.piso[lado][0]), sube));
      let dir = h.part.trote ? -1 : vuela > 0.5 ? h.aire.zapatos[n][3] : z[3];
      const k = Math.max(patina, frena);
      if (k > 0) {
        const [dx, alto, giro] = EMPUJE(t / 1.1 + n / 2);
        const [px, py, g] = mezcla(
          mezcla([t0[0], 0, 0], [cadera[0] + dx, alto, giro], patina),
          [81 + 30 * n, 0, n ? 0 : 10], // frena con los dos pies por delante
          frena,
        );
        const pisa = [px, t0[1] - py];
        ps = [cadera, mezcla(ps[1], doblar(cadera, pisa, 25, 25, 1), k), pisa];
        zapato = [px, pisa[1] + 1, g];
        dir += (-1 - dir) * k;
      }
      let trazos = [trazoPierna(ps)];
      if (h.cana) {
        const [sen, cos] = [Math.sin(zapato[2] * RAD), Math.cos(zapato[2] * RAD)];
        const eje = (alto) => [zapato[0] + alto * sen, zapato[1] - alto * cos];
        trazos = trazosExtremidad([ps[0], eje(h.cana + 9), eje(h.cana)], 7.2);
      }
      h.piernas[n].forEach((e, i) => e.setAttribute('d', trazos[i] || trazos[0]));
      const pie = enPie(...zapato, dir);
      for (let i = n; i < h.pies.length; i += 2) {
        h.pies[i].setAttribute('transform', pie);
        if (h.alza) rodar(h.pies[i], avance, dir);
      }
    });
  }
  h.zancadas.forEach((g, n) => {
    const z = zancada((andar.t + (n ? 0 : 0.5)) % 1, andar.w),
      d = trazoPierna(z.ps);
    g.trazos.forEach((e) => e.setAttribute('d', d));
    g.pie.setAttribute('transform', enPie(...z.zapato));
    if (h.alza) rodar(g.pie, andar.rueda || 0, 1);
  });
  if (h.perfil)
    h.perfil.style.transform = `translateY(${(1.6 * andar.w * Math.cos(4 * Math.PI * andar.t)).toFixed(2)}px)`;
  // De perfil, cada brazo va al revés que la pierna de su lado
  h.brazosPerfil.forEach((b, n) => {
    const ps = brazoPerfil((n ? -26 : 26) * andar.w * Math.cos(2 * Math.PI * andar.t), !n),
      giro = b.giro0 + giroMano(ps[1], ps[2]) - giroMano(b.ps[1], b.ps[2]);
    ponerBrazo(b, ps, giro);
    // hacia la izquierda el CSS las vuelve a voltear
    const derecha = h.svg.classList.contains('izq') ? giro : -giro;
    b.derechas.forEach((e) => e.setAttribute('transform', `rotate(${derecha.toFixed(2)})`));
  });
  const alto = Math.max(0, -c('pies')) / 21;
  h.sombra.style.transform = `translate(${118 + x * 0.5 + viaje}px,218px) scale(${1 - alto * 0.3 + Math.max(0, y) * 0.004}) translate(-118px,-218px)`;
  h.sombra.style.opacity = 1 - alto * 0.45;

  let muneca, giroIzq;
  // Brazos: el codo va a tiempo, la muñeca llega 0,05 s después y la mano se queda atrás al barrer
  for (const b of h.brazos) {
    const v = b.curva(t),
      w = b.curva(t - 0.05),
      z = b.curva(t - 0.13);
    // al subir el cuerpo, los brazos pesan; al andar, se balancean
    const peso = limita(vy * 0.07, 9) * (b.izq ? 1 : -1) + 14 * vaiven;
    const punto = (q, i, extra) => {
      const a = (q[i] + extra) * RAD;
      return [v[0] + Math.cos(a) * q[i + 1], v[1] + Math.sin(a) * q[i + 1]];
    };
    const ps = [[v[0], v[1]], punto(v, 2, peso * 0.3), punto(v, 4, peso * 0.7), punto(w, 6, peso)];
    const giro = giroMano(ps[2], ps[3]) + v[8] + limita((z[6] - w[6]) * 0.7, 30);
    const lleva = ponerBrazo(b, ps, giro);
    b.lleva?.setAttribute('transform', lleva);
    b.derechas.forEach((e) => e.setAttribute('transform', `rotate(${(-giro).toFixed(2)})`));
    if (b.izq) [muneca, giroIzq] = [ps[3], giro];
    if (b.guantes) {
      const u = ((t % h.part.dur) + h.part.dur) % h.part.dur,
        tipo = b.guantes.findLast(([desde]) => desde <= u)[1];
      b.propios.forEach((e) => (e.style.display = tipo === 'R' ? '' : 'none'));
      for (const id in b.otros) b.otros[id].style.display = id === tipo ? '' : 'none';
    }
  }

  if (h.diploma) {
    const [cerrado, lazo, abierto, corte, rodillo, sello] = h.diploma,
      p = c('diploma'),
      [suelto, gira, abre, cae] = [0, 1, 2, 3].map((n) => Math.min(1, Math.max(0, p - n)));
    cerrado.style.display = p < 2 ? '' : 'none';
    abierto.style.display = p < 2 ? 'none' : '';
    lazo.style.opacity = 1 - suelto ** 2;
    lazo.setAttribute('transform', `translate(0 ${(22 * suelto ** 2).toFixed(2)})`);
    cerrado.setAttribute(
      'transform',
      `rotate(${(-85 * gira).toFixed(1)}) scale(1 ${(1 - 0.2 * gira).toFixed(3)}) translate(0 ${(21 * gira).toFixed(2)})`,
    );
    // cuelga derecho aunque la mano gire
    abierto.setAttribute('transform', `rotate(${(h.brazos[0].giro0 - giroIzq).toFixed(2)})`);
    corte.setAttribute('height', (10 + 65 * abre).toFixed(2));
    rodillo.setAttribute('transform', `translate(0 ${(65 * (abre - 1)).toFixed(2)})`);
    sello.style.display = cae ? '' : 'none';
    sello.setAttribute(
      'transform',
      `translate(-4.6 53) scale(${(cae * (3 - 2 * cae)).toFixed(3)}) translate(4.6 -53)`, // se pasa un poco y se asienta
    );
  }
  if (h.bisturi) {
    // de lado se ve más corto, como si girara hacia quien mira: así no llega a la cara ni al texto
    const g = c('bisturi'),
      largo = 1 - 0.45 * Math.sin((g * Math.PI) / 180) ** 2;
    h.bisturi.setAttribute('transform', `rotate(${g.toFixed(1)}) scale(1 ${largo.toFixed(3)})`);
  }
  if (h.n95) {
    const [cara, frente, cuelga, marca] = h.n95,
      e = c('quita'),
      enMano = cuelga.style.display !== 'none'; // la muestra o la esconde la pista `gi`
    const [px, py] = numeros(cuelga.dataset.palma),
      [x0, y0] = [N95_EN[0] + GIRO, N95_EN[1]];
    cara.style.display = e < 0.001 ? '' : 'none';
    frente.style.display = e < 0.001 || enMano ? 'none' : '';
    const k = 1 - 0.14 * e + Math.sin(Math.PI * e) * 0.1; // se acerca un poco y se pone de lado
    frente.setAttribute(
      'transform',
      `translate(${mezcla([x0, y0], [muneca[0] + 8, muneca[1] + 26], e).map((v) => v.toFixed(2))}) rotate(${(-26 * e).toFixed(2)}) scale(${(k * (1 - 0.35 * e)).toFixed(3)} ${k.toFixed(3)})`,
    );
    // cuelga derecha aunque la mano gire
    cuelga.setAttribute(
      'transform',
      `rotate(${(c('cuelga') + h.brazos[0].giro0 - giroIzq).toFixed(2)} ${px} ${py})`,
    );
    marca.style.opacity = c('marca');
  }
  if (h.cadena) {
    // cuelga: se queda atrás cuando el cuerpo gira o se corre
    const va = (n, dt) => c(n, 0.16) - c(n, 0.16 + dt),
      g = limita(-c('r', 0.16) * 1.5 + va('x', 0.12) * 2.4 + va('y', 0.1) * 0.6, 13);
    h.cadena.setAttribute('transform', `translate(${ARGOLLA}) rotate(${g.toFixed(2)})`);
  }
  if (h.morsa) {
    const { mitades, caido, alto, soplo, cara, fin } = h.morsa,
      sube = c('bigote'),
      arriba = sube > 0.5;
    caido.style.display = arriba ? 'none' : '';
    alto.style.display = arriba ? '' : 'none';
    // al caer Hemi, el aire se lo levanta; cambia de dibujo a medio camino
    const g = arriba ? (sube - 1) * 34 : sube * 44 + limita(vy * 0.13, 7);
    mitades.forEach((e) => e.setAttribute('transform', `rotate(${g.toFixed(2)})`));
    if (soplo) {
      const u = (t % h.part.dur) - (h.part.suspiro ?? Infinity),
        calla = u > 0.8 && u < 2.45,
        w = limita((u - 0.98) / 1.3, 1),
        q = 1 - (1 - w) ** 2.4;
      cara.forEach((e) => (e.style.opacity = calla ? 0 : ''));
      fin.forEach((e) => (e.style.opacity = calla ? 1 : ''));
      soplo.style.opacity = w > 0 ? Math.min(1, w * 9, (1 - w) * 3.2).toFixed(2) : 0;
      // de la boca hacia abajo y a la izquierda, creciendo
      soplo.setAttribute(
        'transform',
        `translate(${(113 - 37 * q - 4 * w).toFixed(2)} ${(126 + 24 * q - 3 * w).toFixed(2)}) scale(${(0.18 + 0.82 * Math.max(0, q)).toFixed(3)})`,
      );
    }
  }
  if (h.sombreros) {
    const u = t % h.part.dur,
      [desde, hasta] = h.part.enMano,
      [dx, dy, giro, tam] = h.curvas.sombrero(t);
    for (const e of h.sombreros) {
      const [cx, cy, suGiro, suTam] = numeros(e.dataset.centro);
      const [x, y, g, k] =
        u > desde && u < hasta
          ? [muneca[0] + dx, muneca[1] + dy, giro - suGiro, tam / suTam]
          : [118, 41.4, 0, 1];
      e.setAttribute('transform', `translate(${x} ${y}) rotate(${g}) scale(${k}) translate(${-cx} ${-cy})`);
    }
  }

  // Lo que sigue al cuerpo con retraso
  if (h.escudo) {
    const [ex, ey, tam] = h.curvas.escudo(t);
    h.escudo.style.transform = `translate(${ex.toFixed(2)}px,${(ey - limita(vy * 0.02, 2)).toFixed(2)}px) rotate(${limita(vy * 0.03 - vr * 0.05, 4).toFixed(2)}deg) scale(${tam.toFixed(3)})`;
  }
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

// Al acabar en el charco, de ponerse los guantes, de quitarse la N95, de girar el bisturí, de enrollar el diploma o del rebote en el visor, en medio segundo pasa a moverse según su ánimo
function calmar(antes, svg) {
  if (['guantes', 'n95', 'visor', 'bisturi', 'diploma'].includes(svg.dataset.mueve))
    svg.dataset.mueve = svg.dataset.animo; // ya acabó
  const h = armarHemi(svg, true);
  return enlazar(h, antes, antes.part.dur - 0.001, h.part.inicio || 0); // donde se quedó
}
// `h` empieza como estaba `antes` en su segundo `fin` y en medio segundo (o lo que diga su `enlace`) toma su propio movimiento
function enlazar(h, antes, fin, t0 = h.part.inicio || 0) {
  const pasa = (vieja, nueva) => {
    const de = vieja(fin);
    return (t) => {
      const u = Math.max(0, Math.min(1, (t - t0) / (h.part.enlace || 0.5))),
        a = nueva(t);
      // el sombrero que lleva en la mano, por ejemplo, no tiene de dónde venir
      return de.length === a.length ? mezcla(de, a, u * u * (3 - 2 * u)) : a;
    };
  };
  // en las poses por escenas hay varios brazos por lado, uno por escena: de otro dibujo, el último, que es el que se ve
  const brazo = (b, i) =>
    antes.svg === h.svg ? antes.brazos[i] : antes.brazos.findLast((v) => v.izq === b.izq);
  return {
    ...h,
    propio: h, // sin el enlace, para volver a él
    curvas: Object.fromEntries(Object.entries(h.curvas).map(([n, f]) => [n, pasa(antes.curvas[n], f)])),
    brazos: h.brazos.map((b, i) => ({ ...b, curva: pasa(brazo(b, i).curva, b.curva) })),
  };
}

// ---------- Reloj ----------
// Un solo reloj para todos los Hemis a la vista; se detiene cuando no queda ninguno.
(() => {
  const hemis = new Map(); // svg → { h, desde, visible, espera }
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  const segundo = (x, ahora) => (ahora - x.desde) / 1000 + (x.h.part.inicio || 0);
  let corriendo = 0;
  const visibles = new IntersectionObserver((es) =>
    es.forEach((e) => {
      const x = hemis.get(e.target);
      if (x) x.visible = e.isIntersecting;
    }),
  );
  // Lo que anima el css no empieza hasta que se pinta, y en un equipo lento eso tarda: la partitura toma su hora
  const ponerEnHora = (svg, x) => {
    const css = svg.getAnimations({ subtree: true }).filter((a) => a.animationName);
    x.espera = css.some((a) => a.pending);
    if (!x.espera) x.desde = Math.max(x.desde, ...css.map((a) => a.startTime));
  };
  const cuadro = (ahora) => {
    let quedan = false;
    // antes de mover a ninguno, para no recalcular estilos con cada uno
    for (const [svg, x] of hemis) if (x.espera) ponerEnHora(svg, x);
    for (const [svg, x] of hemis)
      if (!svg.isConnected) {
        hemis.delete(svg);
        visibles.unobserve(svg);
      } else if (!svg.classList.contains('vivo')) x.pausa = true;
      else {
        quedan = true;
        // Empieza o termina de caminar por su cuarto (js/paseo.js)
        const camina = svg.classList.contains('camina');
        if (camina === !x.quieto) {
          const antes = x.h;
          if (camina) x.quieto = antes.propio || antes;
          // lo mandan al Armario a media entrada: no vuelve a cruzar al llegar al casillero
          if (camina && x.quieto.part.cruza) {
            svg.classList.remove('anim-patina');
            x.quieto = armarHemi(svg);
          }
          const h = camina ? (x.andando ||= armarHemi(svg, false, cruzado(svg, PARTITURAS.paseo))) : x.quieto;
          x.h = enlazar(h, antes, segundo(x, ahora));
          Object.assign(x, { desde: ahora, espera: true });
          // Las secuencias propias (el martillazo, la linterna…) van a la par del css: esperan y empiezan de nuevo
          if (x.quieto.part.tienda)
            for (const a of svg.getAnimations({ subtree: true }))
              if (a.animationName) {
                a.currentTime = 0;
                if (camina) a.pause();
                else a.play();
              }
          if (!camina) x.quieto = null;
        }
        const { vueltas, dur } = x.h.part;
        if (vueltas && ahora - x.desde >= vueltas * dur * 1000 && !svg.classList.contains('tienda'))
          Object.assign(x, { h: calmar(x.h, svg), desde: ahora });
        if (x.visible) {
          const t = segundo(x, ahora);
          moverHemi(x.h, t);
          if (x.h.oxigeno) soplarOxigeno(x.h, ahora / 1000, x.h.curvas.viaje(t)[0]);
        }
      }
    corriendo = quedan && !calma.matches ? requestAnimationFrame(cuadro) : 0;
  };
  const buscar = () => {
    if (calma.matches) return;
    let hay = false;
    for (const svg of document.querySelectorAll('svg.mascot.vivo')) {
      if (!hemis.has(svg)) {
        svg.classList.add('fluido');
        // al abrir la app (js/vistas/inicio.js): `va`, cuánto lleva del gesto; `sigue`, el Hemi del gesto anterior
        const { va = 0, sigue } = svg,
          x = hemis.get(sigue),
          suyo = armarHemi(svg),
          h = x ? enlazar(suyo, x.h, segundo(x, performance.now())) : suyo;
        hemis.set(svg, { h, desde: performance.now() - va, visible: true, espera: true });
        visibles.observe(svg);
      } else if (hemis.get(svg).pausa)
        // a la par del css, que empieza de nuevo
        Object.assign(hemis.get(svg), { pausa: false, desde: performance.now(), espera: true });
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
