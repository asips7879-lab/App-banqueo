// Bufanda de madrugada: ilustración de Jorge, puntas que ondean y luna que se enciende de 0 a 5 a. m.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { enPixeles, fotos } = require('./pixeles');

const PUESTO = { owned: ['bufandaMadrugada'], equip: ['bufandaMadrugada'] };
const bufanda = (page) => page.locator('.cuarto [data-accesorio="bufandaMadrugada"]');
const animadas = (g) => g.evaluate((e) => e.getAnimations({ subtree: true }).map((a) => a.animationName));

test('las imágenes de la bufanda existen y pesan poco', () => {
  for (const n of ['', '-brillo', '-puntas', '-puntas-brillo'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/bufanda${n}.webp`)).size, n).toBeLessThan(
      60 * 1024,
    );
});

test('la luna se enciende solo de 0 a 5 a. m.', async ({ app, page }) => {
  await app.abrir();
  const encendidas = await page.evaluate(() =>
    Array.from({ length: 24 }, (_, hora) => hora).filter((hora) =>
      hemi({ equip: ['bufandaMadrugada'], ctx: { hora } }).includes('bufanda-luz'),
    ),
  );
  expect(encendidas).toEqual([0, 1, 2, 3, 4]);
});

test('de día las puntas ondean y la luna está apagada', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO }); // 10 a. m.
  expect(await animadas(bufanda(page))).toEqual(['bufanda-ondea']);
});

test('con reducir movimiento todo queda quieto, y de madrugada la luna sigue encendida', async ({
  app,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  await page.evaluate((equip) => {
    document.querySelector('.cuarto .mascot').outerHTML = hemi({
      animo: 'dormido',
      equip,
      ctx: { hora: 2 },
      cls: 'vivo',
    });
  }, PUESTO.equip);
  expect(await animadas(bufanda(page))).toEqual([]);
  await expect(bufanda(page).locator('.bufanda-luz')).toHaveCount(2);
  await expect(bufanda(page).locator('.bufanda-luz').first()).toHaveCSS('opacity', '1');
});

test('la bufanda no tapa la boca en ningún ánimo', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate(() =>
    Object.keys(ANIMOS)
      // la baba del obnubilado cae sobre la bufanda y las carcajadas llegan hasta ella
      .filter((a) => !['obnubilado', 'euforico', 'celebrando'].includes(a))
      .map((animo) => [animo, hemi({ animo, equip: ['bufandaMadrugada'] }), hemi({ animo })]),
  );
  for (const [animo, con, sin] of casos) {
    // Bajo la boca de cada ánimo: la parte más baja que se dibuja
    const abajo = await page.evaluate((svg) => {
      document.body.innerHTML = `<div style="width:240px">${svg}</div>`;
      const b = document.querySelector('.hemi-boca').getBBox();
      return [Math.round(b.x + b.width / 2), Math.round(b.y + b.height) - 2];
    }, sin);
    const pngs = await fotos(page, [con, sin]);
    const cambia = await enPixeles(
      page,
      pngs,
      ([a, b], [x, y]) => {
        const e = a.width / 240,
          i = (Math.round(y * e) * a.width + Math.round(x * e)) * 4;
        return Math.max(...[0, 1, 2].map((k) => Math.abs(a.data[i + k] - b.data[i + k])));
      },
      abajo,
    );
    expect(cambia, `${animo} ${abajo}`).toBeLessThan(48);
  }
});

test('en la tienda se compra desde el nivel 1 y Hemi la luce con la luna encendida', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 94 } });
  const t = page.locator('[data-item="bufandaMadrugada"]');
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('svg')).toHaveClass(/anim-camina/);
  await expect(t.locator('.bufanda-luz')).toHaveCount(2);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain('bufandaMadrugada');
  expect(s.coins).toBe(0);
});
