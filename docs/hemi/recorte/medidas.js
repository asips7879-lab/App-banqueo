// Mide a Hemi en la app y escribe medidas.json para recortar.py (herramienta de desarrollo, la app no la usa).
//   borde:    por cada x entera, lo más alto del contorno del cuerpo (CUERPO_D), en unidades de Hemi
//   cejas:    por cada x entera, lo más alto de las cejas en todas las caras (ANIMOS, con y sin indignado)
//   burbujas: [x, y, r] de cada burbuja de la mochila (BURBUJAS)
// Uso, desde la raíz del repo: node docs/hemi/recorte/medidas.js
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage();
  await page.goto('file://' + path.resolve(__dirname, '../../../index.html'));
  const m = await page.evaluate(() => {
    const NS = 'http://www.w3.org/2000/svg';
    const host = document.createElement('div');
    host.style.width = '480px';
    document.body.append(host);
    const cejas = {};
    for (const animo of Object.keys(ANIMOS))
      for (const indignado of [false, true]) {
        host.innerHTML = hemi({ animo, indignado });
        const svg = host.querySelector('svg');
        host.querySelectorAll('.hemi-cejas path').forEach((p) => {
          const inv = svg.getScreenCTM().inverse().multiply(p.getScreenCTM()).inverse();
          for (let x = 50; x <= 200; x++)
            for (let y = 30; y <= 100; y += 0.25) {
              const q = new DOMPoint(x, y).matrixTransform(inv);
              if (p.isPointInFill(q) || p.isPointInStroke(q)) {
                cejas[x] = Math.min(cejas[x] ?? 999, y);
                break;
              }
            }
        });
      }
    const svg = document.createElementNS(NS, 'svg');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', CUERPO_D);
    svg.append(p);
    document.body.append(svg);
    const borde = {};
    for (let t = 0, L = p.getTotalLength(); t <= L; t += 0.05) {
      const q = p.getPointAtLength(t),
        x = Math.round(q.x);
      if (q.y < CU.y) borde[x] = Math.round(Math.min(borde[x] ?? 999, q.y) * 100) / 100;
    }
    return { borde, cejas, burbujas: BURBUJAS.map(([x, y, r]) => [x, y, r]) };
  });
  fs.writeFileSync(path.join(__dirname, 'medidas.json'), JSON.stringify(m) + '\n');
  console.log('medidas.json:', Object.keys(m.borde).length, 'columnas de contorno,', Object.keys(m.cejas).length, 'de cejas');
  await b.close();
})();
