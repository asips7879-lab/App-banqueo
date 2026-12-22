// Corbatín de pediatra: ilustración de Jorge; gira como hélice cuando Hemi celebra.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'corbatinPediatra';
// Hemi con el corbatín en `caja`; con `ms`, sus animaciones quedan quietas en ese momento de la vuelta
const montar = (page, animo, ms) =>
  page.evaluate(
    ([id, animo, ms]) => {
      document.body.innerHTML = `<div style="width:240px;margin:80px">${hemi({ animo, equip: [id], cls: 'vivo' })}</div>`;
      const g = document.querySelector(`[data-accesorio="${id}"]`);
      const a = g.getAnimations({ subtree: true });
      for (const x of a) {
        x.pause();
        x.currentTime = ms;
      }
      const m = new DOMMatrix(getComputedStyle(g.querySelector('.corbatin-gira')).transform);
      const op = (q) => +getComputedStyle(g.querySelector(q)).opacity;
      return {
        n: a.length,
        giro: Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI),
        ...(g.querySelector('.corbatin-fiesta') && {
          estela: op('.corbatin-estela'),
          fiesta: op('.corbatin-fiesta'),
        }),
      };
    },
    [ID, animo, ms],
  );

test('las imágenes del corbatín existen y pesan poco', () => {
  for (const n of ['corbatin', 'corbatin-fiesta'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('solo gira cuando Hemi celebra, y al final queda derecho', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['sonriente', 'feliz', 'saltando', 'serio', 'triste'])
    expect(await montar(page, animo, 0), animo).toEqual({ n: 0, giro: 0 });
  expect(await montar(page, 'celebrando', 0)).toEqual({ n: 3, giro: 0, estela: 0, fiesta: 0 });
  const giros = [];
  for (let ms = 900; ms <= 2100; ms += 100) giros.push((await montar(page, 'celebrando', ms)).giro);
  expect(new Set(giros).size).toBeGreaterThan(8);
  expect(await montar(page, 'celebrando', 2200)).toMatchObject({ estela: 1, fiesta: 1 });
  expect(await montar(page, 'celebrando', 4100)).toEqual({ n: 3, giro: 0, estela: 0, fiesta: 0 });
});

test('con reducir movimiento celebra con el corbatín quieto', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  expect(await montar(page, 'celebrando', 0)).toEqual({ n: 0, giro: 0, estela: 0, fiesta: 0 });
});

test('en la tienda se compra desde el nivel 8 y gira sin parar', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 213, xp: 10750 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      t.evaluate((e) =>
        e
          .getAnimations({ subtree: true })
          .filter((a) => /^corbatin-/.test(a.animationName))
          .map((a) => a.effect.getTiming().iterations),
      ),
    )
    .toEqual([Infinity, Infinity, Infinity]);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
