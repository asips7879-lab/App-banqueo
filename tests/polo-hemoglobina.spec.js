// Polo «Yo ♥ la hemoglobina»: ilustración de Jorge, corazón que late y mangas que siguen al brazo.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const PUESTO = { owned: ['poloYoHemoglobina'], equip: ['poloYoHemoglobina'] };
const polo = (page) => page.locator('.cuarto [data-accesorio="poloYoHemoglobina"]');
const animadas = (g) =>
  g.evaluate((e) =>
    e
      .getAnimations({ subtree: true })
      .map((a) => a.animationName)
      .sort(),
  );

test('las imágenes del polo existen y pesan poco', () => {
  for (const n of ['hemoglobina', 'corazon', 'corazon-rosado', 'brillo-1', 'brillo-2', 'manga'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/polo-${n}.webp`)).size, n).toBeLessThan(
      60 * 1024,
    );
});

test('el corazón va con la salud: rojo si está bien, rosado si está pálido', async ({ app, page }) => {
  await app.abrir();
  const rosado = await page.evaluate(() =>
    Object.keys(PIEL).filter((salud) =>
      hemi({ salud, equip: ['poloYoHemoglobina'] }).includes('polo-corazon-rosado.webp'),
    ),
  );
  expect(rosado).toEqual(['palido', 'blanco']);
});

test('el corazón late con su destello y con reducir movimiento queda quieto', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  expect(await animadas(polo(page))).toEqual(['polo-brillo', 'polo-brillo', 'polo-late']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await animadas(polo(page))).toEqual([]);
  await expect(polo(page).locator('.polo-brillo-1')).toHaveCSS('opacity', '0');
});

test('las mangas salen del hombro y siguen al brazo en todas las posturas', async ({ app, page }) => {
  await app.abrir();
  const malas = await page.evaluate(() =>
    Object.keys(BRAZOS).filter((brazos) => {
      document.body.innerHTML = hemi({ equip: ['poloYoHemoglobina'], pose: { brazos } });
      const svg = document.querySelector('.mascot');
      const mangas = [...svg.querySelectorAll('.hemi-manga')];
      if (mangas.length !== 2) return true;
      const b = BRAZOS[brazos];
      return mangas.some((m, i) => {
        // El puño de la manga (x = 13 en su propio dibujo) queda sobre el brazo
        const t = m.transform.baseVal.consolidate().matrix;
        const [x, y] = [t.a * 13 + t.e, t.b * 13 + t.f - 2];
        const d = muestrearCurva(i ? b.d : b.i).map((q) => Math.hypot(q[0] - x, q[1] - y));
        return !(Math.min(...d) < 3);
      });
    }),
  );
  expect(malas).toEqual([]);
});

test('en la tienda se compra desde el nivel 1 y Hemi lo luce', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 102 } });
  const t = page.locator('[data-item="poloYoHemoglobina"]');
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('svg')).toHaveClass(/anim-presume/);
  await expect(t.locator('.polo-corazon')).toHaveCount(1);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain('poloYoHemoglobina');
  expect(s.coins).toBe(0);
});
