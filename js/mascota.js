// Dibujo de Hemi (SVG por capas), al estilo de las láminas de Jorge (docs/hemi/): caricatura 2D de
// línea oscura y fina, colores planos con sombra "cel" (una media luna más oscura abajo a la derecha)
// y brillos de goma. Hemi es un eritrocito bicóncavo con la cara en la depresión central: ojos crema
// grandes con pupilas pequeñas y algo desparejas, boca ancha con dos dientes, brazos y piernas de fideo,
// guantes blancos (parte de su ropa de siempre), zapatos vino y una mochila pequeña de la que salen
// burbujas de O₂.
//
// hemi({ etapa, nivel, salud, animo, equip, extra, ctx, cls, nombre }) devuelve el SVG como texto.
//   etapa  0 Cachimbo · 1 Externo · 2 Interno · 3 Residente · 4 Especialista (la etapa cambia la ropa,
//          nunca el color: el color es la salud)
//   salud  'normal' | 'hierro' | 'palido' | 'blanco'
//   animo  una clave de ANIMOS
//   equip  ids de accesorios puestos (catálogo en js/catalogo.js)
//   extra  ids que se dibujan solo esta vez (p. ej. 'birrete' en la evolución a Especialista)
//   ctx    datos que cambian algunos accesorios: { racha, hora, color }
//   cls    clases del <svg>; con 'vivo' Hemi se mueve (respira, parpadea, saluda…: css/estilos.css)

const LINEA = '#1F1112';
// Colores del pelo, medidos en las referencias de docs/hemi/referencias/ (los usa el mechón del copete).
const PELO = { base: '#47362F', claro: '#7B675E' };
// Peinados recortados de las referencias (img/peinados/, hechos con docs/hemi/recorte/): x, y, ancho y alto en
// unidades de Hemi. Van en archivos aparte para que el navegador los cargue una vez aunque haya muchos Hemis.
const PEINADOS_IMG = {
  copete: [59.05, 20.53, 131.91, 56.32],
  melena: [69.25, 37.3, 107.43, 48.83],
  'melena-atras': [21.31, 19.93, 208.74, 170.17],
  rulos: [47.49, 17.53, 145.17, 65.31],
  afro: [31.51, 6.03, 177.12, 93.47],
};
const imagen = (href, [x, y, w, h]) =>
  `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const peloImg = (archivo) => imagen(`img/peinados/${archivo}.webp`, PEINADOS_IMG[archivo]);
// Medalla de platino, cara de mewing, escudo y halo, recortados de los dibujos de Jorge (docs/hemi/recorte/:
// medalla.py, escudo.py, halo.py, gorro.py, bufanda.py, polo.py, linterna.py, botas.py, termometro.py, martillo.py, sombrero.py, gafas.py, corbatin.py, mascarilla.py, gorra.py, historia.py, mono.py, guardia.py, lentes_profesor.py, suero.py, bata_cafe.py, n95.py, chalan.py, pulseras.py, zapatos.py, visor.py, morsa.py, corona_hemoglobina.py, ambo_circulacion.py, monoculo.py, estetoscopio.py, patines.py, oxigeno.py, aureola.py, epp.py, aura2020.py y aura2020_transforma.py).
const MEDALLA_IMG = [50.25, 108, 135.75, 93.5];
const CARA_IMG = [70, 50, 98, 124];
const ESCUDO_IMG = [-1.2, 82, 68.4, 84];
const HALO_IMG = [-55, -21, 110, 42]; // desde el centro del aro
const CELULA_IMG = [-9.5, -9.5, 19, 19];
const GORRO_IMG = [73.3, 2.26, 89.4, 60.39];
const BORLA_IMG = [146.8, 26.33, 10.74, 35.46];
const BUFANDA_IMG = [42, 100, 152, 78];
const PUNTAS_IMG = [52, 157, 50, 60];
const POLO_IMG = [48, 124, 140, 62];
const BATA_CAFE_IMG = [46, 120, 144, 66];
// N95 de batalla: la puesta y la marca, desde su centro (N95_EN, en la cara); la que cuelga, desde donde la agarra
const N95_IMG = {
  n95: [-37.83, -32.28, 75.66, 64.79],
  'n95-mano': [-17.94, -3.68, 42.78, 73.69],
  'n95-marca': [-36.74, -30.44, 73.48, 51.09],
};
const N95_EN = [118, 132.5];
// Monóculo: el aro, desde el centro del cristal (el ojo derecho); la cadenita, desde la argolla
const MONOCULO_IMG = {
  monoculo: [-22.66, -22.66, 47.09, 45.31],
  'monoculo-cadena': [-2.2, -1.81, 13.97, 51.04],
};
const monoculoImg = (n) => imagen(`img/accesorios/${n}.webp`, MONOCULO_IMG[n]);
const ARGOLLA = [162.7, 105.3];
// Patines de emergencia: el patín, en coordenadas del zapato; la rueda, desde su centro; la estela, desde el cuerpo
const PATINES_IMG = {
  patin: [-11.18, -19.53, 55.89, 40.3],
  'patin-rueda': [-7.45, -7.45, 14.9, 14.92],
  'patin-estela': [-0.12, -29.88, 108, 60.5],
};
const patinesImg = (n) => imagen(`img/accesorios/${n}.webp`, PATINES_IMG[n]);
// Burbuja de la estela de oxígeno, desde su centro y en diámetros
const OXIGENO_IMG = [-0.669, -0.669, 1.337, 1.337];
// Aureola de santo de guardia: los dibujos, de lienzo cuadrado, desde su centro. Con este lado, el aro mide 105
const AUREOLA_LADO = 132;
const aureolaImg = (n, lado) =>
  imagen(`img/accesorios/aureola-${n}.webp`, [-lado / 2, -lado / 2, lado, lado]);
const oxigenoImg = (cara) => imagen(`img/accesorios/oxigeno-${cara}.webp`, OXIGENO_IMG);
// Bigote de morsa sabia, desde su centro (MORSA_EN): la mitad izquierda, caída y levantada, y el soplido
const MORSA_IMG = {
  morsa: [-42.09, -2.37, 42.98, 36.16],
  'morsa-alto': [-48.12, -11.36, 49, 29.54],
  'morsa-soplo': [-35.67, -24.1, 67.91, 43.17],
};
const MORSA_EN = [118, 108.4];
const morsaImg = (n) => imagen(`img/accesorios/${n}.webp`, MORSA_IMG[n]);
// Escudo anti-preguntas trampa: el visor, en su sitio; la X y el choque, desde su centro
const VISOR_IMG = {
  visor: [62.52, 43, 110.95, 107],
  'visor-equis': [-29.87, -29.87, 59.74, 59.74],
  'visor-choque': [-27.06, -26.82, 54.13, 53.64],
};
const visorImg = (n) => imagen(`img/accesorios/${n}.webp`, VISOR_IMG[n]);
const n95 = (n) => imagen(`img/accesorios/${n}.webp`, N95_IMG[n]);
// Las cuatro manchas de café, de la gotita a la enorme, desde su centro
const MANCHAS_IMG = [
  [-2.52, -2.27, 5, 4.62],
  [-4.83, -4.28, 9.53, 8.74],
  [-11.21, -8.99, 22.81, 17.56],
  [-15.79, -13.23, 32.8, 30.91],
];
const CORAZON_IMG = [118.13, 150.84, 22.18, 18.91];
const MANGA_IMG = [-6, -11, 24, 22];
// La linterna, desde donde la agarra; el haz y el destello, desde el foco (que está a FOCO de la mano)
const LINTERNA_IMG = [-10.45, -34.96, 24.32, 68.78];
const HAZ_IMG = [-12.92, -17.29, 25.84, 19];
const DESTELLO_IMG = [-4.94, -3.33, 9.88, 9.88];
const FOCO = 32.5;
const ZAPATO_IMG = [-9.12, -12.46, 39.77, 21.46]; // en coordenadas del zapato
const AURA20_IMG = [13.0, -6.0, 218.96, 219.52];
// Transformación con el Aura de 20/20: el pelo dorado y las tres caras de la secuencia de Jorge
const PODER_IMG = {
  pelo: [36.83, -61.08, 171.07, 131.6],
  seria: [69.3, 70.62, 84.49, 51.39],
  grito: [69.65, 49.5, 84.14, 99.26],
  furia: [70.0, 49.5, 83.79, 99.97],
};
// Capucha del traje EPP de primera línea
const EPP_IMG = [39.83, 19.5, 152.96, 135.5];
const poderImg = (n) => imagen(`img/accesorios/poder-${n}.webp`, PODER_IMG[n]);
// Corona de hemoglobina; sus gemas: centro y radio
const CORONA_HB_IMG = [72.86, -11.44, 90.27, 63.13];
const CORONA_HB_GEMAS = [
  [83.5, 8.81, 6.05],
  [105.9, -0.02, 6.72],
  [130.1, -0.02, 6.72],
  [152.5, 8.81, 6.05],
];
const ESTETO_TUBO = [48.86, 75.64, 132.29, 76.05];
const ESTETO_CAMPANA = [-12.57, -16.16, 25.13, 28.8]; // desde su centro, que está en (115, 161)
const BOTA_IMG = [-13.27, -33.97, 32.39, 45.03]; // en coordenadas del zapato
// El martillo y las chispas, desde donde lo agarra; la estrella del golpe, desde su centro
const BISTURI_IMG = [-8.1, -53.9, 16.2, 89.8]; // docs/hemi/recorte/bisturi.py
// Diploma: enrollado (rollo y lazo) y abierto (hoja, rodillo de abajo y sello), desde la palma (docs/hemi/recorte/diploma.py)
const DIPLOMA_IMG = {
  lazo: [-14.3, -29.6, 28.5, 24.8],
  rollo: [-13.1, -60.6, 26.2, 78.6],
  sello: [-15.12, 43.68, 21, 30.45],
  hoja: [-35.49, -6.61, 62.68, 68.04],
  rodillo: [-35.17, 59.11, 62.79, 12.18],
};
const MARTILLO_IMG = [-32.94, -65.64, 55.14, 94.18];
const MARTILLO_CHISPAS = [-45.99, -69.42, 81.98, 42.7];
const MARTILLO_ESTRELLA = [-12.6, -12.6, 25.5, 25.5];
// Porta-suero: soporte, bolsa, bolsa con carita, gota, rayitas del goteo rápido y corazones
// Sombrero de chalán: puesto (también en la venia), inclinado en la mano y de perfil
const CHALAN_IMG = {
  puesto: [55, 22.04, 126, 38.73],
  alto: [-19.03, -8.9, 98.06, 57.8],
  perfil: [52.6, 25.3, 108.81, 35.4],
};
// Pulseras de hierro: desde la muñeca, con la mano hacia arriba. «Fe» y la molécula, desde su centro
const PULSERA_IMG = {
  pulsera: [-15.84, -7.32, 31.74, 9.06],
  fe: [-6.18, -6.18, 12.42, 12.42],
  molecula: [-9.84, -5.22, 19.74, 10.44],
};
const SUERO_IMG = {
  soporte: [-26.74, 32.49, 69.47, 182],
  bolsa: [-41.71, 40.6, 38.69, 133.95],
  feliz: [-38.38, 40.6, 35.36, 54.5],
  gota: [-23.82, 105.91, 6.24, 9.36],
  rapido: [-36.3, 97.18, 31.62, 23.92],
  alegria: [-57.73, 33.94, 104.42, 81.54],
};
// Linterna de guardia nocturna: sus cuatro cuadros, el haz, la polilla y la noche (luna y estrellas)
const GUARDIA_IMG = {
  apagada: [58.52, 34.01, 117.75, 37.13],
  parpadeo: [20.64, 12.54, 155.64, 58.61],
  prende: [7.13, 3.59, 169.15, 74.04],
  encendida: [58.52, 32.0, 117.75, 39.15],
  haz: [1.82, 1.8, 112.93, 59.06],
  polilla: [51.04, 18.13, 22.68, 17.22],
  noche: [37.77, -6.25, 138.75, 52.12],
};
// Moño de concentración: atado, soltándose, suelto (`flequillo` delante y `melena` detrás) y los brillos del final
const MONO_IMG = {
  atado: [43.33, 15.78, 140.72, 68.14],
  afloja: [33.77, -12.26, 193.02, 130.38],
  cae: [7.75, -12.01, 219.83, 173.68],
  flequillo: [41.73, 30.54, 143.64, 55.6],
  melena: [23.68, 30.54, 189.83, 154.49],
  brillos: [6.42, 10.37, 223.02, 189.42],
};
// Gorra «Modo Maratón»: los cuadros del giro, en orden, y lo que salta con el «clic»
const GORRA_IMG = {
  adelante: [72.05, -5.65, 84.9, 64.8],
  lado: [69.5, -1.15, 109.65, 58.65],
  casi: [62.75, 2.1, 104.7, 56.85],
  atras: [75.8, 5.35, 77.4, 51.9],
  clic: [61.85, -10.1, 105.3, 59.4],
  fiesta: [59.0, -9.05, 111.3, 59.1],
};
// Sombrero de SERUMS y sus chispas, en su sitio; la mariposa, desde el centro de su cuerpo
const SERUMS_IMG = [53.85, -2.26, 118.31, 59];
const SERUMS_ABIERTA = [-18.8, -12.55, 37.6, 25.7];
const SERUMS_CERRADA = [-9.45, -13.8, 23.25, 26.25];
const SERUMS_CHISPAS = [
  [55.88, -37.97, 113.6, 47.95],
  [53.46, -36.2, 121.65, 54.06],
];
// Mascarilla de burbujas y los 4 cuadros de su ráfaga, en su sitio
const BURBUJAS_IMG = [68.42, 107.36, 99.6, 45.58];
const BURBUJAS_RAFAGA = [
  [23.39, 34.86, 39.78, 39.27],
  [36.91, 33.83, 124.7, 33.91],
  [17.53, 12.67, 162.44, 67.32],
  [31.05, 18.79, 140.5, 37.99],
];
// Historia clínica, en píxeles del dibujo: el tablero los pasa a su escala
const HISTORIA_IMG = {
  tablero: [249, 148, 526, 744],
  sello: [442, 564, 259, 126],
  lapicero: [246, 182, 525, 655],
  brillos: [130, 88, 580, 806],
};
const PROFESOR_IMG = [67.98, 93.05, 100.04, 19.76];
// Gafas anti-Krebs, en su sitio
const KREBS_IMG = {
  montura: [67.47, 71.09, 101.05, 40.95],
  vaho: [77.81, 76.0, 80.39, 31.12],
  brillo: [77.65, 75.79, 80.71, 31.29],
  vapor: [73.56, 56.64, 88.75, 14.18],
  chispas: [69.22, 55.36, 97.56, 55.81],
  fiesta: [67.05, 51.02, 101.78, 75.73],
};
const CORBATIN_IMG = [-31.03, -15.95, 62.06, 31.89]; // desde el centro del nudo
const CORBATIN_FIESTA = [-35.43, -34.14, 70.86, 68.1];
const TERMO_IMG = [-7, 56, 36, 107.25];
const TERMO_LIQUIDO = [4.1, 64.7, 13.8, 55.8];
const TERMO_LLAMA = [-2.8, 24.2, 27.6, 36.6];
const TERMO_CHISPAS = [-27.4, 24.2, 78, 60];
const TERMO_DIA = 7.7; // lo que sube el líquido por cada día de racha, hasta 7
const BOCA_MEWING = [115.2, 123.6]; // centro de la boca de la cara de mewing
// Cara de mewing: cada ánimo con la suya, para no esconder los avisos de Hemi (pena, enojo, sueño, cansancio).
// Con nota muy baja (obnubilado) no hay dibujo y vuelve la cara propia de Hemi.
const CARA_MEWING = {
  sonriente: 'normal',
  feliz: 'normal',
  saltando: 'normal',
  euforico: 'normal',
  celebrando: 'normal',
  serio: 'normal',
  pensando: 'normal',
  cansado: 'cansado',
  agotado: 'agotado',
  triste: 'triste',
  muy_triste: 'triste',
  enojado: 'enojado',
  dormido: 'dormido',
};
// Indignado: los de CARA_PROPIA conservan su cara y los demás ponen la de enojo, igual que caraIndignada()
const caraVisible = (animo, indignado) =>
  (CARA_MEWING[animo] && indignado && !CARA_PROPIA.includes(animo) ? 'enojado' : CARA_MEWING[animo]) || null;
// cuerpo: color base · sombra: media luna de sombra · hondo: fondo de la depresión · oscuro: bordes · brillo: luz · zapato: vino, más
// claro si está pálido
const PIEL = {
  normal: {
    cuerpo: '#E42B22',
    sombra: '#B31A1B',
    hondo: '#D4231E',
    oscuro: '#7E1012',
    brillo: '#F79C92',
    zapato: '#54303C',
  },
  hierro: {
    cuerpo: '#860D12',
    sombra: '#590709',
    hondo: '#730A0F',
    oscuro: '#360305',
    brillo: '#B04A46',
    zapato: '#4A1A22',
  },
  palido: {
    cuerpo: '#E49C96',
    sombra: '#C67D77',
    hondo: '#DA8F88',
    oscuro: '#985853',
    brillo: '#F8D5CF',
    zapato: '#7A4B50',
  },
  blanco: {
    cuerpo: '#FAEFE1',
    sombra: '#DFCAB5',
    hondo: '#F3E4D2',
    oscuro: '#A48D78',
    brillo: '#FFFFFF',
    zapato: '#C9A9A0',
  },
};

// Cara y postura de cada ánimo.
const ANIMOS = {
  // sonriente: el Hemi de todos los días en rojo normal (cara amigable); feliz: meta cumplida
  sonriente: { ojos: 'sonrientes', boca: 'sonrisa', brazos: 'saludo' },
  feliz: { ojos: 'sonrientes', boca: 'abierta', brazos: 'saludo' },
  euforico: { ojos: 'euforicos', boca: 'euforia', brazos: 'euforia', piernas: 'correr', extra: 'euforia' },
  saltando: { ojos: 'normal', boca: 'abierta', brazos: 'saludo', piernas: 'correr' },
  serio: { ojos: 'serios', boca: 'recta', brazos: 'cintura' },
  pensando: { ojos: 'arriba', boca: 'cerrada', brazos: 'menton' },
  triste: { ojos: 'tristes', boca: 'triste', brazos: 'caidos', piernas: 'flojas' },
  muy_triste: { ojos: 'llorosos', boca: 'llanto', brazos: 'boca', piernas: 'juntas' },
  enojado: { ojos: 'enojados', boca: 'grito', brazos: 'cintura', piernas: 'plantado', extra: 'vapor' },
  celebrando: { ojos: 'cerrados', boca: 'risa', brazos: 'punoCorrea', piernas: 'correr', extra: 'confeti' },
  obnubilado: { ojos: 'espiral', boca: 'baba', brazos: 'desmayo', piernas: 'correr', extra: 'estrellas' },
  cansado: { ojos: 'cansados', boca: 'triste', brazos: 'caidos', extra: 'sudor' },
  agotado: { ojos: 'cansados', boca: 'triste', brazos: 'desmayo', extra: 'sudor' },
  dormido: { ojos: 'dormidos', boca: 'dormida', brazos: 'caidos', extra: 'zzz' },
};

// Capa "indignado" (repaso atrasado, solo en Inicio): brazos cruzados y ceja indignada sobre el ánimo. Los
// ánimos de cansancio, tristeza y enojo conservan su cara (y su sudor o vapor); los demás pasan a una cara
// de enojo, porque una sonrisa con la ceja indignada no se entendería.
const CARA_PROPIA = ['cansado', 'agotado', 'triste', 'muy_triste', 'enojado'];
function caraIndignada(animo) {
  if (!CARA_PROPIA.includes(animo))
    return { ojos: 'indignados', boca: 'indignada', brazos: 'cruzados', extra: 'indignacion' };
  const { ojos, boca, extra } = ANIMOS[animo];
  return { ojos, boca, brazos: 'cruzados', extra };
}

// Con el bigote de morsa sabia, de estos ánimos suspira cada cierto rato (conSuspiro, js/movimiento.js)
const SUSPIRAN = ['sonriente', 'feliz', 'serio', 'pensando', 'triste', 'muy_triste', 'cansado', 'agotado'];

let hemiSerie = 0; // para que los recortes (clipPath) de cada dibujo tengan id único

// ---------- Ayudantes de dibujo ----------
const red1 = (n) => Math.round(n * 10) / 10;
const pxy = (p) => `${red1(p[0])} ${red1(p[1])}`;
const polilinea = (ps) => ps.map(pxy).join(' L');
const trazo = (d, color, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra ? ' ' + extra : ''}/>`;
// Línea gruesa con contorno (correas, tubos, cordones)
const cordel = (d, color, w, extra = '') => trazo(d, LINEA, w + 2.8) + trazo(d, color, w, extra);
const brilloD = (d, w = 2.4, o = 0.7) => trazo(d, '#fff', w, `stroke-opacity="${o}"`);
const textoSvg = (x, y, txt, size, color, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="${color}"${extra ? ' ' + extra : ''}>${txt}</text>`;

// Puntos de un arco de elipse (ángulos en grados, 0 = derecha, 90 = abajo).
const arco = (cx, cy, rx, ry, a1, a2, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a1 + ((a2 - a1) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });

// Curva suave que pasa por los puntos (Catmull-Rom convertida a Bézier).
function curvaSuave(pts, cerrada = true) {
  const n = pts.length;
  const P = (i) => (cerrada ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pxy(pts[0])}`;
  for (let i = 0; i < (cerrada ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${pxy(c1)} ${pxy(c2)} ${pxy(p2)}`;
  }
  return cerrada ? d + ' Z' : d;
}

// Puntos a lo largo de una recta (2 puntos), Bézier cuadrática (3) o cúbica (4); con más puntos, tal cual.
function muestrearCurva(ps, n = 20) {
  if (ps.length > 4) return ps;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      u = 1 - t;
    const pesos =
      ps.length === 2
        ? [u, t]
        : ps.length === 3
          ? [u * u, 2 * u * t, t * t]
          : [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((j) => pesos.reduce((s, w, k) => s + w * ps[k][j], 0));
  });
}

// Bordes izquierdo y derecho de una línea con grosor variable ancho(t), t de 0 a 1.
function bordesConGrosor(pts, ancho) {
  const izq = [],
    der = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / L,
      ny = (b[0] - a[0]) / L;
    const w = ancho(i / (pts.length - 1)) / 2;
    izq.push([p[0] + nx * w, p[1] + ny * w]);
    der.push([p[0] - nx * w, p[1] - ny * w]);
  });
  return { izq, der };
}

// Forma cerrada y ahusada alrededor de una curva (mechones, cejas, brillos, lágrimas).
function formaAhusada(ps, ancho, pasos = 16) {
  const { izq, der } = bordesConGrosor(muestrearCurva(ps, pasos), ancho);
  return `M${polilinea(izq)} L${polilinea(der.reverse())} Z`;
}
const huso =
  (w, base = 0) =>
  (t) =>
    base + (w - base) * Math.sin(Math.PI * t);

// Relleno con sombra tipo cel: la forma en el tono de sombra y, recortada a ella, la misma forma corrida
// hacia arriba a la izquierda en el tono base; queda una media luna de sombra abajo a la derecha.
// `dentro` se dibuja recortado a la forma (rayas, estampados, bandas).
function conVolumen(id, d, base, sombra, { dx = -3, dy = -3, borde = 2.6, dentro = '' } = {}) {
  return (
    `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${sombra}"/>` +
    `<g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(${dx} ${dy})"/>${dentro}</g>` +
    `<path d="${d}" fill="none" stroke="${LINEA}" stroke-width="${borde}" stroke-linejoin="round" stroke-linecap="round"/>`
  );
}

// ---------- Geometría ----------
// Proporciones medidas sobre la vista de frente de Jorge: cuerpo apenas más ancho que alto; depresión
// centrada de ~0,6 del radio; ojos de ~0,21 del radio, separados (centros a ~0,35 del ancho) y algo
// por encima del centro; boca ancha y baja (~0,3 del ancho) por debajo del centro.
const CU = { x: 118, y: 106, rx: 70, ry: 66 }; // cuerpo
const HOYO = { x: 114.5, y: 107, rx: 41, ry: 43 }; // depresión central (la cara)
const OJOS = [
  { x: 94, y: 90, r: 15.6 },
  { x: 142, y: 90, r: 15.6 },
];
// Hemi mira un poco de lado (vista 3/4 de las láminas): la cara y lo que lleva en ella van corridos hacia la izquierda
const GIRO = -5;
// Punto del contorno del cuerpo (d > 0: hacia afuera).
const enCuerpo = (ang, d = 0) => {
  const a = (ang * Math.PI) / 180;
  return [red1(CU.x + (CU.rx + d) * Math.cos(a)), red1(CU.y + (CU.ry + d) * Math.sin(a))];
};
// Contorno algo irregular, como dibujado a mano.
const CUERPO_D = curvaSuave(
  [0, 0.8, 1.4, 0.6, -0.6, -1.2, -0.6, 0.4, 1, 0.8, -0.2, -1, -0.6, 0.4, 1, 0.4].map((w, i) =>
    enCuerpo(i * 22.5 - 90, w),
  ),
);

// ---------- Brazos, piernas, guantes y zapatos ----------
// Brazo o pierna de "fideo": fino y parejo, con el contorno abierto en la base (así parece que nace del cuerpo)
// y una línea de sombra del lado de abajo a la derecha.
function extremidad(ps, w, color, sombra) {
  const [relleno, pliegue, borde] = trazosExtremidad(ps, w);
  return (
    `<path d="${relleno}" fill="${color}"/>` +
    trazo(pliegue, sombra, 2.2, 'stroke-opacity=".75"') +
    trazo(borde, LINEA, 2.4)
  );
}
// Los tres trazos (relleno, sombra y contorno): js/movimiento.js los vuelve a calcular al doblar el brazo
function trazosExtremidad(ps, w) {
  const pts = muestrearCurva(ps);
  const { izq, der } = bordesConGrosor(pts, () => w);
  const m = Math.floor(pts.length / 2);
  const lado = izq[m][0] - pts[m][0] + (izq[m][1] - pts[m][1]) > 0 ? izq : der;
  const sombraPts = lado.map((q, i) => [
    pts[i][0] + (q[0] - pts[i][0]) * 0.55,
    pts[i][1] + (q[1] - pts[i][1]) * 0.55,
  ]);
  return [
    `M${polilinea(izq)} L${polilinea([...der].reverse())} Z`,
    `M${polilinea(sombraPts)}`,
    `M${polilinea(izq)} M${polilinea(der)}`,
  ];
}

// Glóbulos que avanzan a lo largo de un trazo: rayas cortas que el CSS corre (.flujo)
const flujoSVG = (d) =>
  [
    [LINEA, 8],
    ['#E2383A', 5.4],
    ['#A81E28', 2.2],
  ]
    .map(([color, w]) => trazo(d, color, w, 'class="flujo" stroke-dasharray="1.8 14.2"'))
    .join('');
// Manga de la prenda puesta, sobre la primera parte del brazo.
function manga(ps, { color, sombra, largo, img, puno, flujo, cinta }) {
  if (img) return `<g class="hemi-manga" transform="${giroManga(ps)}">${imagen(img, MANGA_IMG)}</g>`;
  const [relleno, pliegue, borde, camisa, gemelo, botones, medio] = trazosManga(ps, largo, puno);
  return (
    `<g class="hemi-manga" data-largo="${largo}"${puno ? ` data-puno="${puno}"` : ''}><path d="${relleno}" fill="${color}" stroke="${color}" stroke-width="2.4"/>` +
    trazo(pliegue, sombra, 3.2) +
    trazo(borde, LINEA, 2.6, 'stroke-linejoin="round"') +
    (puno
      ? `<path d="${camisa}" fill="#fff" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/>` +
        trazo(gemelo, cinta ? sombra : ORO.base, 2.6) +
        (cinta
          ? trazo(botones, sombra, 1.6) + trazo(medio, cinta, 2.8)
          : trazo(botones, ORO.base, 1.9, 'stroke-dasharray="0 3.4"'))
      : '') +
    (flujo ? flujoSVG(camisa) : '') +
    '</g>'
  );
}
// Manga de imagen: sale del hombro hacia donde va el brazo (la izquierda, en espejo)
function giroManga(ps) {
  const [x, y] = ps[0],
    [a, b] = muestrearCurva(ps).find((q) => Math.hypot(q[0] - x, q[1] - y) >= 13);
  const giro = red1((Math.atan2(b - y, a - x) * 180) / Math.PI);
  return `translate(${red1(x)} ${red1(y + 2)}) rotate(${giro}) scale(1 ${a < x ? -1 : 1})`;
}
// puno: hasta dónde llega el puño de la camisa que asoma de la manga (con su gemelo y los botones del saco). Con `cinta` es
// el elástico del traje EPP, y la cinta sellada corre por el medio
function trazosManga(ps, largo, puno) {
  const todos = muestrearCurva(ps),
    corte = Math.round(20 * largo),
    pts = todos.slice(0, corte + 1);
  const { izq, der } = bordesConGrosor(pts, (t) => 13 - 2.5 * t);
  const ida = polilinea(izq),
    vuelta = polilinea([...der].reverse());
  const m = Math.floor(pts.length / 2);
  const lado = izq[m][0] - pts[m][0] + (izq[m][1] - pts[m][1]) > 0 ? izq : der;
  const pliegue = lado
    .map((q, i) => [pts[i][0] + (q[0] - pts[i][0]) * 0.45, pts[i][1] + (q[1] - pts[i][1]) * 0.45])
    .slice(2, -1);
  const trazos = [`M${ida} L${vuelta} Z`, `M${polilinea(pliegue)}`, `M${ida} L${vuelta}`];
  // sin puño, el centro de la manga: por ahí van los glóbulos del ambo (flujoSVG, tres trazos)
  if (!puno) return [...trazos, ...Array(3).fill(`M${polilinea(pts.slice(0, -1))}`)];
  const asoma = todos.slice(corte, Math.round(20 * puno) + 1),
    camisa = bordesConGrosor(asoma, () => 9.6),
    medio = asoma[1];
  const boton = (i) => [(pts[i][0] + lado[i][0]) / 2, (pts[i][1] + lado[i][1]) / 2];
  return [
    ...trazos,
    `M${polilinea(camisa.izq)} L${polilinea([...camisa.der].reverse())} Z`,
    `M${pxy(medio)} l.01 0`,
    `M${pxy(boton(corte - 1))} L${pxy(boton(corte - 4))}`,
    `M${polilinea(pts)}`,
  ];
}

// Guante blanco de caricatura, con el puño enrollado. Coordenadas locales: la muñeca en (0, 0) y los dedos hacia
// arriba (−y). tipo: 'abierta' (saluda), 'suelta' (mano relajada), 'puno', 'indice' o 'pulgar' (puño con ese dedo
// estirado), 'pinza' (tres dedos juntos sobre un borde, como el ala de un sombrero; el pulgar va por detrás: `pulgarPinza`) o 'aro' (rodea
// un disco con el índice y el pulgar).
const GUANTE = { blanco: '#FFFFFF', sombra: '#D3DBE5', linea: '#8C98A8' };
const ESCALA_GUANTE = 0.9;
const PUNO_D =
  'M-9 -13 C-9.6 -19 -4 -20.4 0 -20.4 C5 -20.4 9.8 -18.6 9.6 -12.6 C9.4 -7 7.4 -4 5.4 -3 H-5.4 C-7.6 -4.6 -8.6 -8 -9 -13 Z';
const NUDILLOS = [
  ['-5.6 -17.6', '-5.6 -18.4', 6.4],
  ['0 -18.4', '0 -19.6', 6.6],
  ['5.4 -17.4', '5.4 -18.2', 6.2],
];
// palma; dedos: [inicio, fin, ancho]; pliegues: rayas grises
const MANOS = {
  abierta: {
    palma:
      'M-5.6 -3 C-8.8 -7 -9.6 -14.6 -6 -18 C-2 -20.6 5 -20.4 7.6 -16 C9.8 -11.6 8.6 -6 5.6 -3 C2 -2.2 -2 -2.2 -5.6 -3 Z',
    dedos: [
      ['-5.6 -16.4', '-12.4 -26.4', 5.6],
      ['-1.6 -18', '-3.8 -32', 5.8],
      ['3.8 -17.4', '6.4 -30.6', 5.6],
      ['6 -9.6', '15.2 -16', 5.6],
    ],
    pliegues: 'M-3.6 -8 L-4.4 -12.6 M0 -8.4 L0 -13.4 M3.6 -8 L4.2 -12.6',
  },
  suelta: {
    palma:
      'M-5.4 -3 C-7.8 -7 -8 -13.4 -5.4 -16.8 C-2 -19 4 -19 6.4 -15.8 C8.4 -12 7.6 -6 5.4 -3 C2 -2.2 -2 -2.2 -5.4 -3 Z',
    dedos: [
      ['-4.6 -15.4', '-6.2 -24.6', 5.4],
      ['0 -16.4', '-0.4 -27.4', 5.6],
      ['4.4 -15.4', '5.2 -24.4', 5.4],
      ['-5.4 -8.6', '-11.6 -14.6', 5.2],
    ],
    pliegues: 'M-2.6 -8 L-3 -12.2 M0.6 -8.2 L0.6 -12.8 M3.6 -8 L4 -12',
  },
  puno: { palma: PUNO_D, dedos: NUDILLOS },
  indice: { palma: PUNO_D, dedos: [...NUDILLOS, ['-5 -17', '-6 -32.4', 5.6]] },
  pulgar: {
    palma: PUNO_D,
    dedos: [...NUDILLOS, ['-3.4 -17', '-4.8 -28.6', 7.6]],
    pliegues: 'M9 -16.4 H1.6 M9.2 -12.4 H0.8 M8.6 -8.4 H1.6', // los otros dedos, doblados de lado
  },
  pinza: {
    palma: 'M-7 -3 C-9.6 -7 -9.8 -14 -8 -18 C-3 -20 4 -20 8 -18 C9.8 -14 9.4 -7 7 -3 C2 -2.2 -2 -2.2 -7 -3 Z',
    dedos: [
      ['-6.2 -15', '-6.4 -25', 5],
      ['6.2 -15', '6.4 -25', 5],
      ['0 -15', '0 -27.5', 5],
    ],
    pliegues: 'M-3.2 -7.4 V-11.5 M0.6 -7.4 V-12',
  },
  aro: {
    palma: 'M-7 -3 C-9.6 -7 -9.8 -12 -8 -15 C-3 -17 4 -17 8 -15 C9.8 -12 9.4 -7 7 -3 C2 -2.2 -2 -2.2 -7 -3 Z',
    dedos: [
      ['-6 -13', '-6 -13 Q-17 -20 -13 -31.4', 5],
      ['6 -13', '6 -13 Q17 -20 13 -31.4', 5],
      ['-3 -14', '-3 -17.4', 4.4],
      ['3 -14', '3 -17.4', 4.4],
    ],
    pliegues: 'M-3.2 -7.4 V-11 M0.6 -7.4 V-11.4',
  },
  // juntas en el pecho: de canto. La palma, recta, se apoya en la de la otra; el puño del guante sigue al brazo
  junta: {
    svg: (color) =>
      `<g transform="translate(1 4.4)" stroke="${LINEA}" stroke-width="2.7" stroke-linejoin="round">` +
      `<ellipse cx="-7.4" cy=".6" rx="4.4" ry="7.4" transform="rotate(14 -7.4 .6)" fill="${color.blanco}"/>` +
      `<path class="guante-palma" d="M6.4 1.2 V-27.6 C6.4 -31.4 3.2 -31.8 1.2 -28.8 C-3.6 -21.6 -7 -13.4 -7 -5.6 C-7 -1.8 -5 0.2 -1.8 0.9 C1 1.5 4 1.5 6.4 1.2 Z" fill="${color.blanco}"/>` +
      trazo('M-4.6 -3.2 C-2 -1.6 1.4 -1.2 4.4 -1.4', color.sombra, 1.8) +
      trazo('M-2.2 -15.4 C1 -13.8 2 -10.6 1.8 -7', LINEA, 2) +
      `</g>`,
  },
};
// latex: con los guantes celestes del ambo de sala de operaciones. Abierta es la ilustración de Jorge; las demás manos, las
// de siempre en celeste. `estira` y `plac` son de cuando se los pone y `blanca`, la mano antes de ponérselo
MANOS.blanca = MANOS.abierta;
const GUANTE_LATEX = { blanco: '#6CCBFB', sombra: '#2AA5E8', linea: '#1C7FB8' };
const latexAbierto = imagen('img/accesorios/guante.webp', [-18.2, -32.3, 38.2, 36.6]);
const LATEX = {
  abierta: latexAbierto,
  estira: `<g class="latex-estira">${imagen('img/accesorios/guante-estira.webp', [-18.2, -32.3, 38.2, 45.6])}</g>`,
  plac: `<g class="latex-plac">${imagen('img/accesorios/plac.webp', [-26.2, -25.4, 52.5, 50.7])}</g>${latexAbierto}`,
};
function guante(x, y, ang, tipo = 'abierta', espejo = false, latex = false) {
  const lugar = `translate(${red1(x)} ${red1(y)}) rotate(${red1(ang)})`;
  if (latex && LATEX[tipo])
    return `<g transform="${lugar}${espejo ? ' scale(-1 1)' : ''}">${LATEX[tipo]}</g>`;
  const color = latex && tipo !== 'blanca' ? GUANTE_LATEX : GUANTE;
  const e = espejo ? -ESCALA_GUANTE : ESCALA_GUANTE;
  const enSuLugar = (svg) => `<g transform="${lugar} scale(${e} ${ESCALA_GUANTE})">${svg}</g>`;
  const { palma, dedos, pliegues, svg: propio } = MANOS[tipo];
  if (propio) return enSuLugar(propio(color));
  const capsula = (a, b, w, tinta) =>
    `<path d="M${a} L${b}" fill="none" stroke="${tinta}" stroke-width="${w}" stroke-linecap="round"/>`;
  const svg =
    dedos.map(([a, b, w]) => capsula(a, b, w + 5, LINEA)).join('') +
    `<path d="${palma}" fill="${LINEA}" stroke="${LINEA}" stroke-width="5" stroke-linejoin="round"/>` +
    dedos.map(([a, b, w]) => capsula(a, b, w, color.blanco)).join('') +
    `<path d="${palma}" fill="${color.blanco}"/>` +
    trazo('M6 -4.8 C8 -8 8.4 -11.6 7 -15', color.sombra, 2.2) +
    (pliegues
      ? trazo(pliegues, color.linea, 1.2)
      : // nudillos y pulgar por delante del puño
        trazo('M-2.8 -21 L-2.7 -15.6 M2.7 -20.8 L2.6 -15.4', LINEA, 1.3) +
        capsula('-6.4 -7.8', '1.4 -11', 9.4, LINEA) +
        capsula('-6.4 -7.8', '1.4 -11', 4.8, color.blanco)) +
    // puño enrollado
    `<path d="M-7.4 -5.2 C-10 -4.8 -10.2 1.4 -7.8 2 C-3 3.6 3 3.6 7.8 2 C10.2 1.4 10 -4.8 7.4 -5.2 C3 -6.6 -3 -6.6 -7.4 -5.2 Z" fill="${color.blanco}" stroke="${LINEA}" stroke-width="2.5" stroke-linejoin="round"/>` +
    trazo('M-6.6 0.2 C-2.4 1.6 2.8 1.6 7 0', color.sombra, 1.8);
  return enSuLugar(svg);
}

// Zapato de Hemi, liso y del color de su piel: el tobillo en (0, 0), la punta hacia +x y la suela en y ≈ 7.5.
const ZAPATO_D =
  'M-6.4 -5 C-8.4 -1 -9 4.4 -5.6 6.4 C0 8 12 8 18.6 7 C23.4 6 22.6 1 18 -1.6 C12.6 -4.6 9 -7.2 3.8 -8 C0 -8.4 -4.6 -8 -6.4 -5 Z';
const zapatoHemi = (color) =>
  `<path d="${ZAPATO_D}" fill="${color}"/>` +
  `<path d="M-7.6 2 C0 5 12 4.4 21 3.4 C21.6 5.6 20.4 6.8 18.6 7 C12 8 0 8 -5.6 6.4 C-7 5.4 -7.6 3.8 -7.6 2 Z" fill="#000" fill-opacity=".22"/>` +
  trazo(ZAPATO_D, LINEA, 3);
// Pone un dibujo de calzado (en coordenadas del zapato) en cada pie.
const enPie = (x, y, ang, dir) =>
  `translate(${red1(x)} ${red1(y)}) rotate(${red1(ang)}) scale(${dir * 0.82} 0.82)`;
const enPies = (c, dibujo) =>
  c.zapatos
    .map(
      ([x, y, ang, dir], i) => `<g class="hemi-pie" transform="${enPie(x, y, ang, dir)}">${dibujo(c, i)}</g>`,
    )
    .join('');

// Posturas. i: brazo de la izquierda (de quien mira), d: el de la derecha; gi/gd: tipo de guante;
// ai/ad: giro extra del guante. Los puntos son la curva del brazo, del hombro a la muñeca.
const BRAZOS = {
  saludo: {
    i: [
      [52, 118],
      [28, 108],
      [25, 72],
    ],
    d: [
      [180, 124],
      [226, 134],
      [226, 164],
      [177, 142],
    ],
    dObjeto: [
      [181, 132],
      [212, 168],
      [176, 162],
    ],
    gi: 'abierta',
    gd: 'puno',
    delante: true, // la mano que saluda pasa por delante del pelo en lo alto del saludo
  },
  // Melena: la mano izquierda sobre el pelo (la pasada la anima el CSS), la derecha en la cadera
  melena: {
    i: [
      [55, 122],
      [22, 92],
      [50, 55],
    ],
    d: [
      [181, 124],
      [212, 136],
      [188, 160],
    ],
    gi: 'abierta',
    gd: 'puno',
    ai: 25,
    delante: true,
  },
  // Afro: el puño izquierdo metido en el borde del afro (saca algo: EFECTOS.saca y anim-afro), la derecha en la cadera
  afro: {
    i: [
      [55, 122],
      [14, 100],
      [32, 66],
    ],
    d: [
      [181, 124],
      [212, 136],
      [188, 160],
    ],
    gi: 'puno',
    gd: 'puno',
    ai: 15,
    delante: true,
  },
  // Medalla de platino: puño arriba y luego los dos brazos arriba (la mano derecha no tapa las burbujas)
  punoArriba: {
    i: [
      [55, 122],
      [30, 104],
      [36, 66],
    ],
    d: [
      [181, 124],
      [212, 136],
      [188, 160],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  festejo: {
    i: [
      [55, 120],
      [34, 96],
      [44, 62],
      [58, 40],
    ],
    d: [
      [181, 120],
      [189, 92],
      [172, 62],
      [156, 46],
    ],
    gi: 'abierta',
    gd: 'abierta',
  },
  arriba: {
    i: [
      [55, 120],
      [26, 100],
      [30, 62],
    ],
    d: [
      [181, 120],
      [210, 100],
      [206, 62],
    ],
    gi: 'abierta',
    gd: 'abierta',
  },
  cruzados: {
    i: [
      [55, 130],
      [30, 166],
      [92, 172],
      [131, 153],
    ],
    d: [
      [181, 130],
      [206, 166],
      [144, 172],
      [105, 153],
    ],
    gi: 'suelta',
    gd: 'suelta',
    ai: 32,
    ad: -32,
  },
  menton: {
    i: [
      [55, 127],
      [44, 182],
      [72, 178],
      [92, 156],
    ],
    d: [
      [180, 122],
      [192, 140],
      [190, 168],
    ],
    gi: 'indice',
    gd: 'suelta',
    dObjeto: [
      [181, 132],
      [212, 168],
      [176, 162],
    ],
    ai: 20,
  },
  caidos: {
    i: [
      [54, 126],
      [44, 142],
      [46, 168],
    ],
    d: [
      [180, 122],
      [192, 140],
      [190, 168],
    ],
    gi: 'suelta',
    gd: 'suelta',
  },
  boca: {
    i: [
      [55, 131],
      [44, 188],
      [76, 184],
      [93, 164],
    ],
    d: [
      [181, 131],
      [192, 188],
      [160, 184],
      [143, 164],
    ],
    dObjeto: [
      [181, 132],
      [212, 168],
      [176, 162],
    ],
    gi: 'suelta',
    gd: 'suelta',
  },
  pulgar: {
    i: [
      [55, 122],
      [24, 134],
      [48, 158],
    ],
    d: [
      [181, 124],
      [208, 150],
      [214, 122],
    ],
    gi: 'puno',
    gd: 'pulgar',
  },
  cintura: {
    i: [
      [55, 123],
      [10, 130],
      [18, 158],
      [46, 152],
    ],
    d: [
      [181, 123],
      [230, 130],
      [222, 158],
      [192, 152],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  // Pulseras de hierro: un puño en la cintura y el otro en el pecho
  poder: {
    i: [
      [55, 123],
      [10, 130],
      [18, 158],
      [46, 152],
    ],
    d: [
      [181, 124],
      [220, 126],
      [212, 164],
      [163, 145],
    ],
    dObjeto: [
      [181, 132],
      [212, 168],
      [176, 162],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  // Se acomoda la solapa del terno; la otra mano, en la cintura
  solapa: {
    i: [
      [55, 122],
      [14, 136],
      [30, 168],
      [62, 146.5],
    ],
    d: [
      [181, 123],
      [230, 130],
      [222, 158],
      [192, 152],
    ],
    ai: 0,
    gi: 'pinza',
    gd: 'puno',
  },
  // Limpia el visor del traje EPP con la palma
  limpia: {
    delante: true,
    i: [
      [55, 126],
      [0, 150],
      [6, 104],
      [71, 103],
    ],
    d: [
      [180, 122],
      [192, 140],
      [190, 168],
    ],
    ai: -58,
    gi: 'abierta',
    gd: 'suelta',
  },
  // Toma por el borde la campana del estetoscopio dorado
  campana: {
    i: [
      [55, 122],
      [12, 146],
      [40, 165],
      [85, 161],
    ],
    d: [
      [181, 126],
      [205, 138],
      [200, 168],
    ],
    dObjeto: [
      [181, 126],
      [214, 132],
      [208, 104],
    ],
    gi: 'aro',
    gd: 'suelta',
  },
  // Los dos puños en alto, a los lados: la transformación con el Aura de 20/20
  poder: {
    i: [
      [55, 124],
      [28, 164],
      [10, 128],
    ],
    d: [
      [181, 123],
      [210, 163],
      [226, 127],
    ],
    dObjeto: [
      [181, 126],
      [214, 132],
      [208, 104],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  desmayo: {
    i: [
      [52, 116],
      [34, 108],
      [20, 130],
    ],
    d: [
      [182, 116],
      [202, 126],
      [212, 150],
    ],
    gi: 'abierta',
    gd: 'abierta',
  },
  // ----- Posturas de la tienda (POSE_TIENDA) -----
  gorra: {
    delante: true, // la mano va por encima del gorro o de los lentes
    i: [
      [55, 122],
      [24, 134],
      [48, 158],
    ],
    d: [
      [181, 128],
      [214, 104],
      [190, 62],
    ],
    gi: 'puno',
    gd: 'abierta',
    ad: -25,
  },
  cabeza: {
    delante: true, // la mano va por encima del gorro o de los lentes
    i: [
      [55, 124],
      [40, 140],
      [44, 166],
    ],
    d: [
      [181, 124],
      [214, 86],
      [176, 36],
    ],
    gi: 'suelta',
    gd: 'abierta',
    ad: -20,
  },
  ajusta: {
    delante: true, // la mano va por encima del gorro o de los lentes
    i: [
      [55, 122],
      [22, 86],
      [62, 36],
    ],
    d: [
      [181, 122],
      [214, 86],
      [174, 36],
    ],
    gi: 'abierta',
    gd: 'abierta',
    ai: 20,
    ad: -20,
  },
  senala: {
    i: [
      [55, 124],
      [40, 140],
      [44, 166],
    ],
    d: [
      [181, 124],
      [210, 96],
      [206, 52],
    ],
    gi: 'suelta',
    gd: 'indice',
  },
  gafas: {
    delante: true, // la mano va por encima del gorro o de los lentes
    i: [
      [55, 124],
      [40, 140],
      [44, 166],
    ],
    d: [
      [181, 130],
      [204, 160],
      [153, 130],
      [130, 110],
    ],
    gi: 'suelta',
    gd: 'indice',
  },
  pecho: {
    i: [
      [55, 124],
      [40, 140],
      [44, 166],
    ],
    d: [
      [181, 130],
      [206, 176],
      [166, 162],
    ],
    gi: 'suelta',
    gd: 'abierta',
  },
  // De santo: las palmas juntas en el pecho
  santo: {
    i: [
      [55, 122],
      [33, 150],
      [62, 166],
      [106, 158],
    ],
    d: [
      [181, 122],
      [203, 150],
      [168, 166],
      [120, 158],
    ],
    ai: -82,
    ad: 83,
    gi: 'junta',
    gd: 'junta',
  },
  cirujano: {
    i: [
      [55, 120],
      [28, 120],
      [34, 76],
    ],
    d: [
      [181, 122],
      [208, 120],
      [202, 76],
    ],
    gi: 'abierta',
    gd: 'abierta',
  },
  volar: {
    i: [
      [55, 128],
      [36, 150],
      [20, 170],
    ],
    d: [
      [181, 120],
      [204, 94],
      [222, 68],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  correr: {
    i: [
      [55, 122],
      [26, 112],
      [40, 82],
    ],
    d: [
      [181, 128],
      [208, 150],
      [198, 178],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  baile: {
    i: [
      [55, 120],
      [24, 112],
      [22, 80],
    ],
    d: [
      [181, 126],
      [212, 142],
      [226, 112],
    ],
    gi: 'abierta',
    gd: 'abierta',
  },
  magia: {
    delante: true, // la mano va por encima del gorro o de los lentes
    i: [
      [55, 124],
      [26, 130],
      [14, 108],
    ],
    d: [
      [181, 128],
      [214, 104],
      [190, 62],
    ],
    gi: 'abierta',
    gd: 'abierta',
    ai: 20,
    ad: -25,
  },
  sorbo: {
    i: [
      [55, 122],
      [24, 134],
      [48, 158],
    ],
    d: [
      [181, 130],
      [206, 162],
      [168, 140],
    ],
    dObjeto: [
      [181, 130],
      [206, 162],
      [168, 140],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  pesa: {
    i: [
      [55, 118],
      [24, 92],
      [34, 48],
    ],
    d: [
      [181, 118],
      [212, 92],
      [202, 48],
    ],
    dObjeto: [
      [181, 118],
      [212, 92],
      [202, 48],
    ],
    gi: 'abierta',
    gd: 'puno',
  },
  mostrar: {
    i: [
      [55, 122],
      [24, 134],
      [48, 158],
    ],
    d: [
      [181, 128],
      [214, 128],
      [222, 104],
    ],
    dObjeto: [
      [181, 128],
      [214, 128],
      [222, 104],
    ],
    gi: 'puno',
    gd: 'puno',
  },
  anota: {
    i: [
      [55, 130],
      [42, 178],
      [76, 182],
      [102, 165],
    ],
    d: [
      [181, 130],
      [200, 166],
      [156, 158],
    ],
    dObjeto: [
      [181, 130],
      [200, 166],
      [156, 158],
    ],
    gi: 'indice',
    gd: 'puno',
    ai: 30,
  },
  rock: {
    i: [
      [55, 124],
      [30, 146],
      [52, 160],
    ],
    d: [
      [181, 122],
      [210, 92],
      [204, 46],
    ],
    gi: 'puno',
    gd: 'puno',
  },
};
// Sombrero de chalán: la mano izquierda agarra el ala, lo levanta y lo lleva al pecho; la derecha sigue como al saludar
for (const [id, i, ai] of [
  [
    'chalanAgarra',
    [
      [55, 122],
      [10, 84],
      [48, 52],
    ],
    45,
  ],
  [
    'chalanAlto',
    [
      [55, 121],
      [20, 72],
      [71, 29],
    ],
    -115,
  ],
  [
    'chalanPecho',
    [
      [55, 122],
      [16, 116],
      [36.5, 142.5],
    ],
    -36,
  ],
])
  BRAZOS[id] = { ...BRAZOS.saludo, i, ai, gi: 'pinza' };
// Se quitó la N95 y la sostiene de una tira
const N95_CUELGA = {
  i: [
    [55, 120],
    [37, 117],
    [17, 99],
  ],
  ai: 0,
  gi: 'puno',
};
// El pulgar de la 'pinza': se dibuja antes que el sombrero para que el ala quede entre él y los dedos
const pulgarPinza = (id) => {
  const { i, ai } = BRAZOS[id],
    d = 'M5 -8 L11.5 -19';
  return `<g class="chalan-pulgar"><g transform="translate(${i.at(-1)}) rotate(${red1(datosBrazo(i, 'pinza', false, ai).ang)}) scale(${ESCALA_GUANTE})">${trazo(d, LINEA, 10.6) + trazo(d, GUANTE.blanco, 5.6)}</g></g>`;
};
// Reacciones al tocar a Hemi (js/reacciones.js). La mano que lleva algo se queda en su sitio (iObjeto, dObjeto)
const deReaccion = (b) => ({ ...BRAZOS.saludo, gi: 'suelta', iObjeto: BRAZOS.saludo.i, ...b, delante: true });
const D_CINTURA = { d: BRAZOS.cintura.d, gd: 'puno' };
Object.assign(BRAZOS, {
  // se quita la mano y la mira; suelta la correa y la sacude en alto
  miraMano: deReaccion({
    i: [
      [55, 124],
      [22, 150],
      [62, 162],
    ],
    gi: 'puno',
  }),
  sacudeMano: deReaccion({
    i: BRAZOS.caidos.i,
    d: [
      [181, 124],
      [226, 118],
      [218, 66],
    ],
    gd: 'abierta',
  }),
  // El ángulo del hombro a la mano, lejos del límite de aPolar (js/movimiento.js): si lo cruza, la mano da la vuelta
  tapaOjoI: deReaccion({
    i: [
      [55, 134],
      [-12, 176],
      [0, 103],
      [66, 102],
    ],
    ai: -18,
  }),
  tapaOjoD: deReaccion({
    i: BRAZOS.caidos.i,
    d: [
      [184, 130],
      [248, 174],
      [236, 104],
      [160, 103],
    ],
    gd: 'suelta',
    ad: 14,
  }),
  tapaBoca: deReaccion({
    i: [
      [55, 127],
      [34, 176],
      [70, 172],
      [97, 144],
    ],
    d: [
      [181, 127],
      [200, 176],
      [160, 172],
      [131, 144],
    ],
    gd: 'suelta',
  }),
  tapaCabeza: deReaccion({
    i: [
      [54, 116],
      [14, 92],
      [62, 56],
    ],
    d: [
      [181, 116],
      [224, 92],
      [172, 56],
    ],
    gd: 'suelta',
  }),
  cuidaMochila: deReaccion({
    i: BRAZOS.cruzados.i,
    d: [
      [181, 124],
      [226, 128],
      [214, 152],
      [196, 150],
    ],
    gd: 'suelta',
    ai: BRAZOS.cruzados.ai,
  }),
  // molesto: «¡shh!», manotazo, «no» con el dedo, se cubre la barriga y abraza la mochila
  calla: deReaccion({
    ...D_CINTURA,
    i: [
      [55, 126],
      [56, 170],
      [116.4, 153.8],
    ],
    gi: 'indice',
    ai: -65,
  }),
  manotazo: deReaccion({
    ...D_CINTURA,
    i: [
      [54, 120],
      [30, 128],
      [6, 112],
    ],
  }),
  niega: deReaccion({
    ...D_CINTURA,
    i: [
      [54, 122],
      [22, 116],
      [26, 78],
    ],
    gi: 'indice',
  }),
  cubreBarriga: deReaccion({
    i: [
      [53, 122],
      [24, 158],
      [62, 166],
      [98, 154],
    ],
    d: [
      [181, 122],
      [212, 158],
      [178, 166],
      [140, 154],
    ],
    gd: 'suelta',
  }),
  abrazaMochila: deReaccion({
    i: [
      [54, 124],
      [66, 170],
      [130, 164],
      [172, 142],
    ],
    d: [
      [181, 124],
      [226, 128],
      [214, 156],
      [194, 152],
    ],
    gd: 'suelta',
  }),
});
// Cara de mewing (imita el video): el índice izquierdo hace «shh» en la boca de la cara y luego señala la
// mandíbula; la mano derecha queda en la correa, como en el saludo.
Object.assign(BRAZOS, {
  shh: {
    ...BRAZOS.saludo,
    i: [
      [55, 126],
      [56, 170],
      [116.4, 153.8],
    ],
    gi: 'indice',
    ai: -65,
  },
  mandibula: {
    ...BRAZOS.saludo,
    i: [
      [55, 126],
      [46, 160],
      [72, 165.5],
    ],
    gi: 'indice',
    ai: -25,
  },
  indiceArriba: { ...BRAZOS.punoArriba, gi: 'indice' },
  // Eufórico: los dos brazos abiertos hacia arriba
  euforia: {
    i: [
      [54, 110],
      [36, 98],
      [20, 62],
    ],
    d: [
      [181, 112],
      [202, 100],
      [220, 64],
    ],
    gi: 'abierta',
    gd: 'abierta',
  },
  // Celebrando: puño arriba y la otra mano en la correa
  punoCorrea: { ...BRAZOS.saludo, i: BRAZOS.punoArriba.i, gi: 'puno' },
});
// zapatos: [x, y, giro, dirección de la punta (1 derecha, −1 izquierda)]
// i, d: cadera, rodilla y tobillo de cada pierna; zapatos: dónde va cada uno (y), su giro y hacia dónde apunta
const SUELO = 207; // tobillo de quien pisa
const PIERNAS = {
  quieto: {
    i: [
      [99, 160],
      [98, 183],
      [97, 206],
    ],
    d: [
      [137, 160],
      [138, 183],
      [139, 206],
    ],
    zapatos: [
      [97, SUELO, 0, -1],
      [139, SUELO, 0, 1],
    ],
  },
  correr: {
    i: [
      [72, 150],
      [37, 157],
      [34, 190],
    ],
    d: [
      [128, 162],
      [120, 210],
      [152, 200],
    ],
    zapatos: [
      [33, 191, 20, -1],
      [154, 199, -84, -1],
    ],
  },
  // flojas (triste), con las rodillas juntas (muy triste) y bien plantado (enojado)
  flojas: {
    i: [
      [100, 160],
      [89, 184],
      [98, 206],
    ],
    d: [
      [138, 160],
      [127, 184],
      [138, 206],
    ],
    zapatos: [
      [96, SUELO, 0, -1],
      [136, SUELO, 0, -1],
    ],
  },
  juntas: {
    i: [
      [96, 160],
      [113, 184],
      [94, 206],
    ],
    d: [
      [140, 160],
      [123, 184],
      [142, 206],
    ],
    zapatos: [
      [93, SUELO, 0, -1],
      [143, SUELO, 0, 1],
    ],
  },
  plantado: {
    i: [
      [100, 160],
      [80, 182],
      [86, 206],
    ],
    d: [
      [136, 160],
      [156, 182],
      [150, 206],
    ],
    zapatos: [
      [84, SUELO, 0, -1],
      [152, SUELO, 0, 1],
    ],
  },
  // volando (las dos piernas hacia atrás), dando un paso (rodilla arriba) y abiertas (bien plantado)
  volar: {
    i: [
      [99, 158],
      [78, 180],
      [56, 178],
    ],
    d: [
      [137, 158],
      [122, 190],
      [96, 194],
    ],
    zapatos: [
      [54, 179, -20, -1],
      [94, 195, -10, -1],
    ],
  },
  paso: {
    i: [
      [99, 160],
      [97, 183],
      [96, 206],
    ],
    d: [
      [137, 160],
      [163, 178],
      [151, 196],
    ],
    zapatos: [
      [96, SUELO, 0, -1],
      [153, 197, -20, 1],
    ],
  },
  // el mismo paso con la otra rodilla
  pasoI: {
    i: [
      [99, 160],
      [73, 178],
      [85, 196],
    ],
    d: [
      [137, 160],
      [138, 183],
      [139, 206],
    ],
    zapatos: [
      [83, 197, 20, -1],
      [140, SUELO, 0, 1],
    ],
  },
  abiertas: {
    i: [
      [99, 160],
      [90, 183],
      [82, 206],
    ],
    d: [
      [137, 160],
      [146, 183],
      [154, 206],
    ],
    zapatos: [
      [80, SUELO, -6, -1],
      [156, SUELO, 6, 1],
    ],
  },
};

// Pierna de cadera, rodilla (redondeada) y tobillo: el contorno y encima el color. js/movimiento.js la dobla.
// Con pantalón (`pantalon.color`), más ancha (`ancho`) y del color de la tela.
const pierna = (ps, p, pantalon) => {
  const w = pantalon ? pantalon.ancho || 13 : 4.9,
    d = trazoPierna(ps);
  // el ancho (traje EPP) termina recto, con su basta y el elástico marcado; `largo`, en % de la pierna
  const recto = (largo) =>
    pantalon?.ancho ? `pathLength="100" stroke-dasharray="${largo}" style="stroke-linecap:butt"` : '';
  return (
    `<g class="hemi-pierna">` +
    trazo(d, LINEA, pantalon ? w + 5 : 9.8, recto('100 0')) +
    trazo(d, pantalon ? pantalon.color : p.hondo, w, recto('95.4 100')) +
    (pantalon?.cinta ? trazo(d, pantalon.cinta, 2.8, recto('80 100')) : '') +
    (pantalon?.ancho ? trazo(d, LINEA, w, recto('0 80 3 100')) : '') +
    (pantalon?.flujo ? flujoSVG(d) : '') +
    '</g>'
  );
};
function trazoPierna([cadera, rodilla, tobillo]) {
  const cerca = ([x, y]) => {
    const [dx, dy] = [x - rodilla[0], y - rodilla[1]],
      t = Math.min(0.6, 14 / (Math.hypot(dx, dy) || 1));
    return pxy([rodilla[0] + dx * t, rodilla[1] + dy * t]);
  };
  return `M${pxy(cadera)} L${cerca(cadera)} Q${pxy(rodilla)} ${cerca(tobillo)} L${pxy(tobillo)}`;
}

// Piernas para botas de caña alta: la pierna baja hasta la boca de la bota, a `cana` del tobillo. El pie que está en el
// aire se estira un poco y la bota se inclina hacia la cadera, para que la pierna no salga por un costado.
function conBotas({ i, d, zapatos }, cana) {
  const pies = [i, d].map(([cadera], n) => {
    let [x, y, ang, dir] = zapatos[n];
    if (y < SUELO) {
      const [dx, dy] = [x - cadera[0], y - cadera[1]],
        estira = 1 + 7 / Math.hypot(dx, dy);
      [x, y] = [red1(cadera[0] + dx * estira), red1(cadera[1] + dy * estira)];
      ang = red1((Math.atan2(-dx, dy) * 90) / Math.PI);
    }
    const r = (ang * Math.PI) / 180;
    const eje = (h) => [x + h * Math.sin(r), y - h * Math.cos(r)];
    return { pierna: [cadera, eje(cana + 9), eje(cana)], zapato: [x, y, ang, dir] };
  });
  return { i: pies[0].pierna, d: pies[1].pierna, zapatos: pies.map((p) => p.zapato) };
}

// Muñeca, giro del guante y centro de la palma (donde se sostienen los objetos).
function datosBrazo(ps, tipo, espejo, giro = 0) {
  const fin = ps.at(-1),
    previo = ps.at(-2);
  const ang = (Math.atan2(fin[1] - previo[1], fin[0] - previo[0]) * 180) / Math.PI + 90 + giro;
  const r = (ang * Math.PI) / 180;
  const m = 12 * ESCALA_GUANTE; // de la muñeca al centro de la palma
  return { ps, tipo, espejo, ang, palma: [red1(fin[0] + Math.sin(r) * m), red1(fin[1] - Math.cos(r) * m)] };
}

// ---------- Cuerpo ----------
// Anillo con canto a la derecha, depresión en el centro y brillos de goma del color de la piel. liso: sin la
// depresión (la cara de mewing trae su propio relieve).
function cuerpoHemi(p, k, liso) {
  const H = HOYO;
  const hoyo = (d, color) =>
    `<ellipse cx="${H.x + d}" cy="${H.y + d * 1.4}" rx="${H.rx}" ry="${H.ry}" fill="${color}"/>`;
  const borde = (d, a1, a2, color, w, o) =>
    trazo(`M${polilinea(arco(H.x, H.y, H.rx + d, H.ry + d, a1, a2, 24))}`, color, w, `stroke-opacity="${o}"`);
  const brillo = (a1, a2, w) =>
    `<path d="${formaAhusada(arco(CU.x - 1, CU.y, CU.rx - 12, CU.ry - 10, a1, a2), huso(w, 2.6))}" fill="${p.brillo}"/>`;
  const gota = (x, y, rx, ry, giro) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${p.brillo}" transform="rotate(${giro} ${x} ${y})"/>`;
  const rayitas = [18, 26, 34, 42, 50, 58]
    .map((a) => {
      const [[x, y]] = arco(CU.x, CU.y, CU.rx - 5, CU.ry - 4, a, a, 1);
      return `M${pxy([x - 1, y + 3])} L${pxy([x + 4, y - 4])}`;
    })
    .join(' ');
  return (
    `<clipPath id="hc${k}"><path d="${CUERPO_D}"/></clipPath><clipPath id="hh${k}">${hoyo(0, '#000')}</clipPath>` +
    `<path d="${CUERPO_D}" fill="${p.sombra}"/>` +
    `<g clip-path="url(#hc${k})"><ellipse cx="${CU.x - 8}" cy="${CU.y - 5}" rx="${CU.rx + 0.5}" ry="${CU.ry + 1}" fill="${p.cuerpo}"/>` +
    trazo(rayitas, p.oscuro, 0.8, 'stroke-opacity=".35"') +
    '</g>' +
    (liso
      ? ''
      : hoyo(0, p.sombra) +
        `<g clip-path="url(#hh${k})">${hoyo(5, p.hondo)}</g>` +
        borde(0, 128, 322, p.oscuro, 1.5, 0.8) +
        borde(0, -30, 118, p.oscuro, 1, 0.45) +
        borde(1.8, 0, 88, p.brillo, 1.2, 0.45)) +
    brillo(208, 247, 8.4) +
    brillo(54, 84, 6.6) +
    gota(108, 48.6, 4.6, 2.9, -10) +
    gota(60.6, 88, 2, 3, 24) +
    gota(160.6, 142, 2.2, 3.6, 38) +
    `<path d="${CUERPO_D}" fill="none" stroke="${LINEA}" stroke-width="2.8" stroke-linejoin="round"/>`
  );
}
// Modo Hierro: racimos de gránulos flotando alrededor (y uno asomado en la mochila)
const racimo = (x, y, e) =>
  `<g transform="translate(${x} ${y}) scale(${e})" stroke="#1D0A0A" stroke-width=".8">` +
  [
    [0, 0, 4],
    [5, -2, 3],
    [-4, 3, 3.2],
    [2, 5, 3],
    [-3, -4, 2.6],
    [8, 3, 1.8],
    [-8, -1, 1.6],
    [4, -7, 1.6],
    [-6, 8, 1.4],
  ]
    .map(
      ([a, b, r]) =>
        `<circle cx="${a}" cy="${b}" r="${r}" fill="#4A2523"/><circle cx="${red1(a - r * 0.3)}" cy="${red1(b - r * 0.3)}" r="${red1(r * 0.28)}" fill="#9A6A62" stroke="none"/>`,
    )
    .join('') +
  '</g>';
const granulosHierro = () =>
  [
    [62, 24, 1],
    [158, 24, 0.8],
    [30, 150, 0.8],
    [62, 180, 0.7],
    [184, 182, 0.8],
    [14, 106, 0.45],
  ]
    .map((g) => racimo(...g))
    .join('');
// Sombra en el suelo a rayitas de lápiz
const SOMBRA_SUELO =
  '<g class="hemi-sombra">' +
  trazo(
    Array.from(
      { length: 15 },
      (_, i) => `M${red1(62 + i * 7.4 + (i % 3))} ${221 - (i % 2)} l${15 + (i % 4) * 2} -${6 + (i % 2)}`,
    ).join(' '),
    '#6B5A55',
    1,
    'stroke-opacity=".55"',
  ) +
  '</g>';

// ---------- Cara ----------
// Calcadas de las láminas de Jorge, en coordenadas del dibujo. Cada mirada: ojos [x, y, rx, ry] y pupilas [x, y, r]
// (izquierda y derecha; por defecto, OJOS y las de `sonrientes`); `abajo` y `arriba`: borde del párpado de cada ojo;
// `cejas`: nombre en CEJAS; `arrugas`: ojeras y patas de gallo; `pupila`: 'brillo', 'aros', 'asterisco' o la de siempre.
const MIRADAS = {
  sonrientes: { cejas: 'altas' },
  normal: { cejas: 'altas' },
  serios: {
    pupilas: [
      [97.4, 90.4, 3.7],
      [142.8, 90.4, 3.7],
    ],
    cejas: 'rectas',
  },
  // brillantes: pupilas grandes con brillos
  brillantes: {
    pupilas: [
      [96.6, 90, 6.8],
      [143, 90, 6.8],
    ],
    pupila: 'brillo',
    cejas: 'altas',
  },
  // euforicos: ojos blancos desorbitados, pupilas en asterisco y los cachetes empujando el párpado
  euforicos: {
    ojos: [
      [94, 88.6, 14.8, 14.8],
      [142, 90.4, 15.6, 15],
    ],
    pupilas: [
      [91, 87.4, 1],
      [143, 89.6, 1],
    ],
    pupila: 'asterisco',
    blanco: '#FFFFFF',
    abajo: ['M76 97 Q91 94 104 102.6', 'M127 102.8 Q141 96.8 160 100'],
    cejas: 'arqueadas',
    rubor: [
      [79, 103.4],
      [154.6, 105],
    ],
  },
  // hacia abajo a su derecha, donde está Plaqui
  alLado: {
    pupilas: [
      [87.6, 96, 4],
      [135.4, 96, 4],
    ],
    cejas: 'altas',
  },
  arriba: {
    pupilas: [
      [86, 88.6, 4],
      [133.6, 88.6, 4],
    ],
    cejas: 'curiosas',
  },
  // cielo: de santo, con las pupilas arriba y al centro
  cielo: {
    pupilas: [
      [95.4, 81.4, 4.7],
      [143.4, 81.4, 4.7],
    ],
    pupila: 'brillo',
    cejas: 'altas',
    rubor: [
      [80, 106],
      [154, 106],
    ],
  },
  entrecerrados: {
    pupilas: [
      [96, 90.8, 3.7],
      [143, 90.8, 3.7],
    ],
    arriba: ['M74 83.4 L114 83.4', 'M122 83.4 L162 83.4'],
    cejas: 'planas',
  },
  cansados: {
    pupilas: [
      [95.6, 92, 3.9],
      [141.4, 92, 3.9],
    ],
    arriba: ['M74 90.4 Q94 88.6 114 89.4', 'M122 89.4 Q142 88.6 162 90.4'],
    cejas: 'flojas',
    arrugas: 'M85 109.6 Q94 113.4 103 109 M133 109 Q142 113.4 151 109.6',
  },
  // a la izquierda, concentrado: el bisturí
  aLaMano: {
    pupilas: [
      [86.4, 91.4, 4.2],
      [134, 91.4, 4.2],
    ],
    cejas: 'rectas',
  },
  // sospecha: mira por encima de los lentes de profesor
  sospecha: {
    pupilas: [
      [95.4, 90.4, 3.8],
      [141.4, 90, 3.8],
    ],
    arriba: ['M74 86.4 Q94 85.4 114 85.8', 'M122 84.4 Q142 83 162 83.8'],
    cejas: 'sospecha',
  },
  // asombro0 a 3: mira la mancha de café, cada vez con la pupila más chica y las cejas más altas (sube)
  asombro0: {
    pupilas: [
      [98, 96, 4],
      [144.5, 96.5, 4],
    ],
    cejas: 'altas',
  },
  asombro1: {
    pupilas: [
      [98, 95, 3.7],
      [144.5, 95.5, 3.7],
    ],
    cejas: 'altas',
    sube: 2.5,
  },
  asombro2: {
    pupilas: [
      [95, 90.5, 3.2],
      [141, 90.5, 3.2],
    ],
    cejas: 'altas',
    sube: 4.5,
  },
  asombro3: {
    pupilas: [
      [94.5, 90, 2.5],
      [141.5, 90, 2.5],
    ],
    cejas: 'altas',
    sube: 6.5,
  },
  enojados: {
    pupilas: [
      [96.6, 88.5, 3.5],
      [136.4, 89.4, 3.5],
    ],
    abajo: ['M76 91.8 Q94 90.6 111 97.6', 'M125 98 Q141 90.4 160 91'],
    cejas: 'enojo',
  },
  // indignados: de reojo, con rubor y ojeras
  indignados: {
    pupilas: [
      [102.8, 91, 3.7],
      [152, 89.4, 3.7],
    ],
    abajo: ['M76 95.6 Q93 93.4 111 99.4', 'M125 99.4 Q142 93 160 94.6'],
    cejas: 'reojo',
    brillos: true,
    arrugas: 'M96 109.4 Q101.6 108.4 104.6 104.4 M130.6 104.6 Q134.4 108.8 139.4 109.2',
    rubor: [
      [79, 109],
      [151.6, 109],
    ],
  },
  tristes: {
    pupilas: [
      [92.3, 97, 4.2],
      [136.8, 96.6, 4.2],
    ],
    cejas: 'pena',
  },
  llorosos: {
    pupilas: [
      [94, 93.6, 9],
      [140, 92.8, 9],
    ],
    pupila: 'brillo',
    abajo: ['M76 105 Q92 101 111 103.4', 'M125 103 Q143 101 160 105.4'],
    cejas: 'pena',
    lagrimas: true,
    arrugas: 'M95 109.6 Q103 109 108.6 104.6 M127.4 104.4 Q133.4 109.4 142.6 108.6',
  },
  // mareados: un ojo más grande, con aros, y el otro perdido hacia afuera
  espiral: {
    ojos: [
      [94, 90, 16.4, 16.4],
      [142, 91, 15.6, 15.6],
    ],
    pupilas: [
      [85.6, 90, 4.7],
      [147.4, 88.8, 4.7],
    ],
    pupila: 'aros',
    cejas: 'perdidas',
  },
  // guino: cuál cierra, el derecho (d) o el izquierdo (i) de quien mira
  guino: { cejas: 'altas', guino: 'd' },
};
// Un ojo cerrado y el otro como en cada cara (las reacciones al tocárselo, js/reacciones.js)
for (const cara of ['normal', 'cansados', 'tristes'])
  for (const guino of ['i', 'd']) MIRADAS[`${cara}_${guino}`] = { ...MIRADAS[cara], guino };
// Cejas, de afuera hacia adentro (Bézier) y su grosor. tapa: la ceja es también el borde del párpado y corta el ojo;
// gancho: el pliegue del ceño, al final de cada una.
const CEJAS = {
  altas: ['84.6 70 88 64.6 97 64.4 102.6 68.4', '151.6 70 148 64.6 139.4 64.4 133.8 68', 3],
  curiosas: ['83.6 71.4 87 65 95 62.4 102 64.6', '152 69.6 148.4 64 140.6 61.6 133.6 64.8', 3],
  arqueadas: ['85.4 69 89 61.6 96 60 103 63.2', '155 70.4 151.6 63.4 145.6 61.2 138.6 63.6', 3.2],
  perdidas: ['85.4 67 89 60.4 95.6 58.6 102.6 59.6', '153.6 66.4 149.4 60.4 143 58 136 58.6', 3.8],
  rectas: ['83.6 69.4 90 68.4 99 68.6 106.4 69.2', '151.8 69.2 145 68.4 137 68.6 130 69.2', 4],
  planas: ['77.4 82.6 88 81.6 100 81.8 110.4 82.6', '158.6 82.6 148 81.6 136 81.8 125.6 82.6', 4],
  flojas: ['82 70.6 87 66.6 93 63.2 100 63.6', '154 70.6 149 66.6 143 63.2 136 63.6', 3.2],
  enojo: [
    '81.6 70.4 91.6 71.4 97.6 83.4 109.4 82.8',
    '157.4 71 147 71 139 83.4 126.4 82.8',
    4.6,
    {
      tapa: true,
      gancho: 'M109 82.8 Q113 82 112 77.6 M126.8 82.8 Q122.8 82 123.8 77.4 M119.6 76.6 Q118.6 79.8 119.8 83',
    },
  ],
  reojo: [
    '78.6 75 88 73.4 97 84.6 108 85.4',
    '157.4 73.6 147 73.4 137.6 85 126 85.6',
    4.8,
    {
      tapa: true,
      gancho: 'M107.6 85.4 Q112.4 84.6 111 79.8 M126.4 85.6 Q121.6 84.8 123 80 M118.8 78 Q117 82 119.4 85.6',
    },
  ],
  pena: ['77 83.8 89 82.4 96.6 77 100.6 69.6', '159.4 83.6 147 82 138.6 77 134 69.6', 4, { tapa: true }],
  sospecha: ['79.6 71.6 88 69 99 70.4 108 75', '157 69.6 152 58.4 135.6 57 127.4 71', 3.6],
  // Sobre una cara que conserva la suya (caraIndignada): la izquierda levantada en arco y la derecha baja hacia el centro
  indignada: ['79 69 84 58 98 56 106 65', '159 69 147 77 137 80 127 83', 4.8],
};
// cejas: reemplaza las cejas propias del tipo de ojos (p. ej. 'indignada').
function ojosHemi(tipo, p, k, cejas) {
  const fina = (d, w = 2.6) => trazo(d, LINEA, w);
  if (tipo === 'cerrados' || tipo === 'emocionado')
    return (
      `<g class="hemi-ojos-cerrados">` +
      // risa: arcos apretados con patas de gallo
      gruesa('82 88 87 78 98.6 80 104 94', 4.4) +
      gruesa('154 93 148.6 83 137.4 82.6 130 95', 4.4) +
      fina(
        'M101.6 83.6 Q105.4 88 104.4 94 Q100.4 91 95.6 91.4 M133.6 85 Q129.4 89.6 129.6 95.2 Q133.4 93.4 138.4 94',
        1.8,
      ) +
      '</g>' +
      rubores([
        [79, 99],
        [156, 102],
      ]) +
      `<g class="hemi-cejas">${cejasSvg('arqueadas')}</g>` +
      (tipo === 'emocionado' ? lagrimasCaen() : lagrimasDeRisa())
    );
  if (tipo === 'dormidos')
    return (
      fina('M82.6 91 Q86 98.6 95 98 Q103 97 105.4 89.6 M130.6 89.6 Q133 97 141 98 Q150 98.6 153.4 91', 2.8) +
      `<g class="hemi-cejas">${cejasSvg('flojas')}</g>`
    );

  const C = MIRADAS[tipo] || MIRADAS.normal;
  const abiertos = (xs) => (C.guino ? [xs[C.guino === 'i' ? 1 : 0]] : xs);
  const forma = abiertos(C.ojos || OJOS.map(({ x, y, r }) => [x, y, r, r]));
  const cada = (f) => forma.map(f).join('');
  const elipse = ([x, y, rx, ry], extra) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${extra}/>`;
  const dentro = (svg) => `<g clip-path="url(#ho${k})">${svg}</g>`;
  const punto = (x, y, r, color = '#fff') =>
    `<circle cx="${red1(x)}" cy="${red1(y)}" r="${red1(r)}" fill="${color}"/>`;
  const pupila = ([x, y, r], i) => {
    let svg;
    if (C.pupila === 'asterisco')
      svg = trazo(
        `M${x} ${y - 2.6} V${y + 2.6} M${x - 2.4} ${y - 1.4} L${x + 2.4} ${y + 1.4} M${x - 2.4} ${y + 1.4} L${x + 2.4} ${y - 1.4}`,
        LINEA,
        1.7,
      );
    else if (C.pupila === 'aros' && !i)
      svg =
        punto(x, y, r, LINEA) +
        [3.4, 1.5]
          .map((q) => `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#FFF9E4" stroke-width=".9"/>`)
          .join('');
    else
      svg =
        punto(x, y, r, '#120A0A') +
        (C.pupila === 'brillo'
          ? punto(x - r * 0.3, y - r * 0.34, r * 0.35) + punto(x + r * 0.42, y + r * 0.16, r * 0.2)
          : punto(x + r * 0.32, y - r * 0.36, r * 0.29));
    return `<g class="hemi-pupila${C.pupila === 'aros' && !i ? ' hemi-espiral' : ''}">${svg}</g>`;
  };
  // Lo que queda del lado de afuera del párpado se rellena con piel; `hacia`: 20 (abajo) o 120 (arriba)
  const parpado = (ds, y) =>
    dentro(
      abiertos(ds)
        .map((d) => {
          const n = d.match(/-?[\d.]+/g);
          return `<path d="${d} V${y} H${n[0]} Z" fill="${p.hondo}"/>` + trazo(d, LINEA, 2.3);
        })
        .join(''),
    );
  const cual = CEJAS[cejas || C.cejas];
  const tapa = cual?.[3]?.tapa;

  let s = `<clipPath id="ho${k}">${cada((o) => elipse(o, ''))}</clipPath>`;
  if (tapa) s += `<clipPath id="hp${k}"><path d="${cual.slice(0, 2).map(bajoCeja).join(' ')}"/></clipPath>`;
  if (C.rubor) s += rubores(C.rubor);
  s += tapa ? `<g clip-path="url(#hp${k})">` : '<g>';
  // sombra que deja el ojo sobre la cara, y el ojo
  s += cada(([x, y, rx, ry]) =>
    elipse([x + 0.6, y + 2.8, rx + 0.8, ry + 0.4], `fill="${p.sombra}" fill-opacity=".6"`),
  );
  s += cada((o) => elipse(o, `fill="${C.blanco || '#FDF2D2'}"`));
  if (C.brillos)
    s += dentro(
      '<ellipse cx="83.4" cy="89" rx="1.8" ry="5.4" fill="#fff" transform="rotate(14 83.4 89)"/><ellipse cx="131" cy="91.6" rx="1.6" ry="4" fill="#fff"/>',
    );
  s += `<g class="hemi-mirar"><g class="hemi-pupilas">${abiertos(C.pupilas || PUPILAS)
    .map(pupila)
    .join('')}</g></g>`;
  if (C.arriba) s += parpado(C.arriba, 60);
  if (C.abajo) s += parpado(C.abajo, 120);
  if (C.lagrimas)
    s += dentro(
      '<path d="M76 101.6 C83 97.4 87 100 93 98.6 C100 97.4 105 98.6 112 101 V103.6 Q92 101 76 105.4 Z M160 101.6 C153 97.4 149 100 143 98.4 C136 97 131 98.4 124 101 V103.4 Q143 101 160 105.8 Z" ' +
        `fill="#A5D2EA" stroke="${LINEA}" stroke-width="1.5"/>` +
        trazo('M82.6 101.4 L86.6 100.4 M91 100.2 h2.4 M144 100 h-2.4 M153.4 101.4 L149.4 100.4', '#fff', 1.5),
    );
  // Párpado que baja al parpadear: escalado a 0 queda abierto; css/estilos.css lo anima en Hemi "vivo"
  s += dentro(
    cada(
      ([x, y, rx, ry]) =>
        `<rect class="hemi-parpado" x="${red1(x - rx - 2)}" y="${red1(y - ry - 1)}" width="${2 * rx + 4}" height="${2 * ry + 2}" fill="${p.hondo}" stroke="${LINEA}" stroke-width="1.5" transform="scale(1 0)"/>`,
    ),
  );
  s += cada((o) => elipse(o, `fill="none" stroke="${LINEA}" stroke-width="2.5"`)) + '</g>';
  if (C.guino)
    s += gruesa(C.guino === 'i' ? '81 93 86 83.6 99 83.6 105 93' : '130 93 135 83.6 148 83.6 154 93', 4);
  if (C.arrugas) s += trazo(C.arrugas, p.oscuro, 1.5);
  s +=
    `<g class="hemi-cejas">` +
    ((cejas || C.cejas) === 'indignada' || C.cejas === 'reojo'
      ? `<g class="hemi-ceja-indignada">${cejasSvg(cejas || C.cejas)}</g>`
      : cual
        ? `<g transform="translate(0 ${-(C.sube || 0)})">${cejasSvg(cejas || C.cejas)}</g>`
        : '') +
    '</g>';
  if (C.lagrimas) s += lagrimasCaen();
  return s;
}
const PUPILAS = [
  [99.2, 90.4, 3.5],
  [142.6, 90.4, 3.5],
];
const puntosDe = (d) =>
  d.split(' ').reduce((ps, n, i) => (i % 2 ? ps.at(-1).push(+n) : ps.push([+n]), ps), []);
// Trazo de tinta: grueso al medio y afinado en las puntas
const gruesa = (d, w) =>
  `<path d="${formaAhusada(puntosDe(d), huso(w, w * 0.45), 14)}" fill="${LINEA}" stroke="${LINEA}" stroke-width="1" stroke-linejoin="round"/>`;
const cejasSvg = (tipo) => {
  const [i, d, w, { gancho } = {}] = CEJAS[tipo];
  // el gancho va con el izquierdo: el ceño es uno solo
  return `<g class="hemi-ceja-i">${gruesa(i, w)}</g><g class="hemi-ceja-d${tipo === 'sospecha' ? ' lentes-ceja' : ''}">${gruesa(d, w)}</g>${gancho ? trazo(gancho, LINEA, 2) : ''}`;
};
// Zona del ojo que queda por debajo de la ceja; si la ceja sube hacia el centro (pena), ahí el ojo queda entero
function bajoCeja(d) {
  const ps = puntosDe(d),
    [a, , , b] = ps,
    borde = a[0] < 118 ? 60 : 176;
  return `M${borde} ${a[1]} L${pxy(a)} C${ps.slice(1).map(pxy).join(' ')} V${b[1] < a[1] ? 60 : b[1]} H118 V130 H${borde} Z`;
}
const rubores = (puntos) =>
  puntos
    .map(
      ([x, y]) =>
        `<ellipse cx="${x}" cy="${y}" rx="9.4" ry="5" fill="#FF9C94" fill-opacity=".5"/>` +
        trazo(
          `M${x - 5.6} ${y + 2} l4 -4 M${x - 1.4} ${y + 2.4} l4 -4.4 M${x + 2.8} ${y + 2} l3.4 -3.8`,
          '#7E1012',
          1.1,
        ),
    )
    .join('');
const AGUA = '#A5D2EA';
// Lágrimas al costado de los ojos (llorosos; emocionado: de alegría)
const lagrimasCaen = () =>
  [
    'M82 106.4 C83.6 112 83 120 79.4 120.2 C75.4 120.2 75.8 113 82 106.4 Z',
    'M153 104.6 C159 110.4 159.6 118 156 118.4 C151.8 118.6 151.4 111 153 104.6 Z',
  ]
    .map(
      (d, i) =>
        `<g class="hemi-lagrima" style="animation-delay:${-i * 0.6}s"><path d="${d}" fill="${AGUA}" stroke="${LINEA}" stroke-width="1.7" stroke-linejoin="round"/>${trazo(i ? 'M155.4 113 v2' : 'M79 114.6 v2', '#fff', 1.4)}</g>`,
    )
    .join('');
const lagrimasDeRisa = () =>
  `<g class="hemi-risa-agua"><path d="M75 84.6 C70.6 80.6 67 79 65.4 81 C64.6 83.4 69.6 85.4 75 84.6 Z M71.6 89.6 C66 88 61 88.6 60.8 91.4 C61.6 94.4 67.4 92.6 71.6 89.6 Z M161.6 92 C166 87.4 170 86 171.4 88 C172 90.6 167 92.4 161.6 92 Z M163.4 96.6 C169 96 173.4 98 172.8 100.6 C171.4 103 166.4 100.4 163.4 96.6 Z" fill="${AGUA}" stroke="${LINEA}" stroke-width="1.4" stroke-linejoin="round"/></g>`;

function bocaHemi(tipo, k) {
  // Diente que cuelga del labio: [x izquierda, x derecha, y de la punta]
  const dientes = (...ds) =>
    ds
      .map(([a, b, y], i) => {
        const m = red1((b - a) * 0.22);
        return `<path d="M${a} ${y - 9} V${y - 2.6} Q${a + m} ${y} ${red1((a + b) / 2)} ${y} Q${red1(b - m * 0.6)} ${y} ${b} ${red1(y - 3.4 + (i % 2) * 0.6)} V${y - 9} Z" fill="#FFF9EA" stroke="${LINEA}" stroke-width="1.7"/>`;
      })
      .join('');
  const lengua = (d) =>
    `<path d="${d}" fill="#D9757B" stroke="${LINEA}" stroke-width="1.7" stroke-linejoin="round"/>`;
  const forma = (d, interior = '') =>
    `<clipPath id="hb${k}"><path d="${d}"/></clipPath><path d="${d}" fill="#551A20"/><g clip-path="url(#hb${k})">${interior}</g>` +
    `<path d="${d}" fill="none" stroke="${LINEA}" stroke-width="2.8" stroke-linejoin="round"/>`;
  // Risa abierta: dientes de arriba y abajo, campanilla y lengua
  const carcajada = (d, arriba, comisuras) =>
    forma(
      d,
      '<path d="M116.6 127 C115 119.4 122 116.4 126 119.4 C127.8 121 126.4 124 128.4 125 C130.6 125 129.6 120.6 132.4 119 C138.6 117 142.4 122.4 141 131 Z" fill="#2B0E10"/>' +
        lengua('M102 142 C103 130 114 126.4 120.6 130 C127 126 138 128.4 142 135 L136 150 H104 Z') +
        trazo('M116.4 134.4 Q117.6 131.4 121.6 129.8', LINEA, 1.5) +
        `<path d="M94 137 Q97.6 132.6 100.4 138.8 Q105 134.6 109.4 141 Q114 136.6 119.4 141 Q124 135.6 129.4 139 L128 152 H96 Z ${arriba}" fill="#FFF9EA" stroke="${LINEA}" stroke-width="1.7" stroke-linejoin="round"/>`,
    ) + trazo(comisuras, LINEA, 2);
  const LLANTO =
    'M95.8 124 C96.4 115.6 104.4 109.8 118 109.6 C132 109.6 142 116.4 141.6 126 C141 131.4 134.6 131.2 128 129 C121 126.6 115 126.2 109.4 128.8 C104 131.2 98.6 132.2 96.8 129.2 C95.8 127.6 95.6 126 95.8 124 Z';
  // asombro0 a 3: una «o» que crece
  const o = { asombro0: [4.5, 5], asombro1: [7, 8.5], asombro2: [10.5, 13], asombro3: [15, 17.5] }[tipo];
  if (o) {
    const [rx, ry] = o,
      ovalo = (y, a, b) =>
        `M${red1(118 - a)} ${y} a${a} ${b} 0 1 1 ${2 * a} 0 a${a} ${b} 0 1 1 ${-2 * a} 0 Z`;
    return forma(ovalo(122, rx, ry), lengua(ovalo(122 + ry, red1(rx * 0.7), red1(ry * 0.4))));
  }
  switch (tipo) {
    case 'euforia':
      return carcajada(
        'M87.4 107.4 C95 111 106 114 118.4 114 C131.4 114 142 111.6 149.4 107.6 C151 124 141 145.4 118 145.8 C96 145.4 86.4 126 87.4 107.4 Z',
        'M94.6 108 V113 Q96.4 118.6 101 118 Q104.4 117.4 105.4 115 Q107.6 120.4 112.4 119.8 Q115.6 119 116.2 116.4 Q118 121 122.4 120.2 Q126.4 119.4 127.4 116 Q130 119.6 134 117.6 Q138.6 115 139.6 108 Z',
        'M85 111.6 Q87.4 106.4 92.6 105.8 M143.6 106 Q149.6 106.4 152 113',
      );
    case 'risa':
    case 'grande':
      return carcajada(
        'M88 104.6 C90.4 103 95 104.6 99 106.4 C111 111 127 111 139.6 106.4 C144 105.2 147.8 109 147 115 C145.4 130 134 143.4 116 143.8 C98 143.4 86.2 128 85.6 113 C85.4 108.4 86 105.8 88 104.6 Z',
        'M93.6 100 V107 Q95 113.6 98.6 113.2 Q101.6 112.6 102.4 111 Q105 117 109.4 116.4 Q112.8 115.6 113.4 113.6 Q116 118.4 120.4 117.4 Q125 116.4 126.4 113.4 Q129.6 117 133.4 115.4 Q137.4 113 138.6 106 V100 Z',
        'M137.6 104.6 Q146.4 105 149.4 115.4',
      );
    case 'rectaBaja': // deja sitio a los lentes de profesor
      return `<g transform="translate(0 5)">${bocaHemi('recta', k)}</g>`;
    case 'recta':
      return trazo('M102 117 C112 115.7 126 115.9 136 117.3', LINEA, 2.6);
    case 'indignada': // puchero, con el labio de abajo y el hoyuelo
      return (
        gruesa('102.6 119.4 107.4 106.4 127 105.4 135 121', 3.6) +
        trazo('M112 118.6 Q117 114 121.8 118.4', LINEA, 2) +
        trazo('M138.6 120.6 Q139.6 126.4 133.6 125', LINEA, 2)
      );
    case 'cerrada': // sonrisa pensativa, más subida de un lado
      return (
        gruesa('101 113.6 106 123.6 124 122.6 133.4 111.4', 3.4) +
        trazo('M98.8 114.6 Q100 112.4 102.4 112.4 M131.4 110 Q134.4 109.8 135.6 112.4', LINEA, 1.8)
      );
    case 'triste':
      return forma(
        'M104.2 122 C105 116 111 111.2 119 111.2 C127.4 111.2 134 117 134.8 122.2 C135 125 131.4 125 129 123.4 C122.6 119.8 115.6 119.8 110 123.4 C107.4 125 104 125.2 104.2 122 Z',
        dientes([110.8, 117, 116.6], [119.8, 127, 116.2]),
      );
    case 'llanto':
      return (
        forma(
          LLANTO,
          lengua('M119 127 C123.6 120.4 134 120.2 141 127.6 L138 134 H122 Z') +
            dientes([106, 115.4, 117], [118.8, 128.8, 116.6]),
        ) + trazo('M93.4 127.6 Q94.4 133 99 134.4 M144.2 126.6 Q143.4 132.8 137.6 134', LINEA, 1.6)
      );
    case 'grito':
      return forma(
        'M94.4 121.4 C95.2 112.4 104 107.2 118 107.2 C133.4 107.2 143.8 113.4 143.6 123.6 C143 129.4 138 129.8 132 128.2 C124 125.8 120 125 113 126 C106 127.2 101 129.2 97 127 C94.6 125.4 94 123.8 94.4 121.4 Z',
        lengua('M116.6 125.6 C121.6 117.4 135.4 117.4 142.6 125.6 L140 131 H118 Z') +
          dientes([107, 115.8, 113.6], [119, 128.4, 114]),
      );
    case 'baba':
      return (
        forma(
          'M102.2 123.4 C102.8 116.8 111 113.4 120.6 113.2 C130 113.2 137.8 118 137.6 123 C137.4 127.8 133 128 128.6 127.2 C121 126.2 117 127.6 112 128.6 C106 129.6 102 128.6 102.2 123.4 Z',
          lengua('M119.6 128 C123 122 127.4 121.4 129.6 122.6 C132.6 120 137 121 137.6 124 L134 130 H121 Z') +
            dientes([110.8, 118, 119.6], [119.4, 126.8, 119]),
        ) +
        `<path class="hemi-baba" d="M129.6 126.4 C130.4 130 129.2 133 131 135 C132.6 136.2 134.6 135 134.4 132.4 L134.6 126.4 Z" fill="${AGUA}" stroke="${LINEA}" stroke-width="1.6" stroke-linejoin="round"/>`
      );
    case 'dormida':
      return (
        forma('M113 117 C116 114 122 114 124 118 C125 122 121 124.5 118 124.5 C114 124.5 112 121 113 117 Z') +
        `<g class="hemi-globo"><circle cx="130" cy="120" r="5.5" fill="#CFEAFB" fill-opacity=".75" stroke="#4B8FC7" stroke-width="1.4"/><path d="M127.6 117.6 a3 3 0 0 1 3 -1.6" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>`
      );
    case 'bostezo': // boca muy abierta, alta
      return forma(
        'M118 107 C130 107 136.4 117 135.4 126 C134.4 136 127 141.6 118 141.6 C109 141.6 101.6 136 100.6 126 C99.6 117 106 107 118 107 Z',
        lengua('M106 142 C107 132 114 131 118.4 133.6 C123 131 129.6 132.6 131 142 Z') +
          dientes([110.6, 117.4, 113.6], [118.6, 125.8, 113.2]),
      );
    case 'suspiro': // la «o» de soplar, bajo el bigote de morsa
      return `<ellipse cx="118" cy="125.5" rx="5" ry="4.6" fill="#4A1518" stroke="${LINEA}" stroke-width="2.2"/><ellipse cx="118" cy="127.3" rx="2.4" ry="1.5" fill="#E8707A"/>`;
    case 'ladeada': // sonrisa de lado (cancherita)
      return (
        gruesa('102.6 117.4 113 122.6 127 121.6 137.4 111.4', 3.6) +
        trazo('M135.4 110 Q138.4 110 139.4 113 M101.6 115.4 Q100.2 117.4 101.8 119.4', LINEA, 1.8)
      );
    default: // sonrisa y abierta: el labio de arriba en curva, los dos dientes y la lengua a un lado
      return forma(
        'M99.6 110 C104.6 109.4 110 114.4 118 114.4 C126 114.4 131 109.8 136.8 109.8 C141.6 110 141.6 116 139.8 120.2 C136 127.4 128 131 119 130.8 C109 130.4 101 124.2 97.8 116.2 C96.4 112.2 97 110.2 99.6 110 Z',
        lengua('M113.4 129.6 C118.4 120.8 129 120.4 135.4 125.4 L130 134 H114 Z') +
          dientes([110, 117.2, 118.4], [118.4, 125.8, 118.6]),
      );
  }
}

// ---------- Mochila (indicador de O₂ y CO₂) y asa ----------
const CUERO = { base: '#80444A', sombra: '#5B2A30', claro: '#A56A6B', oscuro: '#4A1C21' };
const ORO = { base: '#F2C14E', sombra: '#C48A1C' };
const BURBUJAS = [
  [199, 88, 15, 'texto'],
  [185, 65, 9, 'cara'],
  [215.5, 105, 6.6, 'cara'],
  [204.5, 60, 3.8],
  [184, 46, 3.8],
];
const TIPOS_BURBUJA = {
  normal: ['o2', 'o2', 'o2', 'o2', 'o2'],
  hierro: ['o2', 'o2', 'o2', 'o2', 'o2'],
  palido: ['o2', 'co2', 'o2', 'co2', 'co2'],
  blanco: ['co2', 'co2', 'co2', 'co2', 'co2'],
};
function burbujaHemi([x, y, r, deco], tipo, i) {
  const o2 = tipo === 'o2';
  const [relleno, sombra, tinta] = o2 ? ['#A9D3E8', '#7FB4D3', '#14344A'] : ['#CFCFCF', '#A3A3A3', '#3A3A3A'];
  const e = r / 9;
  let s = `<g class="hemi-burbuja" style="animation-delay:${-(i * 0.55).toFixed(2)}s;animation-duration:${(2.4 + (i % 3) * 0.6).toFixed(1)}s">`;
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${sombra}"/><circle cx="${red1(x - r * 0.1)}" cy="${red1(y - r * 0.12)}" r="${red1(r * 0.86)}" fill="${relleno}"/>`;
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${tinta}" stroke-width="${r > 5 ? 2 : 1.6}"/>`;
  s += trazo(
    `M${pxy([x - r * 0.62, y - r * 0.3])} Q${pxy([x - r * 0.5, y - r * 0.6])} ${pxy([x - r * 0.2, y - r * 0.68])}`,
    '#fff',
    red1(Math.max(1.1, r * 0.15)),
  );
  if (deco === 'texto') s += textoSvg(x + 0.6, y + 5, o2 ? 'O₂' : 'CO₂', o2 ? 15 : 10.5, tinta);
  if (deco === 'cara')
    s += trazo(
      o2
        ? `M${pxy([x - 4.4 * e, y - 0.6 * e])} q${red1(1.4 * e)} ${red1(-2.4 * e)} ${red1(2.8 * e)} 0 M${pxy([x + 1.6 * e, y - 0.6 * e])} q${red1(1.4 * e)} ${red1(-2.4 * e)} ${red1(2.8 * e)} 0 M${pxy([x - 3.2 * e, y + 2.4 * e])} q${red1(3.2 * e)} ${red1(3.4 * e)} ${red1(6.4 * e)} 0`
        : `M${pxy([x - 2.8 * e, y - 1.4 * e])} v.6 M${pxy([x + 2.8 * e, y - 1.4 * e])} v.6 M${pxy([x - 3 * e, y + 4 * e])} q${red1(3 * e)} ${red1(-3.2 * e)} ${red1(6 * e)} 0`,
      tinta,
      1.3,
    );
  return s + '</g>';
}
function mochilaHemi(salud, k) {
  return (
    conVolumen(
      `mo${k}`,
      'M160 108 C172 100 194 101 203 109 C211 122 213 142 205 153 C196 164 172 165 156 158 Z',
      CUERO.base,
      CUERO.sombra,
      { dx: -6, dy: -4, borde: 2.8 },
    ) +
    trazo('M194 117 C199 128 199 142 193 153', CUERO.oscuro, 1.3, 'stroke-opacity=".55"') +
    trazo('M176 118 C184 115 192 116 197 119', CUERO.claro, 1.4, 'stroke-opacity=".7"') +
    // boca de la mochila, de donde salen las burbujas
    conVolumen(
      `ms${k}`,
      'M166 106 C178 97 197 98 208 107 C211 109 210 114 206 114 C194 107 180 107 168 113 Z',
      '#8A484B',
      CUERO.sombra,
      { dx: -1.5, dy: -2, borde: 2.6 },
    ) +
    (salud === 'hierro' ? racimo(194, 136, 1) : '')
  );
}
function burbujasHemi(salud) {
  const tipos = TIPOS_BURBUJA[salud] || TIPOS_BURBUJA.normal;
  // las chiquitas que suben sin parar (css); quietas no se ven
  const color = tipos[1] === 'o2' ? ['#A9D3E8', '#14344A'] : ['#CFCFCF', '#3A3A3A'];
  const suben = [
    [192, 58, 3.4],
    [206, 74, 4.4],
    [214, 88, 2.8],
    [198, 66, 2.4],
  ]
    .map(
      ([x, y, r], i) =>
        `<circle class="hemi-sube" opacity="0" style="animation-delay:${-i * 0.95}s" cx="${x}" cy="${y}" r="${r}" fill="${color[0]}" stroke="${color[1]}" stroke-width="1.5"/>`,
    )
    .join('');
  return suben + BURBUJAS.map((b, i) => burbujaHemi(b, tipos[i], i)).join('');
}
// Asa por delante del cuerpo: el brazo derecho pasa por ella
const ASA_D = 'M193 103 C178 101 168 114 166.6 130 C165.6 143 169 154 177 157';
const asaHemi = () =>
  '<g class="hemi-asa">' +
  trazo(ASA_D, LINEA, 9) +
  trazo(ASA_D, CUERO.base, 4.6) +
  trazo('M189 103.4 C178 103 170 115 168.4 128', CUERO.claro, 1.4) +
  '</g>';

// ---------- Accesorios (catálogo de Jorge, js/catalogo.js) ----------
// Cada dibujo se pone en una capa: 'aire' (detrás de Hemi, sin inclinarse ni saltar con él), 'efecto' y 'capa' (detrás del cuerpo), 'cuerpo' (sobre el cuerpo),
// 'pies' (reemplaza los zapatos), 'cara', 'ojos', 'cuello', 'mano' (en la mano derecha; con `zurda`, en la izquierda si está libre; con `brazo`, en esa postura y sin saludar), 'escudo' (en el otro brazo; con `dedos`, delante del guante y rodeado por ellos), 'cabeza' y 'halo'
// (encima de lo de la cabeza, para que el pelo o un gorro alto no lo tapen). 'muneca' va en los dos brazos, con la mano:
// svg(c) por delante del guante y detras(c) por detrás; c.giro es el giro de esa mano.
// svg(c, v) recibe el contexto { animo, salud, etapa, mano: [x, y], zapatos, racha, hora, color, k }
// y la variante. `variante(c)` (opcional) dice qué versión se dibuja; queda en data-variante.
// Las prendas del cuerpo con `manga` visten también la primera parte de los brazos.
const ESTETO_COLORES = { rosado: '#ec4899', morado: '#a855f7', turquesa: '#14b8a6', neon: '#84cc16' };
const RACHA_COLORES = [
  '#9ca3af',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
];

// Gorro que abraza la parte de arriba del cuerpo, del ángulo a1 al a2 pasando por arriba; `alto` es
// cuánto se abomba la copa y yBorde la altura del borde de abajo en el centro (sobre los ojos).
function formaGorro(a1, a2, alto, yBorde) {
  const pts = Array.from({ length: 11 }, (_, i) =>
    enCuerpo(a1 + ((a2 - a1) * i) / 10, 2.5 + alto * Math.sin((Math.PI * i) / 10) ** 0.8),
  );
  const [p0, p1] = [pts[0], pts[10]];
  return `${curvaSuave(pts, false)} Q${pxy([(p0[0] + p1[0]) / 2, 2 * yBorde - (p0[1] + p1[1]) / 2])} ${pxy(p0)} Z`;
}
// Borde de abajo del gorro (para bandas y dobleces), subido `sube` unidades.
function bordeGorro(a1, a2, yBorde, sube = 0) {
  const p0 = enCuerpo(a1, 2.5),
    p1 = enCuerpo(a2, 2.5);
  return `M${pxy([p0[0], p0[1] - sube])} Q${pxy([(p0[0] + p1[0]) / 2, 2 * yBorde - (p0[1] + p1[1]) / 2 - sube])} ${pxy([p1[0], p1[1] - sube])}`;
}
// Brillo de la copa del gorro, arriba a la izquierda.
const brilloGorro = (a1, alto, o = 0.55) =>
  `<path d="${formaAhusada(
    Array.from({ length: 9 }, (_, i) => enCuerpo(a1 + 14 + i * 6, 2.5 + alto * 0.55)),
    huso(4),
  )}" fill="#fff" fill-opacity="${o}"/>`;
const mechon = (ps, w0, w1, color = '#1B1414') =>
  `<path d="${formaAhusada(ps, (t) => w0 + (w1 - w0) * t, 18)}" fill="${color}" stroke="${color}" stroke-width=".8" stroke-linejoin="round"/>`;
const destello = (x, y, r, color = '#F5C542', cls = 'hemi-chispa') =>
  `<path class="${cls}" d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${color}" stroke="${LINEA}" stroke-width="1.1" stroke-linejoin="round"/>`;
// Destello blanco, sin contorno
const brillito = (x, y, r) =>
  `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="#fff"/>`;
// Puente y patillas de los lentes, calculados desde los ojos (sep: cuánto sobresale el marco del ojo).
function puente(sep) {
  const [I, D] = OJOS;
  const x1 = I.x + I.r + sep - 1,
    x2 = D.x - D.r - sep + 1;
  return `M${x1} ${I.y - 2} Q${(x1 + x2) / 2} ${I.y - 7.4} ${x2} ${D.y - 2}`;
}
const patillas = (color, w, sep, dy = 0) => {
  const [I, D] = OJOS;
  return cordel(
    `M${I.x - I.r - sep} ${I.y + dy} L${enCuerpo(194, -2)[0] - GIRO} ${I.y - 6 + dy} M${D.x + D.r + sep} ${D.y + dy} L${enCuerpo(-14, -2)[0] - GIRO} ${D.y - 6 + dy}`,
    color,
    w,
  );
};
const enMano = (c, dibujo) => `<g transform="translate(${c.mano[0]} ${c.mano[1]})">${dibujo}</g>`;

// Prenda del cuerpo (batas, ambo, pijama, chaleco): cubre la mitad de abajo y deja libre la cara;
// el escote es una curva bajo la boca. largo > 0 baja el ruedo por debajo del cuerpo (bata larga).
function formaPrenda(largo = 0) {
  const lado = [];
  // de hombro a hombro: empieza donde nace la manga, para que no asome una punta encima
  for (let a = 16; a <= 164; a += 148 / 12) {
    const [x, y] = enCuerpo(a, 3);
    const s = Math.sin((a * Math.PI) / 180);
    lado.push([x + Math.sign(90 - a) * largo * 0.14 * s, y + largo * s]);
  }
  return `${curvaSuave(lado, false)} Q118 169 ${pxy(lado[0])} Z`;
}
const solapasBata = (color = '#FFFFFF', sombra = '#D5DEE6') =>
  `<path d="M96 138.8 Q109 142 118 142 L111.5 163 Q101 151 96 138.8 Z" fill="${color}" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/>` +
  `<path d="M118 142 Q127 142 140 138.8 Q134.5 152 124.5 163 Z" fill="${sombra}" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/>`;
function bataSVG(c, { largo = 0, texto = 'Hemi', tinta = '#0E7C86', enBolsillo = false } = {}) {
  const fondo = 178 + largo;
  return (
    conVolumen(`bt${c.k}`, formaPrenda(largo), '#FFFFFF', '#D5DEE6', {
      dx: -5,
      dy: -4,
      dentro:
        trazo(
          `M66 ${140 + largo * 0.3} C70 ${156 + largo * 0.5} 74 ${168 + largo * 0.6} 80 ${fondo - 4}`,
          '#E3E9EF',
          2.4,
        ) +
        trazo(
          `M168 ${132 + largo * 0.3} C166 ${150 + largo * 0.5} 162 ${166 + largo * 0.6} 158 ${fondo - 6}`,
          '#C3CED9',
          2.4,
        ),
    }) +
    solapasBata() +
    trazo(`M118 142 L118.6 ${fondo - 5}`, LINEA, 1.8) +
    [154, 166, 178, 190]
      .filter((y) => y < fondo - 4)
      .map((y) => `<circle cx="123.6" cy="${y}" r="2" fill="#F1F5F9" stroke="#8C98A8" stroke-width="1.2"/>`)
      .join('') +
    // bolsillo con lapicero
    `<path d="M70 150 L76 148 L74 140.5 L77 140 L79 147.6 L92 146.8 L91.4 163 C84 166.4 76 166 70.4 163.6 Z" fill="#fff"/>` +
    `<rect x="74" y="139" width="3.4" height="11" rx="1.2" fill="#0E7C86" stroke="${LINEA}" stroke-width="1.2"/>` +
    `<path d="M68.6 149.6 L92.4 146.6 L91.6 163.4 C84 166.6 76 166.2 70 163.8 Z" fill="none" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/>` +
    trazo('M70 153.4 L92 150.6', '#D5DEE6', 1.4) +
    (enBolsillo
      ? textoSvg(81.4, 161.6, texto, 6.6, tinta, 'transform="rotate(-4 81.4 161.6)" font-style="italic"')
      : textoSvg(147, 175, texto, 7, tinta, 'transform="rotate(-14 147 175)" font-style="italic"'))
  );
}

// Colgado del cuello: las olivas llegan a los bordes del cuerpo y la U ocupa todo el ancho (coordenadas del
// cuerpo, sin CORRIDO). Va en la capa del cuello, encima de la mascarilla; la U pasa por encima del bolsillo
// y del nombre bordado de las batas, y la campana cuelga al medio, entre los dos.
const estetoscopioSVG = (tubo, pieza, piezaS) =>
  // olivas y tubos de metal a los lados, tubos que bajan por los bordes, unión y campana
  `<path d="M58 124 L60 134 M178 124 L176 134" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round"/>` +
  `<circle cx="57.6" cy="122" r="2.8" fill="#1F2937"/><circle cx="178.4" cy="122" r="2.8" fill="#1F2937"/>` +
  cordel('M60 134 C66 146 94 150 120 150', tubo, 3.6) +
  cordel('M176 134 C170 146 146 150 124 150', tubo, 3.6) +
  cordel('M122 150 C121 153 121 155 122 157', tubo, 3.6) +
  `<circle cx="122" cy="150" r="3.6" fill="#94A3B8" stroke="${LINEA}" stroke-width="1.8"/>` +
  `<circle cx="122" cy="165" r="8" fill="${piezaS}" stroke="${LINEA}" stroke-width="2.4"/><circle cx="121" cy="164" r="6.4" fill="${pieza}"/>` +
  `<circle cx="122" cy="165" r="3.8" fill="none" stroke="${piezaS}" stroke-width="1.6"/>` +
  brilloD('M117.6 161.6 a5 5 0 0 1 3.6 -2.4', 1.6, 0.9);

const ESTETO_PERFIL = (tubo, pieza, metal) => ({
  // por delante del pecho asoman la Y y las olivas; por el costado baja el tubo con la campana
  atras:
    cordel(
      'M142.3 134.9 C142.6 136.2 143.1 140.4 144 142.6 C145 144.8 147 147 148 148.1 L143.4 149.4 M149.9 132.7 C150.1 134.4 151.1 140 150.8 142.6 L148 148.1 L153.9 146.3',
      metal,
      1.4,
    ) +
    '<circle cx="143" cy="149.6" r="2.4" fill="#1F2937"/><circle cx="154.4" cy="146.2" r="2.4" fill="#1F2937"/>' +
    cordel(
      'M137.8 106.3 L143.7 122.6 M142.3 134.9 C141.4 129 141.8 124 145 122.4 C148.6 122 150.2 128 149.9 132.7',
      tubo,
      2.8,
    ),
  encima:
    cordel(
      'M75.7 87.8 C74 92.5 75.1 97.2 79.1 101.9 C85.1 107.9 90 114.5 93.7 121.6 C95.3 125.4 96.6 130 97.1 132',
      tubo,
      3,
    ) +
    `<circle cx="98.2" cy="136.7" r="6" fill="${metal}" stroke="${LINEA}" stroke-width="2.2"/><circle cx="98.2" cy="136.7" r="3.4" fill="${pieza}"/>`,
});
// Estetoscopio dorado: la campana late detrás del tubo y la estela corre por él hasta las olivas (css, .esteto-*)
const ESTELA_D = curvaSuave(
  [
    [108.3, 146.1],
    [86.1, 142.6],
    [65.4, 131.5],
    [56.6, 117.2],
    [54.4, 102.9],
    [60.3, 86.7],
  ],
  false,
);
function estetoDoradoSVG() {
  const lado =
    `<g class="esteto-estela" opacity="0">` +
    trazo(ESTELA_D, '#FFE066', 9, 'pathLength="100" stroke-dasharray="26 200" stroke-opacity=".45"') +
    trazo(ESTELA_D, '#FFFBE0', 4, 'pathLength="100" stroke-dasharray="26 200"') +
    '</g>' +
    [
      [80, 134, 4],
      [51, 121, 3.4],
      [50, 98, 4.2],
    ]
      .map(
        ([x, y, w], i) =>
          `<g class="esteto-chispa" opacity="0" style="--n:${i}">${destello(x, y, w, '#FFE066', '')}</g>`,
      )
      .join('');
  return (
    `<g class="esteto-campana"><g transform="translate(115 161)">${imagen('img/accesorios/esteto-campana.webp', ESTETO_CAMPANA)}</g></g>` +
    imagen('img/accesorios/esteto-dorado.webp', ESTETO_TUBO) +
    lado +
    `<g transform="translate(230 0) scale(-1 1)">${lado}</g>` +
    '<g class="esteto-ondas" opacity="0">' +
    cordel('M131.6 153.4 A18 18 0 0 1 131.6 166.6', ORO.base, 2.4) +
    cordel('M137.4 150.6 A25 25 0 0 1 137.4 168', ORO.base, 2.4) +
    `<path d="M150 163.4 C143 158.4 143.4 151.6 147 151.4 C148.8 151.4 149.8 152.8 150 154 C150.4 152.8 151.6 151.6 153.2 151.8 C156.8 152.4 156.4 159 150 163.4 Z" fill="#FFE066" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/>` +
    '</g>'
  );
}

function medallaSVG(c, metal, metalS, cinta, cintaS) {
  return (
    `<path d="M104 145 L117 168 L124 164 L112.6 143 Z" fill="${cinta}" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M142 143 L129 168 L122 164 L133.4 141 Z" fill="${cintaS}" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>` +
    trazo('M108.4 145 L119.6 165.6 M137.6 143 L126.4 165.6', '#fff', 1.3, 'stroke-opacity=".55"') +
    conVolumen(`md${c.k}`, 'M123 165 a11.5 11.5 0 1 0 0.01 0 Z', metal, metalS, {
      dx: -2.4,
      dy: -2.4,
      borde: 2.4,
    }) +
    `<circle cx="123" cy="176.5" r="7.4" fill="none" stroke="${metalS}" stroke-width="1.6"/>` +
    `<ellipse cx="123" cy="176.5" rx="4.6" ry="3.6" fill="none" stroke="${metalS}" stroke-width="1.8"/><ellipse cx="123" cy="176.6" rx="1.8" ry="1.2" fill="${metalS}"/>` +
    brilloD('M115.6 172 a8.5 8.5 0 0 1 4.6 -4.4', 1.8, 0.85)
  );
}

// Zapatillas en coordenadas del zapato.
const ZAPATILLA_D =
  'M-7 -3 C-9 4 -6 7 -1 7 L15 7 C20.5 7 22.5 3 20 -0.5 C16.5 -4.6 9.5 -5.2 5.5 -5.2 C1.6 -8.2 -5 -7.4 -7 -3 Z';
const zapatillaSVG =
  (alto, altoS, suela, franja, cordon, luces = false) =>
  (c, i) =>
    conVolumen(`zt${c.k}${i}`, ZAPATILLA_D, alto, altoS, {
      dx: -1.4,
      dy: -1.6,
      dentro: trazo('M-2 3 C4 -1 10 1 16 -1', franja, 2.6),
    }) +
    `<path d="M-8.6 5.2 C-8.4 9.6 -4 10.6 -1 10.6 L16 10.6 C21 10.6 23 8.6 22.4 5.2 Z" fill="${suela}" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/>` +
    trazo('M-6 8.4 H20', LINEA, 0.9, 'stroke-opacity=".35"') +
    trazo('M2.6 -4.8 l3 2.4 M6 -5.4 l3 2.4 M9.4 -5 l2.8 2.2', cordon, 1.5) +
    brilloD('M11 -3.4 C14 -3 16.6 -1.6 18 0.6', 1.6, 0.6) +
    (luces
      ? [-3, 3, 9, 15].map((x) => `<circle cx="${x}" cy="8.2" r="1.2" fill="#fff" opacity=".95"/>`).join('')
      : '');

// Charco de las botas de jebe, en el piso y detrás de Hemi, con lo que salpica en cada salto.
const charcoSVG = () => {
  const gota = ([x, y, ang, s]) =>
    `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M0 -6 C1.6 -2.6 4 -0.6 4 2.2 A4 4 0 0 1 -4 2.2 C-4 -0.6 -1.6 -2.6 0 -6 Z" fill="#93D0EE" stroke="${LINEA}" stroke-width="1.7" stroke-linejoin="round"/>${brilloD('M-1.8 2.4 C-1.8 1 -1 0 -0.4 -1', 1.1, 0.9)}</g>`;
  const corona = `<path d="M66 206 C58 205 51 201 47 195 C53 195 57 197 60 199 C56 193 55 185 56 178 C62 184 67 193 69 203 Z" fill="#93D0EE" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>${brilloD('M59 186 C60 192 62 197 65 201', 1.4, 0.9)}`;
  return (
    `<path d="M62 205 C62 197.5 88 196 118 197 C148 196 174 197.5 174 205 C174 213.5 148 215.5 118 214.5 C88 215.5 62 213.5 62 205 Z" fill="#93D0EE" stroke="${LINEA}" stroke-width="2.2"/>` +
    `<ellipse cx="118" cy="206" rx="44" ry="5.8" fill="#7BBFE9"/>` +
    brilloD('M80 209.6 C91 210.8 103 211 113 210.6 M126 210.6 C137 211 148 210.6 157 209.4', 1.5, 0.9) +
    `<g class="botas-chapuzon" opacity="0">${corona}<g transform="translate(236 0) scale(-1 1)">${corona}</g>` +
    [
      [47, 166, -24, 1.1],
      [36, 186, -34, 0.9],
      [55, 150, -16, 0.8],
      [189, 166, 24, 1.1],
      [202, 184, 34, 0.9],
      [118, 187, 0, 0.8],
    ]
      .map(gota)
      .join('') +
    [
      [32, 158, 6],
      [44, 138, 4.4],
      [205, 160, 6],
    ]
      .map(([x, y, r]) => destello(x, y, r, '#FFD95E', ''))
      .join('') +
    '</g>'
  );
};

// Bigotes, mascarilla y lo que va al cuello se dibujaron alrededor de la boca; este corrimiento los
// alinea con la cara de frente (boca más arriba y centrada). Un accesorio puede tener su propio `corrido`.
const CORRIDO = { cara: [-5, -13], cuello: [-5, -10] };

const sinOxigeno = (c) => c.salud === 'palido' || c.salud === 'blanco';

const monoCuadro = (n, o = 0) =>
  `<g class="mono-${n}" data-cuadro="${n}" opacity="${o}">${imagen(`img/accesorios/mono-${n}.webp`, MONO_IMG[n])}</g>`;

// Terno de sustentación, calcado de la ilustración de Jorge y a la medida de Hemi
const TERNO = { tela: '#232B47', hondo: '#161B30', solapa: '#36406A', filo: '#6C78AB', vino: '#7B1E3A' };
const SOLAPA_D =
  'M61 112.6 L55.6 117.4 C57 126 60.4 133 65 137.6 L74.6 138.6 L70.6 143 C82 151.4 100 156.4 118 156.4 C96 148 76 133 61 112.6 Z';
function ternoSVG(c) {
  // El saco sigue el contorno del cuerpo, a 3 de distancia; el ruedo baja un poco más y se abre en el centro
  const lado = (a, b) =>
    polilinea(
      Array.from({ length: 25 }, (_, i) => {
        const [x, y] = enCuerpo(a + ((b - a) * i) / 24, 3);
        return [x, y + (3 * (y - CU.y)) / CU.ry];
      }),
    );
  const saco = `M61 112.6 L55.6 115.4 Q48.6 116.6 ${lado(166, 97)} Q113 178 118 174.4 Q123 178 ${lado(83, 14)} Q187.4 116.6 180.4 115.4 L175 112.6 C158 131 138 139.6 118 139.6 C98 139.6 78 131 61 112.6 Z`;
  const solapa =
    `<path d="${SOLAPA_D}" fill="${TERNO.solapa}" stroke="${LINEA}" stroke-width="2.4" stroke-linejoin="round"/>` +
    trazo('M64.4 120 C78 136 94 146.4 109 152.4', TERNO.filo, 1.6);
  const espejo = (svg) => `<g transform="translate(236 0) scale(-1 1)">${svg}</g>`;
  const cuello = `<path d="M94 134.6 L90.6 137.6 C95 142 101.4 145.2 108.4 146.4 L113.6 142" fill="#fff" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>`;
  const costado =
    trazo('M60.6 139 C63.6 148 69 156.4 76.4 162.6', TERNO.filo, 1.3, 'stroke-opacity=".55"') +
    `<path d="M81 158.6 L101 162 L100.4 166 L83 163 Z" fill="${TERNO.solapa}" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/>`;
  return (
    conVolumen(`tn${c.k}`, saco, TERNO.tela, TERNO.hondo, { dx: -5, dy: -4 }) +
    // camisa y corbata
    `<path d="M61 112.6 C78 131 98 139.6 118 139.6 C138 139.6 158 131 175 112.6 C160 133 140 148 118 156.4 C96 148 76 133 61 112.6 Z" fill="#fff" stroke="${LINEA}" stroke-width="2.4" stroke-linejoin="round"/>` +
    cuello +
    espejo(cuello) +
    `<path d="M114.4 145 L110.8 152.6 L118 156.6 L125.2 152.6 L121.6 145 Z" fill="${TERNO.vino}" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M111.6 139.4 H124.4 L122 145.6 H114 Z" fill="#94294A" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>` +
    trazo('M113.8 150.4 H122.2', ORO.base, 1.8) +
    `<g class="terno-solapa">${solapa}</g>` +
    espejo(solapa) +
    trazo('M118 157 V174', LINEA, 2) +
    costado +
    espejo(costado) +
    [160.6, 168]
      .map(
        (y) =>
          `<circle cx="118" cy="${y}" r="2.4" fill="${TERNO.hondo}" stroke="${LINEA}" stroke-width="2.8"/><circle cx="118" cy="${y}" r="2.2" fill="${TERNO.hondo}" stroke="${ORO.base}" stroke-width="1.2"/>`,
      )
      .join('') +
    // pañuelo, bolsillo del pecho y pin
    '<g transform="translate(-1.4 -5)">' +
    `<path d="M144.6 160 L148.8 152.6 L153 157 L158 151.6 L161 159 Z" fill="#fff" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/>` +
    trazo('M145.4 159 L148.8 153.4 L153 157.6 L157.6 152.6 L160 158.4', '#B23A5E', 1.2) +
    `<path d="M141 159.4 L164 157 L164 160.4 L141.4 162.8 Z" fill="${TERNO.solapa}" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/></g>` +
    `<circle cx="158" cy="141" r="1.9" fill="${ORO.base}" stroke="${LINEA}" stroke-width="1.2"/>`
  );
}
const TERNO_PERFIL = {
  delante: [
    [
      'M73.6 97 C86 112 108 129 136.6 137.4 C136 146 134.6 153 131.8 158 C127 166 118 170.2 108 170.2 C96 170 88 165.4 82 154.6 C74 140 71.8 118 73.6 97 Z',
      TERNO.tela,
      2.6,
    ],
    ['M94 115.6 C107 126 121 133.4 135.4 137.4 L133.4 153 C120 146 105 132 94 115.6 Z', '#fff', 2],
    ['M129.4 135.8 L135.4 137.4 L133.6 153 L127.6 148.6 Z', TERNO.vino, 1.8],
    [
      'M80 103.6 L77.6 111 C82 122 88 130 94.4 135 L104 134 L102.6 140 C111 148.6 121.6 153.4 132.6 155.6 C117 146 98 127.6 80 103.6 Z',
      TERNO.solapa,
      2,
    ],
    ['M90 154.6 L108.4 157 L107.8 161.4 L91.4 159.2 Z', TERNO.solapa, 1.8],
  ]
    .map(
      ([d, color, w]) =>
        `<path d="${d}" fill="${color}" stroke="${LINEA}" stroke-width="${w}" stroke-linejoin="round"/>`,
    )
    .join(''),
};

// Traje EPP de primera línea, calcado de la ilustración de Jorge y a la medida de Hemi. La capucha y el visor van aparte
// (capuchaSVG): encima de la cara. Con algo en la cabeza o con el escudo antitrampa, solo el mameluco.
const EPP = { tela: '#F6FBFE', hondo: '#CFE4F1', cinta: '#7CC4EC', filo: '#8FA9BC' };
const VISOR_D =
  'M115 57.6 C142 57.6 161.4 74 161.4 97 C161.4 120 142 136.6 115 136.6 C88 136.6 68.8 120 68.8 97 C68.8 74 88 57.6 115 57.6 Z';
const conCapucha = (puesto) =>
  puesto.includes('trajeEppPrimeraLinea') &&
  !puesto.includes('escudoAntiPreguntasTrampa') &&
  !puesto.some((id) => DIBUJO_ACC[id]?.capa === 'cabeza');
function eppSVG(c) {
  const capucha = conCapucha(c.puesto);
  // a 4 del cuerpo; por los hombros se le pega, para acabar debajo de la capucha
  const lado = (a, b, d) =>
    polilinea(
      Array.from({ length: 25 }, (_, i) => {
        const ang = a + ((b - a) * i) / 24,
          pega = capucha ? 3.4 * Math.max(0, (Math.abs(ang - 90) - 62) / 33) : 0;
        const [x, y] = enCuerpo(ang, d - pega);
        return [x, y + (3 * (y - CU.y)) / CU.ry];
      }),
    );
  const cuello = 'C158 131 138 139.6 118 139.6 C98 139.6 78 131 61 112.6';
  const forma = capucha
    ? `M61 112.6 V99 L${lado(185, -5, 4.4)} L175 99 V112.6 ${cuello} Z`
    : `M61 112.6 L54.4 114.4 Q45.6 115.6 ${lado(168, 12, 4.4)} Q190.4 115.6 181.6 114.4 L175 112.6 ${cuello} Z`;
  // el cierre baja desde el cuello; con la capucha, desde su borde
  const y = capucha ? 156 : 141;
  return (
    conVolumen(`ep${c.k}`, forma, EPP.tela, EPP.hondo, {
      dx: -5,
      dy: -4,
      dentro:
        // cintas selladas: los costados, el ruedo y el cuello
        trazo(`M${lado(172, 8, 0.6)}`, LINEA, 7.4) +
        trazo(`M${lado(172, 8, 1.4)}`, EPP.cinta, 5.4) +
        trazo(`M175 112.6 ${cuello}`, LINEA, 11.4) +
        trazo(`M175 112.6 ${cuello}`, EPP.cinta, 8.4) +
        trazo('M72 143 C75 149 79 154 84 158 M165 141 C163 147 159 153 154 157', EPP.filo, 1.6),
    }) +
    trazo(`M118 ${y} V177`, LINEA, 5) +
    trazo(`M118 ${y} V177`, '#DCE8F0', 2.2) +
    `<path d="M115.2 ${y - 1} H120.8 L121.8 ${y + 8} Q118 ${y + 11} 114.2 ${y + 8} Z" fill="#C3D3DF" stroke="${LINEA}" stroke-width="1.6" stroke-linejoin="round"/>`
  );
}
// Capucha y visor. El vaho del gesto (c.empana) va en dos franjas que la mano borra, una a la ida y otra a la vuelta; el resto
// del tiempo queda el de la respiración, sin llegar a los ojos (css, .epp-*). En el examen, limpio.
function capuchaSVG(c) {
  const id = `ev${c.k}`,
    vaho = `<path d="${VISOR_D}" fill="#F3F9FD"/>`;
  // cada franja se difumina hacia la otra (quieta) y hacia el borde que va dejando la mano (se corre)
  const difumina = (n, forma, hacia, desde, hasta) =>
    `<linearGradient id="${id}${n}g" gradientUnits="userSpaceOnUse" ${hacia}1="${desde}" ${hacia}2="${hasta}" ${hacia === 'x' ? 'y1="0" y2="0"' : 'x1="0" x2="0"'}><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>` +
    `<mask id="${id}${n}" maskUnits="userSpaceOnUse" x="40" y="40" width="150" height="120"><path d="${forma}" fill="url(#${id}${n}g)"/></mask>`;
  const TODO = 'M40 40 H190 V160 H40 Z';
  const franja = (n, y1, y2, x1, x2) =>
    difumina(`v${n}`, TODO, 'y', y1, y2) +
    difumina(`h${n}`, TODO, 'x', x1, x2) +
    `<g mask="url(#${id}v${n})"><g class="epp-borra epp-borra-${n}" mask="url(#${id}h${n})"><g class="epp-queda epp-queda-${n}">${vaho}</g></g></g>`;
  return (
    `<g data-accesorio="trajeEppPrimeraLinea" data-parte="capucha"><clipPath id="${id}"><path d="${VISOR_D}"/></clipPath><g class="epp-visor" clip-path="url(#${id})">` +
    `<path d="${VISOR_D}" fill="#E4F5FF" fill-opacity=".05"/>` +
    (c.empana
      ? `<g class="epp-vaho" opacity="0">${franja(1, 110, 100, 58, 66)}${franja(2, 94, 104, 172, 164)}</g>`
      : c.examen
        ? ''
        : `<ellipse class="epp-aliento" cx="113" cy="136" rx="40" ry="24" fill="#F3F9FD" opacity="0"/>`) +
    '<path d="M95 54 L74 126 L84 134 L107 54 Z M112 54 L90 138 L94.6 138 L117 54 Z" fill="#fff" fill-opacity=".17"/></g>' +
    imagen('img/accesorios/epp-capucha.webp', EPP_IMG) +
    (c.empana
      ? `<g class="epp-brillo" opacity="0">${destello(150, 74, 7, '#fff', '')}${destello(80, 122, 5, '#fff', '')}</g>`
      : '') +
    '</g>'
  );
}
const EPP_PERFIL = {
  delante:
    [
      [
        'M73.6 97 C86 112 108 129 136.6 137.4 C136.4 147 135.4 154 132.4 159.6 C127.4 168.4 118 172.6 107.6 172.6 C95 172.4 86.6 167 80.4 155.6 C72.4 140.6 71 118 73.6 97 Z',
        EPP.tela,
        2.6,
      ],
    ]
      .map(
        ([d, color, w]) =>
          `<path d="${d}" fill="${color}" stroke="${LINEA}" stroke-width="${w}" stroke-linejoin="round"/>`,
      )
      .join('') +
    trazo('M83.4 154.4 C89 164 97 168.4 107.4 168.6 C117 168.6 124.6 165 129 158', EPP.cinta, 3.6) +
    trazo('M76.4 104 C89 118 108 132 131 139.4', EPP.cinta, 3.6),
  encima: (c) =>
    conCapucha(c.puesto)
      ? `<path d="M133 53 C146 66 148 124 131 141 C118 132 113 114 113 96 C113 78 120 62 133 53 Z" fill="#E4F5FF" fill-opacity=".22" stroke="${EPP.filo}" stroke-width="1.8"/>` +
        trazo('M137 68 C141 80 141.6 96 140 110', '#fff', 2.6, 'stroke-opacity=".8"') +
        `<path d="M133 53 C132 36 119 23 102 26 C79 30.6 66 58 65 95 C64 129 78 150 100 154.6 C114 157 126 152 131 141 C118 132 113 114 113 96 C113 78 120 62 133 53 Z" fill="${EPP.tela}" stroke="${LINEA}" stroke-width="2.6" stroke-linejoin="round"/>` +
        trazo('M74 118 C78 138 90 148.6 104 150.6', EPP.hondo, 5) +
        trazo(
          'M101 28 C96 42 98 56 108 70 M66.6 92 C80 88 94 90 107 96 M96 152 C98 142 104 134 114 128',
          EPP.cinta,
          3.6,
        ) +
        trazo('M130 57.6 C118 66 109.6 80 109.6 96 C109.6 113 115 129.6 127.6 139', LINEA, 8.4) +
        trazo('M130 57.6 C118 66 109.6 80 109.6 96 C109.6 113 115 129.6 127.6 139', '#fff', 5) +
        trazo(
          'M130 57.6 C118 66 109.6 80 109.6 96 C109.6 113 115 129.6 127.6 139',
          EPP.filo,
          2,
          'stroke-dasharray=".1 7.4"',
        )
      : '',
};

// Ambo «Circulación», calcado de la ilustración de Jorge. Los glóbulos dan la vuelta alrededor del centro del cuerpo, en dos
// corrientes (css, .globulo): giro es dónde está cada uno, de un hombro (92) al otro (-92)
const AMBO = { tela: '#F5EACD', hondo: '#E3D2A2', costura: '#5B4A2B' };
const CORRIENTES = [
  {
    r: 60,
    globulos: [
      [1, 12],
      [3, 8],
      [4, 14],
      [2, 8],
      [2, 13.4],
      [3, 8],
      [1, 11.4],
      [4, 9],
      [3, 13.4],
      [2, 8],
      [4, 13],
      [1, 8],
    ],
  },
  {
    r: 47,
    globulos: [
      [2, 9],
      [3, 13.4],
      [1, 8],
      [4, 13],
      [2, 8],
      [3, 13],
      [1, 9],
      [2, 13],
    ],
  },
];
const costura = (d) => trazo(d, AMBO.costura, 1, 'stroke-dasharray="2.6 2.6"');
function corriente({ r, globulos }, n) {
  const ola = (giro) => 2.4 * Math.cos((giro * Math.PI * 6) / 184);
  const vena = Array.from({ length: 47 }, (_, i) => {
    const giro = 92 - 4 * i,
      d = r + ola(giro);
    return [-d * Math.sin((giro * Math.PI) / 180), d * Math.cos((giro * Math.PI) / 180)];
  });
  return (
    trazo(`M${polilinea(vena)}`, '#E9A39A', 1.6, 'stroke-opacity=".6"') +
    globulos
      .map(([tipo, w], i) => {
        const va = (i + n / 2) / globulos.length,
          giro = 92 - 184 * va;
        return (
          `<g class="globulo" transform="rotate(${red1(giro)})" style="--va:${va.toFixed(3)}">` +
          `<g transform="translate(0 ${red1(r + ola(giro))}) rotate(${((i * 37) % 50) - 25})">` +
          `${imagen(`img/accesorios/globulo-${tipo}.webp`, [-w / 2, -w / 2, w, w])}</g></g>`
        );
      })
      .join('')
  );
}
function amboSVG(c) {
  const orilla = Array.from({ length: 41 }, (_, i) => {
    const [x, y] = enCuerpo(166 - 3.8 * i, 3);
    return [x, y + (3 * (y - CU.y)) / CU.ry];
  });
  const ruedo = orilla.slice(8, 33).map(([x, y]) => [CU.x + (x - CU.x) * 0.95, y - 4.6]);
  const tela = `M61 112.6 L55.6 115.4 Q48.6 116.6 ${polilinea(orilla)} Q187.4 116.6 180.4 115.4 L175 112.6 C161 128 140 141.4 118 150.6 C96 141.4 75 128 61 112.6 Z`;
  const banda = (d) =>
    `<path d="${d}" fill="${AMBO.tela}" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/>`;
  return (
    conVolumen(`ac${c.k}`, tela, AMBO.tela, AMBO.hondo, {
      dx: -5,
      dy: -4,
      dentro: `<g transform="translate(${CU.x} ${CU.y}) scale(1.06 1)">${CORRIENTES.map(corriente).join('')}</g>`,
    }) +
    costura(`M${polilinea(ruedo)}`) +
    // cuello cruzado
    banda('M61 112.6 C75 128 96 141.4 118 150.6 L122.4 156.8 L118 158.6 C93 148.6 70 134 55.6 116.6 Z') +
    banda(
      'M175 112.6 C161 128 140 141.4 118 150.6 L111.6 153.2 L118 158.6 C143 148.6 166 134 180.4 116.6 Z',
    ) +
    costura('M57.6 122 C72 137.4 94 150 118 161.2') +
    costura('M178.4 122 C164 137.4 142 150 118 161.2') +
    // bolsillo
    '<g transform="rotate(-9 150 155)">' +
    banda('M142.4 149 H158.6 V160.4 L156 163.4 H145 L142.4 160.4 Z') +
    costura('M143.6 152.4 H157.6') +
    '</g>'
  );
}
const AMBO_PERFIL = {
  delante:
    `<path d="M73.6 97 C86 114 108 133 134.8 143.4 C134.4 150 133.4 155 131.8 158 C127 166 118 171.4 108 171.4 C96 171 87 166 81.4 154.6 C74 140 71.8 118 73.6 97 Z" fill="${AMBO.tela}" stroke="${LINEA}" stroke-width="2.6" stroke-linejoin="round"/>` +
    flujoSVG('M79 114 C82 138 92 156 126 159') +
    flujoSVG('M88 121 C96 138 108 147 128 151') +
    costura('M84.6 153 C92 165.6 110 169.4 127 158.6') +
    `<path d="M73.6 97 C86 114 108 133 134.8 143.4 L133.8 149.4 C108 140 86 124 73.2 105.4 Z" fill="${AMBO.tela}" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>`,
};

const DIBUJO_ACC = {
  // ----- Cabeza -----
  // Con `aprobo` (nota de 11 o más, o la pose de la tienda) corre la secuencia de Jorge: css, .gorro-aprobo.
  gorroAprobe: {
    capa: 'cabeza',
    svg: (c) => {
      const capa = (n, caja) => imagen(`img/accesorios/gorro-aprobe${n}.webp`, caja);
      const gorro = `<g class="gorro-borla">${capa('-borla', BORLA_IMG)}</g>` + capa('', GORRO_IMG);
      if (!c.aprobo) return gorro;
      return `<g class="gorro-aprobo">${gorro}${[
        ['brillo-1', GORRO_IMG],
        ['brillo-2', GORRO_IMG],
        ['confeti', [0, 0, 240, 66]],
      ]
        .map(([n, caja]) => `<g class="gorro-${n}" opacity="0">${capa('-' + n, caja)}</g>`)
        .join('')}</g>`;
    },
  },
  // Con racha de 7 días o más, la mariposa de Jorge llega, vuela por encima y se posa (css, .serums-vuelo). Sin
  // animación queda posada, con las alas cerradas
  // De 7 p. m. a 6 a. m. se enciende: parpadea, prende y quedan el haz, la luna y la polilla (css, .guardia-*). Durante
  // las preguntas ya está encendida y sin nada que se mueva, para no distraer.
  linternaGuardiaNocturna: {
    capa: 'cabeza',
    pelo: true, // la correa va pegada a la cabeza, como los peinados, y las manos pasan por delante del haz
    svg: (c) => {
      const pieza = (n) => imagen(`img/accesorios/guardia-${n}.webp`, GUARDIA_IMG[n]);
      const cuadro = (n, o, dentro = '') =>
        `<g class="guardia-${n}" data-cuadro="${n}" opacity="${o}">${dentro}${pieza(n)}</g>`;
      if (!(c.hora >= 19 || c.hora < 6)) return cuadro('apagada', 1);
      const encendida = cuadro('encendida', 1, `<g class="guardia-haz">${pieza('haz')}</g>`);
      if (c.examen) return encendida;
      return (
        `<g class="guardia-enciende">${['apagada', 'parpadeo', 'prende'].map((n) => cuadro(n, 0)).join('')}${encendida}` +
        `<g class="guardia-noche">${pieza('noche')}<g class="guardia-polilla">${pieza('polilla')}</g></g></g>`
      );
    },
  },
  // Suelto, salvo durante las preguntas (`c.examen`; con `c.recoge`, la primera, aparece con un salto). Con `c.suelta`
  // (resultados y tienda) se ve cómo se suelta (css, .mono-*): el pelo suelto va en dos partes, delante y detrás.
  monoConcentracion: {
    capa: 'cabeza',
    pelo: true,
    atras: (c) => {
      if (c.suelta) return `<g class="mono-suelta">${monoCuadro('cae')}${monoCuadro('melena', 1)}</g>`;
      return c.examen ? '' : monoCuadro('melena', 1);
    },
    svg: (c) => {
      if (c.suelta)
        return (
          `<g class="mono-suelta">${monoCuadro('atado')}${monoCuadro('afloja')}${monoCuadro('flequillo', 1)}` +
          `<g class="mono-brillos" opacity="0">${imagen('img/accesorios/mono-brillos.webp', MONO_IMG.brillos)}${brillito(89, 43.5, 8)}${brillito(147, 44, 7)}</g></g>`
        );
      if (!c.examen) return monoCuadro('flequillo', 1);
      return `<g${c.recoge ? ' class="mono-recoge"' : ''}>${monoCuadro('atado', 1)}</g>`;
    },
  },
  // Desde MARATON_PREGUNTAS en el día (`c.hoy`) va con la visera atrás. Con `c.gira` se la ve girar, con «clic» y
  // fiesta (css, .gorra-*).
  gorraModoMaraton: {
    capa: 'cabeza',
    svg: (c) => {
      const cuadro = (n, o = 0) =>
        `<g class="gorra-${n}" data-cuadro="${n}" opacity="${o}">${imagen(`img/accesorios/gorra-${n}.webp`, GORRA_IMG[n])}</g>`;
      const salta = (n, mas = '') =>
        `<g class="gorra-${n}" opacity="0">${imagen(`img/accesorios/gorra-${n}.webp`, GORRA_IMG[n])}${mas}</g>`;
      if (!c.gira) return cuadro(c.hoy >= MARATON_PREGUNTAS ? 'atras' : 'adelante', 1);
      return (
        `<g class="gorra-gira">${salta('fiesta')}<g class="gorra-golpe">` +
        ['adelante', 'lado', 'casi'].map((n) => cuadro(n)).join('') +
        cuadro('atras', 1) +
        `</g>${salta('clic', brillito(113, 7.6, 7) + brillito(117, 51, 8))}</g>`
      );
    },
  },
  sombreroSerums: {
    capa: 'cabeza',
    svg: (c) => {
      const pieza = (n, caja) => imagen(`img/accesorios/${n}.webp`, caja);
      const sombrero = pieza('sombrero-serums', SERUMS_IMG);
      if (c.racha < 7) return sombrero;
      return (
        sombrero +
        SERUMS_CHISPAS.map(
          (caja, i) =>
            `<g class="serums-chispas-${i + 1}" opacity="0">${pieza(`sombrero-chispas-${i + 1}`, caja)}</g>`,
        ).join('') +
        `<g transform="translate(141.6 0.5)"><g class="serums-vuelo">` +
        `<g class="serums-abierta" opacity="0">${pieza('mariposa-abierta', SERUMS_ABIERTA)}</g>` +
        `<g class="serums-cerrada">${pieza('mariposa-cerrada', SERUMS_CERRADA)}</g></g></g>`
      );
    },
  },
  // Pulseras de hierro (premio de Policitemia vera). La «Fe» gira al revés que la mano: queda siempre derecha
  // (js/movimiento.js). Con `c.poder` (POSE_TIENDA) sueltan la onda y las moléculas: css, anim-hierro.
  pulserasHierro: {
    capa: 'muneca',
    perfil: {},
    detras: () =>
      `<g class="pulsera-brillo" pointer-events="none">${[14.5, 11.5, 8.5].map((r) => `<circle r="${r}" fill="#FFD75E" fill-opacity=".2"/>`).join('')}</g>`,
    svg: (c) =>
      imagen('img/accesorios/pulsera.webp', PULSERA_IMG.pulsera) +
      `<g class="pulsera-fe" transform="rotate(${red1(-c.giro)})">${imagen('img/accesorios/pulsera-fe.webp', PULSERA_IMG.fe)}</g>`,
    atras: (c) =>
      c.poder
        ? `<g transform="translate(118 108)">` +
          [
            ['#FFD75E', 6],
            ['#C9D6E2', 4],
          ]
            .map(
              ([color, w]) =>
                `<circle class="hierro-onda" r="76" fill="none" stroke="${color}" stroke-width="${w}" opacity="0"/>`,
            )
            .join('') +
          `<g class="hierro-moleculas" opacity="0">${[-150, -90, -30, 40, 140]
            .map((a) => {
              const [[x, y]] = arco(0, 0, 97, 97, a, a, 1);
              return `<g transform="translate(${red1(x)} ${red1(y)}) rotate(${a + 60}) scale(1.15)">${imagen('img/accesorios/molecula-hierro.webp', PULSERA_IMG.molecula)}</g>`;
            })
            .join('')}</g></g>`
        : '',
  },
  // Sombrero de chalán: al saludar (`c.saluda`, POSE_TIENDA) trae sus tres dibujos y el CSS los turna con
  // las fases de la pose (anim-chalan): en la cabeza, en alto y contra el pecho. js/movimiento.js lleva el pulgar con la
  // mano y el sombrero de un sitio al otro (data-centro: centro, giro y tamaño de cada dibujo).
  sombreroChalan: {
    capa: 'cabeza',
    perfil: { encima: imagen('img/accesorios/chalan-perfil.webp', CHALAN_IMG.perfil) },
    svg: (c) => {
      const puesto = imagen('img/accesorios/chalan-puesto.webp', CHALAN_IMG.puesto);
      return c.saluda
        ? `<g class="hemi-fase-1" opacity="0">${pulgarPinza('chalanAgarra')}</g><g class="chalan-puesto" data-centro="118 41.4 0 1">${puesto}</g>` +
            `<g class="hemi-fase-2" opacity="0">${pulgarPinza('chalanAlto')}<g data-centro="30 20 -26 .85">${imagen('img/accesorios/chalan-alto.webp', CHALAN_IMG.alto)}</g></g>` +
            `<g class="hemi-fase-3" opacity="0">${pulgarPinza('chalanPecho')}<g data-centro="118 41.4 0 1" transform="translate(97 150) rotate(14) scale(.85) translate(-118 -41.4)">${puesto}</g></g>`
        : puesto;
    },
  },
  pelitoSuerte: {
    capa: 'cabeza',
    variante: (c) =>
      c.salud === 'palido' || c.salud === 'blanco'
        ? 'marchito'
        : c.animo === 'celebrando'
          ? 'punta'
          : 'normal',
    svg: (c, v) =>
      v === 'punta'
        ? mechon(
            [
              [118, 40],
              [116, 24],
              [119, 5],
            ],
            5,
            1.4,
          ) +
          destello(110, 7, 5) +
          destello(128, 4, 4) +
          destello(121, -1, 3)
        : v === 'marchito'
          ? mechon(
              [
                [118, 40],
                [124, 26],
                [138, 27],
                [146, 42],
              ],
              4.4,
              1.2,
              '#3A3030',
            )
          : mechon(
              [
                [118, 40],
                [108, 24],
                [130, 20],
                [120, 4],
              ],
              5,
              1.4,
            ) + brilloD('M114 30 C114 26 117 24 121 23', 1, 0.5),
  },
  copeteJefeGuardia: {
    capa: 'cabeza',
    pelo: true,
    variante: (c) => (c.animo === 'cansado' || c.animo === 'agotado' ? 'mechon' : 'normal'),
    // El tupé de docs/hemi/referencias/copete.webp, recortado y ajustado a la cabeza (docs/hemi/recorte/). Cansado o
    // agotado, le cae un mechón sobre la frente: va debajo de la imagen, así sale desde dentro del flequillo.
    svg: (c, v) =>
      (v === 'mechon'
        ? `<path d="${formaAhusada(
            [
              [112, 44],
              [126, 56],
              [113, 64],
              [120, 75],
            ],
            (t) => 9 - 8 * t,
            18,
          )}" fill="${PELO.base}" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/>` +
          trazo('M115 50 C121 54 120 58 116 62', PELO.claro, 1.4)
        : '') + peloImg('copete'),
  },
  gorraTurnoManana: {
    capa: 'cabeza',
    variante: (c) => (c.hora >= 5 && c.hora < 9 ? 'sol' : 'normal'),
    svg: (c, v) =>
      (v === 'sol'
        ? `<circle cx="114" cy="46" r="22" fill="#FDE68A" opacity=".45"/>` +
          [0, 45, 90, 135, 180, 225, 270, 315]
            .map(
              (a) =>
                `<path d="M114 46 m0 -17 v-7" stroke="#F5B731" stroke-width="2.6" stroke-linecap="round" transform="rotate(${a} 114 46)"/>`,
            )
            .join('')
        : '') +
      conVolumen(`gr${c.k}`, formaGorro(-162, -18, 13, 66), '#2F6FE4', '#1C4FB4', {
        dx: -4,
        dy: -3,
        dentro:
          trazo('M118 22 C111 38 107 52 105 70', '#1C4FB4', 1.6) +
          trazo('M118 22 C127 38 133 52 137 70', '#1C4FB4', 1.6) +
          trazo(bordeGorro(-162, -18, 66), '#1C4FB4', 6),
      }) +
      brilloGorro(-162, 13) +
      conVolumen(
        `gv${c.k}`,
        'M144 64 C164 55 196 55 213 64 C213 71.6 200 75.6 184 75.6 C167 75.6 153 71.6 144 67.6 Z',
        '#2A62CC',
        '#163E8E',
        { dx: 0, dy: -3 },
      ) +
      brilloD('M152 63 C168 58 190 58 204 62', 1.6, 0.45) +
      `<circle cx="118" cy="21.4" r="4" fill="#1C4FB4" stroke="${LINEA}" stroke-width="2"/>` +
      // logo: sol que amanece
      `<circle cx="114" cy="46" r="9.4" fill="#fff" stroke="${LINEA}" stroke-width="2"/>` +
      `<path d="M106.4 49 A7.6 7.6 0 0 1 121.6 49 Z" fill="#F5B731" stroke="#B87A0E" stroke-width="1.2"/>` +
      trazo('M106 50.6 H122', '#2F6FE4', 1.6) +
      trazo('M114 37.6 v2.4 M107.6 41 l1.6 1.6 M120.4 41 l-1.6 1.6', '#F5B731', 1.4),
  },
  gorroQuirofanoPrimerDia: {
    capa: 'cabeza',
    svg: (c) =>
      conVolumen(`gq${c.k}`, formaGorro(-166, -14, 17, 68), '#93D4F7', '#5DB2E4', {
        dx: -5,
        dy: -4,
        dentro:
          [
            [80, 44],
            [100, 32],
            [124, 28],
            [148, 34],
            [166, 48],
            [92, 54],
            [114, 46],
            [138, 46],
            [158, 58],
            [70, 62],
          ]
            .map(
              ([x, y]) =>
                `<path d="M${x - 2.4} ${y} h4.8 M${x} ${y - 2.4} v4.8" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>`,
            )
            .join('') +
          trazo(bordeGorro(-166, -14, 68), '#6EC0EC', 9) +
          trazo(bordeGorro(-166, -14, 68, 4.6), LINEA, 1.4, 'stroke-opacity=".6"'),
      }) +
      [62, 76, 92, 108, 124, 140, 156, 172]
        .map((x) => {
          const y = x < 118 ? 74 - (x - 50) * 0.13 : 66 + (x - 118) * 0.13;
          return trazo(`M${x} ${y - 3} v4.4`, '#3E95CC', 1.2);
        })
        .join('') +
      brilloGorro(-166, 17, 0.6),
  },
  melenaAlViento: {
    capa: 'cabeza',
    pelo: true,
    // La melena de docs/hemi/referencias/melena.webp, recortada en dos (docs/hemi/recorte/): atrás, todo el pelo que
    // rodea al cuerpo (detrás del cuerpo y de la mochila; lo que en la referencia tapaban el brazo, las piernas y la
    // mochila está rellenado); delante, lo que pisa la cabeza, sin bajar de las cejas.
    atras: () => peloImg('melena-atras'),
    svg: () => peloImg('melena'),
  },
  rulosEsponjosos: {
    capa: 'cabeza',
    pelo: true,
    // Los rizos de docs/hemi/referencias/rulos.webp, recortados y pegados a la cabeza (docs/hemi/recorte/).
    svg: () => peloImg('rulos'),
  },
  afroBolsillos: {
    capa: 'cabeza',
    pelo: true,
    // El afro de docs/hemi/referencias/afro.webp: por los costados baja hasta los ojos, por fuera de la cara.
    svg: () => peloImg('afro'),
  },

  gorroEquipoHemi: {
    capa: 'cabeza',
    svg: (c) => {
      // estampado de glóbulos rojos (g) y corazones (c)
      const estampado = [
        [80, 48, 'g', 20],
        [100, 33, 'c'],
        [122, 26, 'g', -15],
        [144, 32, 'c'],
        [162, 46, 'g', 30],
        [92, 52, 'c'],
        [114, 44, 'g', 10],
        [136, 46, 'c'],
        [154, 56, 'g', -20],
        [70, 64, 'c'],
        [172, 66, 'c'],
      ]
        .map(([x, y, t, a]) =>
          t === 'g'
            ? `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="5.4" ry="4" fill="#E3271F" stroke="#9B1218" stroke-width="1"/><ellipse cx="${x + 0.4}" cy="${y + 0.3}" rx="2.4" ry="1.5" fill="#B5171A"/></g>`
            : `<path d="M${x} ${y + 3.4} l-4 -4 a2.3 2.3 0 0 1 4 -3.2 a2.3 2.3 0 0 1 4 3.2 Z" fill="#E11D48"/>`,
        )
        .join('');
      const pompon = (r, color) =>
        [0, 40, 80, 120, 160, 200, 240, 280, 320]
          .map((a) => {
            const t = (a * Math.PI) / 180;
            return `<circle cx="${red1(118 + Math.cos(t) * 6)}" cy="${red1(12 + Math.sin(t) * 6)}" r="${r}" fill="${color}"/>`;
          })
          .join('');
      return (
        conVolumen(`ge${c.k}`, formaGorro(-162, -18, 18, 69), '#FFFFFF', '#D5DEE6', {
          dx: -5,
          dy: -4,
          dentro:
            `<g class="hemi-circula">${estampado}</g>` +
            trazo(bordeGorro(-162, -18, 69), '#E11D48', 20) +
            trazo(bordeGorro(-162, -18, 69, 10), LINEA, 1.6) +
            [64, 74, 84, 94, 104, 114, 124, 134, 144, 154, 164, 174]
              .map((x) =>
                trazo(`M${x} ${x < 118 ? 76 - (x - 52) * 0.18 : 64 + (x - 118) * 0.18} v-8`, '#B3153A', 1.3),
              )
              .join(''),
        }) +
        brilloGorro(-162, 18) +
        // parche con el logo: un glóbulo rojo
        `<circle cx="118" cy="62.4" r="6.6" fill="#fff" stroke="${LINEA}" stroke-width="1.6"/><ellipse cx="118" cy="62.4" rx="4.4" ry="3.3" fill="#E3271F"/><ellipse cx="118.3" cy="62.6" rx="1.8" ry="1.2" fill="#B5171A"/>` +
        pompon(4.2, LINEA) +
        pompon(2.8, '#E11D48') +
        `<circle cx="118" cy="12" r="6.4" fill="#E11D48"/><circle cx="120" cy="14" r="4" fill="#B3153A"/><circle cx="116" cy="10" r="2.4" fill="#fff" opacity=".6"/>`
      );
    },
  },
  chulloAndino: {
    capa: 'cabeza',
    svg: (c) => {
      const copa = curvaSuave(
        [enCuerpo(-164, 2.5), [58, 46], [88, 18], [122, 4], [152, 20], [178, 44], enCuerpo(-16, 2.5)],
        false,
      );
      const p0 = enCuerpo(-164, 2.5),
        p1 = enCuerpo(-16, 2.5);
      const d = `${copa} Q${pxy([(p0[0] + p1[0]) / 2, 2 * 71 - (p0[1] + p1[1]) / 2])} ${pxy(p0)} Z`;
      const banda = (sube, color, w) => trazo(bordeGorro(-164, -16, 71, sube), color, w);
      const rombos = (sube, color) =>
        [66, 82, 98, 114, 130, 146, 162]
          .map((x) => {
            const y = (x < 118 ? 79 - (x - 52) * 0.27 : 61 + (x - 118) * 0.27) - sube;
            return `<path d="M${x} ${y - 4.4} l4.4 4.4 l-4.4 4.4 l-4.4 -4.4 Z" fill="${color}"/>`;
          })
          .join('');
      const orejera = (x0, x1, punta) =>
        conVolumen(
          `co${x0}${c.k}`,
          `M${x0} 74 C${x0 - 6} 92 ${punta[0] - 2} ${punta[1] - 8} ${punta[0]} ${punta[1]} C${punta[0] + 6} ${punta[1] - 4} ${x1} 92 ${x1} 78 Z`,
          '#C81E2C',
          '#951220',
          {
            dx: -2,
            dy: -2,
            dentro:
              trazo(`M${x0 - 4} 88 L${x1 + 4} 88`, '#F5C542', 4) +
              trazo(`M${x0 - 4} 96 L${x1 + 4} 96`, '#22A35A', 3),
          },
        );
      const trenza = (x, y) =>
        cordel(
          `M${x} ${y} C${x - 1} ${y + 8} ${x + 1} ${y + 14} ${x} ${y + 22}`,
          '#F5C542',
          3,
          'stroke-dasharray="3 1.6"',
        ) +
        `<circle cx="${x}" cy="${y + 25}" r="4.6" fill="#E11D48" stroke="${LINEA}" stroke-width="2"/><circle cx="${x - 1.4}" cy="${y + 23.6}" r="1.6" fill="#fff" opacity=".5"/>`;
      return (
        orejera(50, 66, [54, 112]) +
        orejera(172, 188, [184, 112]) +
        trenza(54, 113) +
        trenza(184, 113) +
        conVolumen(`ch${c.k}`, d, '#C81E2C', '#951220', {
          dx: -5,
          dy: -4,
          dentro:
            banda(0, '#FFFFFF', 12) +
            rombos(0, '#2563EB') +
            banda(9, '#F5C542', 5) +
            banda(16, '#22A35A', 5) +
            rombos(24, '#F5C542') +
            banda(32, '#2563EB', 4) +
            banda(42, '#F5C542', 3) +
            trazo(bordeGorro(-164, -16, 71, 6.4), LINEA, 1.2, 'stroke-opacity=".5"'),
        }) +
        brilloGorro(-164, 18, 0.4) +
        `<circle cx="122" cy="4.6" r="5.6" fill="#F5C542" stroke="${LINEA}" stroke-width="2"/><circle cx="120.4" cy="3" r="1.8" fill="#fff" opacity=".7"/>`
      );
    },
  },
  mohicanoElectrico: {
    capa: 'cabeza',
    svg: (c) => {
      const largos = [17, 25, 31, 34, 28, 19];
      const pts = [enCuerpo(-124, -4)];
      largos.forEach((L, i) => {
        const a = -118 + i * 11.4;
        pts.push(enCuerpo(a - 11, L));
        if (i < largos.length - 1) pts.push(enCuerpo(a + 4.5, 5));
      });
      pts.push(enCuerpo(-56, -4));
      const d = `M${polilinea(pts)} Q118 52 ${pxy(pts[0])} Z`;
      return (
        conVolumen(`mh${c.k}`, d, '#2F80ED', '#1A55B8', {
          dx: -2.5,
          dy: -3,
          dentro: largos
            .map((L, i) => {
              const a = -118 + i * 11.4;
              return trazo(
                `M${pxy(enCuerpo(a - 1, 4))} Q${pxy(enCuerpo(a - 3, L * 0.55))} ${pxy(enCuerpo(a - 8.5, L * 0.85))}`,
                '#8FD8FF',
                2,
              );
            })
            .join(''),
        }) +
        [
          [70, 22],
          [166, 18],
          [148, 2],
        ]
          .map(
            ([x, y], i) =>
              `<path class="hemi-chispa" style="animation-delay:${-i * 0.4}s" d="M${x} ${y} l-5 7 h4 l-3 7 l8 -9 h-4 l3 -5 Z" fill="#FACC15" stroke="${LINEA}" stroke-width="1.3" stroke-linejoin="round"/>`,
          )
          .join('')
      );
    },
  },
  espejoFrontalOtorrino: {
    capa: 'cabeza',
    svg: (c) =>
      cordel(
        curvaSuave(
          Array.from({ length: 9 }, (_, i) => enCuerpo(-166 + i * 19, -4)),
          false,
        ),
        '#4B5563',
        5,
      ) +
      trazo(
        curvaSuave(
          Array.from({ length: 9 }, (_, i) => enCuerpo(-166 + i * 19, -5.4)),
          false,
        ),
        '#7C8796',
        1.2,
      ) +
      `<rect x="113" y="34" width="10" height="9" rx="2" fill="#6B7280" stroke="${LINEA}" stroke-width="1.8"/>` +
      `<circle cx="118" cy="50" r="14" fill="#9AA4B2" stroke="${LINEA}" stroke-width="2.6"/>` +
      `<circle cx="117" cy="49" r="11" fill="#E8EEF4"/><circle cx="119.5" cy="51.5" r="8" fill="#C9D3DE"/><circle cx="117" cy="49" r="7" fill="#F4F8FB"/>` +
      `<circle cx="118" cy="50" r="2.6" fill="#1F2937"/>` +
      brilloD('M108.6 46 a10 10 0 0 1 6 -6.4', 2.4, 0.95) +
      destello(134, 38, 4, '#fff'),
  },
  sombreroMagoNota: {
    capa: 'cabeza',
    variante: (c) => (c.animo === 'celebrando' ? 'veinte' : 'normal'),
    svg: (c, v) =>
      `<g transform="translate(-17.7 -4.4) scale(1.15) rotate(-8 118 40)">` +
      `<ellipse cx="118" cy="38" rx="40" ry="8.6" fill="#141217" stroke="${LINEA}" stroke-width="2.6"/>` +
      conVolumen(
        `sm${c.k}`,
        'M93 36 L96 8 C106 4.4 130 4.4 140 8 L143 36 C134 40 102 40 93 36 Z',
        '#2B2730',
        '#141217',
        {
          dx: -3,
          dy: 0,
          dentro:
            `<path d="M90 24 C104 27 132 27 146 24 V33 C132 36 104 36 90 33 Z" fill="#C21F3A"/>` +
            trazo('M90 26 C104 29 132 29 146 26', '#E2486A', 1.2),
        },
      ) +
      trazo('M100 12 C99 20 98.6 28 98.4 36', '#fff', 2, 'stroke-opacity=".35"') +
      `<ellipse cx="118" cy="8" rx="22" ry="3.6" fill="#3A3540" stroke="${LINEA}" stroke-width="2"/>` +
      (v === 'veinte'
        ? `<g transform="rotate(16 150 22)"><rect x="134" y="10" width="30" height="22" rx="4" fill="#FFF7D6" stroke="${LINEA}" stroke-width="2"/>${textoSvg(149, 27, '20', 15, '#C21F3A')}</g>`
        : '') +
      `</g>` +
      (v === 'veinte' ? destello(178, 14, 4.4) + destello(88, 6, 3.4) : ''),
  },
  birrete: {
    capa: 'cabeza',
    get perfil() {
      return {
        encima: `<g transform="translate(107.5 50) scale(.66) translate(-118 -50)">${this.svg({ k: 'perfil' })}</g>`,
      };
    },
    svg: (c) =>
      conVolumen(
        `bi${c.k}`,
        'M90 32 C90 46 100 54 118 55 C136 54 146 46 146 32 C134 36 102 36 90 32 Z',
        '#2A2E38',
        '#171A21',
        { dx: -2, dy: -3 },
      ) +
      `<path d="M118 8 L166 26 L118 44 L70 26 Z" fill="#171A21" stroke="${LINEA}" stroke-width="2.6" stroke-linejoin="round" transform="translate(0 3)"/>` +
      `<path d="M118 8 L166 26 L118 44 L70 26 Z" fill="#2A2E38" stroke="${LINEA}" stroke-width="2.6" stroke-linejoin="round"/>` +
      trazo('M78 26 L118 11 L156 25', '#4B5263', 1.6) +
      `<circle cx="118" cy="26" r="3.2" fill="${ORO.base}" stroke="${LINEA}" stroke-width="1.6"/>` +
      cordel('M118 26 C136 28 154 30 160 36 C162 40 161 46 161 52', ORO.base, 2) +
      `<path d="M157.4 52 L164.6 52 L166 66 C163 68 159 68 156 66 Z" fill="${ORO.base}" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/>` +
      trazo('M159 56 V65 M161.4 56 V66 M163.6 56 V65', ORO.sombra, 1),
  },
  // Corona de hemoglobina (premio de «Tetrámero perfecto»): lleva las 4 gemas encendidas. Con `c.enciende` (POSE_TIENDA)
  // empiezan apagadas y se encienden una por una: css, anim-corona.
  coronaHemoglobina: {
    capa: 'cabeza',
    get perfil() {
      return {
        encima: `<g transform="translate(107.5 50) scale(.66) translate(-118 -50)">${this.svg({ k: 'perfil' })}</g>`,
      };
    },
    svg: (c) => {
      const gemas = (dibujo) =>
        CORONA_HB_GEMAS.map(([x, y, r], n) => dibujo(x, y, r, `style="--n:${n}"`)).join('');
      return (
        `<radialGradient id="chb${c.k}"><stop offset=".35" stop-color="#FF4D63" stop-opacity=".85"/><stop offset=".65" stop-color="#FFC94A" stop-opacity=".45"/><stop offset="1" stop-color="#FFC94A" stop-opacity="0"/></radialGradient>` +
        gemas(
          (x, y, r, n) =>
            `<g class="corona-hb-luz" ${n}><circle class="corona-hb-halo" cx="${x}" cy="${y}" r="${red1(r * 2.4)}" fill="url(#chb${c.k})"/></g>`,
        ) +
        imagen('img/accesorios/corona-hb.webp', CORONA_HB_IMG) +
        gemas(
          (x, y, r, n) =>
            `<g class="corona-hb-gema" ${n}>${imagen(
              'img/accesorios/corona-hb-gema.webp',
              [x - r, y - r, 2 * r, 2 * r].map(red2),
            )}</g>`,
        ) +
        (c.enciende
          ? `<clipPath id="cho${c.k}"><path d="M101 8 L111.6 8 L118 20 L124.5 8 L135 8 L140 35 Q118 38 96 35 Z M80 34 Q118 42 156 34 V44 Q118 52 80 44 Z"/></clipPath>` +
            `<g clip-path="url(#cho${c.k})"><path class="corona-hb-barrido" d="M62 0 H74 L64 56 H52 Z" fill="#fff" fill-opacity=".7"/></g>` +
            [
              [118, -11, 6.4, '#FFE066'],
              [90, -10, 4, '#FFE066'],
              [146, -10, 4, '#FFE066'],
              [67, -3, 5.4, '#FF6B7E'],
              [169, -3, 5.4, '#FF6B7E'],
              [64, 20, 3.4, '#FFE066'],
              [172, 20, 3.4, '#FFE066'],
            ]
              .map(
                ([x, y, r, color], n) =>
                  `<g class="corona-hb-destello" opacity="0" style="--n:${n}">${destello(x, y, r, color, '')}</g>`,
              )
              .join('')
          : '')
      );
    },
  },
  corona: {
    capa: 'cabeza',
    svg: (c) =>
      `<g transform="rotate(6 118 30)">` +
      conVolumen(
        `cr${c.k}`,
        'M86 44 L84 14 L100 28 L118 6 L136 28 L152 14 L150 44 C134 48 102 48 86 44 Z',
        ORO.base,
        ORO.sombra,
        {
          dx: -3,
          dy: -2,
          dentro:
            `<path d="M80 34 C100 38 136 38 156 34 V50 H80 Z" fill="#E5A92E"/>` +
            trazo('M80 34 C100 38 136 38 156 34', LINEA, 1.6),
        },
      ) +
      `<circle cx="84" cy="13" r="3.6" fill="#FFF4D6" stroke="${LINEA}" stroke-width="1.6"/><circle cx="118" cy="5" r="4" fill="#FFF4D6" stroke="${LINEA}" stroke-width="1.6"/><circle cx="152" cy="13" r="3.6" fill="#FFF4D6" stroke="${LINEA}" stroke-width="1.6"/>` +
      `<ellipse cx="118" cy="39.4" rx="6.4" ry="4.8" fill="#E3271F" stroke="${LINEA}" stroke-width="1.6"/><ellipse cx="118.5" cy="39.8" rx="2.8" ry="1.9" fill="#B5171A"/><circle cx="115.6" cy="37.6" r="1.2" fill="#fff" opacity=".8"/><circle cx="100" cy="41" r="3" fill="#3B82F6" stroke="${LINEA}" stroke-width="1.4"/><circle cx="136" cy="41" r="3" fill="#22C55E" stroke="${LINEA}" stroke-width="1.4"/>` +
      brilloD('M92 40 L90 22', 2, 0.7) +
      brilloD('M116.4 37 l2.2 -2.2', 1.2, 0.9) +
      `</g>`,
  },
  // ----- Ojos -----
  lentesRatonBiblioteca: {
    capa: 'ojos',
    svg: () =>
      patillas('#231C1E', 1.4, 2.6) +
      OJOS.map(
        (o) =>
          `<circle cx="${o.x}" cy="${o.y}" r="${o.r + 2.6}" fill="#fff" fill-opacity=".12" stroke="${LINEA}" stroke-width="4.2"/>` +
          `<circle cx="${o.x}" cy="${o.y}" r="${o.r + 2.6}" fill="none" stroke="#231C1E" stroke-width="2"/>` +
          brilloD(`M${o.x - 9} ${o.y - 3} L${o.x - 3} ${o.y - 10}`, 2.2, 0.8) +
          brilloD(`M${o.x - 5} ${o.y + 1} L${o.x + 1} ${o.y - 6}`, 1.2, 0.7),
      ).join('') +
      trazo(puente(2.6), LINEA, 4) +
      trazo(puente(2.6), '#231C1E', 1.8),
  },
  // El marco va bajo las pupilas: baja un poco si los ojos están a medio cerrar, y con sospecha resbala
  // (css, .lentes-resbala) y Hemi mira por encima
  // js/movimiento.js mece la cadena. En una pregunta larga (`c.larga`) tapa el ojo con uno grande, que crece y recorre los
  // renglones (css), y la ceja sube
  monoculoDiagnosticoDiferencial: {
    capa: 'ojos',
    svg: ({ k, salud, larga }) => {
      const { x, y } = OJOS[1];
      const punto = (cx, cy, r, color) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;
      const ojo =
        `<g class="monoculo-ojo"><circle cx="${x}" cy="${y}" r="18.4" fill="#FDF2D2" stroke="${LINEA}" stroke-width="2.4"/>` +
        `<g class="monoculo-lee"><g class="monoculo-pupila">${punto(142.3, 91.3, 7.3, '#120A0A')}${punto(139.6, 88.6, 2.4, '#fff')}${punto(145.1, 93.9, 1.15, '#fff')}</g></g>` +
        `<rect class="hemi-parpado" x="${x - 19}" y="${y - 19}" width="38" height="38" fill="${(PIEL[salud] || PIEL.normal).hondo}" stroke="${LINEA}" stroke-width="1.5" transform="scale(1 0)"/></g>`;
      return (
        `<clipPath id="mo${k}"><circle cx="${x}" cy="${y}" r="17.6"/></clipPath>` +
        `<g class="monoculo-cadena" transform="translate(${ARGOLLA})">${monoculoImg('monoculo-cadena')}</g>` +
        `<g clip-path="url(#mo${k})">${larga ? ojo : ''}` +
        punto(x, y, 17.6, '#BFE3F5" fill-opacity=".1') +
        '<path d="M129.4 85 A13.6 13.6 0 0 1 139 77.2" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path class="monoculo-brillo" d="M136 68 H145 L135 112 H126 Z M148 68 H151 L141 112 H138 Z" fill="#fff" opacity="0"/></g>' +
        `<g transform="translate(${x} ${y})">${monoculoImg('monoculo')}</g>` +
        (larga ? `<g class="monoculo-ceja">${gruesa('127 66 133 55.4 149 54.4 158 65', 4.4)}</g>` : '')
      );
    },
  },
  lentesProfesorAnatomia: {
    capa: 'ojos',
    svg: ({ ojos }) => {
      const baja = { entrecerrados: 4.5, cansados: 4.5, sospecha: 6.5 }[ojos] || 0;
      const lentes = imagen('img/accesorios/lentes-profesor.webp', PROFESOR_IMG);
      return `<g class="lentes-resbala"${baja ? ` transform="translate(0 ${baja})"` : ''}>${lentes}</g>`;
    },
  },
  // c.pregunta: segundos que lleva la pregunta en pantalla (se empañan a los VAHO_SEGUNDOS). c.limpia: se respondió con
  // las gafas empañadas y siguen la secuencia de Jorge: vapor, brillo, chispas y vidrios limpios (css, .krebs-*)
  gafasAntiKrebs: {
    capa: 'ojos',
    svg: (c) => {
      const pieza = (n) => imagen(`img/accesorios/krebs-${n}.webp`, KREBS_IMG[n]);
      const oculta = (n, dentro, mas = '') => `<g class="krebs-${n}" opacity="0"${mas}>${dentro}</g>`;
      const empana = c.limpia || c.pregunta !== undefined;
      return (
        [94.4, 141.6]
          .map(
            (x) =>
              `<rect x="${x - 18}" y="75" width="36" height="33" rx="14" fill="#7CCBF5" opacity=".16"/>` +
              brilloD(`M${x - 11} 88 L${x - 3} 77`, 2.4, 0.7) +
              brilloD(`M${x - 8} 93 L${x + 2} 79`, 1.2, 0.6) +
              trazo(`M${x + 15} 93 Q${x + 13} 102 ${x + 5} 104`, '#6FD0FA', 1.4),
          )
          .join('') +
        (empana
          ? oculta(
              'vaho',
              pieza('vaho') + pieza('vapor'),
              c.limpia ? '' : ` style="--falta:${red1(VAHO_SEGUNDOS - c.pregunta)}s"`,
            )
          : '') +
        (c.limpia ? oculta('brillo', pieza('brillo')) : '') +
        `<g class="krebs-montura">${pieza('montura')}</g>` +
        (c.limpia
          ? oculta('chispas', pieza('chispas')) +
            oculta(
              'fiesta',
              pieza('fiesta') +
                [
                  [87, 82, 6.5],
                  [134, 82, 6.5],
                  [118, 87.5, 5],
                ]
                  .map((e) => brillito(...e))
                  .join(''),
            )
          : '')
      );
    },
  },
  lentesMeFueBien: {
    capa: 'ojos',
    svg: (c) => {
      const lente = (o) => {
        const x1 = o.x - o.r - 4,
          x2 = o.x + o.r + 4,
          yt = o.y - 11;
        const yb = o.y + o.r + 2;
        return `M${x1} ${yt + 1} C${x1 + 10} ${yt - 1.6} ${x2 - 10} ${yt - 1.6} ${x2} ${yt + 1} C${x2 + 1} ${yt + 14} ${o.x + 9} ${yb} ${o.x} ${yb} C${o.x - 11} ${yb} ${x1 - 0.6} ${yt + 15} ${x1} ${yt + 1} Z`;
      };
      const reflejo = (o) =>
        `<path d="M${o.x - 22} ${o.y + 12} L${o.x} ${o.y - 16} L${o.x + 8} ${o.y - 16} L${o.x - 14} ${o.y + 12} Z M${o.x - 10} ${o.y + 18} L${o.x + 13} ${o.y - 12} L${o.x + 16} ${o.y - 12} L${o.x - 7} ${o.y + 18} Z" fill="#fff" opacity=".28"/>`;
      const [I, D] = OJOS;
      const barra = `M${I.x - I.r - 6} ${I.y - 10.4} C${I.x} ${I.y - 14.6} ${D.x} ${D.y - 14.6} ${D.x + D.r + 6} ${D.y - 10.4}`;
      return (
        patillas('#D4A62A', 2.4, 4, -10) +
        conVolumen(`lm${c.k}`, lente(I), '#2A3142', '#151A24', {
          dx: 2,
          dy: 2,
          borde: 3,
          dentro: reflejo(I),
        }) +
        conVolumen(`ln${c.k}`, lente(D), '#2A3142', '#151A24', {
          dx: 2,
          dy: 2,
          borde: 3,
          dentro: reflejo(D),
        }) +
        trazo(barra, LINEA, 5.6) +
        trazo(barra, '#D4A62A', 2.8) +
        brilloD(
          `M${I.x - 8} ${I.y - 12.4} C${I.x} ${I.y - 14} ${I.x + 12} ${I.y - 14.4} ${I.x + 22} ${I.y - 14.4}`,
          1,
          0.8,
        )
      );
    },
  },
  lupasCirujano: {
    capa: 'ojos',
    svg: () =>
      cordel(
        curvaSuave(
          Array.from({ length: 9 }, (_, i) => enCuerpo(-166 + i * 19, -5)),
          false,
        ),
        '#334155',
        4,
      ) +
      `<rect x="111" y="37" width="14" height="10" rx="3" fill="#475569" stroke="${LINEA}" stroke-width="1.8"/><circle cx="118" cy="48.6" r="4.6" fill="#FDE68A" stroke="${LINEA}" stroke-width="1.8"/><circle cx="117" cy="47.6" r="1.8" fill="#fff"/>` +
      patillas('#1F2937', 1.8, 3) +
      OJOS.map(
        (o) =>
          `<circle cx="${o.x}" cy="${o.y}" r="${o.r + 3}" fill="#fff" fill-opacity=".1" stroke="${LINEA}" stroke-width="3.2"/>`,
      ).join('') +
      trazo(puente(3), LINEA, 3) +
      OJOS.map(
        (o, i) =>
          `<circle cx="${o.x + 3.4 - i}" cy="${o.y + 4}" r="9.6" fill="#1F2937"/>` +
          `<circle cx="${o.x + 2 - i}" cy="${o.y + 2.6}" r="9.6" fill="#3A4454" stroke="${LINEA}" stroke-width="2.4"/>` +
          `<circle cx="${o.x + 2 - i}" cy="${o.y + 2.6}" r="6.6" fill="#5B6676"/>` +
          `<circle cx="${o.x + 2 - i}" cy="${o.y + 2.6}" r="5" fill="#A8D4F5"/>` +
          brilloD(`M${o.x - 1 - i} ${o.y + 1} a3.6 3.6 0 0 1 3 -2.6`, 1.6, 0.95),
      ).join(''),
  },
  lentesEsp: {
    capa: 'ojos',
    svg: () =>
      patillas(ORO.base, 2.4, 3.4) +
      OJOS.map(
        (o) =>
          `<circle cx="${o.x}" cy="${o.y}" r="${o.r + 3.4}" fill="#FDE68A" fill-opacity=".16" stroke="${LINEA}" stroke-width="7.6"/>` +
          `<circle cx="${o.x}" cy="${o.y}" r="${o.r + 3.4}" fill="none" stroke="${ORO.base}" stroke-width="4.6"/>` +
          trazo(
            `M${pxy([o.x - (o.r + 3.4) * 0.85, o.y - (o.r + 3.4) * 0.35])} A${o.r + 3.4} ${o.r + 3.4} 0 0 1 ${pxy([o.x - (o.r + 3.4) * 0.3, o.y - (o.r + 3.4) * 0.94])}`,
            '#FCEBA4',
            1.4,
          ) +
          trazo(
            `M${pxy([o.x + (o.r + 3.4) * 0.5, o.y + (o.r + 3.4) * 0.8])} A${o.r + 3.4} ${o.r + 3.4} 0 0 0 ${pxy([o.x + (o.r + 3.4) * 0.95, o.y + (o.r + 3.4) * 0.2])}`,
            ORO.sombra,
            1.6,
          ) +
          `<g class="hemi-chispa">${brilloD(`M${o.x - 9} ${o.y - 4} L${o.x - 3} ${o.y - 11}`, 2.2, 0.75)}</g>`,
      ).join('') +
      trazo(puente(3.4), LINEA, 6.4) +
      trazo(puente(3.4), ORO.base, 3.4),
  },
  // ----- Cara -----
  mascarillaTurno: {
    capa: 'cara',
    tapaBoca: true,
    corrido: [0, 0],
    // Quirúrgica (ver docs/hemi/referencias/mascarilla.webp): ancha, de los ojos al mentón, con 3 pliegues,
    // borde cosido, tira de nariz y dos tiras por lado que van al borde del cuerpo.
    svg: (c) => {
      const d =
        'M66 114 C84 107 102 105.5 118 105.5 C134 105.5 152 107 170 114 C171 126 169 140 164 150 C148 156 88 156 72 150 C67 140 65 126 66 114 Z';
      const pliegues = [
        'M64 121 C92 115 144 115 172 121',
        'M64 132 C92 128 144 128 172 132',
        'M66 143 C92 141 144 141 170 143',
      ];
      return (
        cordel('M68 117 C62 113 58 111 54 110 M71 146 C68 144 65 143 62 142', '#F8FAFC', 1.6) +
        cordel('M168 117 C175 112 184 108 191 105 M165 146 C170 143 178 141 184 139', '#F8FAFC', 1.6) +
        conVolumen(`mz${c.k}`, d, '#B3E1F8', '#7CC2EA', {
          dx: -3,
          dy: -3,
          dentro:
            pliegues
              .map(
                (p) =>
                  trazo(p, '#7CC2EA', 4.5, 'stroke-opacity=".45" transform="translate(0 2.5)"') +
                  trazo(p, '#7CC2EA', 1.8),
              )
              .join('') +
            // dobladillo y costura por dentro del contorno
            trazo(d, '#9ED6F4', 9) +
            trazo(
              d,
              '#fff',
              1.2,
              'stroke-dasharray="3 2.6" stroke-opacity=".9" transform="translate(118 130) scale(.93 .87) translate(-118 -130)"',
            ) +
            // tira de nariz
            trazo('M104 109.5 C112 108 124 108 132 109.5', '#D9E1EA', 2.6),
        }) +
        brilloD('M76 118 C92 112.5 106 111.5 116 111.5', 1.8, 0.6)
      );
    },
  },
  // Al terminar un examen y en la tienda (`c.quitaN95`) se la quita y le queda la marca unos segundos: PARTITURAS.n95 en
  // js/movimiento.js la lleva de la cara a la mano. Sin animación queda en la mano, con la marca.
  n95Batalla: {
    capa: 'cara',
    tapaBoca: true,
    corrido: [0, 0],
    svg: (c) => {
      const tiras = [
        'M87 122 C78 118 62 112 44 107',
        'M87 137 C78 139 66 140 48 139',
        'M149 122 C160 118 178 112 194 107',
        'M149 137 C160 139 172 140 190 139',
      ];
      return (
        `<g class="n95-cara"${c.quitaN95 ? ' style="display:none"' : ''}>` +
        `<clipPath id="n95${c.k}"><ellipse cx="${CU.x - GIRO}" cy="${CU.y}" rx="${CU.rx + 1.4}" ry="${CU.ry + 1.4}"/></clipPath>` +
        `<g clip-path="url(#n95${c.k})">${tiras.map((d) => cordel(d, '#F5BE12', 2.8)).join('')}</g>` +
        `<g transform="translate(${N95_EN})">${n95('n95')}</g></g>`
      );
    },
  },
  // Transparente: detrás se ven los lentes y toda la cara. Al fallar una pregunta (`c.rebota`) una X choca y sale rebotada:
  // la dibuja hemi() encima de todo y la mueve el css (.visor-*)
  escudoAntiPreguntasTrampa: {
    capa: 'cara',
    corrido: [0, 0],
    svg: () => `<g class="visor">${visorImg('visor')}</g>`,
  },
  // Burbujas celestes; grises (CO₂) si Hemi está pálido. La ráfaga sale por detrás del cuerpo (css, .burbujas-*):
  // sano suelta los cuadros 2 a 4, pálido el 1 y en la tienda (c.muestra) corren los cuatro, de gris a celeste
  mascarillaBurbujas: {
    capa: 'cara',
    tapaBoca: true,
    corrido: [0, 0],
    svg: (c) => {
      const pieza = (n) => imagen(`img/accesorios/mascarilla-${n}.webp`, BURBUJAS_IMG);
      // Las tiras van de las esquinas al borde del cuerpo, como si se amarraran por detrás
      const tiras = [
        'M84.4 117 C76 113 60 108 44 100',
        'M86.6 145 C82 150 70 150 52 142',
        'M151.6 117 C162 113 176 108 192 100',
        'M149.4 145 C156 150 166 150 184 142',
      ];
      const mascarilla = c.muestra
        ? pieza('gris') + `<g class="burbujas-celeste">${pieza('celeste')}</g>`
        : pieza(sinOxigeno(c) ? 'gris' : 'celeste');
      return (
        `<clipPath id="tiras${c.k}"><ellipse cx="${CU.x - GIRO}" cy="${CU.y}" rx="${CU.rx + 1.4}" ry="${CU.ry + 1.4}"/></clipPath>` +
        `<g clip-path="url(#tiras${c.k})">${tiras.map((d) => cordel(d, '#F8FAFC', 2.6)).join('')}</g>` +
        mascarilla
      );
    },
    atras: (c) =>
      BURBUJAS_RAFAGA.map((caja, i) =>
        c.muestra || sinOxigeno(c) === (i === 0)
          ? `<g class="burbujas-${i + 1}" opacity="0">${imagen(`img/accesorios/mascarilla-rafaga-${i + 1}.webp`, caja)}</g>`
          : '',
      ).join(''),
  },
  bigoteDoctorCabecera: {
    capa: 'cara',
    svg: (c) =>
      conVolumen(
        `bg${c.k}`,
        'M100 124.4 C100.6 117.4 110.6 114.4 123 117.6 C135.4 114.4 145.4 117.4 146 124.4 C138 126.6 130 125.8 123.2 123.8 C116 125.8 108 126.6 100 124.4 Z',
        '#2A2426',
        '#120E10',
        { dx: -1.4, dy: -1.6, borde: 2.2 },
      ) +
      trazo('M105 120.6 L116.6 119.2 M129.6 119.2 L141.4 120.6', '#5E5660', 1.2) +
      trazo('M107 122.6 L117 121.6 M129.4 121.6 L139.4 122.6', '#5E5660', 0.9) +
      trazo('M123.2 117.8 V121.4', '#120E10', 1.2),
  },
  // Caído; js/movimiento.js lo mece y, cuando Hemi suspira, lo levanta (.morsa-alto). La mitad derecha es el reflejo
  bigoteMorsaSabia: {
    capa: 'cara',
    corrido: [0, 0],
    svg: () => {
      const par = (clase, n) => {
        const mitad = `<g class="morsa-mitad">${morsaImg(n)}</g>`;
        return `<g class="${clase}"${n === 'morsa' ? '' : ' style="display:none"'}>${mitad}<g transform="scale(-1 1)">${mitad}</g></g>`;
      };
      return `<g transform="translate(${MORSA_EN})">${par('morsa-caido', 'morsa')}${par('morsa-alto', 'morsa-alto')}</g>`;
    },
  },
  bigoteProfeFisiologia: {
    capa: 'cara',
    svg: (c) =>
      mechon(
        [
          [109, 121],
          [98, 123],
          [91, 117],
          [94.6, 110.4],
        ],
        5,
        1.2,
        '#4A3423',
      ) +
      mechon(
        [
          [137, 119],
          [148, 121],
          [155, 115],
          [151.6, 108.4],
        ],
        5,
        1.2,
        '#4A3423',
      ) +
      conVolumen(
        `bp${c.k}`,
        'M106 123 C110 115 118 114.6 123 118.6 C128 114.4 136 114.6 140 121 C134 125 128 123.6 123 121.4 C118 124 112 125.6 106 123 Z',
        '#5A4030',
        '#33231A',
        { dx: -1.2, dy: -1.4, borde: 2.2 },
      ) +
      trazo('M111 119 C114 117.6 117.4 117.6 120 119', '#8F7058', 1.1),
  },
  barbaJefeServicio: {
    capa: 'cara',
    svg: (c) =>
      conVolumen(
        `bb${c.k}`,
        'M96 125 C94 149 105 172 123 178 C141 172 152 149 150 123 C148 130 147 138 141 146 C132 155 113 155 105 146 C100 139 98 132 96 125 Z',
        '#D3D8E0',
        '#9AA2AE',
        {
          dx: -2.4,
          dy: -2.4,
          dentro: [
            'M103 150 C106 158 110 164 114 168',
            'M112 157 C114 164 117 169 120 173',
            'M134 157 C132 164 129 169 126 173',
            'M143 150 C140 158 136 164 132 168',
            'M98 134 C99 141 101 146 104 150',
            'M148 130 C147 138 145 144 142 149',
          ]
            .map((d) => trazo(d, '#8A929E', 1.2))
            .join(''),
        },
      ) +
      conVolumen(
        `bm${c.k}`,
        'M100 125 C103 116 115 113 123 118.4 C131 113 144 115 147 123 C140 128 131 125 123.2 122.2 C115 125.6 106 128.4 100 125 Z',
        '#E2E6EC',
        '#A7AFBA',
        { dx: -1.4, dy: -1.6, borde: 2.2 },
      ),
  },
  // ----- Cuello -----
  // De madrugada (hora de dormir de Hemi) se encienden la luna y las estrellas; las puntas ondean siempre (css)
  bufandaMadrugada: {
    capa: 'cuello',
    corrido: [0, 0],
    variante: (c) => (c.hora < 5 ? 'luna' : 'normal'),
    svg: (c, v) => {
      const capa = (n, caja) => imagen(`img/accesorios/bufanda${n}.webp`, caja);
      const luz = (n, caja) => (v === 'luna' ? `<g class="bufanda-luz">${capa(n, caja)}</g>` : '');
      return (
        `<g class="bufanda-puntas">${capa('-puntas', PUNTAS_IMG)}${luz('-puntas-brillo', PUNTAS_IMG)}</g>` +
        capa('', BUFANDA_IMG) +
        luz('-brillo', BUFANDA_IMG)
      );
    },
  },
  // Al celebrar gira como hélice, con la estela y los corazones de la secuencia de Jorge (css, .corbatin-*)
  corbatinPediatra: {
    capa: 'cuello',
    corrido: [0, 0],
    svg: (c) => {
      const celebra = c.animo === 'celebrando';
      // Arcos de giro: radio, de dónde a dónde (grados), color y grosor; el otro lado es el mismo, a media vuelta
      const arcos = [
        [34, -38, 18, '#4FC3F9', 1.6],
        [31, -24, 10, '#FFE052', 1.2],
        [37, -30, 4, '#D5DCE8', 1],
      ]
        .map(([r, a, b, color, w]) => {
          const p = (g) => pxy([r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180)]);
          return trazo(`M${p(a)} A${r} ${r} 0 0 1 ${p(b)}`, color, w);
        })
        .join('');
      return (
        `<g transform="translate(118 155)">` +
        (celebra
          ? `<g class="corbatin-fiesta" opacity="0">${imagen('img/accesorios/corbatin-fiesta.webp', CORBATIN_FIESTA)}</g>`
          : '') +
        `<g class="corbatin-gira">` +
        (celebra
          ? `<g class="corbatin-estela" opacity="0">${arcos}<g transform="rotate(180)">${arcos}</g></g>`
          : '') +
        imagen('img/accesorios/corbatin.webp', CORBATIN_IMG) +
        `</g></g>`
      );
    },
  },
  corbataCasoClinico: {
    capa: 'cuello',
    svg: (c) =>
      `<path d="M105 151 L120 155 L114.6 165 Z" fill="#fff" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/><path d="M141 150 L126 155 L131.4 165 Z" fill="#E2E8F0" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>` +
      conVolumen(`cb${c.k}`, 'M119 165 L127 165 L132 191 L123.4 201 L114.6 191 Z', '#1E3A8A', '#142A66', {
        dx: -1.6,
        dy: 0,
        dentro: [
          [121, 173],
          [127, 184],
          [121.6, 194],
        ]
          .map(
            ([x, y]) =>
              `<g transform="translate(${x} ${y}) rotate(-12)">${trazo('M-2.6 -3.4 V-0.8 A2.6 2.6 0 0 0 2.6 -0.8 V-3.4 M0 1.8 V3.2', '#A5C8FF', 1.1)}<circle cx="0" cy="4.3" r="1.3" fill="#A5C8FF"/></g>`,
          )
          .join(''),
      }) +
      conVolumen(`ck${c.k}`, 'M116.6 156 L129.4 156 L127.6 165.6 L118.4 165.6 Z', '#24449E', '#142A66', {
        dx: -1,
        dy: -1,
        borde: 2,
      }) +
      brilloD('M119.4 158.6 L125.6 158.6', 1.2, 0.6),
  },
  estetoscopioArcoiris: {
    capa: 'cuello',
    corrido: [0, 0],
    variante: (c) => (ESTETO_COLORES[c.color] ? c.color : 'rosado'),
    svg: (c, v) => estetoscopioSVG(ESTETO_COLORES[v], ORO.base, ORO.sombra),
  },
  // En calma late cada 6 s; con la pose de la tienda (también al abrir la app) Hemi toma la campana y se escucha
  estetoscopioDorado: {
    capa: 'cuello',
    corrido: [0, 0],
    svg: estetoDoradoSVG,
    perfil: ESTETO_PERFIL('#E79A12', '#FBE27A', ORO.base),
  },
  estetoscopio: {
    capa: 'cuello',
    corrido: [0, 0],
    svg: () => estetoscopioSVG('#374151', '#E2E8F0', '#94A3B8'),
    perfil: ESTETO_PERFIL('#374151', '#E2E8F0', '#94A3B8'),
  },
  fotocheck: {
    capa: 'cuello',
    svg: (c) =>
      cordel('M100 147 C106 158 114 165 121 169 M146 145 C140 157 132 165 125 169', '#0E7C86', 2.6) +
      `<rect x="119" y="166" width="8" height="6" rx="1.6" fill="#94A3B8" stroke="${LINEA}" stroke-width="1.6"/>` +
      `<g transform="rotate(4 123 172)">` +
      conVolumen(
        `fc${c.k}`,
        'M112 172 H134 Q137 172 137 175 V201 Q137 204 134 204 H112 Q109 204 109 201 V175 Q109 172 112 172 Z',
        '#FFFFFF',
        '#D5DEE6',
        {
          dx: -2,
          dy: -2,
          borde: 2.2,
          dentro: `<rect x="105" y="168" width="36" height="12" fill="#0E7C86"/>`,
        },
      ) +
      textoSvg(123, 178.2, 'HEMI', 5.6, '#fff', 'letter-spacing=".4"') +
      `<rect x="112.6" y="183.4" width="10" height="11" rx="1.6" fill="#DBEFFC" stroke="${LINEA}" stroke-width="1.2"/><circle cx="117.6" cy="189.4" r="4.2" fill="#E3271F" stroke="${LINEA}" stroke-width="1"/>` +
      [115.9, 119.3]
        .map(
          (x) =>
            `<circle cx="${x}" cy="188.6" r="1.5" fill="#FFF8E2" stroke="${LINEA}" stroke-width=".5"/><path d="M${x - 1.6} 188.6 A1.6 1.6 0 0 1 ${x + 1.6} 188.6 Z" fill="#D42119"/>` +
            trazo(`M${x - 1.6} 188.6 H${x + 1.6}`, LINEA, 0.6),
        )
        .join('') +
      trazo('M116.4 191.4 H118.8', LINEA, 0.6) +
      trazo('M125.6 185.6 H133 M125.6 189.4 H132 M125.6 193.2 H133', '#94A3B8', 1.4) +
      trazo(
        'M113 198.6 h1 m1.4 0 h0.6 m1.6 0 h1.4 m1.2 0 h0.6 m1.6 0 h1.6 m1 0 h0.6 m1.8 0 h1.2 m1.2 0 h1',
        LINEA,
        2.6,
        'stroke-linecap="butt"',
      ) +
      `</g>`,
  },
  bandana: {
    capa: 'cuello',
    svg: (c) =>
      conVolumen(
        `bn${c.k}`,
        'M92 146 C106 155 140 154 156 141 L152 154 C138 164 104 164 96 156 Z',
        '#5FC0EF',
        '#2E95CF',
        { dx: -2, dy: -2 },
      ) +
      conVolumen(`bd${c.k}`, 'M98 155 C110 162 136 162 150 152 L126 188 Z', '#7DD3FC', '#38A6DB', {
        dx: -3,
        dy: -3,
        dentro: [
          [112, 162, 3.4],
          [128, 166, 4.2],
          [140, 158, 2.6],
          [124, 178, 2.8],
          [104, 158, 2],
        ]
          .map(
            ([x, y, r]) =>
              `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#2E95CF" stroke-width="1"/>`,
          )
          .join(''),
      }),
  },
  medallaPlata: { capa: 'cuello', svg: (c) => medallaSVG(c, '#E2E8F0', '#8B97A6', '#3B82F6', '#2563EB') },
  medallaOro: { capa: 'cuello', svg: (c) => medallaSVG(c, ORO.base, ORO.sombra, '#E11D48', '#B3153A') },
  // Platino: la medalla y la cinta de Jorge (logro «Banco de sangre»); la cinta enmarca la mandíbula del mewing
  medallaPlatino: {
    capa: 'cuello',
    corrido: [0, 0],
    svg: () => imagen('img/logros/medalla-platino.webp', MEDALLA_IMG),
  },
  // La imagen la pone hemi() en el lugar de los ojos y la boca (ver caraVisible)
  caraMewing: { capa: 'cara', svg: () => '' },
  // ----- Cuerpo -----
  // El corazón late (css) y se pone rosado cuando Hemi está pálido
  poloYoHemoglobina: {
    capa: 'cuerpo',
    manga: { img: 'img/accesorios/polo-manga.webp' },
    variante: (c) => (c.salud === 'palido' || c.salud === 'blanco' ? 'rosado' : 'normal'),
    svg: (c, v) => {
      const capa = (n) => imagen(`img/accesorios/polo-${n}.webp`, CORAZON_IMG);
      return (
        imagen('img/accesorios/polo-hemoglobina.webp', POLO_IMG) +
        `<g class="polo-corazon">${capa(v === 'rosado' ? 'corazon-rosado' : 'corazon')}` +
        [1, 2].map((n) => `<g class="polo-brillo-${n}" opacity="0">${capa(`brillo-${n}`)}</g>`).join('') +
        '</g>'
      );
    },
  },
  // c.examenes: los terminados hoy. c.escribe: acaba de terminar uno y la mancha crece (css, .cafe-crece).
  // c.crece: en la tienda pasan las cuatro, una tras otra
  bataManchadaCafe: {
    capa: 'cuerpo',
    manga: { img: 'img/accesorios/bata-cafe-manga.webp' },
    svg: (c) => {
      const n = c.crece ? 3 : Math.min(c.examenes || 0, 3);
      const mancha = (i, clase = '', mas = '') =>
        `<g class="cafe-mancha${clase}"${mas}>${imagen(`img/accesorios/cafe-mancha-${i + 1}.webp`, MANCHAS_IMG[i])}</g>`;
      return (
        imagen('img/accesorios/bata-cafe.webp', BATA_CAFE_IMG) +
        '<g transform="translate(145 160)">' +
        (c.crece
          ? [0, 1, 2, 3]
              .map((i) => mancha(i, ' cafe-turno', ` style="--turno:${i}"${i < 3 ? ' opacity="0"' : ''}`))
              .join('')
          : mancha(n, c.escribe && c.examenes <= 3 ? ' cafe-crece' : '')) +
        '</g>'
      );
    },
  },
  // latex: durante el examen y en la tienda lleva los guantes celestes. Se los pone en la primera pregunta (js/movimiento.js,
  // PARTITURAS.guantes)
  amboSalaOperaciones: {
    capa: 'cuerpo',
    manga: { img: 'img/accesorios/ambo-manga.webp' },
    latex: (c) => c.examen || c.opera,
    svg: () => imagen('img/accesorios/ambo.webp', BATA_CAFE_IMG),
  },
  // Con 17 o más en un examen Hemi se acomoda la solapa (css, .terno-solapa; js/movimiento.js, POSES_FLUIDAS.solapa)
  ternoSustentacion: {
    capa: 'cuerpo',
    manga: { color: TERNO.tela, sombra: TERNO.hondo, largo: 0.78, puno: 0.99 },
    pantalon: { color: TERNO.tela, sombra: TERNO.hondo },
    svg: ternoSVG,
    perfil: TERNO_PERFIL,
  },
  trajeEppPrimeraLinea: {
    capa: 'cuerpo',
    manga: { color: EPP.tela, sombra: EPP.hondo, largo: 0.84, puno: 1, cinta: EPP.cinta },
    pantalon: { color: EPP.tela, sombra: EPP.hondo, ancho: 18, cinta: EPP.cinta },
    svg: eppSVG,
    perfil: EPP_PERFIL,
  },
  // Los glóbulos circulan sin parar: más lento en las preguntas y rápido al celebrar (css, --flujo)
  amboCirculacion: {
    capa: 'cuerpo',
    variante: (c) => (c.examen ? 'lento' : c.animo === 'celebrando' ? 'rapido' : ''),
    manga: { color: AMBO.tela, sombra: AMBO.hondo, largo: 0.42, flujo: true },
    pantalon: { color: AMBO.tela, sombra: AMBO.hondo, flujo: true },
    svg: amboSVG,
    perfil: AMBO_PERFIL,
  },
  bataInterno: {
    capa: 'cuerpo',
    manga: { color: '#FFFFFF', sombra: '#D5DEE6', largo: 0.55 },
    svg: (c) => bataSVG(c, { enBolsillo: true }),
    get perfil() {
      return BATA_PERFIL(
        'M75.7 96.1 C78.2 97.1 86.4 99.6 90.9 102.3 C95.5 104.9 99.7 108.2 103.1 111.8 C106.4 115.4 108.9 119.4 111 124.1 C113 128.8 114.4 134.5 115.2 140.1 C116.1 145.8 116.2 151.8 116.1 158 C115.9 164.2 114.6 174.1 114.4 177.4 C112 177.4 104.9 178.1 100.2 177.7 C95.5 177.3 90.5 176.2 86.1 174.9 C81.7 173.6 75.8 170.5 73.7 169.7 C74.2 166.2 76.1 156.8 76.5 148.7 C76.9 140.6 76.4 129.8 76.2 121 C76.1 112.3 75.8 100.3 75.7 96.1 Z',
        'M75.7 96.1 C77.6 97.2 87 97.9 87.5 102.6 C88.1 107.2 79.7 117.4 79.1 124.1 C78.4 130.8 83.2 134.7 83.6 142.6 C84 150.4 81.7 166.4 81.3 171.2 C80 170.9 75 169.9 73.7 169.7 C74.2 166.2 76.2 161 76.5 148.7 C76.8 136.5 75.8 104.9 75.7 96.1 Z',
        'M137.8 107.2 C138.1 112.1 139.1 127.3 139.5 136.4 C139.9 145.6 140.2 157.7 140.3 162 C139.9 163.5 139 169 137.8 171.2 C136.6 173.4 133.8 174.5 133 175.2 C133.1 170.8 132.8 160.1 133.6 148.7 Z',
        'M122 154.9 L120.9 168.4 L133 171.4 L134 140 Z',
      );
    },
  },
  bataLarga: {
    capa: 'cuerpo',
    manga: { color: '#FFFFFF', sombra: '#D5DEE6', largo: 0.62 },
    svg: (c) => bataSVG(c, { largo: 24, texto: 'Dr. Hemi', tinta: '#1D4ED8' }),
    get perfil() {
      return BATA_PERFIL(
        'M75.7 96.1 C78.2 97.1 86.4 99.6 90.9 102.3 C95.5 104.9 99.7 108.2 103.1 111.8 C106.4 115.4 108.9 119.4 111 124.1 C113 128.8 114.4 134.5 115.2 140.1 C116.1 145.8 116.6 149 116.1 158 C115.5 166.9 112.5 187.7 111.8 193.7 C109.9 193.7 104.5 194.4 100.2 194 C96 193.6 91.1 192.5 86.1 191.2 C81.2 189.9 73.2 186.9 70.6 186 C71.6 179.8 75.6 159.6 76.5 148.7 C77.5 137.9 76.4 129.8 76.2 121 C76.1 112.3 75.8 100.3 75.7 96.1 Z',
        'M75.7 96.1 C77.6 97.2 87 97.9 87.5 102.6 C88.1 107.2 79.7 117.4 79.1 124.1 C78.4 130.8 83.2 132 83.6 142.6 C84 153.1 81.7 180 81.3 187.5 C79.5 187.3 72.4 186.2 70.6 186 C71.6 179.8 75.7 163.7 76.5 148.7 C77.4 133.8 75.8 104.9 75.7 96.1 Z',
        'M137.8 107.2 C138.1 112.1 139.1 124.6 139.5 136.4 C139.9 148.3 140.2 171.3 140.3 178.3 C139.9 179.8 139 185.3 137.8 187.5 C136.6 189.7 133.8 190.9 133 191.5 C133.1 184.4 132.8 162.8 133.6 148.7 Z',
        'M122 154.9 L120.9 184.7 L133 187.7 L134 140 Z',
      );
    },
  },
  amboInterno: {
    capa: 'cuerpo',
    manga: { color: '#3B82F6', sombra: '#2563EB', largo: 0.32 },
    svg: (c) =>
      conVolumen(`am${c.k}`, formaPrenda(), '#3B82F6', '#2563EB', {
        dx: -5,
        dy: -4,
        dentro:
          trazo('M66 150 C70 162 76 170 82 176', '#60A5FA', 2.4) +
          trazo('M168 134 C166 152 162 166 158 174', '#1D4ED8', 2.4),
      }) +
      `<path d="M100 140 L118 160 L136 140 C128 142.4 108 142.4 100 140 Z" fill="${(PIEL[c.salud] || PIEL.normal).cuerpo}" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/>` +
      trazo('M97 138.6 L118 162.4 L139 138.6', '#1D4ED8', 2.4) +
      `<path d="M140 158 L158 155 L157 169 C151 171.6 145 171.6 140.6 170 Z" fill="#2563EB" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<rect x="143" y="149" width="2.8" height="9" rx="1" fill="#fff" stroke="${LINEA}" stroke-width="1"/><rect x="147.6" y="148" width="2.8" height="9.6" rx="1" fill="#F5C542" stroke="${LINEA}" stroke-width="1"/>`,
  },
  pijamaPostGuardia: {
    capa: 'cuerpo',
    manga: { color: '#FBB6CE', sombra: '#EC8CAE', largo: 0.78 },
    svg: (c) =>
      conVolumen(`pj${c.k}`, formaPrenda(), '#FBB6CE', '#EC8CAE', {
        dx: -5,
        dy: -4,
        // a cuadros
        dentro:
          [54, 70, 86, 102, 118, 134, 150, 166, 182]
            .map((x) => trazo(`M${x} 96 V204`, '#F472A6', 4.4, 'stroke-opacity=".45"'))
            .join('') +
          [104, 120, 136, 152, 168, 184]
            .map((y) => trazo(`M36 ${y} H204`, '#F472A6', 4.4, 'stroke-opacity=".45"'))
            .join('') +
          [62, 94, 126, 158, 190]
            .map((x) => trazo(`M${x} 96 V204`, '#fff', 0.9, 'stroke-opacity=".7"'))
            .join(''),
      }) +
      `<path d="M96 139 Q108 143 118 143 Q129 143 140 139" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` +
      [152, 162]
        .map((y) => `<circle cx="118" cy="${y}" r="2.2" fill="#fff" stroke="${LINEA}" stroke-width="1.2"/>`)
        .join('') +
      // luna en el bolsillo
      `<path d="M72 150 L92 148 L91.4 163 C84 166 76 165.6 72.4 163.4 Z" fill="#FBCFE0" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M84.6 152 A5 5 0 1 0 86.6 161 A4 4 0 1 1 84.6 152 Z" fill="#F5C542" stroke="${LINEA}" stroke-width="1"/>`,
    // van sobre los zapatos, con las piernas
    pantuflas: (c) =>
      enPies(
        c,
        (c, i) =>
          conVolumen(
            `pt${c.k}${i}`,
            'M-10 -3 C-12.4 6 -7 10.6 0 10.6 L16 10.6 C23.6 10.6 25.6 4.6 21.6 -0.6 C17.6 -6 6 -6.6 0 -5.4 C-4.4 -7.6 -8.6 -6.6 -10 -3 Z',
            '#FBCFE0',
            '#EC8CAE',
            { dx: -1.6, dy: -1.8, dentro: `<path d="M-14 6.6 H28 V14 H-14 Z" fill="#F9A8C8"/>` },
          ) +
          `<circle cx="15.6" cy="-3.6" r="4.6" fill="#fff" stroke="${LINEA}" stroke-width="1.4"/><circle cx="14.6" cy="-4.6" r="1.6" fill="#FDE2EC"/>`,
      ),
  },
  chalecoAmbulancia: {
    capa: 'cuerpo',
    svg: (c) =>
      conVolumen(`cv${c.k}`, formaPrenda(), '#F97316', '#C2560C', {
        dx: -5,
        dy: -4,
        dentro:
          trazo('M40 156 C80 168 160 168 200 152', '#E5E7EB', 7) +
          trazo('M40 156 C80 168 160 168 200 152', '#9CA3AF', 1, 'stroke-dasharray="4 3"') +
          trazo('M40 172 C80 184 160 184 200 168', '#E5E7EB', 7) +
          trazo('M40 172 C80 184 160 184 200 168', '#9CA3AF', 1, 'stroke-dasharray="4 3"'),
      }) +
      trazo('M118 142 L118.6 176', LINEA, 1.8) +
      trazo('M116.4 144 v30', '#9CA3AF', 1.2, 'stroke-dasharray="1.6 1.6"') +
      `<circle cx="146" cy="152" r="8.6" fill="#fff" stroke="${LINEA}" stroke-width="1.8"/><path d="M144 146.6 h4 v3.4 h3.4 v4 h-3.4 v3.4 h-4 v-3.4 h-3.4 v-4 h3.4 Z" fill="#DC2626"/>`,
  },
  // ----- Capa (detrás del cuerpo) -----
  capaSuperOxigenado: {
    capa: 'capa',
    svg: (c) =>
      conVolumen(
        `cs${c.k}`,
        'M76 66 C46 98 24 150 12 204 C30 212 48 200 64 210 C84 218 100 204 120 212 C142 220 158 204 176 212 C196 220 212 206 226 204 C214 150 192 98 160 66 Z',
        '#33ADEB',
        '#1B7FC0',
        {
          dx: -8,
          dy: -4,
          dentro: trazo(
            'M12 204 C30 212 48 200 64 210 C84 218 100 204 120 212 C142 220 158 204 176 212 C196 220 212 206 226 204',
            '#0E5F96',
            9,
          ),
        },
      ) +
      `<circle cx="34" cy="178" r="11.6" fill="#fff" stroke="${LINEA}" stroke-width="2.2"/><circle cx="34" cy="178" r="8.4" fill="none" stroke="#33ADEB" stroke-width="1.6"/>` +
      textoSvg(34.6, 182.2, 'O₂', 10, '#1B7FC0') +
      brilloD('M46 104 C38 124 30 150 24 176', 2.4, 0.4),
  },
  capa: {
    capa: 'capa',
    svg: (c) =>
      conVolumen(
        `cq${c.k}`,
        'M76 66 C46 98 24 150 12 204 C30 212 48 200 64 210 C84 218 100 204 120 212 C142 220 158 204 176 212 C196 220 212 206 226 204 C214 150 192 98 160 66 Z',
        '#8B1E2B',
        '#5A101B',
        {
          dx: -8,
          dy: -4,
          dentro: trazo(
            'M12 204 C30 212 48 200 64 210 C84 218 100 204 120 212 C142 220 158 204 176 212 C196 220 212 206 226 204',
            ORO.base,
            7,
          ),
        },
      ) +
      trazo(
        'M14 196 C32 204 48 192 64 202 C84 210 100 196 120 204 C142 212 158 196 176 204 C196 212 212 198 224 196',
        '#7A5600',
        1,
        'stroke-dasharray="3 3"',
      ) +
      textoSvg(208, 190, '120', 12, ORO.base, `stroke="${LINEA}" stroke-width=".6"`) +
      brilloD('M46 104 C38 124 30 150 24 176', 2.4, 0.3),
  },
  // ----- Pies -----
  zapatillasPasarVisita: {
    capa: 'pies',
    svg: (c) => enPies(c, zapatillaSVG('#FFFFFF', '#D5DEE6', '#E2E8F0', '#0E9AA7', '#94A3B8')),
  },
  zuecosQuirofano: {
    capa: 'pies',
    svg: (c) =>
      enPies(
        c,
        (c, i) =>
          trazo('M-6 -4 C-10 -2 -10 4 -6 6', LINEA, 5) +
          trazo('M-6 -4 C-10 -2 -10 4 -6 6', '#16A34A', 2.6) +
          conVolumen(
            `zq${c.k}${i}`,
            'M-6.4 -4.6 C-8.6 4 -6 9 -1 9 L16 9 C22.4 9 24 3 20.4 -1.6 C16.4 -7 6 -7.4 2 -6.6 C-1 -8.4 -5.6 -8 -6.4 -4.6 Z',
            '#22C55E',
            '#15803D',
            {
              dx: -1.6,
              dy: -1.8,
              dentro: `<path d="M-10 5.4 H26 V12 H-10 Z" fill="#15803D"/>`,
            },
          ) +
          [
            [4, -3.6],
            [9, -3],
            [14, -1.6],
            [7, 0.6],
            [12, 1.6],
          ]
            .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="1.1" fill="#14532D"/>`)
            .join('') +
          [
            [17.6, -2.6],
            [9.4, 0.6],
          ]
            .map(
              ([x, y]) =>
                `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2.6" fill="#E3271F" stroke="${LINEA}" stroke-width="1.1"/><ellipse cx="${x + 0.2}" cy="${y + 0.2}" rx="1.4" ry="1" fill="#B5171A"/>`,
            )
            .join(''),
      ),
  },
  zapatillasRacha: {
    capa: 'pies',
    variante: (c) => 'r' + Math.min(Math.max(c.racha || 0, 0), 7),
    svg: (c, v) => {
      const color = RACHA_COLORES[+v.slice(1)];
      return enPies(c, zapatillaSVG('#273244', '#151C28', color, color, '#E5E7EB', true));
    },
  },
  // Un destello los recorre cada cierto rato (css, .zapato-brillo). Cuando Hemi celebra (`zapatea`, en hemi) zapatea y salen
  // las rayitas del golpe: js/movimiento.js, golpeDe
  zapatosGraduacion: {
    capa: 'pies',
    calzado: () => imagen('img/accesorios/zapato-graduacion.webp', ZAPATO_IMG),
    perfil: {},
    svg: (c) =>
      enPies(
        c,
        () =>
          DIBUJO_ACC.zapatosGraduacion.calzado() +
          `<g class="zapato-brillo" opacity="0">${destello(21, -1.4, 5.4, '#fff', '')}</g>` +
          (c.zapatea
            ? `<g class="zapato-tap" opacity="0">${cordel('M28 -9.6 L30.4 -15.4 M33 -6 L38.4 -10.6 M34.6 -0.6 L41 -1.6', '#FFD95E', 2)}</g>`
            : ''),
      ),
  },
  // Las ruedas giran lo que avanza (js/movimiento.js). Al abrir la app cruza su cuarto con la estela detrás
  // (`patina`: POSES_FLUIDAS.patina, su `entrada`)
  // Quietas; con movimiento, js/movimiento.js las hace brotar, asustarse y reventar (soplarOxigeno)
  // Plaqui (js/plaqui.js): va detrás de Hemi, a su lado. Pálido, le abraza la pierna; la curita se le queda pegada
  plaqui: {
    capa: 'aire',
    perfil: {},
    svg: (c) => plaquiDePie(c),
    enPierna: (c, parte) => abrazoPlaqui(c, parte),
    pegado: (c) => curitaPuesta(c),
  },
  estelaOxigeno: {
    capa: 'aire',
    perfil: {},
    svg: () =>
      `<g class="oxigeno">${[
        ['feliz', 26, 44, 40],
        ['asustada', 66, 14, 30],
        ['traviesa', 19, 104, 34],
        ['feliz', 22, 178, 24],
        ['feliz', 214, 20, 26],
        ['traviesa', 222, 160, 30],
      ]
        .map(([cara, x, y, d]) => `<g transform="translate(${x} ${y}) scale(${d})">${oxigenoImg(cara)}</g>`)
        .join('')}</g>`,
  },
  patinesEmergencia: {
    capa: 'pies',
    alza: 14, // lo que las ruedas levantan a Hemi
    calzado: () =>
      patinesImg('patin') +
      [-2.42, 29.81]
        .map(
          (x) =>
            `<g transform="translate(${x} 18.65)"><g class="patin-rueda">${patinesImg('patin-rueda')}</g></g>`,
        )
        .join(''),
    perfil: {},
    svg: (c) => enPies(c, DIBUJO_ACC.patinesEmergencia.calzado),
    estela: (c) =>
      c.patina
        ? `<g class="patines-estela" opacity="0" transform="translate(170 118)"><g class="patines-soplo">${patinesImg('patin-estela')}</g></g>`
        : '',
  },
  // Caña alta (`cana`, ver conBotas): la pierna va entre la bota y su frente. Con `charco` (examen de 40 preguntas o más,
  // o la pose de la tienda) salta en el agua como en la secuencia de Jorge (PARTITURAS.charco).
  botasJebe: {
    capa: 'pies',
    cana: 21,
    svg: (c) => {
      const pieza = (n) => enPies(c, () => imagen(`img/accesorios/bota-jebe${n}.webp`, BOTA_IMG));
      return pieza('') + c.piernas + pieza('-frente');
    },
    suelo: (c) => (c.charco ? charcoSVG() : ''),
  },
  // ----- Mano (en la mano derecha; el guante se dibuja encima) -----
  // Al saludar, cada cierto rato se apunta a los ojos: gira hacia el ojo, el haz se alarga y las pupilas se achican (css)
  linternaPupilas: {
    capa: 'mano',
    zurda: true,
    svg: (c) => {
      const [x, y] = c.mano,
        ojo = { x: OJOS[0].x + GIRO, y: OJOS[0].y };
      const apunta = c.zurda && y < ojo.y && ['sonriente', 'feliz'].includes(c.animo);
      const giro = red1((Math.atan2(ojo.y - y, ojo.x - x) * 180) / Math.PI + 90);
      const capa = (n, caja) => imagen(`img/accesorios/linterna${n}.webp`, caja);
      return enMano(
        c,
        `<g class="linterna${apunta ? ` linterna-apunta" style="--giro:${giro}deg` : ''}" transform="rotate(${c.zurda ? -6 : 6})">` +
          `<g transform="translate(0 ${-FOCO})"><g class="linterna-haz">${capa('-haz', HAZ_IMG)}</g></g>` +
          capa('', LINTERNA_IMG) +
          `<g transform="translate(0 ${-FOCO})"><g class="linterna-destello" opacity="0">${capa('-destello', DESTELLO_IMG)}</g></g></g>`,
      );
    },
  },
  // Sonriente o feliz, cada cierto rato: toma impulso, golpea la rodilla (`golpe`), la pierna patea y vuelve arriba con
  // las chispas (js/movimiento.js, PARTITURAS.martillo)
  martilloReflejos: {
    capa: 'mano',
    zurda: true,
    brazo: [
      [55, 122],
      [40, 140],
      [24, 118],
    ],
    golpe: {
      pierna: [
        [99, 160],
        [86, 177],
        [64, 176],
      ],
      zapato: [62, 176, 22, -1],
      estrella: () =>
        `<g class="martillo-golpe" opacity="0" transform="translate(93 179)"><g class="martillo-estrella">${imagen('img/accesorios/martillo-estrella.webp', MARTILLO_ESTRELLA)}</g></g>`,
    },
    svg: (c) =>
      enMano(
        c,
        `<g transform="${c.zurda ? 'rotate(-4)' : 'rotate(6) scale(-0.86 0.86)'}">` +
          `<g class="martillo-chispas" opacity="0">${imagen('img/accesorios/martillo-chispas.webp', MARTILLO_CHISPAS)}</g>` +
          imagen('img/accesorios/martillo.webp', MARTILLO_IMG) +
          `<g class="martillo-chispas" opacity="0" transform="translate(6.2 -52)">${imagen('img/accesorios/linterna-destello.webp', DESTELLO_IMG)}</g></g>`,
      ),
  },
  // Premio de «Mano de cirujano». Con `c.saca` (POSE_TIENDA y al acertar una difícil) lo gira y lo levanta: PARTITURAS y
  // POSES_FLUIDAS, bisturi; el brillo de la hoja y los destellos, en el css.
  bisturiDorado: {
    capa: 'mano',
    zurda: true,
    brazo: [
      [55, 122],
      [40, 140],
      [22, 120],
    ],
    svg: (c) =>
      enMano(
        c,
        `<g transform="rotate(${c.zurda ? -7 : 7})">` +
          `<g class="bisturi-gira"><g${c.zurda ? '' : ' transform="scale(-1 1)"'}>${imagen('img/accesorios/bisturi.webp', BISTURI_IMG)}</g>` +
          (c.saca && c.zurda
            ? `<clipPath id="bi${c.k}"><path d="M3.7 -52.6 C-3.2 -48.4 -7.2 -40.4 -6.4 -31 Q-5.8 -26 -3.8 -23.6 H5 L5.7 -47.4 Q5.4 -52 3.7 -52.6 Z"/></clipPath>` +
              `<g clip-path="url(#bi${c.k})"><path class="bisturi-brillo" d="M-10 -14 L10 -24 V-15 L-10 -5 Z" fill="#fff" fill-opacity=".9"/></g>` +
              `<g class="bisturi-destellos" opacity="0">${destello(-25, -42, 12, '#FFD75E', '')}${destello(18, -46, 9, '#fff', '')}${destello(-29, -10, 8, '#FFD75E', '')}</g>`
            : '') +
          `</g></g>`,
      ),
  },
  // Premio de «Simulacro de fuego». Con `c.despliega` (POSE_TIENDA y en los resultados con 14 o más) lo abre, lo muestra y
  // lo enrolla: PARTITURAS y POSES_FLUIDAS, diploma; los destellos, en el css.
  diplomaEnrollado: {
    capa: 'mano',
    zurda: true,
    brazo: [
      [55, 122],
      [40, 140],
      [22, 124],
    ],
    svg: (c) => {
      const pieza = (n) => imagen(`img/accesorios/diploma-${n}.webp`, DIPLOMA_IMG[n]);
      return enMano(
        c,
        `<g class="diploma-cerrado"><g transform="rotate(${c.zurda ? -5 : 5})">${pieza('rollo')}<g class="diploma-lazo">${pieza('lazo')}</g></g></g>` +
          (c.despliega && c.zurda
            ? `<g class="diploma-abierto" style="display:none"><clipPath id="di${c.k}"><rect x="-40" y="-10" width="72" height="75"/></clipPath>` +
              `<g clip-path="url(#di${c.k})">${pieza('hoja')}</g>` +
              `<g class="diploma-rodillo">${pieza('rodillo')}</g><g class="diploma-sello">${pieza('sello')}</g>` +
              `<g class="diploma-destellos" opacity="0">${destello(-33, 2, 9, '#FFD75E', '')}${destello(-22, 47, 7, '#fff', '')}${destello(13, 44, 10, '#FFD75E', '')}${brillito(-9, 49, 5)}</g></g>`
            : ''),
      );
    },
  },
  // La nota del último examen (`nota`) y la racha. Con `escribe` (al terminar un examen, o la pose de la tienda) corre la
  // secuencia de Jorge: css, .historia-escribe. La tapa blanca se corre para que la nota parezca escribirse.
  historiaClinicaTuRacha: {
    capa: 'mano',
    zurda: true,
    brazo: [
      [58, 128],
      [49, 169],
      [30, 151.5],
    ],
    svg: (c) => {
      const pieza = (n) => imagen(`img/accesorios/historia-${n}.webp`, HISTORIA_IMG[n]),
        hay = Number.isFinite(c.nota),
        aprobo = hay && c.nota >= 11,
        nota = hay ? String(c.nota) : '—',
        dias = `${c.racha} día${c.racha === 1 ? '' : 's'}`;
      return enMano(
        c,
        `<g class="${c.escribe ? 'historia-escribe' : ''}" transform="${c.zurda ? 'rotate(-4) scale(0.102) translate(-535 -925)' : 'rotate(4) scale(0.085) translate(-292 -928)'}">` +
          (c.escribe && aprobo && c.zurda
            ? `<g class="historia-brillos" opacity="0">${pieza('brillos')}</g>`
            : '') +
          pieza('tablero') +
          textoSvg(512, aprobo ? 568 : 605, nota, nota.length > 2 ? 160 : 190, '#1E3A8A') +
          (c.escribe
            ? '<rect class="historia-tapa" x="342" y="428" width="341" height="200" fill="#fff"/>'
            : '') +
          textoSvg(525, 779, dias, dias.length > 6 ? 56 : 66, '#B45309') +
          (aprobo
            ? `<g transform="translate(-140 -124) scale(1.22)"><g class="historia-sello">${pieza('sello')}</g></g>`
            : '') +
          (c.escribe
            ? `<g transform="translate(360 540) rotate(-18) scale(0.62) translate(-266 -815)"><g class="historia-lapicero" opacity="0">${pieza('lapicero')}</g></g>`
            : '') +
          `</g>`,
      );
    },
  },
  cafeGuardia: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        `<g class="hemi-humo">${trazo('M-3 -30 q-3.4 -5 0 -10 q3 -4 0 -8', '#CBD5E1', 2)}${trazo('M4 -29 q-3 -4.6 0 -9', '#CBD5E1', 1.8)}</g>` +
          conVolumen(`cf${c.k}`, 'M-9 -21 L9 -21 L6.6 13 L-6.6 13 Z', '#FFFFFF', '#D5DEE6', {
            dx: -1.6,
            dy: 0,
            borde: 2.2,
            dentro: `<path d="M-12 -9 H12 V5 H-12 Z" fill="#B97A45"/><path d="M-12 3 H12 V5 H-12 Z" fill="#8A552B"/>`,
          }) +
          `<path d="M-1.6 -5.4 C-1.6 -7.4 1.6 -7.4 1.6 -5.4 C1.6 -3.4 0 -2.2 0 -2.2 C0 -2.2 -1.6 -3.4 -1.6 -5.4 Z" fill="#E3271F"/>` +
          `<rect x="-11" y="-26" width="22" height="6" rx="2.4" fill="#5B3A29" stroke="${LINEA}" stroke-width="2"/>` +
          `<rect x="-7" y="-29" width="14" height="4" rx="1.6" fill="#6E4A36" stroke="${LINEA}" stroke-width="1.6"/>` +
          brilloD('M-6 -17 L-5.2 -11', 1.6, 0.8),
      ),
  },
  libro3Kilos: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        `<g transform="rotate(-8)">` +
          `<path d="M-12 -22 H15 Q17 -22 17 -20 V16 Q17 18 15 18 H-12 Z" fill="#FFF7E0" stroke="${LINEA}" stroke-width="2"/>` +
          trazo('M14 -19 V15 M11.6 -19 V15', '#D9C9A0', 1) +
          conVolumen(
            `lb${c.k}`,
            'M-15 -24 H11 Q13 -24 13 -22 V18 Q13 20 11 20 H-15 Q-17 20 -17 18 V-22 Q-17 -24 -15 -24 Z',
            '#8C2B2B',
            '#5E1A1A',
            {
              dx: -2,
              dy: -1,
              borde: 2.4,
              dentro: `<rect x="-17" y="-24" width="5" height="44" fill="#6E2020"/>`,
            },
          ) +
          `<rect x="-8" y="-16" width="18" height="11" rx="1.4" fill="${ORO.base}" stroke="${LINEA}" stroke-width="1.4"/>` +
          textoSvg(1, -8, '3 kg', 6.4, '#5E1A1A') +
          trazo('M-8 4 H9 M-8 8 H6', ORO.base, 1.4) +
          `</g>`,
      ),
  },
  jeringaB12: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        `<g transform="rotate(-32)">` +
          trazo('M0 12 V27', '#94A3B8', 1.6) +
          `<rect x="-2" y="9" width="4" height="4" fill="#CBD5E1" stroke="${LINEA}" stroke-width="1.2"/>` +
          `<rect x="-6" y="-26" width="12" height="36" rx="2" fill="#E0F2FE" fill-opacity=".9" stroke="${LINEA}" stroke-width="2.2"/>` +
          `<rect x="-4.4" y="-10" width="8.8" height="18.4" rx="1" fill="#E11D48" opacity=".85"/>` +
          trazo('M-6 -18 h3 M-6 -12 h3 M-6 -6 h3 M-6 0 h3', LINEA, 1) +
          textoSvg(0.6, 4, 'B12', 5, '#fff') +
          `<rect x="-1.6" y="-38" width="3.2" height="13" fill="#CBD5E1" stroke="${LINEA}" stroke-width="1.2"/>` +
          `<rect x="-7" y="-40" width="14" height="3.6" rx="1.4" fill="#94A3B8" stroke="${LINEA}" stroke-width="1.6"/>` +
          `<rect x="-9" y="-27.6" width="18" height="3" rx="1.4" fill="#94A3B8" stroke="${LINEA}" stroke-width="1.6"/>` +
          brilloD('M-3.6 -22 V-12', 1.4, 0.9) +
          `</g>`,
      ),
  },
  desfibriladorRachas: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        `<path class="hemi-chispa" d="M-20 -34 l6 5 -3 2 6 5" fill="none" stroke="#FACC15" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
          `<path class="hemi-chispa" style="animation-delay:-.5s" d="M20 -36 l-6 5 3 2 -6 5" fill="none" stroke="#FACC15" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
          conVolumen(
            `df${c.k}`,
            'M-13 -30 H13 Q16 -30 16 -27 V-20 Q16 -17 13 -17 H-13 Q-16 -17 -16 -20 V-27 Q-16 -30 -13 -30 Z',
            '#E2E8F0',
            '#94A3B8',
            { dx: -2, dy: -1.6, borde: 2.2 },
          ) +
          conVolumen(`dh${c.k}`, 'M-5 -18 H5 L6 12 Q6 15 3 15 H-3 Q-6 15 -6 12 Z', '#F97316', '#C2560C', {
            dx: -1.4,
            dy: 0,
            borde: 2.2,
          }) +
          `<path d="M-1.6 -28.6 l-3 5 h3.2 l-2 4.6 5.4 -6 h-3.2 l2 -3.6 Z" fill="#FACC15" stroke="${LINEA}" stroke-width=".9"/>` +
          `<circle cx="0" cy="8" r="2.2" fill="#DC2626" stroke="${LINEA}" stroke-width="1"/>`,
      ),
  },
  libreta: {
    capa: 'mano',
    perfil: {}, // va en el brazo libre
    svg: (c) =>
      enMano(
        c,
        `<g transform="rotate(-6)">` +
          conVolumen(
            `lt${c.k}`,
            'M-11 -20 H11 Q13 -20 13 -18 V14 Q13 16 11 16 H-11 Q-13 16 -13 14 V-18 Q-13 -20 -11 -20 Z',
            '#F5C542',
            '#D19A1E',
            { dx: -2, dy: -1.4, borde: 2.2 },
          ) +
          `<rect x="-7" y="-12" width="14" height="7" rx="1.2" fill="#FFF7E0" stroke="${LINEA}" stroke-width="1.2"/>` +
          trazo('M-5 -9.6 H5 M-5 -7.2 H3', '#94A3B8', 1) +
          [-8, -3, 2, 7]
            .map((x) => `<path d="M${x} -23 v5" stroke="#64748B" stroke-width="2" stroke-linecap="round"/>`)
            .join('') +
          `</g>` +
          cordel('M16 -24 L8 6', '#2563EB', 2.4) +
          `<path d="M8 6 L7 10 L9.6 7 Z" fill="${LINEA}"/>`,
      ),
  },
  // Escudo de ferritina: va en el brazo izquierdo, siempre el mismo sea cual sea la pose, por delante del guante
  escudoFerritina: {
    capa: 'escudo',
    brazo: [
      [55, 122],
      [34, 142],
      [36, 128],
    ],
    svg: () => imagen('img/accesorios/escudo-ferritina.webp', ESCUDO_IMG),
  },
  // Termómetro de racha: en el mismo brazo que el escudo, con la mano alrededor del tubo. El dibujo del líquido está lleno y
  // quieto; lo que baja es su recorte (termo-nivel), y termo-contra devuelve el dibujo a su sitio.
  // Gotea lento y Hemi lo pasea (css, .suero-*); en las preguntas (`c.examen`) se queda quieto y gotea rápido. Con Hemi
  // feliz la bolsa sonríe. En la tienda (`c.muestra`) se turnan las tres cosas.
  portaSueroCompanero: {
    capa: 'escudo',
    perfil: {},
    pasea: (c) => !c.examen && !['dormido', 'agotado'].includes(c.animo),
    brazo: [
      [55, 121],
      [42, 127],
      [27, 118],
    ],
    giro: -31,
    // La palma queda detrás del tubo; los dedos lo rodean por delante y el pulgar cierra por arriba
    dedos: (color) =>
      ['M5.4 124.4 H14', 'M4.2 118.2 H14.4', 'M4.8 112 H14']
        .map(
          (d) =>
            trazo(d, LINEA, 9.2) +
            trazo(d, color.blanco, 5) +
            trazo(d, color.sombra, 1, 'transform="translate(0 1.7)"'),
        )
        .join('') +
      trazo('M20 109.4 L10.4 106.6', LINEA, 9.6) +
      trazo('M20 109.4 L10.4 106.6', color.blanco, 5.2),
    svg: (c) => {
      const pieza = (n) => imagen(`img/accesorios/suero-${n}.webp`, SUERO_IMG[n]),
        gota = `<g class="suero-gota">${pieza('gota')}</g>`,
        rapido = c.examen || c.muestra,
        feliz = !c.examen && ['feliz', 'euforico', 'saltando', 'celebrando'].includes(c.animo);
      return (
        // con patines Hemi queda más arriba; el soporte sigue en el piso
        `<g transform="translate(0 ${c.alza})"><g class="suero-inclina${DIBUJO_ACC.portaSueroCompanero.pasea(c) ? ' suero-paseo' : ''}">${pieza('soporte')}<g class="suero-bolsa">${pieza('bolsa')}` +
        (feliz ? `<g class="suero-feliz">${pieza('feliz')}</g>` : '') +
        (c.examen ? '' : `<g class="suero-lento">${gota}</g>`) +
        (rapido
          ? `<g class="suero-rapido"${c.muestra ? ' opacity="0"' : ''}>${pieza('rapido')}${gota}${gota}</g>`
          : '') +
        `</g>${feliz ? `<g class="suero-alegria">${pieza('alegria')}</g>` : ''}</g></g>`
      );
    },
  },
  termometroRacha: {
    capa: 'escudo',
    brazo: [
      [55, 123],
      [46, 134],
      [33, 115],
    ],
    giro: -40,
    // La palma queda detrás del tubo; por delante asoman tres dedos por un lado y el pulgar por el otro
    dedos: (color) =>
      ['M0.6 115.2 H5', 'M-0.2 109 H5.6', 'M0.6 102.8 H5.4']
        .map(
          (d) =>
            trazo(d, LINEA, 9.4) +
            trazo(d, color.blanco, 5) +
            trazo(d, color.sombra, 1, 'transform="translate(0 1.7)"'),
        )
        .join('') +
      `<path d="M15.4 109 C12 106 16.6 99.8 22.4 99.6 C28 99.4 30 104 29.4 109 L28.4 117.6 Q24.4 119.6 20.6 118 L20.8 109.4 C19.4 109.4 17.6 110.4 15.4 109 Z" fill="${color.blanco}" stroke="${LINEA}" stroke-width="2.4" stroke-linejoin="round"/>` +
      trazo('M20.8 109.4 C22.6 109 23.8 107.8 24.4 106', LINEA, 1.8) +
      trazo('M27.4 107 L26.4 116', color.sombra, 1.8),
    svg: (c) => {
      const pieza = (n, caja) => imagen(`img/accesorios/termometro${n}.webp`, caja),
        baja = red1(TERMO_DIA * (7 - Math.min(c.racha, 7))),
        [x, y, w, h] = TERMO_LIQUIDO,
        recorte = `clip-path="url(#tm${c.k})"`;
      return (
        `<clipPath id="tm${c.k}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>` +
        (c.racha ? `<g class="termo-llama">${pieza('-llama', TERMO_LLAMA)}</g>` : '') +
        pieza('', TERMO_IMG) +
        `<g ${recorte}><g class="termo-nivel" style="transform:translateY(${baja}px)">` +
        `<g ${recorte}><g class="termo-contra" style="transform:translateY(${-baja}px)">${pieza('-liquido', TERMO_LIQUIDO)}</g></g>` +
        `<ellipse cx="${x + w / 2}" cy="${y}" rx="6.4" ry="1.6" fill="#FDC63A" stroke="#D9661F" stroke-width=".6"/></g></g>` +
        (c.racha >= 7 ? `<g class="termo-chispas">${pieza('-chispas', TERMO_CHISPAS)}</g>` : '')
      );
    },
  },
  // Respira detrás de Hemi. c.brilla: hoy sacó 17 o más y va encendida, con otra llama volteada por detrás (css, .aura20-*)
  aura2020: {
    capa: 'efecto',
    perfil: {},
    variante: (c) => (c.brilla ? 'encendida' : ''),
    svg: (c, v) => {
      const llama = imagen('img/accesorios/aura2020.webp', AURA20_IMG);
      return (
        '<g class="aura20">' +
        `<radialGradient id="au${c.k}"><stop offset=".55" stop-color="#FFD54A" stop-opacity=".6"/><stop offset="1" stop-color="#FFB020" stop-opacity="0"/></radialGradient>` +
        `<ellipse cx="121" cy="104" rx="${v ? 140 : 124}" ry="${v ? 136 : 122}" fill="url(#au${c.k})"/>` +
        `<g class="aura20-doble" opacity="${v ? 1 : 0}"><g transform="translate(238.9 -26.4) scale(-.95 1.1)">${llama}</g></g>` +
        `<g class="aura20-llama">${llama}</g>` +
        [
          [84, 12, 7],
          [214, 44, 8, '#CFEBFF'],
          [23, 50, 6.4],
          [15, 116, 7, '#CFEBFF'],
          [224, 110, 6],
          [22, 184, 7.4],
          [216, 184, 6.4, '#CFEBFF'],
          [156, 9, 5.4],
        ]
          .map(
            ([x, y, w, color = '#FFD93B'], i) =>
              `<g class="aura20-chispa" style="--n:${i}">${destello(x, y, w, color, '')}</g>`,
          )
          .join('') +
        '</g>'
      );
    },
  },
  aura: {
    capa: 'efecto',
    svg: () =>
      `<circle cx="118" cy="108" r="100" fill="#B3141B" opacity=".08"/><circle cx="118" cy="108" r="100" fill="none" stroke="#7A1014" stroke-width="2.4" stroke-dasharray="3 9" opacity=".55"/>` +
      // gránulos de hierro (cuerpos de Pappenheimer) flotando alrededor
      [
        [22, 66],
        [216, 150],
        [26, 168],
        [206, 22],
        [118, 4],
        [12, 116],
        [64, 14],
        [228, 100],
      ]
        .map(
          ([x, y], i) =>
            `<g class="hemi-burbuja" style="animation-delay:${-i * 0.37}s"><circle cx="${x}" cy="${y}" r="8" fill="#7A1014" opacity=".14"/>` +
            [
              [-2.6, -1.4, 2.6],
              [2.4, -2, 1.9],
              [0.6, 2.6, 2.2],
            ]
              .map(
                ([dx, dy, r]) =>
                  `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#33243F" stroke="${LINEA}" stroke-width=".8"/><circle cx="${x + dx - r * 0.35}" cy="${y + dy - r * 0.35}" r="${red1(r * 0.3)}" fill="#fff" opacity=".55"/>`,
              )
              .join('') +
            `</g>`,
        )
        .join(''),
  },
  // Célula madre: las tres células de la ilustración de Jorge giran en su aro sobre la cabeza, y con Hemi triste
  // ponen cara triste. La posición de cada célula está en su style: si no hay animación (reducir movimiento),
  // queda ahí.
  haloCelulaMadre: {
    capa: 'halo',
    variante: (c) => (c.animo === 'triste' || c.animo === 'muy_triste' ? 'triste' : ''),
    svg: (c, v) =>
      `<g transform="translate(118 20)">` +
      imagen('img/accesorios/halo-aro.webp', HALO_IMG) +
      [
        ['rojo', -38.1, -5.25, -5.25],
        ['blanco', 38.1, -5.25, -8.25],
        ['plaqueta', 0, 10.5, -2.25],
      ]
        .map(
          ([n, x, y, d]) =>
            `<g class="halo-celula" style="transform:translate(${x}px,${y}px);animation-delay:${d}s">${imagen(`img/accesorios/halo-${n}${v && '-' + v}.webp`, CELULA_IMG)}</g>`,
        )
        .join('') +
      `</g>`,
  },
  // Aureola de santo de guardia: flota sobre la cabeza y brilla más con cada día de racha, hasta los 7. En el gesto de la
  // tienda y del Inicio (c.canta) se enciende del todo y suben las notas (css, .aureola-canta).
  aureolaSantoGuardia: {
    capa: 'halo',
    sitio: 'cabeza',
    perfil: {},
    svg: (c) => {
      const racha = Math.min(c.racha || 0, 7),
        luz = racha && red2(0.3 + racha / 10),
        sube = c.puesto.includes('haloCelulaMadre')
          ? 32
          : c.puesto.includes('afroBolsillos') || conCapucha(c.puesto)
            ? 9
            : 0;
      const pieza = (clase, x, y, giro, dibujo, estilo) =>
        `<g transform="translate(${x} ${y}) rotate(${giro})"><g class="${clase}" style="${estilo}">${dibujo}</g></g>`;
      return (
        `<g transform="translate(118 ${-sube})"><g class="aureola${c.canta ? ' aureola-canta' : ''}"><g class="aureola-flota">` +
        (luz || c.canta
          ? `<g class="aureola-luz" style="--luz:${luz}">${aureolaImg('resplandor', AUREOLA_LADO)}</g>`
          : '') +
        `<g class="aureola-aro">${aureolaImg('aro', AUREOLA_LADO)}</g></g>` +
        (racha === 7 || c.canta
          ? [
              [-72, -15, 25],
              [-48, -37, 16],
              [72, -19, 27],
            ]
              .map(([x, y, lado], i) =>
                pieza(
                  'aureola-destello',
                  x,
                  y,
                  0,
                  aureolaImg('destello', lado),
                  `animation-delay:${-0.8 * i}s`,
                ),
              )
              .join('')
          : '') +
        (c.canta
          ? [
              [-88, 18, 32, -12],
              [86, 10, 32, 10],
              [-66, 8, 22, 8],
              [68, 22, 22, -8],
            ]
              .map(([x, y, lado, giro], i) =>
                pieza(
                  'aureola-nota',
                  x,
                  y,
                  giro,
                  aureolaImg('nota', lado),
                  `--n:${i};--va:${i % 2 ? 10 : -10}px`,
                ),
              )
              .join('')
          : '') +
        `</g></g>`
      );
    },
  },
};

// ---------- Poses de la tienda ----------
// Pose y animación de Hemi en la tarjeta de cada accesorio (js/vistas/tienda.js), para que cada uno se
// luzca: se toca la gorra, toma un sorbo de café, vuela con la capa, corre con las zapatillas…
//   animo: cara y ánimo de base; brazos/piernas/ojos/boca/extra: lo que cambia (extra '' quita el efecto);
//   anim: animación propia (css/estilos.css, "Tienda: animaciones por accesorio").
const POSE_TIENDA = {
  gorroAprobe: {
    animo: 'celebrando',
    ojos: 'sonrientes',
    extra: '',
    anim: 'anim-porra',
    ctx: { aprobo: true },
  },
  portaSueroCompanero: { animo: 'feliz', ctx: { muestra: true } },
  linternaGuardiaNocturna: { animo: 'feliz', ctx: { hora: 22 } },
  monoConcentracion: { animo: 'feliz', ctx: { suelta: true } },
  gorraModoMaraton: { animo: 'feliz', ctx: { gira: true } },
  sombreroSerums: { animo: 'sonriente', ctx: { racha: 7 } },
  // Se mira las muñecas, junta fuerza, la suelta y queda sereno. El segundo juego de ojos y boca es la sorpresa
  pulserasHierro: {
    animo: 'feliz',
    ojos: 'brillantes',
    ojosFin: 'asombro1',
    boca: 'abierta',
    bocaFin: 'asombro1',
    brazos: 'poder',
    ctx: { poder: true },
    anim: 'anim-hierro',
  },
  // Saluda, agarra el ala, levanta el sombrero y hace la venia
  sombreroChalan: {
    animo: 'sonriente',
    bocaFin: 'grande',
    quieta: 0,
    fases: [
      { brazos: 'saludo' },
      { brazos: 'chalanAgarra' },
      { brazos: 'chalanAlto' },
      { brazos: 'chalanPecho' },
    ],
    ctx: { saluda: true },
    anim: 'anim-chalan',
  },
  pelitoSuerte: { animo: 'sonriente', ojos: 'brillantes', brazos: 'senala', anim: 'anim-senala' },
  copeteJefeGuardia: {
    animo: 'sonriente',
    ojos: 'entrecerrados',
    boca: 'ladeada',
    brazos: 'cabeza',
    anim: 'anim-peina',
  },
  gorraTurnoManana: { animo: 'sonriente', brazos: 'gorra', anim: 'anim-gorra' },
  gorroQuirofanoPrimerDia: { animo: 'sonriente', brazos: 'ajusta', anim: 'anim-ajusta' },
  rulosEsponjosos: { animo: 'feliz', brazos: 'baile', piernas: 'paso', anim: 'anim-baile' },
  melenaAlViento: {
    animo: 'sonriente',
    ojos: 'entrecerrados',
    ojosFin: 'guino',
    boca: 'ladeada',
    brazos: 'melena',
    anim: 'anim-melena',
  },
  afroBolsillos: {
    animo: 'sonriente',
    ojos: 'brillantes',
    boca: 'sonrisa',
    brazos: 'afro',
    extra: 'saca',
    anim: 'anim-afro',
  },
  gorroEquipoHemi: { animo: 'celebrando', ojos: 'sonrientes', anim: 'anim-porra' },
  chulloAndino: { animo: 'feliz', brazos: 'baile', piernas: 'paso', anim: 'anim-baile' },
  mohicanoElectrico: { animo: 'euforico', brazos: 'rock', piernas: 'abiertas', anim: 'anim-rock' },
  espejoFrontalOtorrino: { animo: 'pensando', boca: 'sonrisa', brazos: 'senala', anim: 'anim-senala' },
  sombreroMagoNota: { animo: 'feliz', brazos: 'magia', extra: 'chispas', anim: 'anim-magia' },
  birrete: { animo: 'celebrando', anim: 'anim-porra' },
  // Mira hacia arriba, las gemas se encienden y saca pecho
  coronaHemoglobina: {
    animo: 'sonriente',
    ojos: 'arriba',
    ojosFin: 'brillantes',
    boca: 'cerrada',
    bocaFin: 'abierta',
    brazos: 'cintura',
    ctx: { enciende: true },
    anim: 'anim-corona',
  },
  corona: { animo: 'sonriente', brazos: 'cintura', piernas: 'abiertas', anim: 'anim-presume' },
  lentesRatonBiblioteca: { animo: 'sonriente', brazos: 'gafas', anim: 'anim-gafas' },
  gafasAntiKrebs: { animo: 'sonriente', ctx: { limpia: true } },
  monoculoDiagnosticoDiferencial: { animo: 'pensando', anim: 'anim-monoculo', ctx: { larga: true } },
  lentesProfesorAnatomia: { animo: 'serio', ojos: 'sospecha' },
  lentesMeFueBien: { animo: 'sonriente', boca: 'ladeada', brazos: 'cruzados', anim: 'anim-cool' },
  lupasCirujano: { animo: 'sonriente', ojos: 'brillantes', brazos: 'cirujano', anim: 'anim-cirujano' },
  lentesEsp: { animo: 'sonriente', brazos: 'gafas', anim: 'anim-gafas' },
  mascarillaBurbujas: { animo: 'sonriente', ctx: { muestra: true } },
  n95Batalla: { animo: 'sonriente', anim: 'anim-n95', ctx: { suelta: true } },
  escudoAntiPreguntasTrampa: { animo: 'serio', anim: 'anim-visor', ctx: { rebota: true } },
  mascarillaTurno: { animo: 'sonriente', brazos: 'cirujano', anim: 'anim-cirujano' },
  bigoteDoctorCabecera: { animo: 'sonriente', brazos: 'menton', anim: 'anim-piensa' },
  bigoteMorsaSabia: { animo: 'sonriente', brazos: 'caidos', anim: 'anim-suspiro' },
  bigoteProfeFisiologia: { animo: 'pensando', anim: 'anim-piensa' },
  barbaJefeServicio: { animo: 'sonriente', ojos: 'entrecerrados', brazos: 'menton', anim: 'anim-piensa' },
  bufandaMadrugada: { animo: 'sonriente', piernas: 'paso', anim: 'anim-camina', ctx: { hora: 0 } },
  corbatinPediatra: { animo: 'celebrando', anim: 'anim-porra' },
  corbataCasoClinico: { animo: 'sonriente', brazos: 'pecho', anim: 'anim-pecho' },
  estetoscopioArcoiris: { animo: 'pensando', boca: 'sonrisa', brazos: 'pecho', anim: 'anim-escucha' },
  estetoscopioDorado: {
    animo: 'sonriente',
    ojos: 'entrecerrados',
    boca: 'cerrada',
    brazos: 'campana',
    anim: 'anim-ausculta',
  },
  estetoscopio: { animo: 'pensando', boca: 'sonrisa', brazos: 'pecho', anim: 'anim-escucha' },
  fotocheck: { animo: 'sonriente', brazos: 'pecho', anim: 'anim-pecho' },
  bandana: { animo: 'feliz', brazos: 'baile', piernas: 'paso', anim: 'anim-baile' },
  medallaPlata: { animo: 'sonriente', brazos: 'cintura', piernas: 'abiertas', anim: 'anim-presume' },
  medallaOro: { animo: 'euforico', brazos: 'cintura', piernas: 'abiertas', anim: 'anim-presume' },
  // Celebra como en los dibujos de Jorge: puño arriba con ojos brillantes y luego brazos arriba con lágrimas de alegría
  medallaPlatino: {
    animo: 'euforico',
    ojos: 'brillantes',
    ojosFin: 'emocionado',
    piernas: 'abiertas',
    quieta: 0,
    fases: [{ brazos: 'punoArriba' }, { brazos: 'festejo' }],
    anim: 'anim-medalla',
  },
  // Imita el video del logro: «shh», señala la mandíbula con un brillo y se despide guiñando con «¡Bye bye!»
  caraMewing: {
    animo: 'sonriente',
    ojosFin: 'guino',
    quieta: 1,
    fases: [
      { brazos: 'shh' },
      { brazos: 'mandibula', extra: 'brilloMandibula' },
      { brazos: 'saludo', extra: 'byeBye' },
    ],
    anim: 'anim-mewing',
  },
  // Repite las 4 escenas del logro: en guardia, adelanta el escudo, bloquea el ataque y celebra con el pulgar arriba
  escudoFerritina: {
    animo: 'sonriente',
    ojos: 'enojados',
    ojosFin: 'brillantes',
    piernas: 'abiertas',
    quieta: 0,
    fases: [
      { brazos: 'cintura' },
      { brazos: 'cintura', extra: 'empuje' },
      { brazos: 'cintura', extra: 'impacto' },
      { brazos: 'pulgar', extra: 'confeti' },
    ],
    anim: 'anim-escudo',
  },
  haloCelulaMadre: {
    animo: 'sonriente',
    ojos: 'arriba',
    ojosFin: 'emocionado',
    boca: 'abierta',
    quieta: 1,
    fases: [
      { brazos: 'boca' },
      { brazos: 'indiceArriba' },
      { brazos: 'punoArriba' },
      { brazos: 'arriba', extra: 'confeti' },
    ],
    anim: 'anim-halo',
  },
  poloYoHemoglobina: { animo: 'feliz', brazos: 'cintura', piernas: 'abiertas', anim: 'anim-presume' },
  ternoSustentacion: {
    animo: 'sonriente',
    ojos: 'sonrientes',
    boca: 'abierta',
    brazos: 'solapa',
    piernas: 'abiertas',
    anim: 'anim-solapa',
  },
  amboSalaOperaciones: { animo: 'sonriente', brazos: 'cirujano', anim: 'anim-guantes', ctx: { opera: true } },
  bataManchadaCafe: { animo: 'sonriente', brazos: 'cintura', asombro: [0, 1, 2, 3], ctx: { crece: true } },
  bataInterno: { animo: 'sonriente', brazos: 'cintura', anim: 'anim-presume' },
  bataLarga: { animo: 'sonriente', piernas: 'paso', anim: 'anim-camina' },
  amboCirculacion: { animo: 'sonriente', brazos: 'cintura', piernas: 'abiertas', anim: 'anim-presume' },
  amboInterno: { animo: 'sonriente', brazos: 'cintura', piernas: 'abiertas', anim: 'anim-presume' },
  pijamaPostGuardia: { animo: 'dormido', boca: 'bostezo', brazos: 'arriba', anim: 'anim-bostezo' },
  chalecoAmbulancia: {
    animo: 'sonriente',
    ojos: 'brillantes',
    boca: 'grande',
    brazos: 'correr',
    piernas: 'correr',
    anim: 'anim-corre',
  },
  capaSuperOxigenado: { animo: 'euforico', brazos: 'volar', piernas: 'volar', extra: '', anim: 'anim-vuela' },
  capa: { animo: 'sonriente', brazos: 'cintura', piernas: 'abiertas', anim: 'anim-presume' },
  zapatillasPasarVisita: {
    animo: 'sonriente',
    ojos: 'brillantes',
    boca: 'grande',
    brazos: 'correr',
    piernas: 'correr',
    anim: 'anim-corre',
  },
  zapatosGraduacion: {
    animo: 'celebrando',
    ojos: 'sonrientes',
    boca: 'abierta',
    extra: '',
    anim: 'anim-zapateo',
  },
  zuecosQuirofano: { animo: 'feliz', brazos: 'baile', piernas: 'paso', anim: 'anim-camina' },
  zapatillasRacha: { animo: 'euforico', brazos: 'correr', piernas: 'correr', anim: 'anim-corre' },
  botasJebe: { animo: 'feliz', anim: 'anim-charco', ctx: { charco: true } },
  patinesEmergencia: { animo: 'sonriente', anim: 'anim-patina', ctx: { patina: true } },
  estelaOxigeno: { animo: 'sonriente' },
  // La mira llegar, y cuando salta se saludan
  plaqui: {
    animo: 'sonriente',
    ojos: 'alLado',
    ojosFin: 'sonrientes',
    boca: 'cerrada',
    bocaFin: 'abierta',
    brazos: 'saludo',
    ctx: { plaqui: 'entra' },
    anim: 'anim-plaqui',
  },
  aureolaSantoGuardia: {
    animo: 'sonriente',
    ojos: 'cielo',
    boca: 'cerrada',
    brazos: 'santo',
    anim: 'anim-aureola',
    ctx: { canta: true },
  },
  linternaPupilas: { animo: 'sonriente' },
  martilloReflejos: { animo: 'sonriente' },
  // Lo mira, lo gira entre los dedos, lo levanta y sonríe
  bisturiDorado: {
    animo: 'sonriente',
    ojos: 'aLaMano',
    ojosFin: 'brillantes',
    boca: 'cerrada',
    bocaFin: 'abierta',
    ctx: { saca: true },
    anim: 'anim-bisturi',
  },
  // Lo mira, lo abre, lo muestra orgulloso y lo vuelve a enrollar
  diplomaEnrollado: {
    animo: 'sonriente',
    ojos: 'arriba',
    ojosFin: 'brillantes',
    boca: 'sonrisa',
    bocaFin: 'abierta',
    ctx: { despliega: true },
    anim: 'anim-diploma',
  },
  historiaClinicaTuRacha: { animo: 'sonriente', ctx: { nota: 18, racha: 7, escribe: true } },
  cafeGuardia: {
    animo: 'sonriente',
    ojos: 'entrecerrados',
    boca: 'sonrisa',
    brazos: 'sorbo',
    anim: 'anim-sorbo',
  },
  // Como la secuencia de Jorge: el líquido sube, salen las chispas y vuelve a bajar
  termometroRacha: {
    animo: 'sonriente',
    ojos: 'brillantes',
    brazos: 'cintura',
    piernas: 'abiertas',
    anim: 'anim-termometro',
    ctx: { racha: 7 },
  },
  libro3Kilos: { animo: 'euforico', brazos: 'pesa', piernas: 'abiertas', extra: '', anim: 'anim-pesa' },
  jeringaB12: { animo: 'sonriente', ojos: 'guino', brazos: 'mostrar', anim: 'anim-muestra' },
  desfibriladorRachas: {
    animo: 'euforico',
    brazos: 'mostrar',
    piernas: 'abiertas',
    extra: '',
    anim: 'anim-muestra',
  },
  libreta: { animo: 'pensando', boca: 'sonrisa', brazos: 'anota', anim: 'anim-anota' },
  aura2020: {
    animo: 'sonriente',
    brazos: 'poder',
    extra: 'veinte',
    anim: 'anim-veinte',
  },
  trajeEppPrimeraLinea: {
    animo: 'sonriente',
    brazos: 'limpia',
    extra: '',
    anim: 'anim-empana',
    ctx: { empana: true },
  },
  aura: { animo: 'euforico', brazos: 'rock', piernas: 'abiertas', extra: '', anim: 'anim-poder' },
};

const ocupaIzquierda = (id) => {
  const { capa, zurda, brazo } = DIBUJO_ACC[id] || {};
  return capa === 'escudo' || !!zurda || !!brazo;
};
// Pose de reposo del Inicio, solo de buen ánimo: con la cara de mewing imita el video; con la melena se arregla
// el pelo (si lleva las dos, gana la cara). Si no, la de siempre.
const DE_BUENAS = ['sonriente', 'feliz'];
const poseInicio = (animo, equip) => {
  const id = DE_BUENAS.includes(animo) && ['caraMewing', 'melenaAlViento'].find((x) => equip.includes(x));
  return id ? POSE_TIENDA[id] : null;
};
// ¿Puede hacer el gesto con lo que sostiene? Con la izquierda ocupada, solo si el gesto no la usa; con la derecha, solo
// si su pose sabe llevar un objeto. Las pulseras piden las dos libres.
function manosLibres(id, equip) {
  const otro = equip.find((x) => x !== id && (ocupaIzquierda(x) || DIBUJO_ACC[x]?.capa === 'mano'));
  if (!otro) return true;
  const { animo, anim, brazos, fases } = POSE_TIENDA[id],
    poses = (fases || [{ brazos }]).map((f) => f.brazos || ANIMOS[animo].brazos);
  if (anim === 'anim-hierro') return false;
  if (anim === 'anim-patina') return !DIBUJO_ACC[otro].pasea;
  if (['anim-bisturi', 'anim-diploma'].includes(anim)) return !ocupaIzquierda(otro);
  if (ocupaIzquierda(otro))
    return !fases && anim !== 'anim-n95' && poses.every((b) => ['cintura', 'saludo'].includes(b));
  return poses.every((b) => b === 'cintura' || BRAZOS[b].dObjeto);
}
// Gestos al abrir la app: los de los dos últimos accesorios que se puso, uno después del otro ({ pose, ms }). La pose de
// reposo, si la hay, viene después y cuenta como uno de los dos.
function gestosInicio(animo, equip, racha) {
  if (!DE_BUENAS.includes(animo)) return [];
  const reposo = poseInicio(animo, equip),
    gestos = [];
  for (const id of [...equip].reverse()) {
    const pose = POSE_TIENDA[id];
    if (gestos.length === (reposo ? 1 : 2)) break;
    if (!pose?.anim || pose.anim === reposo?.anim || gestos.some((g) => g.pose.anim === pose.anim)) continue;
    // la tienda finge la hora, la nota y la racha: aquí valen las de verdad (el termómetro, solo si está lleno)
    const { racha: pide = 0, hora, aprobo, ...ctx } = pose.ctx || {};
    if (racha < pide || !manosLibres(id, equip)) continue;
    if (ctx.empana && !conCapucha(equip)) continue; // sin visor no hay qué limpiar
    const { dur, entrada } = POSES_FLUIDAS[pose.anim.slice(5)];
    // los cortos se repiten
    gestos.unshift({
      pose: { ...pose, ctx },
      ms: Math.round((entrada?.hasta || Math.max(1, Math.round(3.5 / dur)) * dur) * 1000),
    });
  }
  // con patines, primero entra; después va Plaqui. Si no abre ella, ya está ahí
  const turno = ({ pose: { ctx } }) => (ctx.patina ? 0 : ctx.plaqui ? 1 : 2);
  gestos.sort((a, b) => turno(a) - turno(b));
  for (const { pose } of gestos.slice(1)) if (pose.ctx.plaqui) pose.ctx.plaqui = 'saluda';
  return gestos;
}

// ---------- Efectos del ánimo ----------
const ESTRELLA_D = `M${polilinea(Array.from({ length: 10 }, (_, i) => arco(0, 0, i % 2 ? 4 : 9, i % 2 ? 4 : 9, i * 36 - 90, 0, 1)[0]))} Z`;
const nube = (x, y, s) =>
  `<path d="M${x - 10 * s} ${y + 4 * s} C${x - 16 * s} ${y + 4 * s} ${x - 16 * s} ${y - 6 * s} ${x - 9 * s} ${y - 6 * s} C${x - 8 * s} ${y - 13 * s} ${x + 2 * s} ${y - 14 * s} ${x + 4 * s} ${y - 8 * s} C${x + 11 * s} ${y - 10 * s} ${x + 15 * s} ${y - 2 * s} ${x + 10 * s} ${y + 3 * s} C${x + 8 * s} ${y + 8 * s} ${x - 6 * s} ${y + 9 * s} ${x - 10 * s} ${y + 4 * s} Z" fill="#fff" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/>`;
const EFECTOS = {
  // Cara de mewing: brillo dorado que recorre la mandíbula (css: anim-mewing) y globo «¡Bye bye!» sobre la cabeza
  // El «20» que salta al encender el Aura de 20/20 (css: aura20-nota)
  veinte: () =>
    '<g class="aura20-nota" opacity="0">' +
    textoSvg(
      4,
      0,
      '20',
      40,
      '#FFD21F',
      `stroke="${LINEA}" stroke-width="7" stroke-linejoin="round" paint-order="stroke" transform="rotate(-10 4 -12)"`,
    ) +
    cordel('M-16 11 Q4 3 26 4', '#FFD21F', 2.4) +
    '</g>',
  brilloMandibula: () => {
    const d = 'M86 108 C90 140 100 158 118 160 C136 160 150 145 155 124';
    return (
      trazo(d, '#FFD86B', 7, 'stroke-opacity=".35"') +
      trazo(d, '#FFF3C4', 2.6, 'class="brillo-barrido" pathLength="100"') +
      destello(155, 120, 5, '#FFE28A', '') +
      destello(86, 104, 3.6, '#FFE28A', '')
    );
  },
  byeBye: () =>
    `<path d="M108 15 C108 5 124 2 140 2 C158 2 172 6 172 15 C172 24 158 28 140 28 C134 28 129 27.5 125 26.5 L116 34 L118 24.5 C111 22 108 19 108 15 Z" fill="#fff" stroke="${LINEA}" stroke-width="2" stroke-linejoin="round"/>` +
    textoSvg(
      140,
      19,
      '¡BYE BYE!',
      10.5,
      '#F5C542',
      `stroke="${LINEA}" stroke-width="2.2" paint-order="stroke"`,
    ),
  chispas: () =>
    [
      [44, 40, 6, '#F5C542'],
      [196, 92, 5, '#FFFFFF'],
      [30, 96, 4.4, '#FFFFFF'],
      [176, 26, 5, '#F5C542'],
      [70, 16, 3.6, '#F5C542'],
    ]
      .map(
        ([x, y, r, c], i) =>
          `<g class="hemi-chispa" style="animation-delay:${-i * 0.35}s">${destello(x, y, r, c, '')}</g>`,
      )
      .join(''),
  // Eufórico: chispas, sudor y rayas de movimiento
  euforia: () =>
    EFECTOS.chispas() +
    trazo('M150 26 L153 17 M160 30 L168 20 M170 38 L178 33', LINEA, 1.8) +
    trazo('M12 108 L24 112 M4 124 L20 124 M14 144 L26 137', LINEA, 1.8),
  // Indignado: vapor y venas de caricatura
  indignacion: () =>
    EFECTOS.vapor() +
    trazo(
      'M80 26 q4 1 5 -5 M90 21 q0 5 6 5 M96 32 q-6 0 -5 5 M86 37 q-1 -6 -6 -5 M152 58 q4 1 5 -5 M162 53 q0 5 6 5 M168 64 q-6 0 -5 5 M158 69 q-1 -6 -6 -5',
      LINEA,
      2,
      'class="hemi-venas"',
    ),
  // Lo que Hemi saca del afro (pose del afro, css: anim-afro): un lapicero, un caramelo y una ficha de repaso,
  // asomando del puño izquierdo (mismo giro que el guante); el CSS muestra uno por vez.
  saca: () => {
    const [wx, wy] = BRAZOS.afro.i.at(-1),
      { ang } = datosBrazo(BRAZOS.afro.i, 'puno', false, BRAZOS.afro.ai),
      borde = `stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round"`;
    return (
      `<g transform="translate(${wx} ${wy}) rotate(${red1(ang)}) scale(1.1)">` +
      `<g class="saca-1"><rect x="-3.2" y="-42" width="6.4" height="21" rx="1.6" fill="#E0F2FE" ${borde}/>` +
      `<rect x="-3.6" y="-50" width="7.2" height="10" rx="2.6" fill="#2563EB" ${borde}/>` +
      trazo('M4.6 -48 V-38.5', LINEA, 1.8) +
      trazo('M0 -40 V-23', '#2563EB', 1.6) +
      `</g><g class="saca-2" opacity="0">` +
      `<path d="M-6 -31 L-13 -36.5 L-13 -25.5 Z M6 -31 L13 -36.5 L13 -25.5 Z" fill="#FB7185" ${borde}/>` +
      `<ellipse cx="0" cy="-31" rx="7.4" ry="6" fill="#F5C542" ${borde}/>` +
      trazo('M-4 -27 L1.6 -36.4 M1.6 -26 L5.6 -32.6', '#E11D48', 1.8) +
      `</g><g class="saca-3" opacity="0">` +
      `<rect x="-10" y="-45" width="20" height="24" rx="2.4" fill="#FFFFFF" ${borde}/>` +
      `<path d="M-9.1 -38.6 H9.1 V-42.6 Q9.1 -44.1 7.6 -44.1 H-7.6 Q-9.1 -44.1 -9.1 -42.6 Z" fill="#38BDF8"/>` +
      trazo('M-6 -33 H6 M-6 -28.6 H3', '#94A3B8', 1.8) +
      `</g></g>`
    );
  },
  // Escudo de ferritina (css: anim-escudo): líneas de velocidad al adelantarlo y los tres rayos que bloquea
  empuje: () =>
    trazo('M-4 84 Q-14 98 -14 116 M4 172 Q-6 164 -10 152', '#F5C542', 2.4) +
    destello(-6, 72, 5, '#F5C542', '') +
    destello(66, 176, 4.4, '#F5C542', ''),
  impacto: () =>
    ['M-16 86 L13 104', 'M-18 124 L9 124', 'M-16 162 L13 144']
      .map((d) => trazo(d, '#F97316', 6.4) + trazo(d, '#FFE28A', 2.6))
      .join('') +
    destello(14, 104, 9, '#FFF3C4', '') +
    destello(10, 124, 9, '#FFF3C4', '') +
    destello(14, 144, 9, '#FFF3C4', ''),
  vapor: () =>
    `<g class="hemi-vapor"><path d="M44 46 C36 48 32 42 36 38 C30 34 34 26 40 29 C42 22 52 22 53 29 C60 27 63 35 57 38 C60 43 56 46 53 45 L66 58 L50 46 C48 48 46 48 44 46 Z" fill="#fff" stroke="${LINEA}" stroke-width="2.2" stroke-linejoin="round"/></g>`,
  confeti: () =>
    `<g class="hemi-confeti">` +
    [
      [30, 26, '#F5C542', 20],
      [62, 10, '#38BDF8', -30],
      [176, 8, '#E11D48', 40],
      [16, 88, '#A855F7', 30],
      [228, 112, '#F5C542', -40],
      [94, 2, '#22C55E', 10],
      [146, 2, '#A855F7', -20],
      [8, 140, '#38BDF8', 15],
      [44, 50, '#E11D48', -12],
    ]
      .map(
        ([x, y, c, a], i) =>
          // el giro propio va en el papelito; la animación, en su grupo (si no, se suman y se desplaza)
          `<g style="animation-delay:${-i * 0.23}s"><rect x="${x}" y="${y}" width="9" height="5" rx="1.2" fill="${c}" stroke="${LINEA}" stroke-width="1" transform="rotate(${a} ${x} ${y})"/></g>`,
      )
      .join('') +
    `</g>` +
    trazo('M20 64 q6 -6 10 0 t10 0', '#F5C542', 2.4) +
    trazo('M226 92 q-6 -6 -10 0 t-10 0', '#38BDF8', 2.4),
  estrellas: () =>
    [
      [62, 30],
      [168, 24],
    ]
      .map(
        ([x, y], i) =>
          `<g class="hemi-chispa" style="animation-delay:${-i * 0.45}s"><path d="${ESTRELLA_D}" fill="${i ? '#FFF3CF' : '#86C5EA'}" stroke="${LINEA}" stroke-width="1.8" stroke-linejoin="round" transform="translate(${x} ${y})"/></g>`,
      )
      .join('') +
    `<g class="hemi-giro">${trazo('M136 18 m-1 0 a2 2 0 1 1 4 0 a4.6 4.6 0 1 1 -9.2 0 a7 7 0 1 1 14 0', LINEA, 2)}</g>` +
    [
      [90, 28, 3],
      [112, 14, 2.4],
      [48, 52, 3],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${LINEA}" stroke-width="1.8"/>`,
      )
      .join(''),
  zzz: () =>
    [
      [42, 50, 15],
      [58, 33, 19],
      [78, 15, 24],
    ]
      .map(
        ([x, y, s], i) =>
          `<g class="hemi-z" style="animation-delay:${-i * 0.9}s">${textoSvg(x, y, 'Z', s, '#F1F5F9', `stroke="${LINEA}" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round"`)}</g>`,
      )
      .join(''),
  sudor: () =>
    [
      [74, 66, 1],
      [62, 84, 0.7],
    ]
      .map(
        ([x, y, s], i) =>
          `<path class="hemi-gota" style="animation-delay:${-i * 0.9}s" d="M${x} ${y - 9 * s} C${x + 5 * s} ${y - 2 * s} ${x + 6 * s} ${y + 3 * s} ${x} ${y + 5 * s} C${x - 6 * s} ${y + 3 * s} ${x - 5 * s} ${y - 2 * s} ${x} ${y - 9 * s} Z" fill="#9BD3F5" stroke="#2E6EA6" stroke-width="1.6"/>`,
      )
      .join(''),
};

// ---------- Hemi de perfil (camina por su cuarto o con el porta-suero; hojas de Jorge en docs/hemi/referencias/porta-suero/perfil-*) ----------
// Mira a la derecha; para el otro lado el CSS lo voltea. Solo sale si todo lo que lleva puesto sabe verse de perfil
// (`perfil`: { atras, delante }); con lo demás camina de frente, mirando hacia donde va.
const PERFIL = {
  lomo: 'M136.9 134.1 C136.6 136.2 135.8 142.7 134.7 146.6 C133.6 150.4 132.6 154.3 130.4 157.3 C128.3 160.3 125.5 163 121.7 164.6 C117.9 166.3 112.4 167.2 107.9 167.2 C103.3 167.1 98.3 166.7 94.3 164.4 C90.3 162.1 86.6 157.9 83.9 153.3 C81.1 148.8 79.1 143.5 77.6 137 C76.2 130.5 75.4 122.4 75.1 114.4 C74.8 106.4 75.1 96.7 75.9 89 C76.8 81.2 78.1 74 80.2 67.8 C82.3 61.5 85.6 55.5 88.7 51.4 C91.7 47.3 95.3 44.8 98.5 42.9 C101.7 41.1 104.3 40.4 107.9 40.4 C111.4 40.4 116.2 40.8 120 42.9 C123.8 45 127.7 48.7 130.4 53.1 C133.2 57.5 135.2 63.4 136.7 69.2 C138.1 74.9 138.7 81.9 139.2 87.5 C139.7 93.2 139.7 98.3 139.8 103.1 C139.9 107.8 139.8 113.9 139.8 116.1',
  cerrada: ' C139.6 117.6 139.4 122.1 138.9 125.1 C138.5 128.1 137.3 132.6 136.9 134.1 Z',
  abierta:
    ' C138.8 116 135.5 115.7 133.8 115.5 C132.1 115.3 130.3 114.8 129.6 114.7 C129.5 115.6 128.7 118.5 128.8 120.6 C128.8 122.7 129.2 124.9 129.9 127.1 C130.5 129.2 132.2 132.5 132.7 133.6 C133.4 133.7 136.2 134 136.9 134.1 Z',
  boca: 'M129.6 114.7 C128.9 114.3 126.6 112.7 125.4 112.7 C124.1 112.6 122.7 113.2 122 114.4 C121.2 115.5 120.8 117.8 120.8 119.5 C120.9 121.2 121.4 122.9 122.3 124.5 C123.2 126.2 124.5 127.8 126.2 129.3 C128 130.8 131.6 132.9 132.7 133.6 C132.2 132.5 130.5 129.2 129.9 127.1 C129.2 124.9 128.8 122.7 128.8 120.6 C128.7 118.5 129.5 115.6 129.6 114.7 Z',
  lengua:
    'M123.1 124 C123.8 124.1 126 124.1 127.3 124.8 C128.7 125.6 130.1 127 131 128.5 C131.9 130 132.4 132.7 132.7 133.6 C131.7 133 128.4 131.8 126.8 130.2 C125.2 128.6 123.7 125 123.1 124 Z',
  hoyo: 'M130.7 68.1 C130.1 67.2 128.3 63 126.8 63 C125.3 63 123.1 64.7 121.7 68.1 C120.3 71.4 119.3 77 118.6 83.3 C117.9 89.6 117.4 98.8 117.5 105.9 C117.6 113 118.3 120.1 119.2 125.7 C120 131.2 121.6 136.1 122.8 139.2 C124.1 142.4 125.6 144.2 126.8 144.6 C128 145 129.6 142 130.2 141.5',
  sombra:
    'M83.9 153.3 C82.8 150.6 79.1 143.5 77.6 137 C76.2 130.5 75.4 122.4 75.1 114.4 C74.8 106.4 75.1 96.7 75.9 89 C76.8 81.2 78.1 74 80.2 67.8 C82.3 61.5 85.6 55.5 88.7 51.4 C91.7 47.3 96.9 44.3 98.5 42.9 C97 45.7 91.8 52.6 89.2 59.3 C86.7 66 84.6 74.6 83.3 83.3 C82 92 81.2 103.1 81.6 111.5 C82 120 83.2 127.2 85.8 134.1 C88.4 141.1 92.2 149.1 97.1 153.3 C102.1 157.6 109.9 158.9 115.5 159.6 C121 160.2 128 157.7 130.4 157.3 C129 158.5 125.5 163 121.7 164.6 C117.9 166.3 112.4 167.2 107.9 167.2 C103.3 167.1 98.3 166.7 94.3 164.4 C90.3 162.1 85.6 155.2 83.9 153.3 Z',
  mochila:
    'M79.3 97.4 C77.8 98.3 73.5 101.5 70.3 102.5 C67.1 103.5 63.1 102.4 60.4 103.6 C57.7 104.9 55.7 106.5 53.9 110.1 C52.2 113.8 50.3 120.7 50 125.7 C49.6 130.6 50.2 136.3 51.7 139.8 C53.2 143.3 55.9 145.2 59 146.8 C62.1 148.4 66.5 149.3 70.3 149.4 C74.1 149.4 79.7 147.5 81.6 147.1 Z',
  correa:
    'M73.7 95.5 C76.4 96 85.3 96.3 90.1 98.6 C94.8 100.9 99.6 105.5 102.2 109.3 C104.8 113.1 105.9 117.6 105.6 121.4 C105.3 125.3 102.8 129.7 100.2 132.4 C97.6 135.2 93.8 136.6 90.1 137.8 C86.3 139 79.7 139.2 77.6 139.5',
  // Brazos (hacia el tubo termina donde el de frente, para que la mano no se mueva): jala, empuja y el que queda libre
  jala: [
    [93, 117],
    [62, 130],
    [27, 118],
  ],
  empuja: [
    [84, 124],
    [55, 131],
    [27, 118],
  ],
  libreIda: [
    [116, 122],
    [136, 146],
    [152, 134],
  ],
  libreVuelta: [
    [117, 116],
    [131, 136],
    [116, 148],
  ],
};
// Brazo que se balancea al andar: ang, en grados, positivo hacia adelante. `lejos`: el de allá, que sale por detrás
const brazoPerfil = (ang, lejos) => {
  const [x, y] = lejos ? [112, 118] : [104, 122],
    punta = (px, py, a, l) => [
      px + l * Math.sin((a * Math.PI) / 180),
      py + l * Math.cos((a * Math.PI) / 180),
    ],
    codo = punta(x, y, ang, 21);
  return [[x, y], codo, punta(...codo, ang + 24 + Math.max(0, ang) * 0.6, 19)];
};
// Ojeras de Interno y Residente: se borran nivel a nivel hasta desaparecer en la etapa que sigue
function ojeras(etapa, nivel, d, p) {
  if (!ETAPAS_CON_OJERAS.includes(etapa)) return '';
  const { min } = STAGES[etapa],
    fin = STAGES[etapa + 1].min;
  return `<g class="hemi-ojeras" opacity="${+((fin - nivel) / (fin - min)).toFixed(3)}">${trazo(d, p.oscuro, 2.4, 'stroke-opacity=".7"')}</g>`;
}
function perfilHemi({ p, k, c, a, etapa, nivel, mochila, puesto, recto, pantalon, brazo, enMuneca }) {
  const ropa = (parte) =>
    puesto
      .map((id) => DIBUJO_ACC[id].perfil[parte] || '')
      .map((d) => (typeof d === 'function' ? d(c) : d))
      .join('');
  const abierta = ['sonrisa', 'abierta', 'grande', 'grito', 'risa', 'euforia', 'llanto'].includes(a.boca);
  const cuerpo = PERFIL.lomo + (abierta ? PERFIL.abierta : PERFIL.cerrada);
  const ceja = {
    enojados: [70, 77],
    indignados: [70, 77],
    entrecerrados: [70, 77],
    serios: [71.4, 71],
    tristes: [76, 69],
    llorosos: [76, 69],
  }[a.ojos];
  const calzado = puesto.map((id) => DIBUJO_ACC[id].calzado).find(Boolean);
  // La de allá y la de acá, a medio ciclo una de otra: js/movimiento.js las mueve
  const piernas = [0.5, 0]
    .map((t) => {
      const z = zancada(t, 0);
      c.zapatos = [z.zapato];
      return `<g class="suero-zancada">${pierna(z.ps, p, pantalon)}${enPies(c, calzado || (() => zapatoHemi(p.zapato)))}</g>`;
    })
    .join('');
  const libre = (ps) => {
    const b = datosBrazo(ps, 'puno', true);
    const mano = puesto.filter((id) => DIBUJO_ACC[id].capa === 'mano');
    return {
      lleno: mano.length > 0,
      svg:
        recto(ps) +
        mano.map((id) => DIBUJO_ACC[id].svg({ ...c, mano: b.palma, k: `p${k}` })).join('') +
        enMuneca(b, guante(...ps.at(-1), b.ang, b.tipo, b.espejo)),
    };
  };
  // Con el porta-suero, un brazo lo lleva y el otro va suelto; sin él, los dos se balancean (js/movimiento.js)
  const suero = puesto.includes('portaSueroCompanero');
  const ida = suero && libre(PERFIL.libreIda);
  const balancea = (lejos) => {
    if (suero) return '';
    const b = datosBrazo(brazoPerfil(0, lejos), 'puno', true),
      mano = lejos ? [] : puesto.filter((id) => DIBUJO_ACC[id].capa === 'mano');
    return `<g class="perfil-brazo">${brazo(b, mano.map((id) => DIBUJO_ACC[id].svg({ ...c, mano: b.palma, k: `p${k}` })).join(''))}</g>`;
  };
  return (
    '<g class="suero-perfil" opacity="0">' +
    (suero
      ? `<g class="suero-ida">${ida.lleno ? ida.svg : ''}</g><g class="suero-vuelta">${recto(PERFIL.empuja)}</g>`
      : '') +
    '<g class="suero-voltea">' +
    balancea(true) +
    (mochila ? conVolumen(`mp${k}`, PERFIL.mochila, CUERO.base, CUERO.sombra, { borde: 3 }) : '') +
    ropa('atras') +
    piernas +
    '<g class="suero-cuerpo">' +
    `<clipPath id="pc${k}"><path d="${cuerpo}"/></clipPath>` +
    `<path d="${cuerpo}" fill="${p.cuerpo}"/><g clip-path="url(#pc${k})"><path d="${PERFIL.sombra}" fill="${p.sombra}"/>` +
    `<path d="${PERFIL.hoyo} H150 V68 Z" fill="${p.hondo}"/>${trazo(PERFIL.hoyo, p.sombra, 4)}</g>` +
    trazo(PERFIL.hoyo, p.oscuro, 1.5, 'stroke-opacity=".8"') +
    `<path d="${formaAhusada(arco(107, 73, 18, 22, -75, -5), huso(6, 2.6))}" fill="${p.brillo}"/>` +
    `<ellipse cx="101" cy="153" rx="7" ry="2.6" fill="${p.brillo}" transform="rotate(14 101 153)"/>` +
    trazo(cuerpo, LINEA, 3) +
    (abierta
      ? `<path d="${PERFIL.boca}" fill="#551A20"/><path d="${PERFIL.lengua}" fill="#D9757B"/>${trazo(PERFIL.boca, LINEA, 2.2)}` +
        `<path d="M131.6 115.4 V118.4 C131.6 121.6 136.8 121.6 136.8 118.4 V115.9" fill="#FFFDF4" stroke="${LINEA}" stroke-width="1.5"/>`
      : trazo(
          /^recta/.test(a.boca)
            ? 'M138 124 L125 123'
            : ['triste', 'indignada', 'baba'].includes(a.boca)
              ? 'M138 128 C135 121.6 129 120.6 125 126'
              : 'M139 121 C135 126.6 129 126.6 125 121.6',
          LINEA,
          2.8,
        )) +
    `<clipPath id="po${k}"><ellipse cx="130.2" cy="90.4" rx="10.7" ry="16.1"/></clipPath>` +
    '<ellipse cx="130.2" cy="90.4" rx="10.7" ry="16.1" fill="#FDF2D2"/>' +
    `<ellipse cx="136.4" cy="91" rx="2.6" ry="3.8" fill="#120A0A"/><circle cx="137.4" cy="89.4" r="1" fill="#fff"/>` +
    (['cansados', 'entrecerrados', 'dormidos'].includes(a.ojos)
      ? `<path d="M118 70 H142 V87 H118 Z" fill="${p.hondo}" stroke="${LINEA}" stroke-width="2.4" clip-path="url(#po${k})"/>`
      : '') +
    `<ellipse cx="130.2" cy="90.4" rx="10.7" ry="16.1" fill="none" stroke="${LINEA}" stroke-width="2.4"/>` +
    (ceja ? trazo(`M120 ${ceja[0]} L137 ${ceja[1]}`, LINEA, 4) : '') +
    ojeras(etapa, nivel, 'M120 107 Q128 112 135 109', p) +
    ropa('delante') +
    (mochila ? trazo(PERFIL.correa, LINEA, 9) + trazo(PERFIL.correa, CUERO.base, 4.6) : '') +
    ropa('encima') +
    balancea(false) +
    '</g></g>' +
    (suero ? `<g class="suero-vuelta">${libre(PERFIL.libreVuelta).svg}</g>` : '') +
    '</g>'
  );
}
// Batas de perfil: la delantera de atrás asoma por detrás del cuerpo y la de acá cubre el costado
const BATA_PERFIL = (cerca, sombra, lejos, dentro) => ({
  atras: `<path d="${dentro}" fill="#C3CED9"/><path d="${lejos}" fill="#fff"/>${trazo(dentro, LINEA, 2.4)}${trazo(lejos, LINEA, 2.4)}`,
  delante:
    `<path d="${cerca}" fill="#fff"/><path d="${sombra}" fill="#D5DEE6"/>${trazo(cerca, LINEA, 2.6)}` +
    trazo(
      'M96 106.6 C97.2 108.6 101.9 116.6 103.1 118.6 L106.5 118 L103.1 124.4 C104.3 126.3 108.8 132.4 110.7 135.8 C112.6 139.2 113.7 143.2 114.4 144.7',
      LINEA,
      1.8,
    ) +
    trazo(
      'M90.4 150.9 L107.9 152.7 C107.8 154.4 107.9 160.1 106.2 167.5 C101 171 95.4 170.1 89.2 164.7 Z',
      LINEA,
      1.6,
    ) +
    `<rect x="102.4" y="145.4" width="3.4" height="11.6" rx="1.4" fill="#0E7C86" stroke="${LINEA}" stroke-width="1.2"/>`,
});

function hemi({
  etapa = 0,
  nivel = STAGES[etapa].min, // solo cuenta para las ojeras
  salud = 'normal',
  animo = 'feliz',
  equip = [],
  extra = [],
  ctx = {},
  cls = '',
  nombre = S.name,
  pose = null, // { brazos, piernas, ojos, boca, extra, anim, ctx }: cambia la postura (tarjetas de la tienda) y ctx
  mochila = etapa < ETAPA_SIN_MOCHILA, // sin ella quedan sus burbujas, que indican la salud
  leyenda = false, // Modo Leyenda: contorno dorado (css, .leyenda)
  indignado = false, // capa "indignado" sobre el ánimo (ver caraIndignada)
  paseante = false, // en su cuarto: trae también el dibujo de perfil para caminar (js/paseo.js)
} = {}) {
  const k = ++hemiSerie;
  const p = PIEL[salud] || PIEL.normal;
  const a = indignado
    ? caraIndignada(ANIMOS[animo] ? animo : 'feliz')
    : { ...(ANIMOS[animo] || ANIMOS.feliz), ...(pose || {}) };
  if (a.boca === 'recta' && equip.includes('lentesProfesorAnatomia')) a.boca = 'rectaBaja';
  // Con los zapatos de graduación no salta: zapatea con las manos en alto (o en la solapa del terno). De paseo, no
  const zapatea =
    animo === 'celebrando' &&
    !indignado &&
    pose?.anim !== 'anim-porra' && // ese gesto salta
    equip.includes('zapatosGraduacion') &&
    !equip.some((id) => DIBUJO_ACC[id]?.pasea);
  if (zapatea) {
    if (a.piernas === 'correr') a.piernas = 'quieto';
    if (!pose?.brazos) a.brazos = 'arriba';
  }
  if (leyenda) cls += ' leyenda';
  if (indignado) cls += ' indignado';
  if (pose && pose.anim) cls += ' ' + pose.anim;
  // Al saludar, la mano derecha sujeta la correa; sin mochila, el brazo cae suelto
  const postura = (id) =>
    mochila || BRAZOS[id].d !== BRAZOS.saludo.d
      ? BRAZOS[id]
      : { ...BRAZOS[id], d: BRAZOS.caidos.d, gd: BRAZOS.caidos.gd };
  // Lo que sale solo esta vez toma el sitio de lo que llevaba ahí (el birrete no va encima de otro gorro)
  const sitioDe = (id) => DIBUJO_ACC[id].sitio || DIBUJO_ACC[id].capa;
  const tapa = extra.map(sitioDe);
  const puesto = [...equip.filter((id) => DIBUJO_ACC[id] && !tapa.includes(sitioDe(id))), ...extra];
  // La N95 se la quita con la mano izquierda: si la tiene ocupada, salta en el charco, cruza los brazos o hace otro gesto
  // (la solapa del terno), sigue puesta
  const suCtx = { ...ctx, ...pose?.ctx };
  const quitaN95 =
    puesto.includes('n95Batalla') &&
    suCtx.suelta &&
    !suCtx.charco &&
    !indignado &&
    !a.fases &&
    (!a.anim || a.anim === 'anim-n95') &&
    !puesto.some(ocupaIzquierda);
  // La X rebota en el visor y Hemi pasa de serio a tranquilo (la cara de mewing se queda como está)
  const conVisor = puesto.includes('escudoAntiPreguntasTrampa');
  const capucha = conCapucha(puesto);
  const rebota = conVisor && suCtx.rebota && !indignado && !a.fases && (!a.anim || a.anim === 'anim-visor');
  const mewing = puesto.includes('caraMewing') && caraVisible(animo, indignado);
  const conMorsa = puesto.includes('bigoteMorsaSabia');
  const suspira =
    conMorsa &&
    SUSPIRAN.includes(animo) &&
    !mewing &&
    !indignado &&
    !a.fases &&
    !a.asombro &&
    (!a.anim || a.anim === 'anim-suspiro');
  if (suspira) Object.assign(a, { ojosFin: 'dormidos', bocaFin: 'suspiro' });
  // Con el monóculo, en una pregunta larga; un ojo cerrado o la cara de mewing se quedan como están
  const lee =
    puesto.includes('monoculoDiagnosticoDiferencial') &&
    suCtx.larga &&
    !mewing &&
    !indignado &&
    !a.fases &&
    (!a.anim || a.anim === 'anim-monoculo') &&
    !['cerrados', 'emocionado', 'dormidos'].includes(a.ojos);
  if (lee) cls += ' monoculo-larga';
  if (rebota) cls += ' visor-rebota';
  if (rebota && !mewing) Object.assign(a, { ojosFin: 'sospecha', bocaFin: 'ladeada' });
  const despliega = suCtx.despliega && puesto.includes('diplomaEnrollado');
  if ((quitaN95 || despliega) && a.piernas === 'correr') a.piernas = 'quieto'; // de pie
  const brazos = quitaN95 ? { ...postura(a.brazos), ...N95_CUELGA } : postura(a.brazos);
  const piernas = PIERNAS[a.piernas || 'quieto'];
  const de = (capa) => puesto.filter((id) => DIBUJO_ACC[id].capa === capa);
  // Con algo en la mano, la derecha lo agarra con el puño
  const conObjeto = de('mano').length > 0;
  // Lo zurdo (la linterna, el martillo) va en la izquierda, salvo que lleve el escudo o se la ponga delante de la cara
  const propio = de('mano')
    .map((id) => DIBUJO_ACC[id])
    .find((d) => d.brazo);
  const izquierdo = (b) =>
    propio || b.iObjeto
      ? datosBrazo(propio ? propio.brazo : b.iObjeto, 'puno', false)
      : datosBrazo(b.i, 'puno', false, b.ai);
  const [zx, zy] = izquierdo(brazos).palma;
  const zurda =
    de('mano').some((id) => DIBUJO_ACC[id].zurda) &&
    !de('escudo').length &&
    Math.hypot((zx - CU.x) / CU.rx, (zy - CU.y) / CU.ry) > 1;
  const golpe =
    propio && zurda && !a.piernas && !a.fases && ['sonriente', 'feliz'].includes(animo) && propio.golpe;
  const derecho = (b) =>
    conObjeto && !zurda ? datosBrazo(b.dObjeto || b.d, 'puno', true) : datosBrazo(b.d, b.gd, true, b.ad);
  const bd = derecho(brazos);
  const prenda = de('cuerpo')
    .map((id) => DIBUJO_ACC[id].manga)
    .find(Boolean);
  const pantalon = de('cuerpo')
    .map((id) => DIBUJO_ACC[id].pantalon)
    .find(Boolean);
  const alza = puesto.map((id) => DIBUJO_ACC[id].alza).find(Boolean) || 0;
  const c = {
    alza,
    animo,
    ojos: a.ojos,
    salud,
    etapa,
    k,
    mano: zurda ? [zx, zy] : bd.palma,
    zurda,
    zapatos: piernas.zapatos,
    zapatea,
    puesto,
    racha: 0,
    hora: 12,
    color: 'rosado',
    ...suCtx,
    larga: lee,
    quitaN95,
  };
  const latex = puesto.some((id) => DIBUJO_ACC[id].latex?.(c));
  const capa = (nombre) =>
    de(nombre)
      .map((id) => {
        const d = DIBUJO_ACC[id],
          v = d.variante ? d.variante(c) : '';
        const [dx, dy] = d.corrido || CORRIDO[nombre] || [0, 0];
        const svg = dx || dy ? `<g transform="translate(${dx} ${dy})">${d.svg(c, v)}</g>` : d.svg(c, v);
        return `<g data-accesorio="${id}"${v ? ` data-variante="${v}"` : ''}>${svg}</g>`;
      })
      .join('');
  const recto = (ps) => extremidad(ps, 6.4, p.hondo, p.sombra) + (prenda ? manga(ps, prenda) : '');
  const camina = piernas === PIERNAS.quieto && !golpe && puesto.some((id) => DIBUJO_ACC[id].pasea?.(c));
  const dePerfil = (paseante || camina) && puesto.every((id) => DIBUJO_ACC[id].perfil);
  // Lo que se ve solo de frente: al caminar de perfil el CSS lo esconde, después de girarlo
  const frente = (svg) => (dePerfil ? `<g class="suero-frente"><g class="suero-gira">${svg}</g></g>` : svg);
  // El guante con lo que lleva en la muñeca, por detrás y por delante
  const enMuneca = (b, mano) => {
    const [x, y] = b.ps.at(-1),
      parte = (cual) =>
        de('muneca')
          .map(
            (id) =>
              `<g class="hemi-pulsera" data-accesorio="${id}" transform="translate(${x} ${y}) rotate(${red1(b.ang)})">${DIBUJO_ACC[id][cual]({ ...c, giro: b.ang })}</g>`,
          )
          .join('');
    return parte('detras') + mano + parte('svg');
  };
  const brazo = (b, item = '', antes = '') =>
    recto(b.ps) +
    antes +
    `<g class="hemi-mano" data-brazo="${b.ps.flat().join(' ')}" data-giro="${red1(b.ang)}"${latex ? ' data-latex="1"' : ''}>${item}` +
    enMuneca(b, guante(...b.ps.at(-1), b.ang, b.tipo, b.espejo, latex)) +
    '</g>';

  let s = `<svg class="mascot ${cls}" viewBox="0 0 240 240"${lee ? ` style="--lleva:${red1(suCtx.pregunta || 0)}s"` : ''} role="img" aria-label="${esc(nombre)}: ${animo.replace('_', ' ')}" data-animo="${animo}" data-salud="${salud}" data-etapa="${etapa}" data-equip="${puesto.join(' ')}" data-mueve="${latex && c.recoge && c.pregunta < 1 ? 'guantes' : quitaN95 ? 'n95' : c.saca && puesto.includes('bisturiDorado') && c.zurda ? 'bisturi' : despliega && c.zurda ? 'diploma' : rebota ? 'visor' : indignado && !CARA_PROPIA.includes(animo) ? 'indignado' : a.fases || (pose && pose.brazos) ? 'calma' : zapatea ? 'zapateo' : animo}" data-piernas="${a.piernas || 'quieto'}"${indignado ? ' data-indignado="1"' : ''}>`;
  s += SOMBRA_SUELO;
  // Lo que queda en el piso cuando Hemi salta (el charco)
  s += puesto
    .map((id) => DIBUJO_ACC[id].suelo?.(c))
    .filter(Boolean)
    .map((svg) => `<g transform="translate(0 8)"><g class="botas-charco">${svg}</g></g>`)
    .join('');
  s += capa('aire');
  if (alza)
    s +=
      `<g class="hemi-alza" transform="translate(0 ${-alza})">` +
      puesto.map((id) => DIBUJO_ACC[id].estela?.(c) || '').join('');
  s += `<g class="hemi-inclina"><g class="hemi-todo">`;
  s += capa('efecto') + capa('capa');
  // Parte de atrás de un accesorio (la melena): detrás del cuerpo y de la mochila
  s += puesto
    .filter((id) => DIBUJO_ACC[id].atras)
    .map((id) => {
      const d = DIBUJO_ACC[id],
        v = d.variante ? d.variante(c) : '';
      return `<g data-accesorio="${id}" data-parte="atras"${v ? ` data-variante="${v}"` : ''}>${d.atras(c, v)}</g>`;
    })
    .join('');
  // Mochila (detrás del cuerpo) y burbujas. Con un peinado de imagen las burbujas y los brazos van encima del
  // pelo: las burbujas se mueven y el pelo es una foto quieta que las taparía.
  const pelo = de('cabeza').some((id) => DIBUJO_ACC[id].pelo);
  const burbujas = dePerfil ? `<g class="suero-burbujas">${burbujasHemi(salud)}</g>` : burbujasHemi(salud);
  s += `<g class="hemi-mochila">${mochila ? frente(mochilaHemi(salud, k)) : ''}${pelo || capucha ? '' : burbujas}</g>`;
  if (dePerfil) s += '<g class="suero-frente"><g class="suero-gira">';
  // Piernas y calzado (el de la tienda reemplaza a los zapatos)
  const enPierna = (parte) => puesto.map((id) => DIBUJO_ACC[id].enPierna?.(c, parte) || '').join('');
  s += '<g class="hemi-piernas">' + enPierna('atras');
  const { cana } = DIBUJO_ACC[de('pies')[0]] || {};
  const dePie = (postura) => {
    const { i, d, zapatos } = cana ? conBotas(postura, cana) : postura;
    c.zapatos = zapatos;
    c.piernas = [i, d]
      .map((ps) =>
        cana
          ? `<g class="hemi-pierna">${extremidad(ps, 7.2, pantalon?.color || p.hondo, pantalon?.sombra || p.sombra)}</g>`
          : pierna(ps, p, pantalon),
      )
      .join('');
    const encima = alza ? '' : puesto.map((id) => DIBUJO_ACC[id].pantuflas?.(c) || '').join('');
    return (
      (cana ? capa('pies') : c.piernas + (capa('pies') || enPies(c, () => zapatoHemi(p.zapato)))) + encima
    );
  };
  s += dePie(piernas) + enPierna('delante');
  s += '</g>';
  // Cuerpo bicóncavo, ropa y ojeras
  s += cuerpoHemi(p, k, mewing) + (salud === 'hierro' ? granulosHierro() : '');
  if (quitaN95)
    s += `<g class="n95-marca" transform="translate(${N95_EN[0] + GIRO} ${N95_EN[1]})">${n95('n95-marca')}</g>`; // en la piel, bajo la ropa
  // Con el Aura de 20/20 se transforma: su cara se cambia por la seria, la del grito y la de los ojos en blanco (css, .poder-*)
  const poder = a.anim === 'anim-veinte' && !indignado;
  if (poder)
    s += ['seria', 'grito', 'furia']
      .map((n) => `<g class="poder-${n}" opacity="0">${poderImg(n)}</g>`)
      .join(''); // bajo la ropa
  s += capa('cuerpo');
  if (dePerfil) s += '<g class="suero-cara">';
  s += `<g transform="translate(${GIRO} 0)">`; // la cara, en 3/4
  if (poder) s += '<g class="poder-antes">';
  if (!mewing)
    s += ojeras(
      etapa,
      nivel,
      OJOS.map(
        (o) => `M${o.x - 12} ${o.y + o.r + 3} Q${o.x} ${o.y + o.r + 8} ${o.x + 12} ${o.y + o.r + 3}`,
      ).join(' '),
      p,
    );
  // Bajo la capucha del traje EPP no asoman la mandíbula del mewing, las correas ni las tiras
  if (capucha)
    s += `<clipPath id="ec${k}"><ellipse cx="120.5" cy="87" rx="72" ry="66"/></clipPath><clipPath id="eb${k}"><rect y="137" width="240" height="103"/></clipPath>`;
  const bajoCapucha = (svg) => (capucha ? `<g clip-path="url(#ec${k})">${svg}</g>` : svg);
  // Cara
  const cejas = indignado && CARA_PROPIA.includes(animo) ? 'indignada' : undefined;
  // ojosFin: un segundo juego de ojos (con sus propios ids) que el CSS alterna con el primero (el guiño de la melena)
  const cara = (c) => bajoCapucha(imagen(`img/caras/mewing-${c}-${salud}.webp`, CARA_IMG));
  const tapaBoca = !quitaN95 && puesto.some((id) => DIBUJO_ACC[id].tapaBoca);
  const boca = (tipo, k) => (tapaBoca ? '' : `<g class="hemi-boca">${bocaHemi(tipo, k)}</g>`);
  if (mewing)
    s +=
      `<g data-accesorio="caraMewing" class="hemi-ojos">${cara(mewing)}</g>` +
      (a.ojosFin
        ? `<g data-accesorio="caraMewing" class="hemi-ojos-fin" opacity="0">${cara(mewing === 'normal' ? 'guino' : mewing)}</g>`
        : '');
  else if (a.asombro) {
    // Niveles de sorpresa (bata manchada de café). Uno: sale mientras la mancha crece y vuelve su cara (css, .cafe-susto).
    // Varios: se turnan sin parar (.cafe-cara) y, sin animación, queda el último
    const varios = a.asombro.length > 1;
    if (!varios) s += `<g class="cafe-calma">${ojosHemi(a.ojos, p, k, cejas)}${boca(a.boca, k)}</g>`;
    s += a.asombro
      .map((n) => {
        const abre = 1 + n * 0.045;
        return (
          `<g class="cafe-asombro ${varios ? 'cafe-cara' : 'cafe-susto'}" data-nivel="${n}" style="--turno:${n}"${varios && n === a.asombro.at(-1) ? '' : ' opacity="0"'}>` +
          `<g transform="translate(118 87) scale(${abre}) translate(-118 -87)">${ojosHemi('asombro' + n, p, `${k}s${n}`)}</g>${boca('asombro' + n, `${k}s${n}`)}</g>`
        );
      })
      .join('');
  } else
    s += a.ojosFin
      ? `<g class="hemi-ojos">${ojosHemi(a.ojos, p, k, cejas)}</g><g class="hemi-ojos-fin" opacity="0">${ojosHemi(a.ojosFin, p, k + 'f', cejas)}</g>`
      : ojosHemi(a.ojos, p, k, cejas);
  if (!mewing && !a.asombro)
    s +=
      // detrás del bigote de morsa la boca solo asoma por debajo
      (conMorsa
        ? `<clipPath id="morsa${k}"><rect x="60" y="113" width="116" height="60"/></clipPath><g clip-path="url(#morsa${k})">`
        : '') +
      boca(a.boca, k) +
      (a.bocaFin && !tapaBoca
        ? `<g class="hemi-boca-fin" opacity="0">${bocaHemi(a.bocaFin, k + 'f')}</g>`
        : '') +
      (conMorsa ? '</g>' : '');
  if (poder) s += '</g>';
  // La cinta del fotocheck y la corbata pasan por debajo de la N95; con el bigote de morsa, todo lo del cuello
  const bajoCara =
    conMorsa ||
    (puesto.includes('n95Batalla') && ['fotocheck', 'corbataCasoClinico'].includes(de('cuello')[0]));
  if (bajoCara) s += `<g transform="translate(${-GIRO} 0)">${capa('cuello')}</g>`;
  if (conVisor || capucha) s += capa('ojos'); // los lentes, detrás del visor
  s += bajoCapucha(capa('cara')) + '</g>' + (dePerfil ? '</g>' : '');
  // lo del cuello, solo debajo del visor
  if (!bajoCara) s += capucha ? `<g clip-path="url(#eb${k})">${capa('cuello')}</g>` : capa('cuello');
  if (capucha) s += capuchaSVG(c);
  // Asa de la mochila y brazos (con el objeto de la mano entre el brazo y el guante)
  if (mochila) s += asaHemi();
  if (dePerfil)
    s +=
      '</g></g>' +
      perfilHemi({ p, k, c, a, etapa, nivel, mochila, puesto, recto, pantalon, brazo, enMuneca });
  const escudo = de('escudo')[0];
  const conEscudo = () => {
    const { brazo: ps, giro, dedos } = DIBUJO_ACC[escudo];
    const b = datosBrazo(ps, 'puno', false, giro);
    return (
      (dePerfil
        ? `<g class="suero-frente">${recto(ps)}</g><g class="suero-perfil" opacity="0"><g class="suero-ida">${recto(PERFIL.jala)}</g></g>${enMuneca(b, guante(...ps.at(-1), b.ang, b.tipo, b.espejo, latex))}`
        : brazo(b)) +
      capa('escudo') +
      (dedos ? dedos(latex ? GUANTE_LATEX : GUANTE) : '')
    );
  };
  // La N95 colgando de la mano y la que va de la cara a la mano (js/movimiento.js)
  const cuelga = (b) =>
    `<g class="n95-cuelga" data-accesorio="n95Batalla" data-palma="${b.palma.join(' ')}"><g transform="translate(${b.palma.join(' ')})">${n95('n95-mano')}</g></g>`;
  const izquierdoLibre = (b) => {
    const suyo = datosBrazo(b.i, b.gi, false, b.ai);
    return quitaN95
      ? brazo(suyo, cuelga(suyo), `<g class="n95-frente" style="display:none">${n95('n95')}</g>`)
      : brazo(suyo);
  };
  const brazosDe = (b) => [
    escudo
      ? `<g class="hemi-brazo-escudo">${conEscudo()}</g>`
      : frente(
          `<g class="hemi-brazo-i${golpe ? ' martillo-golpea' : ''}">${zurda ? brazo(izquierdo(b), capa('mano')) : izquierdoLibre(b)}${golpe ? golpe.estrella() : ''}</g>`,
        ),
    frente(`<g class="hemi-brazo-d">${brazo(derecho(b), zurda ? '' : capa('mano'))}</g>`),
  ];
  // Pose en fases (cara de mewing, medalla de platino, escudo, halo): cada fase trae sus brazos y su efecto. El CSS las alterna y
  // js/movimiento.js lleva los brazos de una a otra;
  // sin animación se ve la fase `quieta`. Un brazo igual en todas las fases se dibuja una sola vez.
  const enFase = (i, svg) =>
    `<g class="hemi-fase hemi-fase-${i}"${i === a.quieta ? '' : ' opacity="0"'}>${svg}</g>`;
  let brazosSvg = brazosDe(brazos).join('');
  if (a.fases) {
    const lados = a.fases.map((f) => brazosDe(postura(f.brazos)));
    brazosSvg = [0, 1]
      .map((j) =>
        lados.every((l) => l[j] === lados[0][j])
          ? lados[0][j]
          : lados.map((l, i) => enFase(i, l[j])).join(''),
      )
      .join('');
  }
  s += puesto.map((id) => DIBUJO_ACC[id].pegado?.(c) || '').join('');
  const delante = brazos.delante || pelo || !!a.fases;
  // Lentes y gorros (en algunas posturas la mano va por encima: se toca la gorra, se sube los lentes)
  if (!delante) s += brazosSvg;
  // Los peinados de imagen no rebotan aparte (css: .hemi-pelo): se despegarían de la cabeza
  s +=
    `<g transform="translate(${GIRO} 0)">${conVisor || capucha ? '' : capa('ojos')}</g>` +
    `<g class="hemi-cabeza${pelo ? ' hemi-pelo' : ''}">${frente(capa('cabeza'))}</g>` +
    // con algo en la cabeza no le sale el pelo
    (poder && !de('cabeza').length && !capucha
      ? `<g class="poder-pelo" opacity="0">${poderImg('pelo')}</g>`
      : '') +
    capa('halo');
  if (pelo || capucha) s += burbujas;
  if (delante) s += brazosSvg;
  if (a.extra) s += `<g class="hemi-efecto">${EFECTOS[a.extra]()}</g>`;
  if (a.fases) s += a.fases.map((f, i) => (f.extra ? enFase(i, EFECTOS[f.extra]()) : '')).join('');
  if (suspira) s += `<g class="morsa-soplo" opacity="0">${morsaImg('morsa-soplo')}</g>`;
  s += '</g>';
  // Tal cual, la foto del choque: así queda sin animación
  if (rebota)
    s +=
      `<g class="visor-choque" transform="translate(55 108)">${visorImg('visor-choque')}</g>` +
      `<g class="visor-equis" transform="translate(24 104) rotate(14)">${visorImg('visor-equis')}</g>`;
  return s + (alza ? '</g>' : '') + '</g></svg>';
}

// Mirada que sigue al cursor (Hemi con la clase "mira", en el Inicio y en la pantalla de cuenta): las
// pupilas apuntan hacia el puntero y el cuerpo se inclina un poco. Si el puntero se queda quieto,
// Hemi vuelve a mirar al frente. Con "reducir movimiento" no se mueve.
(() => {
  let x = 0,
    y = 0,
    pendiente = false,
    quieto = 0;
  const calma = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const soltar = () =>
    document.querySelectorAll('svg.mascot.mira').forEach((svg) => {
      svg.classList.remove('siguiendo');
      svg.querySelectorAll('.hemi-mirar, .hemi-inclina').forEach((g) => (g.style.transform = ''));
    });
  const mirar = () => {
    pendiente = false;
    document.querySelectorAll('svg.mascot.mira').forEach((svg) => {
      const r = svg.getBoundingClientRect();
      if (!r.width) return;
      const e = r.width / 240;
      const dx = x - (r.left + 118 * e),
        dy = y - (r.top + 90 * e),
        dist = Math.hypot(dx, dy) || 1,
        f = Math.min(1, dist / (110 * e));
      const cuerpo = svg.querySelector('.hemi-inclina');
      // todas: con la melena hay dos juegos de ojos (el guiño) y deben mirar juntos
      svg
        .querySelectorAll('.hemi-mirar')
        .forEach(
          (ojos) =>
            (ojos.style.transform = `translate(${red1((dx / dist) * 5 * f)}px, ${red1((dy / dist) * 4 * f)}px)`),
        );
      if (cuerpo)
        cuerpo.style.transform = `rotate(${red1(Math.max(-5, Math.min(5, (dx / r.width) * 7)))}deg)`;
      svg.classList.add('siguiendo');
    });
    clearTimeout(quieto);
    quieto = setTimeout(soltar, 4000);
  };
  document.addEventListener(
    'pointermove',
    (ev) => {
      if (calma()) return;
      x = ev.clientX;
      y = ev.clientY;
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(mirar);
      }
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', soltar);
})();
