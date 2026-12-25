// Martillo de reflejos: ilustración de Jorge; Hemi se golpea la rodilla y la pierna patea.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, hemiEn } = require('./ayudantes');

const PUESTO = { owned: ['martilloReflejos'], equip: ['martilloReflejos'] };
const heroe = (page) => page.locator('.cuarto .mascot');
// Deja el martillo quieto en un momento de su vuelta de 8 s
const alSegundo = (page, s) => hemiEn(page, '.cuarto .mascot', s, 'martillo-');
// Qué se ve y dónde: el puño que lo lleva, la estrella, las chispas y cuánto sube el pie izquierdo
const comoVa = (page) =>
  heroe(page).evaluate((svg) => {
    const visto = (n) => getComputedStyle(svg.querySelector(`.martillo-${n}`)).opacity === '1';
    const en = (q) => {
      const m = svg.getScreenCTM().inverse().multiply(svg.querySelector(q).getScreenCTM());
      return [m.e, m.f];
    };
    const [, y] = en('.hemi-brazo-i .hemi-mano > g:last-child');
    return {
      arriba: y < 130,
      estrella: visto('golpe'),
      chispas: visto('chispas'),
      patea: SUELO - en('.hemi-pie')[1] > 15,
    };
  });
const REPOSO = { arriba: true, estrella: false, chispas: false, patea: false };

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
          (l) => l.closest('.hemi-brazo-i, .hemi-brazo-d').classList[0],
        );
        return [...new Set(donde), !!document.querySelector('.martillo-golpea')];
      },
      { equip: ['martilloReflejos', ...equip], animo },
    );
  expect(await lado([])).toEqual(['hemi-brazo-i', true]);
  expect(await lado([], 'dormido')).toEqual(['hemi-brazo-i', false]);
  expect(await lado([], 'muy_triste')).toEqual(['hemi-brazo-i', false]);
  expect(await lado(['escudoFerritina'])).toEqual(['hemi-brazo-d', false]);
  expect(await lado(['termometroRacha'])).toEqual(['hemi-brazo-d', false]);
});

test('toma impulso, golpea la rodilla, patea y vuelve arriba con las chispas', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await alSegundo(page, 0.2);
  expect(await comoVa(page)).toEqual(REPOSO);
  await alSegundo(page, 1.7);
  expect(await comoVa(page)).toEqual({ ...REPOSO, arriba: false, estrella: true });
  // la estrella cae sobre la pierna izquierda, entre el cuerpo y el zapato
  const [x, y] = await heroe(page).evaluate((svg) => {
    const r = svg.querySelector('.martillo-estrella').getBoundingClientRect();
    const p = new DOMPoint(r.x + r.width / 2, r.y + r.height / 2).matrixTransform(
      svg.querySelector('.hemi-piernas').getScreenCTM().inverse(),
    );
    return [p.x, p.y];
  });
  expect(Math.abs(x - 98)).toBeLessThan(8);
  expect(Math.abs(y - 180)).toBeLessThan(8);
  await alSegundo(page, 2.2);
  expect((await comoVa(page)).patea).toBe(true);
  await alSegundo(page, 2.9);
  expect(await comoVa(page)).toEqual({ ...REPOSO, chispas: true });
  await alSegundo(page, 7);
  expect(await comoVa(page)).toEqual(REPOSO);
});

test('patea con el calzado que lleve puesto, también con botas altas', async ({ app, page }) => {
  for (const id of ['zapatillasPasarVisita', 'botasJebe']) {
    await app.abrir({ estado: { owned: ['martilloReflejos', id], equip: ['martilloReflejos', id] } });
    await expect(heroe(page).locator(`[data-accesorio="${id}"]`)).toHaveCount(1);
    // pasado el gesto con que abre la app
    await page.evaluate(() => {
      primerInicio -= 20000;
      route();
    });
    await alSegundo(page, 0.2);
    expect((await comoVa(page)).patea, id).toBe(false);
    await alSegundo(page, 2.2);
    expect((await comoVa(page)).patea, id).toBe(true);
  }
});

test('con reducir movimiento queda quieto, arriba y con las dos piernas en el piso', async ({
  app,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  expect(await comoVa(page)).toEqual(REPOSO);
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
