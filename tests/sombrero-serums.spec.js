// Sombrero de SERUMS: ilustración de Jorge; con racha de 7 días, una mariposa vuela y se posa encima.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'sombreroSerums';
const NOMBRES = [
  'sombrero-serums',
  'mariposa-abierta',
  'mariposa-cerrada',
  'sombrero-chispas-1',
  'sombrero-chispas-2',
];
// Hemi vivo con el sombrero, y las animaciones de la mariposa quietas en un momento de su vuelta de 12 s
const montar = (page, racha, s) =>
  page.evaluate(
    ([id, racha, s]) => {
      document.body.innerHTML = `<div style="width:240px;margin:80px">${hemi({ animo: 'sonriente', equip: [id], ctx: { racha }, cls: 'vivo' })}</div>`;
      const svg = document.querySelector('svg.mascot');
      let n = 0;
      for (const a of svg.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = a.animationName.startsWith('serums-') ? (n++, s * 1000) : 0;
      }
      const ve = (q) => getComputedStyle(svg.querySelector(q)).opacity === '1';
      if (!svg.querySelector('.serums-vuelo')) return { n, mariposa: false };
      const r = svg.querySelector('.serums-vuelo').getBoundingClientRect(),
        c = svg.getBoundingClientRect();
      return {
        n,
        mariposa: true,
        x: ((r.x + r.width / 2 - c.x) * 240) / c.width,
        abierta: ve('.serums-abierta'),
        cerrada: ve('.serums-cerrada'),
      };
    },
    [ID, racha, s],
  );

test('las imágenes del sombrero existen y pesan poco', () => {
  for (const n of NOMBRES)
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      60 * 1024,
    );
});

test('la mariposa solo sale con racha de 7 días o más', async ({ app, page }) => {
  await app.abrir();
  for (const [racha, hay] of [
    [0, false],
    [6, false],
    [7, true],
    [40, true],
  ])
    expect((await montar(page, racha, 0)).mariposa, `racha ${racha}`).toBe(hay);
});

test('la mariposa llega por la izquierda, se posa a la derecha y nunca se ven dos', async ({ app, page }) => {
  await app.abrir();
  const llega = await montar(page, 7, 0.1),
    posada = await montar(page, 7, 6);
  expect(llega.x).toBeLessThan(90);
  expect(posada.x).toBeGreaterThan(130);
  expect(posada.cerrada).toBe(true);
  for (let s = 0; s < 12; s += 0.3) {
    const m = await montar(page, 7, s);
    expect(m.abierta !== m.cerrada, `segundo ${s}`).toBe(true);
  }
});

test('con reducir movimiento queda posada y quieta', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const m = await montar(page, 7, 0);
  expect(m).toMatchObject({ n: 0, mariposa: true, abierta: false, cerrada: true });
  expect(m.x).toBeGreaterThan(130);
});

test('en la tienda se compra desde el nivel 8 y se ve la mariposa aunque no haya racha', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 238, xp: 10750 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('.serums-vuelo')).toHaveCount(1);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
