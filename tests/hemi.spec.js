// Rediseño del cuerpo de Hemi: guantes blancos siempre y accesorios de la cara a la medida.
'use strict';

const { test, expect } = require('./ayudantes');

test('Hemi lleva sus dos guantes blancos en todos los ánimos, posturas y colores', async ({ app, page }) => {
  await app.abrir();
  const sinGuantes = await page.evaluate(() => {
    const casos = [];
    for (const salud of Object.keys(PIEL)) {
      for (const animo of Object.keys(ANIMOS)) casos.push({ salud, animo });
      for (const brazos of Object.keys(BRAZOS)) casos.push({ salud, animo: 'feliz', pose: { brazos } });
    }
    const caja = document.createElement('div');
    return casos.filter((c) => {
      caja.innerHTML = hemi(c);
      return ['i', 'd'].some(
        (lado) => !caja.querySelector(`.hemi-brazo-${lado} > g:last-child [fill="${GUANTE.blanco}"]`),
      );
    });
  });
  expect(sinGuantes).toEqual([]);
});

test('los lentes y la mascarilla llegan al borde del cuerpo sin salirse', async ({ app, page }) => {
  await app.abrir();
  const bordes = await page.evaluate(() =>
    ['lentesRatonBiblioteca', 'lentesMeFueBien', 'lentesEsp', 'mascarillaTurno'].map((id) => {
      document.querySelector('#view').innerHTML = `<div style="width:240px">${hemi({ equip: [id] })}</div>`;
      const x0 = document.querySelector('#view svg').getBoundingClientRect().left;
      const r = document.querySelector(`#view [data-accesorio="${id}"]`).getBoundingClientRect();
      return { id, izq: r.left - x0, der: r.right - x0 };
    }),
  );
  for (const { id, izq, der } of bordes) {
    expect(Math.abs(izq - 48), `${id}: izquierda`).toBeLessThan(8);
    expect(Math.abs(der - 188), `${id}: derecha`).toBeLessThan(8);
  }
});
