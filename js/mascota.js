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

// ---------- Prendas de etapa ----------
function prendasDeEtapa(etapa, p) {
  const bataCorta = `<path d="M54 148 Q116 166 178 148 Q183 172 168 188 Q116 204 64 188 Q49 172 54 148 Z" fill="#fff" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const bataLarga = `<path d="M52 146 Q116 166 180 146 Q188 182 176 207 Q116 220 56 207 Q44 182 52 146 Z" fill="#fff" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const solapas = `<path d="M98 156 L116 184 L134 156" fill="none" stroke="#C8D6D8" stroke-width="3" stroke-linejoin="round"/><rect x="141" y="168" width="15" height="11" rx="2" fill="#E6F0F2" stroke="#C8D6D8" stroke-width="2"/><path d="M146 166 V172" stroke="#0b6f78" stroke-width="2.5" stroke-linecap="round"/>`;
  const esteto = `<path d="M92 150 Q90 186 116 188 Q142 186 140 150" fill="none" stroke="#334155" stroke-width="3.5"/><circle cx="116" cy="191" r="6" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/>`;
  const ojeras = `<path d="M88 124 Q99 129 110 124 M127 124 Q138 129 149 124" fill="none" stroke="${p.sombra}" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>`;
  if (etapa === 1)
    return (
      `<path d="M96 152 L113 176 M140 152 L123 176" stroke="#0b6f78" stroke-width="2.5" stroke-linecap="round"/>` +
      `<rect x="105" y="174" width="26" height="29" rx="3" fill="#fff" stroke="${LINEA}" stroke-width="2.5"/><rect x="105" y="174" width="26" height="7" rx="2" fill="#0b6f78"/>` +
      `<circle cx="118" cy="188" r="5" fill="${p.cuerpo}" stroke="${LINEA}" stroke-width="1.5"/><path d="M110 197 H126" stroke="#94a3b8" stroke-width="2"/>` +
      `<g transform="rotate(-12 50 160)"><rect x="40" y="146" width="20" height="26" rx="2" fill="#F5C542" stroke="${LINEA}" stroke-width="2.5"/><path d="M44 146 V172" stroke="${LINEA}" stroke-width="1.5" stroke-dasharray="2 3"/></g>`
    );
  if (etapa === 2) return bataCorta + solapas;
  if (etapa === 3) return bataCorta + solapas + esteto + ojeras;
  if (etapa === 4)
    return (
      bataLarga +
      solapas +
      esteto +
      `<text x="80" y="186" font-size="8.5" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="#0b6f78" transform="rotate(8 80 186)">Dr. Hemi</text>`
    );
  return '';
}

// ---------- Accesorios ----------
// Cada uno se dibuja en una capa: 'detras' (detrás del cuerpo) o 'delante' (sobre la cara).
const DIBUJO_ACC = {
  capa: {
    capa: 'detras',
    svg: () =>
      `<path d="M58 70 Q28 150 38 216 Q116 230 194 216 Q204 150 174 70 Z" fill="#6D28D9" stroke="${LINEA}" stroke-width="3.5"/><path d="M42 210 Q116 224 190 210" fill="none" stroke="#F5C542" stroke-width="3" stroke-dasharray="6 4"/>`,
  },
  aura: {
    capa: 'detras',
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
  lentes: {
    capa: 'delante',
    svg: () =>
      `<circle cx="99" cy="101" r="21.5" fill="rgba(255,255,255,.18)" stroke="#111827" stroke-width="4.5"/><circle cx="138" cy="101" r="21.5" fill="rgba(255,255,255,.18)" stroke="#111827" stroke-width="4.5"/><path d="M78 98 L62 92 M159 98 L175 92" stroke="#111827" stroke-width="4" stroke-linecap="round"/>`,
  },
  lentesEsp: {
    capa: 'delante',
    svg: () =>
      `<circle cx="99" cy="101" r="21.5" fill="rgba(255,255,255,.18)" stroke="#C9A227" stroke-width="4.5"/><circle cx="138" cy="101" r="21.5" fill="rgba(255,255,255,.18)" stroke="#C9A227" stroke-width="4.5"/><path d="M78 98 L62 92 M159 98 L175 92" stroke="#C9A227" stroke-width="4" stroke-linecap="round"/><path d="M62 92 Q56 130 76 152 M175 92 Q181 130 160 152" fill="none" stroke="#C9A227" stroke-width="1.8" stroke-dasharray="2 2"/>`,
  },
  mascarilla: {
    capa: 'delante',
    svg: () =>
      `<path d="M94 122 H146 Q147 156 120 161 Q93 156 94 122 Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2.5"/><path d="M98 133 H142 M99 143 H141" stroke="#bae6fd" stroke-width="2"/><path d="M94 126 L70 112 M146 126 L170 112" stroke="#7dd3fc" stroke-width="2.5"/>`,
  },
  gorro: {
    capa: 'delante',
    svg: () =>
      `<path d="M56 78 Q116 14 176 78 Q116 62 56 78 Z" fill="#38bdf8" stroke="${LINEA}" stroke-width="3.5" stroke-linejoin="round"/><path d="M70 68 Q116 52 162 68" stroke="#0284c7" stroke-width="2" fill="none" stroke-dasharray="4 4"/>`,
  },
  bandana: {
    capa: 'delante',
    svg: () =>
      `<path d="M50 86 Q116 32 182 86 L177 99 Q116 50 55 99 Z" fill="#4B8FC7" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><text x="116" y="70" text-anchor="middle" font-size="11" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="#fff">O₂</text><path d="M180 92 L196 84 L192 100 Z" fill="#4B8FC7" stroke="${LINEA}" stroke-width="2.5"/>`,
  },
  corona: {
    capa: 'delante',
    svg: () =>
      `<path d="M88 46 L92 18 L106 34 L116 10 L126 34 L140 18 L144 46 Z" fill="#F5C542" stroke="#A87400" stroke-width="3" stroke-linejoin="round"/><circle cx="116" cy="34" r="4" fill="#E11D48"/>`,
  },
  birrete: {
    capa: 'delante',
    svg: () =>
      `<path d="M96 48 V60 Q116 68 136 60 V48" fill="#111827" stroke="${LINEA}" stroke-width="2.5"/><path d="M116 26 L72 42 L116 58 L160 42 Z" fill="#1f2937" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/><path d="M160 42 L164 66" stroke="#F5C542" stroke-width="3"/><circle cx="164" cy="68" r="4" fill="#F5C542"/>`,
  },
  medalla: { capa: 'delante', svg: () => medallaSVG('#F5C542', '#A87400', '#2563eb') },
  medallaPlata: { capa: 'delante', svg: () => medallaSVG('#D5DBE2', '#7B8794', '#64748b') },
  medallaOro: { capa: 'delante', svg: () => medallaSVG('#F5C542', '#A87400', '#E11D48') },
};
function medallaSVG(oro, borde, cinta) {
  return `<path d="M104 150 L116 168 L128 150" fill="none" stroke="${cinta}" stroke-width="5" stroke-linejoin="round"/><circle cx="116" cy="174" r="9.5" fill="${oro}" stroke="${borde}" stroke-width="2.5"/><path d="M116 168.5 L117.8 172.5 L122 172.8 L118.7 175.5 L119.8 179.6 L116 177.3 L112.2 179.6 L113.3 175.5 L110 172.8 L114.2 172.5 Z" fill="${borde}"/>`;
}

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
  prendas = true,
  extra = [],
  cls = '',
  nombre = S.name,
} = {}) {
  const k = ++hemiSerie;
  const p = PIEL[salud] || PIEL.normal;
  const a = ANIMOS[animo] || ANIMOS.feliz;
  const brazos = BRAZOS[a.brazos];
  const piernas = PIERNAS[a.piernas || 'quieto'];
  const puesto = [...equip, ...extra].filter((id) => DIBUJO_ACC[id]);
  const capa = (c) =>
    puesto
      .filter((id) => DIBUJO_ACC[id].capa === c)
      .map((id) => DIBUJO_ACC[id].svg())
      .join('');
  const tipos = TIPOS_BURBUJA[salud] || TIPOS_BURBUJA.normal;

  let s = `<svg class="mascot ${cls}" viewBox="0 0 240 240" role="img" aria-label="${esc(nombre)}: ${animo.replace('_', ' ')}" data-animo="${animo}" data-salud="${salud}" data-etapa="${etapa}" data-equip="${puesto.join(' ')}" data-prendas="${prendas && etapa > 0 ? 1 : 0}">`;
  s += `<ellipse cx="118" cy="224" rx="62" ry="7" fill="rgba(0,0,0,.16)"/>`;
  s += capa('detras');
  // Mochila (detrás del cuerpo) y burbujas
  s += `<path d="M160 82 Q212 70 220 124 Q224 174 184 186 Q166 146 160 82 Z" fill="#7A3B35" stroke="${LINEA}" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M166 86 Q208 76 216 110 Q194 120 170 110 Z" fill="#5A2830" stroke="${LINEA}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M190 150 Q200 156 210 150" fill="none" stroke="#5A2830" stroke-width="3" stroke-linecap="round"/>`;
  s += BURBUJAS.map((b, i) => burbuja(b, tipos[i])).join('');
  if (salud === 'hierro')
    s += `<path d="M229 104 l6 3.5 v7 l-6 3.5 -6 -3.5 v-7 Z" fill="#6B5B57" stroke="${LINEA}" stroke-width="2"/><text x="229" y="113.5" text-anchor="middle" font-size="6.5" font-weight="900" font-family="Nunito,system-ui,sans-serif" fill="#fff">Fe</text>`;
  // Piernas y zapatos
  s += piernas.d.map((d) => tubo(d, p.cuerpo)).join('') + piernas.zapatos.map((z) => zapato(...z)).join('');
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
  // Prendas de la etapa (ropa, nunca color)
  if (prendas) s += prendasDeEtapa(etapa, p);
  // Cara
  s += ojos(a.ojos, p, k);
  s += puesto.includes('mascarilla') ? '' : boca(a.boca);
  // Correa de la mochila y brazos
  s += `<path d="M170 94 Q158 124 188 150" fill="none" stroke="${LINEA}" stroke-width="8.5" stroke-linecap="round"/><path d="M170 94 Q158 124 188 150" fill="none" stroke="#5A2830" stroke-width="4" stroke-linecap="round"/>`;
  s += brazos.d.map((d) => tubo(d, p.cuerpo)).join('');
  s += brazos.manos.map(([x, y, ang, tipo]) => mano(x, y, ang, p.cuerpo, tipo)).join('');
  // Accesorios y efectos
  s += capa('delante');
  if (a.extra) s += EFECTOS[a.extra]();
  return s + '</svg>';
}
