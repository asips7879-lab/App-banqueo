// Moño de concentración: ilustración de Jorge; atado durante las preguntas y suelto fuera de ellas.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'monoConcentracion';
const SUELTO = ['melena', 'flequillo'];
// Qué piezas del pelo se ven en Hemi; con `ms`, sus animaciones quedan quietas en ese momento
const cuadros = (page, donde, ms = 0) =>
  page.evaluate(
    ([id, donde, ms]) => {
      const partes = [...document.querySelectorAll(`${donde} [data-accesorio="${id}"]`)];
      for (const g of partes)
        for (const a of g.getAnimations({ subtree: true })) {
          a.pause();
          a.currentTime = ms;
        }
      return partes
        .flatMap((g) => [...g.querySelectorAll('[data-cuadro]')])
        .filter((e) => getComputedStyle(e).opacity === '1')
        .map((e) => e.dataset.cuadro);
    },
    [ID, donde, ms],
  );
const montar = (page, ctx, cls = 'vivo') =>
  page.evaluate(
    ([id, ctx, cls]) => {
      document.body.innerHTML = `<div id="h" style="width:240px;margin:80px">${hemi({ animo: 'feliz', equip: [id], ctx, cls })}</div>`;
    },
    [ID, ctx, cls],
  );
const empezar = (page, modo) =>
  page.evaluate(
    ([id, modo]) => {
      S.owned.push(id);
      S.equip = [id];
      startQuiz(PREGUNTAS.slice(0, 2), modo);
    },
    [ID, modo],
  );
const responder = async (page) => {
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
};

test('las imágenes del moño existen y pesan poco', () => {
  for (const n of ['atado', 'afloja', 'cae', 'flequillo', 'melena', 'brillos'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/mono-${n}.webp`)).size, n).toBeLessThan(
      50 * 1024,
    );
});

test('suelto fuera de un examen y atado durante las preguntas', async ({ app, page }) => {
  await app.abrir();
  await montar(page, {});
  expect(await cuadros(page, '#h')).toEqual(SUELTO);
  await montar(page, { examen: true });
  expect(await cuadros(page, '#h')).toEqual(['atado']);
});

test('se suelta en orden, sin quedarse sin pelo, y termina suelto', async ({ app, page }) => {
  await app.abrir();
  await montar(page, { suelta: true });
  const vistos = [];
  for (let ms = 0; ms < 4000; ms += 50) {
    const v = (await cuadros(page, '#h', ms)).join('+');
    if (vistos.at(-1) !== v) vistos.push(v);
  }
  expect(vistos).toEqual(['atado', 'afloja', 'cae+flequillo', 'melena+flequillo']);
});

test('con reducir movimiento no se suelta: resultados suelto, tienda atado', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  await montar(page, { suelta: true });
  expect(await cuadros(page, '#h')).toEqual(SUELTO);
  await montar(page, { suelta: true }, 'vivo tienda');
  expect(await cuadros(page, '#h')).toEqual(['atado']);
});

for (const modo of ['practica', 'repaso', 'simulacro'])
  test(`${modo}: atado en las preguntas y se suelta en los resultados`, async ({ app, page }) => {
    await app.abrir();
    await empezar(page, modo);
    const recoge = page.locator('.mini-hemi .mono-recoge');
    await expect(recoge).toHaveCount(1); // solo aparece con salto en la primera
    for (let i = 0; i < 2; i++) {
      expect(await cuadros(page, '.mini-hemi')).toEqual(['atado']);
      await responder(page);
      if (modo === 'simulacro') continue;
      expect(await cuadros(page, '.fb-hemi')).toEqual(['atado']);
      await page.locator('#ok').click();
      if (!i) await expect(recoge).toHaveCount(0);
    }
    await expect(page.locator('.res-hemi .mono-suelta')).toHaveCount(2); // delante y detrás del cuerpo
    expect(await cuadros(page, '.res-hemi', 3900)).toEqual(SUELTO);
    await page.evaluate(() => (location.hash = '#inicio'));
    await expect(page.locator('.hemi-zona, #view .mascot').first()).toBeVisible();
    expect(await cuadros(page, '#view')).toEqual(SUELTO);
  });

test('en la tienda se compra desde el nivel 8 y se suelta sin parar', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 187, xp: 10750 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      t.evaluate((e) => [
        ...new Set(
          e
            .getAnimations({ subtree: true })
            .filter((a) => /^mono-/.test(a.animationName))
            .map((a) => a.effect.getTiming().iterations),
        ),
      ]),
    )
    .toEqual([Infinity]);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
