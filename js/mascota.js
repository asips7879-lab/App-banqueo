// Dibujo de Hemi (SVG por capas). Diseño de Jorge (referencias en docs/hemi/): un eritrocito bicóncavo
// con la cara en la depresión central, brazos y piernas delgados, manos de 4 dedos, zapatos vino y una
// mochila de la que asoman burbujas de O₂. Caricatura 2D: contorno grueso, colores planos y brillos.
//
// hemi({ etapa, salud, animo, equip, prendas, extra, cls }) devuelve el SVG como texto.
//   etapa    0 Cachimbo · 1 Externo · 2 Interno · 3 Residente · 4 Especialista (la etapa cambia la ropa,
//            nunca el color: el color es la salud)
//   salud    'normal' | 'hierro' | 'palido' | 'blanco'
//   animo    una clave de ANIMOS
//   equip    ids de accesorios puestos (ACC y EXCLUSIVOS en reglas.js)
//   prendas  false oculta las prendas de la etapa (para lucir un traje de la tienda)
//   extra    ids que se dibujan solo esta vez (p. ej. 'birrete' en la evolución a Especialista)

const LINEA = '#2A1A1A';
const PIEL = {
  normal: { cuerpo: '#E0261F', sombra: '#B81A17' },
  hierro: { cuerpo: '#B3141B', sombra: '#7A1014' },
  palido: { cuerpo: '#E9A3A0', sombra: '#CF8581' },
  blanco: { cuerpo: '#F4EEE5', sombra: '#D6CABB' },
};

// Cara y postura de cada ánimo.
const ANIMOS = {
  feliz: { ojos: 'normal', boca: 'abierta', brazos: 'saludo' },
  euforico: { ojos: 'normal', boca: 'grande', brazos: 'arriba', piernas: 'correr' },
  saltando: { ojos: 'normal', boca: 'abierta', brazos: 'saludo', piernas: 'correr' },
  serio: { ojos: 'entrecerrados', boca: 'recta', brazos: 'cruzados' },
  pensando: { ojos: 'arriba', boca: 'o', brazos: 'menton' },
  triste: { ojos: 'tristes', boca: 'triste', brazos: 'caidos' },
  muy_triste: { ojos: 'llorosos', boca: 'llanto', brazos: 'boca' },
  enojado: { ojos: 'enojados', boca: 'grito', brazos: 'cintura', extra: 'vapor' },
  celebrando: { ojos: 'cerrados', boca: 'grande', brazos: 'arriba', piernas: 'correr', extra: 'confeti' },
  obnubilado: { ojos: 'espiral', boca: 'baba', brazos: 'desmayo', extra: 'estrellas' },
  cansado: { ojos: 'cansados', boca: 'recta', brazos: 'caidos', extra: 'sudor' },
  agotado: { ojos: 'cansados', boca: 'triste', brazos: 'desmayo', extra: 'sudor' },
  dormido: { ojos: 'dormidos', boca: 'dormida', brazos: 'caidos', extra: 'zzz' },
};

let hemiSerie = 0; // para que los recortes (clipPath) de cada dibujo tengan id único

// Tubo con contorno (brazos y piernas).
const tubo = (d, color, w = 5) =>
  `<path d="${d}" fill="none" stroke="${LINEA}" stroke-width="${w + 4.5}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Mano de 4 dedos (pulgar + 3) o puño. Sin rotar, los dedos apuntan hacia arriba.
function mano(x, y, ang, color, tipo) {
  const dedos =
    tipo === 'puno' ? [] : ['M0 0 L-11 -4', 'M0 0 L-6.5 -15.5', 'M0 0 L0.5 -17.5', 'M0 0 L7.5 -14.5'];
  const palma = tipo === 'puno' ? 7 : 6.5;
  const contorno =
    dedos
      .map((d) => `<path d="${d}" stroke="${LINEA}" stroke-width="8.6" stroke-linecap="round"/>`)
      .join('') + `<circle r="${palma + 2.3}" fill="${LINEA}"/>`;
  const relleno =
    dedos
      .map((d) => `<path d="${d}" stroke="${color}" stroke-width="4.2" stroke-linecap="round"/>`)
      .join('') + `<circle r="${palma}" fill="${color}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${ang})">${contorno}${relleno}</g>`;
}

const BRAZOS = {
  saludo: {
    d: ['M46 114 Q26 92 30 66', 'M186 124 Q204 140 193 152'],
    manos: [
      [30, 62, -8],
      [191, 154, 150, 'puno'],
    ],
  },
  arriba: {
    d: ['M46 110 Q24 86 28 58', 'M186 110 Q208 86 204 58'],
    manos: [
      [28, 54, -12],
      [204, 54, 12],
    ],
  },
  cruzados: {
    d: ['M49 128 Q52 160 66 170 L142 158', 'M183 128 Q180 162 166 172 L92 162'],
    manos: [
      [144, 157, 0, 'puno'],
      [90, 161, 0, 'puno'],
    ],
  },
  menton: {
    d: ['M48 128 Q34 152 40 172', 'M184 124 Q172 176 138 164'],
    manos: [
      [40, 176, 190],
      [135, 162, -55],
    ],
  },
  caidos: {
    d: ['M48 130 Q34 158 40 180', 'M184 130 Q198 158 192 180'],
    manos: [
      [40, 184, 185],
      [192, 184, 175],
    ],
  },
  boca: {
    d: ['M54 140 Q72 174 101 160', 'M180 140 Q164 174 139 160'],
    manos: [
      [104, 157, 50],
      [136, 157, -50],
    ],
  },
  cintura: {
    d: ['M46 120 L26 140 L45 160', 'M186 120 L206 140 L187 160'],
    manos: [
      [46, 161, 0, 'puno'],
      [186, 161, 0, 'puno'],
    ],
  },
  desmayo: {
    d: ['M46 124 Q22 136 17 158', 'M186 124 Q210 136 215 158'],
    manos: [
      [16, 162, 200],
      [216, 162, 160],
    ],
  },
};
const PIERNAS = {
  quieto: {
    d: ['M101 184 L98 209', 'M131 184 L134 209'],
    zapatos: [
      [93, 213, 0],
      [139, 213, 0],
    ],
  },
  correr: {
    d: ['M101 184 Q86 196 72 199', 'M131 184 Q138 200 147 211'],
    zapatos: [
      [67, 201, -28],
      [151, 214, 14],
    ],
  },
};

function zapato(x, y, ang) {
  return `<ellipse cx="${x}" cy="${y}" rx="12.5" ry="7" fill="#5A2830" stroke="${LINEA}" stroke-width="3.5" transform="rotate(${ang} ${x} ${y})"/>`;
}

// ---------- Cara ----------
const OJO_I = [99, 101],
  OJO_D = [138, 101],
  OJO_R = 19;

function ojos(tipo, p, k) {
  const blanco = ([x, y]) => `<circle cx="${x}" cy="${y}" r="${OJO_R}" fill="#FFF4D2"/>`;
  const borde = ([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="${OJO_R}" fill="none" stroke="${LINEA}" stroke-width="4"/>`;
  const pupila = ([x, y], dx, dy, r = 4.9) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#111"/>`;
  const recortes = `<clipPath id="oi${k}"><circle cx="${OJO_I[0]}" cy="${OJO_I[1]}" r="${OJO_R}"/></clipPath><clipPath id="od${k}"><circle cx="${OJO_D[0]}" cy="${OJO_D[1]}" r="${OJO_R}"/></clipPath>`;
  // Párpado: polígono del color del cuerpo recortado al ojo, con su borde.
  const parpado = (lado, puntos) => {
    const borde = puntos
      .slice(-2)
      .map((p) => p.join(' '))
      .join(' L');
    return `<g clip-path="url(#o${lado}${k})"><path d="M${puntos.map((p) => p.join(' ')).join(' L')} Z" fill="${p.cuerpo}"/><path d="M${borde}" stroke="${LINEA}" stroke-width="4" stroke-linecap="round"/></g>`;
  };
  const ceja = (d) =>
    `<path d="${d}" fill="none" stroke="${LINEA}" stroke-width="4.5" stroke-linecap="round"/>`;
  const base = (dxI, dyI, dxD, dyD, r) =>
    blanco(OJO_I) + blanco(OJO_D) + pupila(OJO_I, dxI, dyI, r) + pupila(OJO_D, dxD, dyD, r);
  const bordes = borde(OJO_I) + borde(OJO_D);
  const [xi, yi] = OJO_I,
    [xd, yd] = OJO_D,
    R = OJO_R + 2;
  switch (tipo) {
    case 'arriba':
      return base(5, -8, 4, -8) + bordes;
    case 'cerrados': // felices, en arco
      return [OJO_I, OJO_D]
        .map(
          ([x, y]) =>
            `<path d="M${x - 14} ${y + 4} Q${x} ${y - 13} ${x + 14} ${y + 4}" fill="none" stroke="${LINEA}" stroke-width="4.5" stroke-linecap="round"/>`,
        )
        .join('');
    case 'dormidos':
      return [OJO_I, OJO_D]
        .map(
          ([x, y]) =>
            `<path d="M${x - 13} ${y} Q${x} ${y + 10} ${x + 13} ${y}" fill="none" stroke="${LINEA}" stroke-width="4.5" stroke-linecap="round"/>`,
        )
        .join('');
    case 'espiral': {
      const espiral = ([x, y]) =>
        `<path d="M${x} ${y} m-1 0 a1.5 1.5 0 1 1 3 0 a4 4 0 1 1 -8 0 a6.5 6.5 0 1 1 13 0 a9 9 0 1 1 -18 0 a11.5 11.5 0 1 1 23 0" fill="none" stroke="#111" stroke-width="2.2"/>`;
      return blanco(OJO_I) + blanco(OJO_D) + espiral(OJO_I) + espiral(OJO_D) + bordes;
    }
    case 'entrecerrados':
      return (
        recortes +
        base(2, 4, -2, 4) +
        parpado('i', [
          [xi - R, yi - R],
          [xi + R, yi - R],
          [xi + R, yi - 2],
          [xi - R, yi - 2],
        ]) +
        parpado('d', [
          [xd - R, yd - R],
          [xd + R, yd - R],
          [xd + R, yd - 2],
          [xd - R, yd - 2],
        ]) +
        bordes
      );
    case 'cansados':
      return (
        recortes +
        base(1, 6, -1, 6) +
        parpado('i', [
          [xi - R, yi - R],
          [xi + R, yi - R],
          [xi + R, yi + 2],
          [xi - R, yi + 1],
        ]) +
        parpado('d', [
          [xd - R, yd - R],
          [xd + R, yd - R],
          [xd + R, yd + 1],
          [xd - R, yd + 2],
        ]) +
        bordes +
        `<path d="M${xi - 11} ${yi + 23} Q${xi} ${yi + 28} ${xi + 11} ${yi + 23} M${xd - 11} ${yd + 23} Q${xd} ${yd + 28} ${xd + 11} ${yd + 23}" fill="none" stroke="${p.sombra}" stroke-width="3" stroke-linecap="round"/>`
      );
    case 'enojados':
      return (
        recortes +
        base(2, 3, -2, 3) +
        parpado('i', [
          [xi - R, yi - R],
          [xi + R, yi - R],
          [xi + R, yi - 1],
          [xi - R, yi - 11],
        ]) +
        parpado('d', [
          [xd - R, yd - R],
          [xd + R, yd - R],
          [xd + R, yd - 11],
          [xd - R, yd - 1],
        ]) +
        bordes +
        ceja(`M${xi - 17} ${yi - 26} L${xi + 15} ${yi - 15}`) +
        ceja(`M${xd - 15} ${yd - 15} L${xd + 17} ${yd - 26}`)
      );
    case 'tristes':
      return (
        base(2, 4, -2, 4) +
        bordes +
        ceja(`M${xi - 16} ${yi - 21} L${xi + 10} ${yi - 29}`) +
        ceja(`M${xd - 10} ${yd - 29} L${xd + 16} ${yd - 21}`)
      );
    case 'llorosos':
      return (
        base(2, 3, -2, 3, 7.5) +
        `<circle cx="${xi + 4.5}" cy="${yi + 1}" r="2.4" fill="#fff"/><circle cx="${xd + 0.5}" cy="${yd + 1}" r="2.4" fill="#fff"/>` +
        bordes +
        ceja(`M${xi - 16} ${yi - 21} L${xi + 10} ${yi - 29}`) +
        ceja(`M${xd - 10} ${yd - 29} L${xd + 16} ${yd - 21}`) +
        [xi - 5, xd + 5]
          .map(
            (x) =>
              `<path d="M${x} ${yi + 18} Q${x - 4} ${yi + 33} ${x + 1} ${yi + 47}" fill="none" stroke="#2E6EA6" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${yi + 18} Q${x - 4} ${yi + 33} ${x + 1} ${yi + 47}" fill="none" stroke="#9BD3F5" stroke-width="4" stroke-linecap="round"/>`,
          )
          .join('')
      );
    default: // normal
      return base(2, 2, -2, 2) + bordes;
  }
}

function boca(tipo) {
  const lengua = (d) => `<path d="${d}" fill="#F28B8B"/>`;
  const dientes = (x1, x2, y) =>
    [x1, x2]
      .map(
        (x) =>
          `<rect x="${x}" y="${y}" width="7.5" height="7.5" rx="2" fill="#fff" stroke="${LINEA}" stroke-width="1.6"/>`,
      )
      .join('');
  const forma = (d) =>
    `<path d="${d}" fill="#6E1B1B" stroke="${LINEA}" stroke-width="3.8" stroke-linejoin="round"/>`;
  switch (tipo) {
    case 'grande':
      return (
        forma('M95 126 Q120 121 145 126 Q142 160 120 161 Q98 160 95 126 Z') +
        lengua('M105 154 Q120 142 135 154 Q128 160 120 160 Q112 160 105 154 Z') +
        dientes(111.5, 121.5, 124)
      );
    case 'recta':
      return `<path d="M106 137 H134" stroke="${LINEA}" stroke-width="4.5" stroke-linecap="round"/>`;
    case 'o':
      return `<ellipse cx="121" cy="139" rx="6" ry="7" fill="#6E1B1B" stroke="${LINEA}" stroke-width="3.8"/>`;
    case 'triste':
      return forma('M104 149 Q120 129 136 149 Q120 144 104 149 Z') + dientes(112.5, 120.5, 137.5);
    case 'llanto':
      return (
        forma('M99 131 Q120 123 141 131 Q145 158 120 160 Q95 158 99 131 Z') +
        lengua('M106 153 Q120 143 134 153 Q128 159 120 159 Q112 159 106 153 Z') +
        dientes(111.5, 121, 128)
      );
    case 'grito':
      return (
        forma('M101 130 Q120 124 139 130 L134 153 Q120 157 106 153 Z') +
        lengua('M109 151 Q120 143 131 151 Q126 155 120 155 Q114 155 109 151 Z') +
        dientes(111.5, 121, 128)
      );
    case 'baba':
      return (
        forma('M105 134 Q112.5 128 120 134 Q127.5 140 135 134 Q134 149 120 149 Q106 149 105 134 Z') +
        `<path d="M130 146 Q134 156 130 162" fill="none" stroke="#9BD3F5" stroke-width="3.8" stroke-linecap="round"/>`
      );
    case 'dormida':
      return `<path d="M111 139 Q120 146 129 139" fill="none" stroke="${LINEA}" stroke-width="4" stroke-linecap="round"/>`;
    default: // abierta
      return (
        forma('M99 127 Q120 122 141 127 Q138 154 120 155 Q102 154 99 127 Z') +
        lengua('M107 148 Q120 138 133 148 Q127 154 120 154.5 Q113 154 107 148 Z') +
        dientes(112, 121.5, 125.5)
      );
  }
}

// ---------- Mochila (indicador de O₂ y CO₂) ----------
const BURBUJAS = [
  [207, 62, 14, 'texto'],
  [186, 44, 8, 'cara'],
  [226, 40, 5.5],
  [229, 86, 8, 'cara'],
  [205, 24, 4.5],
];
const TIPOS_BURBUJA = {
  normal: ['o2', 'o2', 'o2', 'o2', 'o2'],
  hierro: ['o2', 'o2', 'o2', 'o2', 'o2'],
  palido: ['o2', 'co2', 'o2', 'co2', 'co2'],
  blanco: ['co2', 'co2', 'co2', 'co2', 'co2'],
};
function burbuja([x, y, r, deco], tipo) {
  const o2 = tipo === 'o2';
  const [relleno, borde, tinta] = o2 ? ['#A9D6F5', '#4B8FC7', '#2E6EA6'] : ['#B5B5B5', '#6E6E6E', '#4A4A4A'];
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${relleno}" stroke="${borde}" stroke-width="2.5"/>`;
  if (deco === 'texto')
    s += `<text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="${o2 ? 10 : 8}" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="${tinta}">${o2 ? 'O₂' : 'CO₂'}</text>`;
  if (deco === 'cara')
    s +=
      `<circle cx="${x - 2.3}" cy="${y - 1.3}" r="1" fill="${tinta}"/><circle cx="${x + 2.3}" cy="${y - 1.3}" r="1" fill="${tinta}"/>` +
      `<path d="M${x - 2.6} ${y + 1.8} Q${x} ${o2 ? y + 4 : y + 0.8} ${x + 2.6} ${y + 1.8}" fill="none" stroke="${tinta}" stroke-width="1.1" stroke-linecap="round"/>`;
  return s;
}

// ---------- Accesorios (catálogo de Jorge, js/catalogo.js) ----------
// Cada dibujo se pone en una capa: 'efecto' y 'capa' (detrás del cuerpo), 'cuerpo' (sobre el cuerpo),
// 'pies' (reemplaza los zapatos), 'cara', 'ojos', 'cuello', 'mano' (en la mano derecha) y 'cabeza'.
// svg(c) recibe el contexto: { animo, salud, etapa, mano: [x, y], zapatos, racha, hora, color, k }.
// `variante(c)` (opcional) dice qué versión se dibuja; queda en data-variante para las pruebas.
const T = (x, y, txt, size, color, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="${color}" ${extra}>${txt}</text>`;
const bataCorta = (color = '#fff') =>
  `<path d="M54 148 Q116 166 178 148 Q183 172 168 188 Q116 204 64 188 Q49 172 54 148 Z" fill="${color}" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/>`;
const solapas = (linea = '#C8D6D8') =>
  `<path d="M98 156 L116 184 L134 156" fill="none" stroke="${linea}" stroke-width="3" stroke-linejoin="round"/>`;
const bolsillo = (fondo = '#E6F0F2', borde = '#C8D6D8') =>
  `<rect x="141" y="168" width="15" height="11" rx="2" fill="${fondo}" stroke="${borde}" stroke-width="2"/><path d="M146 166 V172" stroke="#0b6f78" stroke-width="2.5" stroke-linecap="round"/>`;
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
const estetoscopioSVG = (tubo, pieza = '#94a3b8') =>
  `<path d="M92 150 Q90 186 116 188 Q142 186 140 150" fill="none" stroke="${tubo}" stroke-width="3.5"/><circle cx="116" cy="191" r="6" fill="${pieza}" stroke="#334155" stroke-width="2.5"/>`;
function medallaSVG(oro, borde, cinta) {
  return `<path d="M104 150 L116 168 L128 150" fill="none" stroke="${cinta}" stroke-width="5" stroke-linejoin="round"/><circle cx="116" cy="174" r="9.5" fill="${oro}" stroke="${borde}" stroke-width="2.5"/><path d="M116 168.5 L117.8 172.5 L122 172.8 L118.7 175.5 L119.8 179.6 L116 177.3 L112.2 179.6 L113.3 175.5 L110 172.8 L114.2 172.5 Z" fill="${borde}"/>`;
}
const zapatilla =
  (relleno, suela, cordon = '#94a3b8') =>
  (c) =>
    c.zapatos
      .map(
        ([x, y, ang]) =>
          `<g transform="rotate(${ang} ${x} ${y})"><path d="M${x - 13} ${y + 4} Q${x - 13} ${y - 8} ${x} ${y - 8} Q${x + 14} ${y - 7} ${x + 14} ${y + 4} Z" fill="${relleno}" stroke="${LINEA}" stroke-width="3"/><path d="M${x - 13} ${y + 4} H${x + 14}" stroke="${suela}" stroke-width="4" stroke-linecap="round"/><path d="M${x - 3} ${y - 6} l4 3 M${x + 2} ${y - 7} l4 3" stroke="${cordon}" stroke-width="1.6"/></g>`,
      )
      .join('');
const enMano = (c, dx, dy, dibujo) =>
  `<g transform="translate(${c.mano[0] + dx} ${c.mano[1] + dy})">${dibujo}</g>`;

const DIBUJO_ACC = {
  // ----- Cabeza -----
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
        ? `<path d="M116 40 L116 6" stroke="#111" stroke-width="4.5" stroke-linecap="round"/><path d="M108 8 l-4 -4 M124 8 l4 -4 M116 2 v-2" stroke="#F5C542" stroke-width="2.5" stroke-linecap="round"/>`
        : v === 'marchito'
          ? `<path d="M116 40 C120 30 134 30 140 42" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round"/>`
          : `<path d="M116 40 C110 28 126 22 118 8" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round"/>`,
  },
  copeteJefeGuardia: {
    capa: 'cabeza',
    variante: (c) => (c.animo === 'cansado' || c.animo === 'agotado' ? 'mechon' : 'normal'),
    svg: (c, v) =>
      `<path d="M66 62 Q74 16 128 18 Q170 22 168 52 Q144 38 112 42 Q86 46 66 62 Z" fill="#1a1a1a" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><path d="M92 30 Q114 22 140 26" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>` +
      (v === 'mechon'
        ? `<path d="M104 42 Q94 58 98 76" fill="none" stroke="#1a1a1a" stroke-width="4.5" stroke-linecap="round"/>`
        : ''),
  },
  gorraTurnoManana: {
    capa: 'cabeza',
    variante: (c) => (c.hora >= 5 && c.hora < 9 ? 'sol' : 'normal'),
    svg: (c, v) =>
      `<path d="M60 68 Q116 2 172 68 Q116 56 60 68 Z" fill="#2563eb" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/><path d="M152 60 Q198 50 210 66 Q180 74 152 70 Z" fill="#1d4ed8" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/>` +
      (v === 'sol'
        ? `<circle cx="112" cy="44" r="12" fill="#FDE68A" opacity=".8"/>` +
          [0, 45, 90, 135, 180, 225, 270, 315]
            .map(
              (a) =>
                `<path d="M112 44 m0 -14 v-5" stroke="#F5C542" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a} 112 44)"/>`,
            )
            .join('')
        : '') +
      `<circle cx="112" cy="44" r="7" fill="#F5C542" stroke="#A87400" stroke-width="2"/>`,
  },
  gorroQuirofanoPrimerDia: {
    capa: 'cabeza',
    svg: () =>
      `<path d="M56 78 Q116 14 176 78 Q116 62 56 78 Z" fill="#7dd3fc" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/><path d="M70 68 Q116 52 162 68" stroke="#0284c7" stroke-width="2" fill="none" stroke-dasharray="4 4"/><path d="M58 76 Q44 84 40 98 M58 76 Q48 90 50 104" fill="none" stroke="#7dd3fc" stroke-width="3.5" stroke-linecap="round"/>`,
  },
  rulosEsponjosos: {
    capa: 'cabeza',
    svg: () =>
      [
        [62, 70, 12],
        [72, 52, 13],
        [88, 40, 13],
        [106, 32, 13],
        [126, 32, 13],
        [144, 38, 13],
        [160, 50, 13],
        [170, 68, 12],
        [96, 52, 10],
        [118, 46, 10],
        [140, 52, 10],
      ]
        .map(
          ([x, y, r]) =>
            `<circle cx="${x}" cy="${y}" r="${r}" fill="#8B5A2B" stroke="${LINEA}" stroke-width="2.5"/><path d="M${x - 5} ${y} a5 5 0 0 1 8 -3" fill="none" stroke="#B07A45" stroke-width="2"/>`,
        )
        .join(''),
  },
  gorroEquipoHemi: {
    capa: 'cabeza',
    svg: () =>
      `<path d="M58 72 Q116 0 174 72 Z" fill="#fff" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/>` +
      [
        [86, 52],
        [116, 34],
        [146, 52],
        [104, 58],
        [130, 58],
      ]
        .map(([x, y], i) =>
          i % 2
            ? `<path d="M${x} ${y + 3} l-4 -4 a2.5 2.5 0 0 1 4 -3 a2.5 2.5 0 0 1 4 3 Z" fill="#E11D48"/>`
            : `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="#E0261F" stroke="#B81A17" stroke-width="1.5"/>`,
        )
        .join('') +
      `<path d="M58 72 Q116 56 174 72 L172 82 Q116 66 60 82 Z" fill="#E11D48" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><circle cx="116" cy="16" r="7" fill="#E11D48" stroke="${LINEA}" stroke-width="2.5"/>`,
  },
  chulloAndino: {
    capa: 'cabeza',
    svg: () =>
      `<path d="M56 80 Q116 0 176 80 Z" fill="#B91C1C" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<path d="M62 70 Q116 34 170 70" fill="none" stroke="#F5C542" stroke-width="6"/><path d="M74 54 Q116 24 158 54" fill="none" stroke="#22c55e" stroke-width="5"/>` +
      [76, 92, 108, 124, 140, 156]
        .map((x) => `<path d="M${x} 66 l5 -5 l5 5 l-5 5 Z" fill="#2563eb"/>`)
        .join('') +
      `<path d="M58 78 L50 108 L68 82 Z M174 78 L182 108 L164 82 Z" fill="#B91C1C" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><path d="M50 108 v12 M182 108 v12" stroke="#F5C542" stroke-width="3"/><circle cx="50" cy="123" r="4" fill="#F5C542"/><circle cx="182" cy="123" r="4" fill="#F5C542"/><circle cx="116" cy="14" r="8" fill="#F5C542" stroke="${LINEA}" stroke-width="2.5"/>`,
  },
  mohicanoElectrico: {
    capa: 'cabeza',
    svg: () =>
      `<path d="M92 48 L96 16 L106 38 L112 4 L120 36 L128 8 L134 40 L142 20 L140 50 Z" fill="#3b82f6" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><path d="M84 18 l-6 4 4 2 -6 5 M150 10 l6 4 -4 2 6 5" fill="none" stroke="#FACC15" stroke-width="2.5" stroke-linejoin="round"/>`,
  },
  espejoFrontalOtorrino: {
    capa: 'cabeza',
    svg: () =>
      `<path d="M52 84 Q116 28 180 84" fill="none" stroke="#475569" stroke-width="6"/><circle cx="116" cy="44" r="16" fill="#E5E7EB" stroke="#475569" stroke-width="3.5"/><circle cx="116" cy="44" r="3.5" fill="#475569"/><path d="M106 36 Q110 32 116 31" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  },
  sombreroMagoNota: {
    capa: 'cabeza',
    variante: (c) => (c.animo === 'celebrando' ? 'veinte' : 'normal'),
    svg: (c, v) =>
      `<rect x="84" y="2" width="64" height="48" rx="5" fill="#111" stroke="${LINEA}" stroke-width="3"/><rect x="84" y="36" width="64" height="9" fill="#B91C1C"/><ellipse cx="116" cy="50" rx="46" ry="9" fill="#111" stroke="${LINEA}" stroke-width="3"/>` +
      (v === 'veinte'
        ? `<g transform="rotate(12 192 26)"><rect x="172" y="12" width="40" height="28" rx="6" fill="#F5C542" stroke="#A87400" stroke-width="2.5"/>${T(192, 33, '20', 18, '#7a5600')}</g>`
        : ''),
  },
  birrete: {
    capa: 'cabeza',
    svg: () =>
      `<path d="M96 48 V60 Q116 68 136 60 V48" fill="#111827" stroke="${LINEA}" stroke-width="2.5"/><path d="M116 26 L72 42 L116 58 L160 42 Z" fill="#1f2937" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><path d="M160 42 L164 66" stroke="#F5C542" stroke-width="3"/><circle cx="164" cy="68" r="4" fill="#F5C542"/>`,
  },
  corona: {
    capa: 'cabeza',
    svg: () =>
      `<path d="M88 46 L92 18 L106 34 L116 10 L126 34 L140 18 L144 46 Z" fill="#F5C542" stroke="#A87400" stroke-width="3" stroke-linejoin="round"/><ellipse cx="116" cy="35" rx="6" ry="4.5" fill="#E0261F" stroke="#7A1014" stroke-width="1.5"/><ellipse cx="116" cy="35" rx="2.5" ry="1.8" fill="#B81A17"/>`,
  },
  // ----- Ojos -----
  lentesRatonBiblioteca: {
    capa: 'ojos',
    svg: () =>
      `<circle cx="99" cy="101" r="21" fill="none" stroke="#111" stroke-width="2.8"/><circle cx="138" cy="101" r="21" fill="none" stroke="#111" stroke-width="2.8"/><path d="M78 98 L62 92 M159 98 L175 92" stroke="#111" stroke-width="2.6" stroke-linecap="round"/>`,
  },
  lentesMeFueBien: {
    capa: 'ojos',
    svg: () =>
      `<path d="M78 92 H120 Q122 118 100 120 Q78 118 78 92 Z M117 92 H159 Q159 118 137 120 Q115 118 117 92 Z" fill="#1f2937" fill-opacity=".9" stroke="#C9A227" stroke-width="3.5" stroke-linejoin="round"/><path d="M118 94 H120" stroke="#C9A227" stroke-width="3"/><path d="M84 98 L94 96" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/><path d="M78 94 L62 90 M159 94 L175 90" stroke="#C9A227" stroke-width="3" stroke-linecap="round"/>`,
  },
  lupasCirujano: {
    capa: 'ojos',
    svg: () =>
      `<circle cx="99" cy="101" r="21" fill="rgba(255,255,255,.15)" stroke="#111" stroke-width="4"/><circle cx="138" cy="101" r="21" fill="rgba(255,255,255,.15)" stroke="#111" stroke-width="4"/><circle cx="99" cy="103" r="10" fill="#cbd5e1" fill-opacity=".85" stroke="#334155" stroke-width="3"/><circle cx="138" cy="103" r="10" fill="#cbd5e1" fill-opacity=".85" stroke="#334155" stroke-width="3"/><path d="M78 98 L62 92 M159 98 L175 92" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M80 78 Q118 64 156 78" fill="none" stroke="#334155" stroke-width="4"/><circle cx="118" cy="72" r="6" fill="#FDE68A" stroke="#334155" stroke-width="2.5"/>`,
  },
  lentesEsp: {
    capa: 'ojos',
    svg: () =>
      `<circle cx="99" cy="101" r="21.5" fill="rgba(255,255,255,.18)" stroke="#C9A227" stroke-width="4.5"/><circle cx="138" cy="101" r="21.5" fill="rgba(255,255,255,.18)" stroke="#C9A227" stroke-width="4.5"/><path d="M78 98 L62 92 M159 98 L175 92" stroke="#C9A227" stroke-width="4" stroke-linecap="round"/><path d="M62 92 Q56 130 76 152 M175 92 Q181 130 160 152" fill="none" stroke="#C9A227" stroke-width="1.8" stroke-dasharray="2 2"/>`,
  },
  // ----- Cara -----
  mascarillaTurno: {
    capa: 'cara',
    tapaBoca: true,
    svg: () =>
      `<path d="M94 122 H146 Q147 156 120 161 Q93 156 94 122 Z" fill="#bae6fd" stroke="#38bdf8" stroke-width="2.5"/><path d="M98 132 H142 M98 141 H142 M100 150 H140" stroke="#7dd3fc" stroke-width="2"/><path d="M94 126 L70 112 M146 126 L170 112" stroke="#38bdf8" stroke-width="2.5"/>`,
  },
  bigoteDoctorCabecera: {
    capa: 'cara',
    svg: () =>
      `<path d="M98 124 Q108 114 120 121 Q132 114 142 124 Q132 129 120 125 Q108 129 98 124 Z" fill="#111" stroke="${LINEA}" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  bigoteProfeFisiologia: {
    capa: 'cara',
    svg: () =>
      `<path d="M104 124 Q112 116 120 121 Q128 116 136 124 Q128 128 120 125 Q112 128 104 124 Z" fill="#3b2a1a"/><path d="M106 123 Q96 126 92 120 Q90 114 96 115" fill="none" stroke="#3b2a1a" stroke-width="3.5" stroke-linecap="round"/><path d="M134 123 Q144 126 148 120 Q150 114 144 115" fill="none" stroke="#3b2a1a" stroke-width="3.5" stroke-linecap="round"/>`,
  },
  barbaJefeServicio: {
    capa: 'cara',
    svg: () =>
      `<path d="M94 128 Q94 176 120 180 Q146 176 146 128 Q142 152 120 158 Q98 152 94 128 Z" fill="#CBD5E1" stroke="#94a3b8" stroke-width="2.5" stroke-linejoin="round"/><path d="M100 124 Q110 116 120 121 Q130 116 140 124 Q130 128 120 125 Q110 128 100 124 Z" fill="#CBD5E1" stroke="#94a3b8" stroke-width="1.5"/>`,
  },
  // ----- Cuello -----
  corbataCasoClinico: {
    capa: 'cuello',
    svg: () =>
      `<path d="M110 152 H126 L122 162 H114 Z" fill="#1e3a8a" stroke="${LINEA}" stroke-width="2.5" stroke-linejoin="round"/><path d="M114 162 H122 L128 194 L118 204 L108 194 Z" fill="#1e3a8a" stroke="${LINEA}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="117" cy="174" r="1.6" fill="#fff"/><circle cx="120" cy="186" r="1.6" fill="#fff"/><circle cx="115" cy="194" r="1.6" fill="#fff"/>`,
  },
  estetoscopioArcoiris: {
    capa: 'cuello',
    variante: (c) => (ESTETO_COLORES[c.color] ? c.color : 'rosado'),
    svg: (c, v) => estetoscopioSVG(ESTETO_COLORES[v], '#F5C542'),
  },
  estetoscopio: { capa: 'cuello', svg: () => estetoscopioSVG('#334155') },
  fotocheck: {
    capa: 'cuello',
    svg: (c) =>
      `<path d="M96 152 L113 176 M140 152 L123 176" stroke="#0b6f78" stroke-width="2.5" stroke-linecap="round"/><rect x="105" y="174" width="26" height="29" rx="3" fill="#fff" stroke="${LINEA}" stroke-width="2.5"/><rect x="105" y="174" width="26" height="7" rx="2" fill="#0b6f78"/><circle cx="118" cy="188" r="5" fill="#E0261F" stroke="${LINEA}" stroke-width="1.5"/><path d="M110 197 H126" stroke="#94a3b8" stroke-width="2"/>`,
  },
  bandana: {
    capa: 'cuello',
    svg: () =>
      `<path d="M86 150 Q118 164 150 150 L118 190 Z" fill="#7dd3fc" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><circle cx="110" cy="162" r="3" fill="#fff" stroke="#4B8FC7" stroke-width="1.2"/><circle cx="124" cy="168" r="4" fill="#fff" stroke="#4B8FC7" stroke-width="1.2"/><circle cx="118" cy="178" r="2.5" fill="#fff" stroke="#4B8FC7" stroke-width="1.2"/>`,
  },
  medallaPlata: { capa: 'cuello', svg: () => medallaSVG('#D5DBE2', '#7B8794', '#64748b') },
  medallaOro: { capa: 'cuello', svg: () => medallaSVG('#F5C542', '#A87400', '#E11D48') },
  // ----- Cuerpo -----
  bataInterno: {
    capa: 'cuerpo',
    svg: () =>
      bataCorta() +
      solapas() +
      bolsillo() +
      T(84, 180, 'Hemi', 7.5, '#0b6f78', 'transform="rotate(8 84 180)"'),
  },
  bataLarga: {
    capa: 'cuerpo',
    svg: () =>
      `<path d="M52 146 Q116 166 180 146 Q188 182 176 207 Q116 220 56 207 Q44 182 52 146 Z" fill="#fff" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/>` +
      solapas() +
      bolsillo() +
      T(80, 186, 'Dr. Hemi', 8.5, '#1d4ed8', 'transform="rotate(8 80 186)"'),
  },
  amboInterno: {
    capa: 'cuerpo',
    svg: () =>
      bataCorta('#3b82f6') +
      solapas('#1d4ed8') +
      `<rect x="141" y="168" width="15" height="11" rx="2" fill="#2563eb" stroke="#1d4ed8" stroke-width="2"/><path d="M145 166 V172 M149 165 V172 M153 166 V172" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  },
  pijamaPostGuardia: {
    capa: 'cuerpo',
    svg: (c) =>
      `<clipPath id="pij${c.k}"><path d="M54 148 Q116 166 178 148 Q183 172 168 188 Q116 204 64 188 Q49 172 54 148 Z"/></clipPath>` +
      bataCorta('#fca5a5') +
      `<g clip-path="url(#pij${c.k})" stroke="#ef4444" stroke-width="2.5" opacity=".7">${[60, 76, 92, 108, 124, 140, 156, 172].map((x) => `<path d="M${x} 140 V210"/>`).join('')}${[156, 170, 184, 198].map((y) => `<path d="M40 ${y} H190"/>`).join('')}</g>` +
      `<path d="M54 148 Q116 166 178 148 Q183 172 168 188 Q116 204 64 188 Q49 172 54 148 Z" fill="none" stroke="${LINEA}" stroke-width="3.5"/>`,
  },
  chalecoAmbulancia: {
    capa: 'cuerpo',
    svg: () =>
      bataCorta('#f97316') +
      `<path d="M56 166 Q116 184 176 166 M60 180 Q116 198 172 180" fill="none" stroke="#e5e7eb" stroke-width="5"/><path d="M112 156 h8 v6 h6 v8 h-6 v6 h-8 v-6 h-6 v-8 h6 Z" fill="#fff" stroke="#dc2626" stroke-width="1.5"/>`,
  },
  capaSuperOxigenado: {
    capa: 'capa',
    svg: () =>
      `<path d="M58 70 Q28 150 38 216 Q116 230 194 216 Q204 150 174 70 Z" fill="#38bdf8" stroke="${LINEA}" stroke-width="3.5"/><circle cx="58" cy="78" r="6" fill="#F5C542" stroke="${LINEA}" stroke-width="2"/><circle cx="174" cy="78" r="6" fill="#F5C542" stroke="${LINEA}" stroke-width="2"/><circle cx="44" cy="190" r="12" fill="#fff" stroke="#4B8FC7" stroke-width="2.5"/>${T(44, 194, 'O₂', 10, '#2E6EA6')}`,
  },
  capa: {
    capa: 'capa',
    svg: () =>
      `<path d="M58 70 Q28 150 38 216 Q116 230 194 216 Q204 150 174 70 Z" fill="#7f1d1d" stroke="${LINEA}" stroke-width="3.5"/><path d="M42 210 Q116 224 190 210" fill="none" stroke="#F5C542" stroke-width="3" stroke-dasharray="6 4"/>${T(190, 196, '120', 12, '#F5C542')}`,
  },
  // ----- Pies -----
  zapatillasPasarVisita: { capa: 'pies', svg: zapatilla('#fff', '#cbd5e1') },
  zuecosQuirofano: {
    capa: 'pies',
    svg: (c) =>
      c.zapatos
        .map(
          ([x, y, ang]) =>
            `<g transform="rotate(${ang} ${x} ${y})"><path d="M${x - 14} ${y + 5} Q${x - 14} ${y - 9} ${x} ${y - 9} Q${x + 15} ${y - 8} ${x + 15} ${y + 5} Z" fill="#22c55e" stroke="${LINEA}" stroke-width="3"/><circle cx="${x - 4}" cy="${y - 2}" r="1.6" fill="#14532d"/><circle cx="${x + 3}" cy="${y - 3}" r="1.6" fill="#14532d"/><circle cx="${x + 9}" cy="${y - 1}" r="2.6" fill="#E0261F" stroke="${LINEA}" stroke-width="1"/></g>`,
        )
        .join(''),
  },
  zapatillasRacha: {
    capa: 'pies',
    variante: (c) => 'r' + Math.min(Math.max(c.racha || 0, 0), 7),
    svg: (c, v) => zapatilla('#1f2937', RACHA_COLORES[+v.slice(1)], '#e5e7eb')(c),
  },
  // ----- Mano (en la mano derecha) -----
  cafeGuardia: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        0,
        -16,
        `<path d="M-8 -12 H8 L6 12 H-6 Z" fill="#fff" stroke="${LINEA}" stroke-width="2.5" stroke-linejoin="round"/><rect x="-7.5" y="-2" width="15" height="7" fill="#92400e"/><rect x="-9.5" y="-16" width="19" height="5" rx="2" fill="#78350f" stroke="${LINEA}" stroke-width="2"/><path d="M-3 -20 q-3 -5 0 -10 M3 -20 q-3 -5 0 -10" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>`,
      ),
  },
  libro3Kilos: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        4,
        -14,
        `<rect x="-14" y="-18" width="28" height="34" rx="3" fill="#7c2d12" stroke="${LINEA}" stroke-width="2.5"/><rect x="-10" y="-14" width="20" height="10" fill="#F5C542"/><path d="M14 -16 V14" stroke="#fef3c7" stroke-width="3"/>`,
      ),
  },
  jeringaB12: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        0,
        -10,
        `<g transform="rotate(-35)"><rect x="-6" y="-26" width="12" height="34" rx="2" fill="#e0f2fe" stroke="${LINEA}" stroke-width="2.5"/><rect x="-5" y="-12" width="10" height="18" fill="#ef4444" opacity=".85"/><path d="M0 -26 V-36 M-6 -36 H6" stroke="${LINEA}" stroke-width="3" stroke-linecap="round"/><path d="M0 8 V22" stroke="#64748b" stroke-width="2"/>${T(0, -16, 'B12', 6, '#0b6f78')}</g>`,
      ),
  },
  desfibriladorRachas: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        2,
        -12,
        `<rect x="-10" y="-14" width="20" height="16" rx="4" fill="#f59e0b" stroke="${LINEA}" stroke-width="2.5"/><rect x="-4" y="2" width="8" height="10" fill="#374151"/><path d="M-14 -20 l6 4 -4 2 6 5 M14 -20 l-6 4 4 2 -6 5" fill="none" stroke="#FACC15" stroke-width="2.2" stroke-linejoin="round"/>`,
      ),
  },
  libreta: {
    capa: 'mano',
    svg: (c) =>
      enMano(
        c,
        4,
        -12,
        `<rect x="-10" y="-14" width="20" height="26" rx="2" fill="#F5C542" stroke="${LINEA}" stroke-width="2.5"/><path d="M-6 -14 V12" stroke="${LINEA}" stroke-width="1.5" stroke-dasharray="2 3"/><path d="M12 -16 L4 10" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round"/>`,
      ),
  },
  // ----- Efecto -----
  aura: {
    capa: 'efecto',
    svg: () =>
      `<circle cx="116" cy="112" r="96" fill="#B3141B" opacity=".08"/><circle cx="116" cy="112" r="96" fill="none" stroke="#7A1014" stroke-width="2.5" stroke-dasharray="3 9" opacity=".6"/>` +
      [
        [22, 70],
        [210, 150],
        [30, 170],
        [200, 26],
        [118, 8],
        [16, 120],
      ]
        .map(
          ([x, y]) =>
            `<path d="M${x} ${y - 6} L${x + 5} ${y - 3} L${x + 5} ${y + 3} L${x} ${y + 6} L${x - 5} ${y + 3} L${x - 5} ${y - 3} Z" fill="#6B5B57" stroke="${LINEA}" stroke-width="1.5"/>`,
        )
        .join(''),
  },
};

// ---------- Efectos del ánimo ----------
const EFECTOS = {
  vapor: () =>
    `<path d="M40 40 Q34 30 44 26 Q48 16 58 22 Q68 18 68 30 Q76 36 66 42 Q58 48 50 42 Q42 46 40 40 Z" fill="#fff" stroke="${LINEA}" stroke-width="2.5"/>`,
  confeti: () =>
    [
      [30, 26, '#F5C542', 20],
      [64, 12, '#38bdf8', -30],
      [172, 14, '#E11D48', 40],
      [210, 30, '#22c55e', -15],
      [14, 90, '#a855f7', 30],
      [222, 120, '#F5C542', -40],
      [96, 4, '#22c55e', 10],
      [146, 4, '#a855f7', -20],
    ]
      .map(
        ([x, y, c, a]) =>
          `<rect x="${x}" y="${y}" width="9" height="5" rx="1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`,
      )
      .join(''),
  estrellas: () =>
    `<path d="M60 26 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1 Z" fill="#7dd3fc" stroke="${LINEA}" stroke-width="1.5"/><path d="M172 22 l2.5 5 5 .8 -3.6 3.4 .9 5 -4.8 -2.6 -4.6 2.6 .8 -5 -3.6 -3.4 5 -.8 Z" fill="#7dd3fc" stroke="${LINEA}" stroke-width="1.5"/><path d="M106 14 m-1 0 a1.5 1.5 0 1 1 3 0 a4 4 0 1 1 -8 0 a6.5 6.5 0 1 1 13 0" fill="none" stroke="#64748b" stroke-width="2"/><path d="M140 30 m-1 0 a1.5 1.5 0 1 1 3 0 a4 4 0 1 1 -8 0" fill="none" stroke="#64748b" stroke-width="2"/>`,
  zzz: () =>
    `<text x="170" y="40" font-size="16" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="#64748b">z</text><text x="182" y="28" font-size="20" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="#64748b">Z</text>`,
  sudor: () =>
    `<path d="M160 74 Q166 84 162 90 Q156 92 155 86 Q155 80 160 74 Z" fill="#9BD3F5" stroke="#2E6EA6" stroke-width="2"/>`,
};

function hemi({
  etapa = 0,
  salud = 'normal',
  animo = 'feliz',
  equip = [],
  extra = [],
  ctx = {},
  cls = '',
  nombre = S.name,
} = {}) {
  const k = ++hemiSerie;
  const p = PIEL[salud] || PIEL.normal;
  const a = ANIMOS[animo] || ANIMOS.feliz;
  const brazos = BRAZOS[a.brazos];
  const piernas = PIERNAS[a.piernas || 'quieto'];
  const puesto = [...new Set([...equip, ...extra])].filter((id) => DIBUJO_ACC[id]);
  const c = {
    animo,
    salud,
    etapa,
    k,
    mano: brazos.manos[1],
    zapatos: piernas.zapatos,
    racha: 0,
    hora: 12,
    color: 'rosado',
    ...ctx,
  };
  const capa = (nombre) =>
    puesto
      .filter((id) => DIBUJO_ACC[id].capa === nombre)
      .map((id) => {
        const d = DIBUJO_ACC[id],
          v = d.variante ? d.variante(c) : '';
        return `<g data-accesorio="${id}"${v ? ` data-variante="${v}"` : ''}>${d.svg(c, v)}</g>`;
      })
      .join('');
  const tipos = TIPOS_BURBUJA[salud] || TIPOS_BURBUJA.normal;

  let s = `<svg class="mascot ${cls}" viewBox="0 0 240 240" role="img" aria-label="${esc(nombre)}: ${animo.replace('_', ' ')}" data-animo="${animo}" data-salud="${salud}" data-etapa="${etapa}" data-equip="${puesto.join(' ')}">`;
  s += `<ellipse cx="118" cy="224" rx="62" ry="7" fill="rgba(0,0,0,.16)"/>`;
  s += capa('efecto') + capa('capa');
  // Mochila (detrás del cuerpo) y burbujas
  s += `<path d="M160 82 Q212 70 220 124 Q224 174 184 186 Q166 146 160 82 Z" fill="#7A3B35" stroke="${LINEA}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M166 86 Q208 76 216 110 Q194 120 170 110 Z" fill="#5A2830" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M190 150 Q200 156 210 150" fill="none" stroke="#5A2830" stroke-width="3" stroke-linecap="round"/>`;
  s += BURBUJAS.map((b, i) => burbuja(b, tipos[i])).join('');
  if (salud === 'hierro')
    s += `<path d="M229 104 l6 3.5 v7 l-6 3.5 -6 -3.5 v-7 Z" fill="#6B5B57" stroke="${LINEA}" stroke-width="2"/><text x="229" y="113.5" text-anchor="middle" font-size="6.5" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="#fff">Fe</text>`;
  // Piernas y calzado (el de la tienda reemplaza a los zapatos)
  s += piernas.d.map((d) => tubo(d, p.cuerpo)).join('');
  const pies = capa('pies');
  s += pies || piernas.zapatos.map((z) => zapato(...z)).join('');
  // Cuerpo bicóncavo
  s += `<circle cx="116" cy="112" r="74" fill="${p.cuerpo}" stroke="${LINEA}" stroke-width="5"/>`;
  s += `<circle cx="118" cy="116" r="47" fill="${p.sombra}"/><circle cx="120.5" cy="119.5" r="43" fill="${p.cuerpo}"/>`;
  s += `<path d="M154 136 A43 43 0 0 1 104 160" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>`;
  s += `<ellipse cx="72" cy="66" rx="17" ry="7" fill="#fff" opacity=".7" transform="rotate(-38 72 66)"/><circle cx="93" cy="49" r="3.5" fill="#fff" opacity=".7"/>`;
  s += `<path d="M178 90 Q185 106 183 122" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`;
  if (salud === 'hierro')
    s += [
      [66, 122],
      [80, 156],
      [152, 56],
      [170, 150],
      [142, 176],
      [60, 94],
      [178, 104],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#3B2420" opacity=".85"/>`)
      .join('');
  // Ropa (espacio "cuerpo") y ojeras del residente
  s += capa('cuerpo');
  if (etapa === 3)
    s += `<path d="M88 124 Q99 129 110 124 M127 124 Q138 129 149 124" fill="none" stroke="${p.sombra}" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>`;
  // Cara
  s += ojos(a.ojos, p, k);
  s += puesto.some((id) => DIBUJO_ACC[id].tapaBoca) ? '' : boca(a.boca);
  s += capa('cara') + capa('cuello');
  // Correa de la mochila, objeto en la mano y brazos
  s += `<path d="M170 94 Q158 124 188 150" fill="none" stroke="${LINEA}" stroke-width="8.5" stroke-linecap="round"/><path d="M170 94 Q158 124 188 150" fill="none" stroke="#5A2830" stroke-width="4" stroke-linecap="round"/>`;
  s += brazos.d.map((d) => tubo(d, p.cuerpo)).join('');
  s += capa('mano');
  s += brazos.manos.map(([x, y, ang, tipo]) => mano(x, y, ang, p.cuerpo, tipo)).join('');
  // Ojos y cabeza, y efectos del ánimo
  s += capa('ojos') + capa('cabeza');
  if (a.extra) s += EFECTOS[a.extra]();
  return s + '</svg>';
}
