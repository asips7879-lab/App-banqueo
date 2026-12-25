// Gorro de «¡Aprobé!»: ilustración de Jorge y su secuencia al terminar un examen con 11 o más.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const CAPAS = ['', '-borla', '-brillo-1', '-brillo-2', '-confeti'].map(
  (n) => `img/accesorios/gorro-aprobe${n}.webp`,
);
const PUESTO = { owned: ['gorroAprobe'], equip: ['gorroAprobe'] };

test('las imágenes del gorro existen y pesan poco', () => {
  for (const f of CAPAS) expect(fs.statSync(path.join(__dirname, '..', f)).size, f).toBeLessThan(60 * 1024);
});

test('sin aprobar, el gorro va solo con su borla quieta, en cualquier ánimo', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const r = await page.evaluate(() =>
    Object.keys(ANIMOS).map((animo) => {
      const d = document.createElement('div');
      d.innerHTML = hemi({ animo, equip: ['gorroAprobe'] });
      return [animo, d.querySelectorAll('[data-accesorio="gorroAprobe"] image').length];
    }),
  );
  for (const [animo, n] of r) expect(n, animo).toBe(2);
  const anims = await page
    .locator('.cuarto [data-accesorio="gorroAprobe"]')
    .evaluate((g) => g.getAnimations({ subtree: true }).length);
  expect(anims).toBe(0);
});

// Muestra los resultados de un examen de 20 con esos aciertos
const resultados = (page, aciertos) =>
  page.evaluate((aciertos) => {
    const base = PREGUNTAS[0];
    const list = Array.from({ length: 20 }, () => base);
    const res = list.map((q, i) => ({ q, ok: i < aciertos, elegida: q.r, seguro: false }));
    Q = { mode: 'practica', list, res, i: 19, resultado: null };
    renderResults();
  }, aciertos);
const secuencia = (page) => page.locator('.res-hemi .gorro-aprobo');

test('con 11 o más corre la secuencia una vez y vuelve al gorro quieto', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await resultados(page, 11);
  await expect(page.locator('.nota')).toContainText('11 / 20');
  await expect(secuencia(page).locator('image')).toHaveCount(5);
  const corre = () => secuencia(page).evaluate((g) => g.getAnimations({ subtree: true }).length);
  expect(await corre()).toBe(4); // borla, dos brillos y confeti
  await expect.poll(corre, { timeout: 6000 }).toBe(0);
  const ocultas = await secuencia(page)
    .locator('.gorro-brillo-1, .gorro-brillo-2, .gorro-confeti')
    .evaluateAll((l) => l.map((g) => getComputedStyle(g).opacity));
  expect(ocultas).toEqual(['0', '0', '0']);
});

test('con menos de 11 no hay secuencia', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await resultados(page, 10);
  await expect(page.locator('.res-hemi [data-accesorio="gorroAprobe"]')).toHaveCount(1);
  await expect(secuencia(page)).toHaveCount(0);
});

test('con reducir movimiento el gorro se queda quieto aunque apruebe', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  await resultados(page, 20);
  expect(await secuencia(page).evaluate((g) => g.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(secuencia(page).locator('.gorro-confeti')).toHaveCSS('opacity', '0');
});

test('la secuencia no tapa ojos, cejas, mochila ni burbujas', async ({ app, page }) => {
  await app.abrir();
  const [con, sin] = await page.evaluate(() => [
    hemi({ animo: 'feliz', equip: ['gorroAprobe'], pose: { ctx: { aprobo: true } } }).replaceAll(
      ' opacity="0"',
      '',
    ),
    hemi({ animo: 'feliz' }),
  ]);
  expect(await tapadosPx(page, con, sin)).toEqual([]);
});

test('en la tienda se compra desde el nivel 1 y Hemi repite la secuencia', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 77 } });
  const t = page.locator('[data-item="gorroAprobe"]');
  await expect(t).not.toContainText('taller');
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('svg')).toHaveClass(/vivo/);
  const veces = await t
    .locator('.gorro-aprobo')
    .evaluate((g) => g.getAnimations({ subtree: true }).map((a) => a.effect.getTiming().iterations));
  expect(veces).toEqual([Infinity, Infinity, Infinity, Infinity]);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain('gorroAprobe');
  expect(s.coins).toBe(0);
});

test('en la evolución a Especialista el birrete sale en lugar del gorro, no encima', async ({
  app,
  page,
}) => {
  await app.abrir();
  const puesto = await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = hemi({ animo: 'celebrando', equip: ['gorroAprobe', 'capa'], extra: ['birrete'] });
    return [...d.querySelectorAll('[data-accesorio]')].map((g) => g.dataset.accesorio).sort();
  });
  expect(puesto).toEqual(['birrete', 'capa']);
});
