// Plaqui, la plaqueta que acompaña a Hemi (accesorio `plaqui`, espacio Acompañante). Va dibujada en los píxeles de las
// láminas de Jorge (docs/hemi/referencias/plaqui/, 1024 × 1024) y se achica al ponerla junto a Hemi. Se mueve con el CSS
// (.plaqui-*). El contorno sale de docs/hemi/recorte/plaqui.py.
const PLAQUI_PUNTOS = [
  [605, 177],
  [568, 209],
  [538, 249],
  [507, 289],
  [469, 314],
  [429, 299],
  [389, 278],
  [349, 261],
  [317, 275],
  [325, 315],
  [340, 355],
  [352, 395],
  [331, 430],
  [291, 446],
  [251, 462],
  [227, 495],
  [266, 520],
  [306, 535],
  [346, 558],
  [349, 598],
  [337, 638],
  [330, 678],
  [358, 699],
  [398, 686],
  [438, 668],
  [477, 661],
  [514, 695],
  [547, 735],
  [587, 743],
  [602, 703],
  [609, 663],
  [632, 627],
  [672, 627],
  [712, 630],
  [752, 627],
  [753, 589],
  [720, 549],
  [693, 509],
  [711, 469],
  [751, 431],
  [785, 391],
  [762, 365],
  [722, 366],
  [682, 370],
  [642, 366],
  [628, 328],
  [627, 288],
  [628, 248],
  [627, 208],
];
const PLAQUI_LINEA = '#5C2868';
const PLAQUI_ESCALA = 0.101; // la de la lámina con Hemi
const PLAQUI_PIES = [512, 893];

const plaquiD = curvaSuave(PLAQUI_PUNTOS);
const extremidadPlaqui = (d) => trazo(d, PLAQUI_LINEA, 45) + trazo(d, '#D4ABE3', 27);
const manoPlaqui = (x, y, ang, espejo) =>
  `<g transform="translate(${x} ${y}) rotate(${ang})${espejo ? ' scale(-1 1)' : ''}"><path d="M-26 -14 C-34 12 -26 36 2 36 C26 34 34 8 32 -12 Z" fill="#fff" stroke="${PLAQUI_LINEA}" stroke-width="10" stroke-linejoin="round"/>` +
  `<path d="M-26 -12 C-40 -20 -34 -36 -20 -32 L-8 -20" fill="#fff" stroke="${PLAQUI_LINEA}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="M-14 -34 Q14 -44 34 -26 L30 -8 Q8 -22 -14 -20 Z" fill="#fff" stroke="${PLAQUI_LINEA}" stroke-width="10" stroke-linejoin="round"/></g>`;
// Los brazos que cuelgan salen de detrás del cuerpo; el CSS los gira desde el hombro (PLAQUI_HOMBROS, en el css)
const brazoPlaqui = {
  i: () => extremidadPlaqui('M400 500 Q290 540 249 660') + manoPlaqui(236, 690, 12, true),
  d: () => extremidadPlaqui('M640 500 Q745 560 778 660') + manoPlaqui(789, 690, -12, false),
};
const zapatoPlaqui = (x, espejo) =>
  `<g transform="translate(${x} 866)${espejo ? ' scale(-1 1)' : ''}"><path d="M-38 2 C-36 -26 28 -32 36 -8 C40 4 44 16 34 20 Q0 26 -32 20 Q-40 16 -38 2 Z" fill="#6E3380" stroke="${PLAQUI_LINEA}" stroke-width="18" stroke-linejoin="round"/>` +
  '<ellipse cx="-10" cy="-8" rx="14" ry="7" fill="#975BBC" transform="rotate(-12 -10 -8)"/></g>';
const piernaPlaqui = (lado) =>
  lado === 'i'
    ? extremidadPlaqui('M456 650 L443 846') + zapatoPlaqui(429, false)
    : extremidadPlaqui('M574 690 L582 846') + zapatoPlaqui(595, true);

const ojoPlaqui = (x, y, rx, ry) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#36141C"/><circle cx="${x - 8}" cy="${y - 12}" r="10.5" fill="#fff"/><circle cx="${x + 9}" cy="${y + 9}" r="4.6" fill="#fff"/>`;
const mejillas = (y) =>
  [406, 618]
    .map((x) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="20" fill="#F48E9B" fill-opacity=".85"/>`)
    .join('');
const bocaAbierta = (id, d, lengua) =>
  `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#5B1B27"/><ellipse cx="512" cy="${lengua}" rx="30" ry="16" fill="#E5839A" clip-path="url(#${id})"/>${trazo(d, '#36141C', 11)}`;
const CARAS_PLAQUI = {
  feliz: (k) =>
    mejillas(514) +
    `<g class="plaqui-ojos">${ojoPlaqui(440, 470, 27, 31) + ojoPlaqui(584, 470, 27, 31)}</g>` +
    bocaAbierta(
      `pb${k}`,
      'M462 502 Q512 514 562 502 C561 536 540 550 512 550 C484 550 463 536 462 502 Z',
      549,
    ),
  risa: (k) =>
    mejillas(514) +
    trazo('M408 484 Q440 446 474 484 M550 484 Q584 446 618 484', '#36141C', 17) +
    bocaAbierta(
      `pb${k}`,
      'M448 506 Q512 520 576 506 C574 548 546 566 512 566 C478 566 450 548 448 506 Z',
      562,
    ),
  preocupada: (k) =>
    mejillas(520) +
    trazo('M446 450 Q474 450 494 430 M572 430 Q592 450 620 450', PLAQUI_LINEA, 11) +
    ojoPlaqui(474, 486, 24, 28) +
    ojoPlaqui(590, 486, 24, 28) +
    bocaAbierta(`pb${k}`, 'M494 552 C500 510 566 510 572 552 Q533 534 494 552 Z', 553),
  // de lado: la cara corrida hacia quien abraza
  tierna: () =>
    '<ellipse cx="552" cy="522" rx="34" ry="20" fill="#F48E9B" fill-opacity=".85"/><ellipse cx="690" cy="518" rx="20" ry="16" fill="#F48E9B" fill-opacity=".85"/>' +
    trazo('M546 428 Q580 422 608 405 M652 408 L696 430', PLAQUI_LINEA, 12) +
    ojoPlaqui(584, 470, 31, 36) +
    ojoPlaqui(676, 470, 23, 33) +
    trazo('M610 524 Q640 550 666 522', '#36141C', 11),
};
const curita = (transform) =>
  `<g transform="${transform}"><rect x="-117" y="-45" width="234" height="90" rx="45" fill="#F0B480" stroke="${PLAQUI_LINEA}" stroke-width="13"/>` +
  trazo('M-84 -27 H-38', '#F9D8B8', 9) +
  [-88, -64, 64, 88]
    .flatMap((x) => [-14, 15].map((y) => `<circle cx="${x}" cy="${y}" r="6" fill="#C17C4B"/>`))
    .join('') +
  `<rect x="-38" y="-41" width="76" height="82" rx="14" fill="#FFF7EE" stroke="${PLAQUI_LINEA}" stroke-width="9"/>` +
  `<path d="M0 22 C-30 2 -22 -22 -8 -20 Q0 -18 0 -9 Q0 -18 8 -20 C22 -22 30 2 0 22 Z" fill="#F397A8" stroke="${PLAQUI_LINEA}" stroke-width="6" stroke-linejoin="round"/></g>`;

function cuerpoPlaqui(k, cara) {
  const luz = (cx, cy, rx, ry, giro, o) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity="${o}" transform="rotate(${giro} ${cx} ${cy})"/>`;
  return (
    `<radialGradient id="pg${k}" gradientUnits="userSpaceOnUse" cx="440" cy="345" r="430"><stop offset="0" stop-color="#F3E3FA"/><stop offset=".28" stop-color="#E0BDEC"/><stop offset=".6" stop-color="#D2A8E1"/><stop offset="1" stop-color="#B27ECB"/></radialGradient>` +
    `<linearGradient id="ps${k}" gradientUnits="userSpaceOnUse" x1="380" y1="300" x2="690" y2="720"><stop offset="0" stop-color="#CDA2DE"/><stop offset="1" stop-color="#A56DBF"/></linearGradient>` +
    `<clipPath id="pc${k}"><path d="${plaquiD}"/></clipPath>` +
    `<path d="${plaquiD}" fill="url(#ps${k})"/><g clip-path="url(#pc${k})"><path d="${plaquiD}" transform="translate(-27 -27)" fill="url(#pg${k})"/></g>` +
    luz(456, 384, 56, 27, -25, 0.85) +
    luz(588, 396, 20, 11, 20, 0.7) +
    '<circle cx="430" cy="580" r="11" fill="#C08FD4"/><circle cx="427" cy="577" r="3.6" fill="#fff"/><circle cx="582" cy="582" r="15" fill="#B786CD"/><circle cx="578" cy="577" r="5" fill="#fff"/>' +
    trazo(plaquiD, PLAQUI_LINEA, 18) +
    CARAS_PLAQUI[cara](k)
  );
}

// Junto a Hemi, en sus coordenadas: x del centro de los pies
const enPlaqui = (x, svg) =>
  `<g transform="translate(${x} 215) scale(${PLAQUI_ESCALA}) translate(${-PLAQUI_PIES[0]} ${-PLAQUI_PIES[1]})">${svg}</g>`;
const PLAQUI_X = 3;
const palidece = (c) => ['palido', 'blanco'].includes(c.salud);

// estado: calma, saluda, fiesta, curita o sigue (la que corre detrás de Hemi mientras no lo abraza)
function plaquiDePie(c) {
  const estado = c.curita
    ? 'curita'
    : c.fiesta
      ? 'fiesta'
      : palidece(c)
        ? 'sigue'
        : c.plaqui
          ? 'saluda'
          : 'calma';
  const ofrece = estado === 'curita',
    cara = ofrece ? 'preocupada' : estado === 'fiesta' ? 'risa' : estado === 'sigue' ? 'tierna' : 'feliz',
    k = c.k + 'p';
  const alegre = ['fiesta', 'saluda'].includes(estado);
  return (
    `<g class="plaqui plaqui-${estado}${c.curita === 'pone' ? ' plaqui-pone' : ''}${c.plaqui === 'entra' ? ' plaqui-entra' : ''}"><g class="plaqui-lado">` +
    enPlaqui(
      PLAQUI_X,
      (alegre
        ? [
            [126, 212, 50],
            [356, 114, 38],
            [724, 122, 34],
            [892, 206, 50],
          ]
            .map(
              ([x, y, r]) =>
                `<path class="plaqui-estrella" opacity="0" d="M${x} ${y - r} L${x + r * 0.26} ${y - r * 0.26} L${x + r} ${y} L${x + r * 0.26} ${y + r * 0.26} L${x} ${y + r} L${x - r * 0.26} ${y + r * 0.26} L${x - r} ${y} L${x - r * 0.26} ${y - r * 0.26} Z" fill="#FEF08E" stroke="${PLAQUI_LINEA}" stroke-width="12" stroke-linejoin="round"/>`,
            )
            .join('')
        : '') +
        '<g class="plaqui-corre">' +
        '<ellipse class="plaqui-sombra" cx="512" cy="890" rx="150" ry="17" fill="#36141C" fill-opacity=".2"/>' +
        '<g class="plaqui-salto">' +
        ['i', 'd'].map((l) => `<g class="plaqui-pierna-${l}">${piernaPlaqui(l)}</g>`).join('') +
        '<g class="plaqui-cuerpo">' +
        (ofrece
          ? extremidadPlaqui('M690 540 Q760 520 800 536') + manoPlaqui(822, 536, -95, false)
          : ['i', 'd'].map((l) => `<g class="plaqui-brazo-${l}">${brazoPlaqui[l]()}</g>`).join('')) +
        cuerpoPlaqui(k, cara) +
        (ofrece
          ? '<path d="M410 414 C424 440 436 456 436 472 A26 26 0 0 1 384 472 C384 456 398 440 410 414 Z" fill="#7FD3FB" stroke="#5C2868" stroke-width="10" stroke-linejoin="round" class="plaqui-gota"/>' +
            `<g class="curita-mano">${curita('translate(735 572) rotate(-14) scale(.78)')}</g>` +
            extremidadPlaqui('M440 580 Q540 620 628 596') +
            manoPlaqui(650, 590, -95, false)
          : '') +
        '</g></g></g>',
    ) +
    '</g></g>'
  );
}
// Abrazada a la pierna de Hemi: un brazo pasa por detrás (antes de las piernas) y el otro por delante
const abrazoPlaqui = (c, parte) =>
  !palidece(c) || c.curita || c.fiesta
    ? ''
    : `<g class="plaqui-abraza"><g class="plaqui-lado">${enPlaqui(
        68,
        parte === 'atras'
          ? extremidadPlaqui('M700 510 Q800 480 850 520')
          : `${piernaPlaqui('i')}${piernaPlaqui('d')}<g class="plaqui-cuerpo">${cuerpoPlaqui(c.k + 'a', 'tierna')}</g>${extremidadPlaqui('M560 570 Q680 625 800 590')}${manoPlaqui(822, 584, -95, false)}`,
      )}</g></g>`;
// La que se queda pegada en Hemi
const curitaPuesta = (c) =>
  c.curita
    ? `<g class="curita-puesta${c.curita === 'pone' ? ' plaqui-pone' : ''}">${curita(`translate(90 157) rotate(26) scale(0.125)`)}</g>`
    : '';
