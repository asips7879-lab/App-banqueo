// Gorra «Modo Maratón»: ilustración de Jorge; gira hacia atrás, con un «clic», a las 100 preguntas del día.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'gorraModoMaraton';
const CUADROS = ['adelante', 'lado', 'casi', 'atras'];
// Qué cuadros de la gorra se ven en Hemi; con `ms`, sus animaciones quedan quietas en ese momento
const cuadros = (page, donde, ms = 0) =>
  page.evaluate(
    ([id, donde, ms]) => {
      const g = document.querySelector(`${donde} [data-accesorio="${id}"]`);
      for (const a of g.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = ms;
      }
      return [...g.querySelectorAll('[data-cuadro]')]
        .filter((e) => getComputedStyle(e).opacity === '1')
        .map((e) => e.dataset.cuadro);
    },
    [ID, donde, ms],
  );
const montar = (page, ctx) =>
  page.evaluate(
    ([id, ctx]) => {
      document.body.innerHTML = `<div id="h" style="width:240px;margin:80px">${hemi({ animo: 'feliz', equip: [id], ctx, cls: 'vivo' })}</div>`;
    },
    [ID, ctx],
  );
// Empieza una práctica de `n` preguntas con `antes` respondidas hoy
const practicar = (page, antes, n, modo = 'practica') =>
  page.evaluate(
    ([id, antes, n, modo]) => {
      S.owned.push(id);
      S.equip = [id];
      S.dias[today()] = antes;
      startQuiz(PREGUNTAS.slice(0, n), modo);
    },
    [ID, antes, n, modo],
  );
const responder = async (page) => {
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
};

test('las imágenes de la gorra existen y pesan poco', () => {
  for (const n of [...CUADROS, 'clic', 'fiesta'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/gorra-${n}.webp`)).size, n).toBeLessThan(
      50 * 1024,
    );
});

test('visera adelante hasta 99 preguntas en el día; atrás desde 100', async ({ app, page }) => {
  await app.abrir();
  for (const [hoy, cual] of [
    [undefined, 'adelante'],
    [0, 'adelante'],
    [99, 'adelante'],
    [100, 'atras'],
    [250, 'atras'],
  ]) {
    await montar(page, { hoy });
    expect(await cuadros(page, '#h'), `${hoy} preguntas`).toEqual([cual]);
  }
});

test('al girar se ve un solo cuadro a la vez, en orden, y termina atrás', async ({ app, page }) => {
  await app.abrir();
  await montar(page, { hoy: 100, gira: true });
  const vistos = [];
  for (let ms = 0; ms < 3600; ms += 50) {
    const v = await cuadros(page, '#h', ms);
    expect(v, `${ms} ms`).toHaveLength(1);
    if (vistos.at(-1) !== v[0]) vistos.push(v[0]);
  }
  expect(vistos).toEqual(CUADROS);
});

test('con reducir movimiento aparece ya hacia atrás', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  await montar(page, { hoy: 100, gira: true });
  expect(await cuadros(page, '#h')).toEqual(['atras']);
});

test('en la práctica gira solo con la respuesta número 100', async ({ app, page }) => {
  await app.abrir();
  await practicar(page, 98, 3);
  await responder(page); // 99
  expect(await cuadros(page, '.fb-hemi')).toEqual(['adelante']);
  await page.locator('#ok').click();
  await responder(page); // 100
  expect(await page.locator('.fb-hemi .gorra-gira').count()).toBe(1);
  await page.locator('#ok').click();
  expect(await cuadros(page, '.mini-hemi')).toEqual(['atras']);
  await responder(page); // 101
  expect(await page.locator('.fb-hemi .gorra-gira').count()).toBe(0);
  expect(await cuadros(page, '.fb-hemi')).toEqual(['atras']);
});

test('en un simulacro gira en los resultados, si ahí se llegó a 100', async ({ app, page }) => {
  await app.abrir();
  for (const [antes, gira] of [
    [99, 1],
    [150, 0],
    [10, 0],
  ]) {
    await practicar(page, antes, 2, 'simulacro');
    await responder(page);
    await responder(page);
    await expect(page.locator('.res-hemi')).toBeVisible();
    expect(await page.locator('.res-hemi .gorra-gira').count(), `${antes} antes`).toBe(gira);
  }
});

test('en la tienda se compra desde el nivel 8 y gira sin parar', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 187, xp: 10750 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      t.evaluate((e) => [
        ...new Set(
          e
            .getAnimations({ subtree: true })
            .filter((a) => /^gorra-/.test(a.animationName))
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
