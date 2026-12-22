// Mascarilla de burbujas: ilustración de Jorge; celeste si Hemi está sano y gris (CO₂) si está pálido.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'mascarillaBurbujas';
const NOMBRES = ['celeste', 'gris', 'rafaga-1', 'rafaga-2', 'rafaga-3', 'rafaga-4'];
// Hemi vivo con la mascarilla, con la ráfaga quieta en un momento de su vuelta de 10 s: qué imágenes se ven
const montar = (page, op, s) =>
  page.evaluate(
    ([id, op, s]) => {
      document.body.innerHTML = `<div style="width:240px;margin:60px">${hemi({ animo: 'sonriente', equip: [id], cls: 'vivo', ...op })}</div>`;
      const svg = document.querySelector('svg.mascot');
      let n = 0;
      for (const a of svg.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = a.animationName.startsWith('burbujas-') ? (n++, s * 1000) : 0;
      }
      const ve = [...svg.querySelectorAll(`[data-accesorio="${id}"] image`)]
        .filter((i) => getComputedStyle(i.parentNode).opacity > 0.5)
        .map((i) => i.getAttribute('href').match(/mascarilla-(.+)\.webp/)[1]);
      return { n, ve };
    },
    [ID, op, s],
  );

test('las imágenes de la mascarilla existen y pesan poco', () => {
  for (const n of NOMBRES)
    expect(
      fs.statSync(path.join(__dirname, '..', `img/accesorios/mascarilla-${n}.webp`)).size,
      n,
    ).toBeLessThan(60 * 1024);
});

test('celeste si está sano, gris si está pálido, y cada uno suelta sus burbujas', async ({ app, page }) => {
  await app.abrir();
  for (const salud of ['normal', 'hierro']) {
    expect((await montar(page, { salud }, 1.2)).ve, salud).toEqual(['celeste']);
    expect((await montar(page, { salud }, 4.5)).ve, salud).toEqual(['rafaga-3', 'celeste']);
  }
  for (const salud of ['palido', 'blanco']) {
    expect((await montar(page, { salud }, 1.2)).ve, salud).toEqual(['rafaga-1', 'gris']);
    expect((await montar(page, { salud }, 4.5)).ve, salud).toEqual(['gris']);
  }
});

test('las tiras se ven y llegan al borde del cuerpo; la boca no se dibuja debajo', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    document.body.innerHTML = `<div style="width:480px">${hemi({ animo: 'triste', equip: [id] })}</div>`;
    const svg = document.querySelector('svg.mascot'),
      c = svg.getBoundingClientRect(),
      en = (x, y) => document.elementFromPoint(c.x + x * 2, c.y + y * 2),
      ids = [...svg.querySelectorAll('[id]')].map((e) => e.id);
    return {
      boca: svg.querySelectorAll('.hemi-boca').length,
      repetidos: ids.length - new Set(ids).size,
      // cerca de la mascarilla y cerca del borde, a la izquierda (a la derecha las cubre la correa)
      tiras: [
        [70, 111.3],
        [52, 103.7],
        [74, 148.4],
        [63, 146.2],
      ].map(([x, y]) => en(x, y)?.closest('[data-accesorio]')?.dataset.accesorio),
      afuera: en(44, 100)?.closest('[data-accesorio]') || null,
    };
  }, ID);
  expect(r).toEqual({ boca: 0, repetidos: 0, tiras: Array(4).fill(ID), afuera: null });
});

test('con reducir movimiento queda quieta y sin ráfaga', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  expect(await montar(page, {}, 0)).toEqual({ n: 0, ve: ['celeste'] });
  expect(await montar(page, { salud: 'palido' }, 0)).toEqual({ n: 0, ve: ['gris'] });
});

test('en la tienda se compra desde el nivel 8 y muestra el paso de gris a celeste', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 213, xp: 10750 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('.burbujas-celeste')).toHaveCount(1);
  await expect(t.locator('image[href*="mascarilla-gris"]')).toHaveCount(1);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
