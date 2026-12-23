// Ayudantes para mirar a Hemi por píxeles (peinados, medalla, cara de mewing): qué tapa un accesorio y de qué
// color queda cada punto.
'use strict';

// OJOS de js/mascota.js, corridos GIRO
const OJOS_PUNTOS = [
  [89, 90],
  [137, 90],
  [89, 79],
  [137, 79],
  [89, 101],
  [137, 101],
];
// Burbujas (BURBUJAS en js/mascota.js), boca y fondo de la mochila
const MOCHILA = [
  [199, 88],
  [185, 65],
  [215, 105],
  [204, 60],
  [184, 46],
  [197, 113],
  [203, 148],
];

// Pone a Hemi solo en la página (sin estilos ni animaciones, 480 px de ancho).
async function pintar(page, svg) {
  await page.setContent(`<body style="margin:0"><div style="width:480px">${svg}</div></body>`);
}
// Id del accesorio que queda encima de cada punto (o '').
async function accesorioEn(page, svg, puntos) {
  await pintar(page, svg);
  return page.evaluate((ps) => {
    const s = document.querySelector('svg');
    return ps.map(([x, y]) => {
      const p = new DOMPoint(x, y).matrixTransform(s.getScreenCTM());
      return document.elementFromPoint(p.x, p.y)?.closest('[data-accesorio]')?.dataset.accesorio || '';
    });
  }, puntos);
}
// Pinta cada SVG en un cuadro de 480 px sobre blanco (sin estilos), espera a que carguen sus <image> y devuelve
// la captura de cada cuadro en base64. Se mira por píxeles porque elementFromPoint en una <image> responde con su
// rectángulo entero, aunque esa parte sea transparente.
async function fotos(page, svgs) {
  await page.setContent(
    `<body style="margin:0;background:#fff">${svgs.map((s) => `<div class="f" style="width:480px">${s}</div>`).join('')}</body>`,
  );
  await page.evaluate(() =>
    Promise.all([...document.querySelectorAll('svg image')].map((im) => im.decode())),
  );
  return Promise.all(
    svgs.map((_, i) =>
      page
        .locator('.f')
        .nth(i)
        .screenshot()
        .then((b) => b.toString('base64')),
    ),
  );
}
// Lee los píxeles de las capturas en el navegador: f(datos[], ancho) corre en la página con un ImageData por foto.
function enPixeles(page, pngs, f, arg) {
  return page.evaluate(
    async ({ pngs, f, arg }) => {
      const datos = await Promise.all(
        pngs.map(async (b) => {
          const i = new Image();
          i.src = 'data:image/png;base64,' + b;
          await i.decode();
          const c = document.createElement('canvas');
          [c.width, c.height] = [i.width, i.height];
          const x = c.getContext('2d');
          x.drawImage(i, 0, 0);
          return x.getImageData(0, 0, i.width, i.height);
        }),
      );
      return new Function('return ' + f)()(datos, arg);
    },
    { pngs, f: f.toString(), arg },
  );
}
// Puntos de ojos, cejas, mochila y burbujas de `sin` que cambian de color al poner el accesorio (`con`).
// umbral: 36 distingue el pelo castaño de una ceja; con lentes de cristal teñido, 48.
async function tapadosPx(page, con, sin, umbral = 36) {
  const pngs = await fotos(page, [con, sin]);
  // puntos en píxeles del cuadro, medidos sobre el Hemi sin accesorio
  const puntos = await page.evaluate(
    ({ ojos, mochila }) => {
      const caja = document.querySelectorAll('.f')[1].getBoundingClientRect();
      const s = document.querySelectorAll('.f svg')[1];
      const px = (el, x, y, t) => {
        const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
        return [Math.round(p.x - caja.left), Math.round(p.y - caja.top), t];
      };
      const out = [];
      s.querySelectorAll('.hemi-cejas path').forEach((c) => {
        const L = c.getTotalLength();
        for (const t of [0.15, 0.5, 0.85]) {
          const q = c.getPointAtLength(L * t);
          out.push(px(c, q.x, q.y, `ceja ${Math.round(q.x)},${Math.round(q.y)}`));
        }
      });
      for (const [x, y] of ojos) out.push(px(s, x, y, `ojo ${x},${y}`));
      for (const [x, y] of mochila) out.push(px(s, x, y, `mochila ${x},${y}`));
      return out;
    },
    { ojos: OJOS_PUNTOS, mochila: MOCHILA },
  );
  return enPixeles(
    page,
    pngs,
    ([a, b], { puntos, umbral }) =>
      puntos
        .filter(([x, y]) => {
          const i = (y * a.width + x) * 4;
          return Math.max(...[0, 1, 2].map((k) => Math.abs(a.data[i + k] - b.data[i + k]))) > umbral;
        })
        .map((p) => p[2]),
    { puntos, umbral },
  );
}

module.exports = { OJOS_PUNTOS, MOCHILA, pintar, accesorioEn, fotos, enPixeles, tapadosPx };
