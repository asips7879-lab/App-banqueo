// Martillo de reflejos: ilustración de Jorge; Hemi se golpea la rodilla y la pierna patea.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const PUESTO = { owned: ['martilloReflejos'], equip: ['martilloReflejos'] };
const heroe = (page) => page.locator('.hero .mascot');
// Deja las animaciones del martillo quietas en un momento de su vuelta de 8 s
const alSegundo = (page, s) =>
  heroe(page).evaluate((e, s) => {
    for (const a of e.getAnimations({ subtree: true }))
      if (a.animationName.startsWith('martillo-')) {
        a.pause();
        a.currentTime = s * 1000;
      }
  }, s);
const seVe = async (page) =>
  Object.fromEntries(
    await heroe(page).evaluate((e) =>
      ['alto', 'golpe', 'de-pie', 'patada', 'chispas'].map((n) => [
        n,
        getComputedStyle(e.querySelector(`.martillo-${n}`)).opacity === '1',
      ]),
    ),
  );
const REPOSO = { alto: true, golpe: false, 'de-pie': true, patada: false, chispas: false };

test('las imágenes del martillo existen y pesan poco', () => {
  for (const n of ['', '-chispas', '-estrella'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/martillo${n}.webp`)).size, n).toBeLessThan(
      60 * 1024,
    );
});

test('va en la mano izquierda, y con el escudo o el termómetro pasa a la derecha y no golpea', async ({
  app,
  page,
}) => {
  await app.abrir();
  const lado = (equip, animo = 'sonriente') =>
    page.evaluate(
      (o) => {
        document.body.innerHTML = hemi(o);
        const donde = [...document.querySelectorAll('[data-accesorio="martilloReflejos"]')].map(
          (l) => l.closest('.hemi-brazo-martillo, .hemi-brazo-d').classList[0],
        );
        return [...new Set(donde), !!document.querySelector('.martillo-golpea')];
      },
      { equip: ['martilloReflejos', ...equip], animo },
    );
  expect(await lado([])).toEqual(['hemi-brazo-martillo', true]);
  expect(await lado([], 'dormido')).toEqual(['hemi-brazo-martillo', false]);
  expect(await lado([], 'muy_triste')).toEqual(['hemi-brazo-martillo', false]);
  expect(await lado(['escudoFerritina'])).toEqual(['hemi-brazo-d', false]);
  expect(await lado(['termometroRacha'])).toEqual(['hemi-brazo-d', false]);
});

test('toma impulso, golpea la rodilla, patea y vuelve arriba con las chispas', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await alSegundo(page, 0.2);
  expect(await seVe(page)).toEqual(REPOSO);
  await alSegundo(page, 1.7);
  expect(await seVe(page)).toEqual({ ...REPOSO, alto: false, golpe: true });
  // la estrella cae sobre la pierna izquierda, entre el cuerpo y el zapato
  const [x, y] = await heroe(page).evaluate((svg) => {
    const r = svg.querySelector('.martillo-estrella').getBoundingClientRect();
    const p = new DOMPoint(r.x + r.width / 2, r.y + r.height / 2).matrixTransform(
      svg.querySelector('.martillo-de-pie').getScreenCTM().inverse(),
    );
    return [p.x, p.y];
  });
  expect(Math.abs(x - 98)).toBeLessThan(8);
  expect(Math.abs(y - 180)).toBeLessThan(8);
  await alSegundo(page, 2.7);
  expect(await seVe(page)).toEqual({
    alto: true,
    golpe: false,
    'de-pie': false,
    patada: true,
    chispas: true,
  });
  await alSegundo(page, 7);
  expect(await seVe(page)).toEqual(REPOSO);
});

test('el zapato que lleve puesto también patea', async ({ app, page }) => {
  await app.abrir();
  const iguales = await page.evaluate(() => {
    document.body.innerHTML = hemi({
      animo: 'sonriente',
      equip: ['martilloReflejos', 'zapatillasPasarVisita'],
    });
    return ['de-pie', 'patada'].map(
      (n) => document.querySelectorAll(`.martillo-${n} [data-accesorio="zapatillasPasarVisita"]`).length,
    );
  });
  expect(iguales).toEqual([1, 1]);
});

test('con reducir movimiento queda quieto, arriba y con las dos piernas en el piso', async ({
  app,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  expect(await seVe(page)).toEqual(REPOSO);
  const mueve = await heroe(page).evaluate(
    (e) => e.getAnimations({ subtree: true }).filter((a) => a.animationName.startsWith('martillo-')).length,
  );
  expect(mueve).toBe(0);
});

test('en la tienda se compra desde el nivel 8 y Hemi lo prueba', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 238, xp: 10750 } });
  const t = page.locator('[data-item="martilloReflejos"]');
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('.martillo-golpea')).toHaveCount(1);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain('martilloReflejos');
  expect(s.coins).toBe(0);
});
