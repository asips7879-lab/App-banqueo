// Linterna de pupilas: ilustración de Jorge; Hemi se alumbra los ojos y las pupilas se le achican.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const PUESTO = { owned: ['linternaPupilas'], equip: ['linternaPupilas'] };
const heroe = (page) => page.locator('.hero .mascot');
// Deja las animaciones de la linterna quietas en un momento de su vuelta de 9 s
const alSegundo = (page, s) =>
  heroe(page).evaluate((e, s) => {
    for (const a of e.getAnimations({ subtree: true }))
      if (a.animationName.startsWith('linterna-')) {
        a.pause();
        a.currentTime = s * 1000;
      }
  }, s);
const anchoPupila = (page) =>
  heroe(page)
    .locator('.hemi-pupila')
    .evaluateAll((l) => l.map((e) => e.getBoundingClientRect().width));

test('las imágenes de la linterna existen y pesan poco', () => {
  for (const n of ['', '-haz', '-destello'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/linterna${n}.webp`)).size, n).toBeLessThan(
      60 * 1024,
    );
});

test('va en la mano izquierda, y con el escudo o las manos en la boca pasa a la derecha', async ({
  app,
  page,
}) => {
  await app.abrir();
  const lado = (o) =>
    page.evaluate((o) => {
      document.body.innerHTML = hemi(o);
      const l = document.querySelectorAll('[data-accesorio="linternaPupilas"]');
      return l.length === 1 && l[0].closest('.hemi-brazo-i, .hemi-brazo-d').classList.value;
    }, o);
  const equip = ['linternaPupilas'];
  expect(await lado({ equip, animo: 'sonriente' })).toBe('hemi-brazo-i');
  expect(await lado({ equip, animo: 'dormido' })).toBe('hemi-brazo-i');
  expect(await lado({ equip, animo: 'muy_triste' })).toBe('hemi-brazo-d');
  // y no le tapa la boca
  expect(
    await page.evaluate(() => {
      const r = (q) => document.querySelector(q).getBoundingClientRect();
      return r('.linterna').top - r('.hemi-boca').bottom < 0 && r('.linterna').left < r('.hemi-boca').right;
    }),
  ).toBe(false);
  expect(await lado({ equip: [...equip, 'escudoFerritina'], animo: 'sonriente' })).toBe('hemi-brazo-d');
});

test('al alumbrarse, el haz llega al ojo y las dos pupilas se achican', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await alSegundo(page, 3);
  const antes = await anchoPupila(page);
  await alSegundo(page, 5);
  const luz = await anchoPupila(page);
  expect(luz).toHaveLength(2);
  luz.forEach((w, i) => expect(w / antes[i]).toBeLessThan(0.6));
  const d = await heroe(page).evaluate((svg) => {
    const haz = svg.querySelector('.linterna-haz'),
      m = haz.getScreenCTM(),
      ojo = svg.querySelector('.hemi-pupila').getBoundingClientRect();
    // La punta del haz (16 unidades del foco, estirado) frente al centro del ojo, en unidades de Hemi
    const escala = svg.getBoundingClientRect().width / 240;
    return (
      Math.hypot(m.c * -16 + m.e - (ojo.x + ojo.width / 2), m.d * -16 + m.f - (ojo.y + ojo.height / 2)) /
      escala
    );
  });
  expect(d).toBeLessThan(15); // dentro del ojo
  await alSegundo(page, 8.9);
  // vuelven a su tamaño (el cuerpo respira y se inclina: un 5 % de margen)
  (await anchoPupila(page)).forEach((w, i) => expect(w / antes[i]).toBeCloseTo(1, 1));
});

test('con el brazo abajo o con reducir movimiento no se apunta a los ojos', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  expect(
    await page.evaluate(() =>
      hemi({ animo: 'dormido', equip: ['linternaPupilas'] }).includes('linterna-apunta'),
    ),
  ).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const quietas = await heroe(page).evaluate((e) =>
    e.getAnimations({ subtree: true }).filter((a) => a.animationName.startsWith('linterna-')),
  );
  expect(quietas).toEqual([]);
  await expect(heroe(page).locator('.linterna-haz')).toHaveCSS('opacity', '1');
});

test('en la tienda se compra desde el nivel 1 y Hemi la prueba', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 102 } });
  const t = page.locator('[data-item="linternaPupilas"]');
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('.linterna-apunta')).toHaveCount(1);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain('linternaPupilas');
  expect(s.coins).toBe(0);
});
