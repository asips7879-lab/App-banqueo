// Estetoscopio dorado: ilustración de Jorge; Hemi toma la campana y se escucha el corazón, con su estela dorada.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'estetoscopioDorado';
const PUESTO = { owned: [ID], equip: [ID] };

test('las imágenes del estetoscopio existen y pesan poco', () => {
  for (const n of ['esteto-dorado', 'esteto-campana'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('la mano llega a la campana, la sostiene mientras late y la suelta', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.body.innerHTML = `<div style="width:480px">${hemi({ equip: [id], animo: pose.animo, pose })}</div>`;
    const svg = document.querySelector('svg'),
      h = armarHemi(svg),
      caja = (e) => e.getBoundingClientRect();
    // cuánto se mete la mano a la vista en la campana, en unidades de Hemi
    return [0.1, 1.4, 2.3, 3.2, 4.8].map((t) => {
      moverHemi(h, t);
      const mano = [...svg.querySelector('.hemi-brazo-i .hemi-mano').children].find(
        (e) => e.style.display !== 'none',
      );
      const c = caja(svg.querySelector('.esteto-campana image')),
        m = caja(mano);
      return [(m.right - c.left) / 2, (Math.min(m.bottom, c.bottom) - Math.max(m.top, c.top)) / 2];
    });
  }, ID);
  for (const [entra, alto] of r.slice(1, 4)) {
    expect(entra).toBeGreaterThan(2); // la agarra…
    expect(entra).toBeLessThan(13); // …por el borde: se ve el corazón
    expect(alto).toBeGreaterThan(12);
  }
  for (const [entra] of [r[0], r[4]]) expect(entra).toBeLessThan(-8); // suelta, a un lado
});

test('el latido va al compás del brazo; en calma late de vez en cuando y sin ondas', async ({
  app,
  page,
}) => {
  await app.abrir();
  const [calma, escucha, dur] = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    const de = (op) => {
      document.querySelector('#view').innerHTML = hemi({ equip: [id], ...op, cls: 'vivo' });
      return ['campana', 'estela', 'ondas'].map((n) => {
        const s = getComputedStyle(document.querySelector(`#view .esteto-${n}`));
        return [s.animationName, parseFloat(s.animationDuration)];
      });
    };
    return [de({ animo: 'sonriente' }), de({ animo: pose.animo, pose }), POSES_FLUIDAS.ausculta.dur];
  }, ID);
  expect(calma.map(([n]) => n)).toEqual(['esteto-late', 'esteto-estela', 'none']);
  expect(escucha).toEqual([
    ['esteto-ausculta', dur],
    ['esteto-estela-ausculta', dur],
    ['esteto-ondas', dur],
  ]);
});

test('al abrir la app se escucha, salvo con la izquierda ocupada', async ({ app, page }) => {
  await app.abrir();
  const de = (...equip) =>
    page.evaluate((e) => gestosInicio('feliz', e, 0).map((g) => g.pose.anim), [ID, ...equip]);
  expect(await de()).toEqual(['anim-ausculta']);
  expect(await de('linternaPupilas')).not.toContain('anim-ausculta');
  expect(await de('cafeGuardia')).toContain('anim-ausculta'); // el café va en la otra
});

test('con movimiento reducido cuelga quieto, sin estela ni ondas', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  const svg = page.locator('.cuarto svg.mascot');
  await expect(svg.locator('.esteto-campana')).toHaveCSS('animation-name', 'none');
  for (const e of await svg.locator('.esteto-estela, .esteto-ondas, .esteto-chispa').all())
    await expect(e).toHaveCSS('opacity', '0');
});

test('está a la venta en la tienda y se ve de perfil con el porta-suero', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: 900000 } });
  await expect(page.locator(`[data-item="${ID}"] svg.anim-ausculta .esteto-campana`)).toHaveCount(1);
  await expect(page.locator(`[data-item="${ID}"]`)).not.toContainText('taller');
  const perfil = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: ['portaSueroCompanero', id] });
    return document.querySelector('.suero-cuerpo').innerHTML.includes('#E79A12');
  }, ID);
  expect(perfil).toBe(true);
});
