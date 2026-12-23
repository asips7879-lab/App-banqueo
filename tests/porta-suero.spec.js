// Porta-suero compañero: ilustración de Jorge. Hemi lo pasea y el goteo se acelera en las preguntas.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'portaSueroCompanero';
const PUESTO = { owned: [ID], equip: [ID] };
const montar = (page, animo, ctx = {}) =>
  page.evaluate(
    ([id, animo, ctx]) => {
      document.body.innerHTML = `<div id="h" style="width:240px;margin:80px">${hemi({ animo, equip: [id], etapa: 3, mochila: false, ctx, cls: 'vivo' })}</div>`;
      const n = (s) => document.querySelectorAll(`#h .suero-${s}`).length;
      return { rapido: n('rapido'), feliz: n('feliz'), alegria: n('alegria') };
    },
    [ID, animo, ctx],
  );
// Cuánto tarda una gota en caer
const goteo = (page, donde) =>
  page
    .locator(`${donde} .suero-gota`)
    .first()
    .evaluate((e) => parseFloat(getComputedStyle(e).animationDuration));
const animaciones = (page, donde) =>
  page
    .locator(`${donde} svg.mascot`)
    .evaluate((e) => [
      ...new Set(
        e
          .getAnimations({ subtree: true })
          .map((a) => a.animationName)
          .filter((n) => /^suero-/.test(n)),
      ),
    ])
    .then((l) => l.sort());

test('las imágenes del porta-suero existen y pesan poco', () => {
  for (const n of ['soporte', 'bolsa', 'feliz', 'gota', 'rapido', 'alegria'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/suero-${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('la mano rodea el tubo y el brazo queda estirado, lejos del cuerpo', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const d = document.createElement('div');
    d.innerHTML = hemi({ animo: 'sonriente', equip: [id] });
    return {
      izquierdo: d.querySelectorAll('.hemi-brazo-i').length,
      // la palma queda detrás del tubo; los dedos y el pulgar, delante
      orden: [...d.querySelector('.hemi-brazo-escudo').children]
        .map((e) => (e.matches('[data-accesorio]') ? 'suero' : e.matches('g') ? 'palma' : 'trazo'))
        .join(' ')
        .replace(/(trazo ?)+/g, 'trazos ')
        .trim(),
      brazoLibre: CU.x - CU.rx - DIBUJO_ACC[id].brazo.at(-1)[0] > 18,
    };
  }, ID);
  expect(r).toEqual({ izquierdo: 0, orden: 'trazos palma suero trazos', brazoLibre: true });
});

test('la bolsa sonríe cuando Hemi está feliz y el goteo rápido sale solo en las preguntas', async ({
  app,
  page,
}) => {
  await app.abrir();
  expect(await montar(page, 'sonriente')).toEqual({ rapido: 0, feliz: 0, alegria: 0 });
  const lento = await goteo(page, '#h');
  expect(await montar(page, 'feliz')).toEqual({ rapido: 0, feliz: 1, alegria: 1 });
  expect(await montar(page, 'celebrando')).toEqual({ rapido: 0, feliz: 1, alegria: 1 });
  expect(await montar(page, 'pensando', { examen: true })).toEqual({ rapido: 1, feliz: 0, alegria: 0 });
  expect(await goteo(page, '#h')).toBeLessThan(lento / 2);
});

test('no tapa ojos, cejas ni burbujas', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['sonriente', 'enojado', 'triste', 'pensando', 'celebrando']) {
    const [con, sin] = await page.evaluate(
      ([id, animo]) => [[id], []].map((equip) => hemi({ animo, equip, mochila: true })),
      [ID, animo],
    );
    expect(await tapadosPx(page, con, sin), animo).toEqual([]);
  }
});

test('en Inicio Hemi lo pasea sin salirse; con reducir movimiento queda quieto', async ({ app, page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await app.abrir({ estado: PUESTO });
  expect(await animaciones(page, '.hero')).toEqual([
    'suero-gota',
    'suero-inclina',
    'suero-mece',
    'suero-pasea',
    'suero-pasos',
  ]);
  // En ningún momento del paseo el soporte ni la bolsa salen de la pantalla
  for (const width of [320, 360, 600, 700, 800, 1024, 1440]) {
    await page.setViewportSize({ width, height: 640 });
    const [izq, der] = await page.locator('.hero svg.mascot').evaluate((svg) => {
      const l = svg.getAnimations({ subtree: true }).filter((a) => /^suero-/.test(a.animationName));
      l.forEach((a) => a.pause());
      const x = [];
      for (let ms = 0; ms <= 12000; ms += 400) {
        l.forEach((a) => (a.currentTime = ms));
        for (const e of svg.querySelectorAll('.suero-inclina image')) {
          const r = e.getBoundingClientRect();
          x.push(r.left, r.right);
        }
      }
      return [Math.min(...x), Math.max(...x)];
    });
    expect.soft(izq, `${width} px`).toBeGreaterThanOrEqual(0);
    expect.soft(der, `${width} px`).toBeLessThanOrEqual(width);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await animaciones(page, '.hero')).toEqual([]);
  await expect(page.locator('.hero .suero-gota').first()).toHaveCSS('opacity', '1');
});

test('en las preguntas Hemi no pasea y gotea rápido', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await page.evaluate(() => startQuiz(PREGUNTAS.slice(0, 2), 'practica'));
  expect(await animaciones(page, '.mini-hemi')).toEqual(['suero-gota']);
  await expect(page.locator('.mini-hemi .suero-rapido')).toHaveCount(1);
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
  await expect(page.locator('.fb-hemi .suero-rapido')).toHaveCount(1);
});

test('en la tienda se compra desde el nivel 28 y muestra el goteo rápido y la carita', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda' });
  await page.evaluate(() => {
    Object.assign(S, { coins: 595, xp: xpDelNivel(28) });
    route();
  });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  // la carita y el goteo rápido se turnan
  const visibles = (ms) =>
    t.locator('svg.mascot').evaluate((svg, ms) => {
      for (const a of svg.getAnimations({ subtree: true }))
        if (/^suero-/.test(a.animationName)) {
          a.pause();
          a.currentTime = ms;
        }
      return ['rapido', 'feliz'].filter(
        (n) => getComputedStyle(svg.querySelector(`.suero-${n}`)).opacity > 0.5,
      );
    }, ms);
  await expect.poll(() => visibles(500)).toEqual([]);
  expect(await visibles(4000)).toEqual(['rapido']);
  expect(await visibles(7000)).toEqual(['feliz']);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
