// Gafas anti-Krebs: ilustración de Jorge; se empañan cuando una pregunta toma más de un minuto y se limpian al responder.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, HOY } = require('./ayudantes');

const ID = 'gafasAntiKrebs';
const EQUIPADAS = { owned: [ID], equip: [ID] };
const INICIO = new Date(`${HOY}T10:00:00-05:00`).getTime();
// Cuánto vaho se ve en la Hemi de arriba de la pregunta, `s` segundos después de dibujarla
const vaho = (page, s) =>
  page.evaluate((s) => {
    const v = document.querySelector('.mini-hemi .krebs-vaho');
    for (const a of v.getAnimations()) {
      a.pause();
      a.currentTime = s * 1000;
    }
    return +getComputedStyle(v).opacity;
  }, s);
const empezar = (page, modo = 'practica') => page.evaluate((m) => startQuiz(allQ().slice(0, 3), m), modo);
const responder = async (page) => {
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
};

test('las imágenes de las gafas existen y pesan poco', () => {
  for (const n of ['montura', 'vaho', 'vapor', 'brillo', 'chispas', 'fiesta'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/krebs-${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

for (const reducedMotion of ['no-preference', 'reduce'])
  test(`se empañan al minuto de la pregunta (movimiento: ${reducedMotion})`, async ({ app, page }) => {
    await page.emulateMedia({ reducedMotion });
    await app.abrir({ estado: EQUIPADAS });
    await empezar(page);
    expect(await vaho(page, 59)).toBe(0);
    expect(await vaho(page, 65)).toBeGreaterThan(0.8);
  });

test('salir y volver no reinicia el minuto; la pregunta siguiente sí', async ({ app, page }) => {
  await app.abrir({ estado: EQUIPADAS });
  await empezar(page);
  await page.clock.setFixedTime(INICIO + 50e3);
  await app.ir('inicio');
  await app.ir('banquear');
  expect(await vaho(page, 9)).toBe(0);
  expect(await vaho(page, 15)).toBeGreaterThan(0.8);
  await responder(page);
  await page.locator('#ok').click();
  expect(await vaho(page, 59)).toBe(0);
});

test('al responder después del minuto, las gafas se limpian; antes, no hay nada que limpiar', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: EQUIPADAS });
  await empezar(page);
  await page.clock.setFixedTime(INICIO + 59e3);
  await responder(page);
  await expect(page.locator('.fb-hemi .krebs-montura')).toHaveCount(1);
  await expect(page.locator('.krebs-vaho')).toHaveCount(0); // leyendo la explicación ya no se empañan
  await page.clock.setFixedTime(INICIO + 100e3);
  await app.ir('inicio');
  await app.ir('banquear');
  await expect(page.locator('.fb-hemi .krebs-montura')).toHaveCount(1);
  await expect(page.locator('.krebs-vaho')).toHaveCount(0); // ni al volver a verla un rato después
  await page.locator('#ok').click();
  await page.clock.setFixedTime(INICIO + 160e3);
  await responder(page);
  await expect(page.locator('.mini-hemi .krebs-vaho')).toHaveCount(0);
  await expect(page.locator('.fb-hemi .krebs-fiesta')).toHaveCount(1);
  const fin = await page.evaluate(() => {
    const g = document.querySelector('.fb-hemi [data-accesorio]');
    const n = g.getAnimations({ subtree: true }).map((a) => a.finish()).length;
    return [
      n,
      ...[...g.querySelectorAll('[class^=krebs-][opacity]')].map((e) => getComputedStyle(e).opacity),
    ];
  });
  expect(fin).toEqual([4, '0', '0', '0', '0']); // una vez, y queda con los vidrios limpios
});

test('con reducir movimiento, al responder ya están limpias', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: EQUIPADAS });
  await empezar(page);
  await page.clock.setFixedTime(INICIO + 90e3);
  await responder(page);
  const ve = await page.evaluate(() =>
    [...document.querySelectorAll('.fb-hemi [class^=krebs-][opacity]')].map(
      (e) => getComputedStyle(e).opacity,
    ),
  );
  expect(ve).toEqual(['0', '0', '0', '0']);
});

test('en la tienda se compran desde el nivel 8 y repiten la secuencia', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 213, xp: 10750 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      t.evaluate((e) =>
        e
          .getAnimations({ subtree: true })
          .filter((a) => /^krebs-/.test(a.animationName))
          .map((a) => a.effect.getTiming().iterations),
      ),
    )
    .toEqual([Infinity, Infinity, Infinity, Infinity]);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
