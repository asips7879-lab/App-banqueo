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

test('al agacharse se doblan las rodillas y los pies no se mueven; con reducir movimiento, no', async ({
  app,
  page,
}) => {
  await app.abrir();
  // Cuánto sale la rodilla y cuánto se mueve el tobillo, en unidades de Hemi, de cada pierna
  const medir = () =>
    page.evaluate(() => {
      document.querySelector('#view').innerHTML = hemi({ animo: 'sonriente', cls: 'vivo' });
      const svg = document.querySelector('#view svg');
      svg.getAnimations({ subtree: true }).forEach((a) => {
        a.pause();
        a.currentTime = a.effect.getComputedTiming().duration * 0.92;
      });
      // cada pierna va dos veces: contorno y color
      const canillas = [...svg.querySelectorAll('.hemi-canilla')].filter((_, i) => i % 2);
      const piernas = svg.querySelector('.hemi-piernas').getCTM().inverse();
      return canillas.map((g, i) => {
        const [, rodilla, tobillo] = PIERNAS.quieto[i ? 'd' : 'i'];
        const m = piernas.multiply(g.getCTM());
        const mueve = ([x, y]) => {
          const q = new DOMPoint(x, y).matrixTransform(m);
          return [q.x - x, q.y - y].map(Math.round);
        };
        return { rodilla: mueve(rodilla)[0], tobillo: mueve(tobillo).map(Math.abs) };
      });
    });
  const [i, d] = await medir();
  expect(i.rodilla).toBeLessThan(-8);
  expect(d.rodilla).toBeGreaterThan(8);
  expect([i.tobillo, d.tobillo]).toEqual([
    [0, 0],
    [0, 0],
  ]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await medir()).map((p) => Math.abs(p.rodilla))).toEqual([0, 0]);
});
