// Corona de hemoglobina: ilustración de Jorge; sus 4 gemas se encienden una por una, cada vez más rápido.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, LOGROS } = require('./ayudantes');

const ID = 'coronaHemoglobina';
const PUESTA = { owned: [ID], equip: [ID], logros: [...LOGROS, 'tetramero'], marcas: ['secretos'] };

test('las imágenes de la corona existen y pesan poco', () => {
  for (const n of ['corona-hb', 'corona-hb-gema'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('las gemas se encienden en orden, cada vez más rápido, y ya no se apagan', async ({ app, page }) => {
  await app.abrir();
  const { veces, dur, css } = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.querySelector('#view').innerHTML = hemi({ equip: [id], animo: pose.animo, pose, cls: 'vivo' });
    const gemas = [...document.querySelectorAll('#view .corona-hb-gema')],
      anims = gemas.map((g) => g.getAnimations()[0]);
    anims.forEach((a) => a.pause());
    const veces = gemas.map(() => []);
    for (let t = 0; t < 5150; t += 50)
      gemas.forEach((g, i) => {
        anims[i].currentTime = t;
        if (+getComputedStyle(g).opacity > 0.5) veces[i].push(t);
      });
    return {
      veces,
      dur: POSES_FLUIDAS.corona.dur * 1000,
      css: anims.map((a) => a.effect.getTiming().duration),
    };
  }, ID);
  expect(css).toEqual([dur, dur, dur, dur]);
  // al empezar cada vuelta se apagan; desde que se enciende, cada una sigue así hasta el final
  const desde = veces.map((v) => v.filter((t) => t > 400)[0]);
  veces.forEach((v, i) => expect(v.filter((t) => t >= desde[i])).toHaveLength((5150 - desde[i]) / 50));
  const pausas = desde.slice(1).map((t, i) => t - desde[i]);
  expect(desde[0]).toBeGreaterThan(600);
  expect(pausas[0]).toBeGreaterThan(pausas[1]);
  expect(pausas[1]).toBeGreaterThan(pausas[2]);
  expect(pausas[2]).toBeGreaterThan(100);
});

test('puesta y en calma tiene las 4 gemas encendidas, sin destellos', async ({ app, page }) => {
  await app.abrir({ estado: PUESTA });
  const r = await page.evaluate((id) => {
    document.querySelector('#view').innerHTML = hemi({ equip: [id], cls: 'vivo' });
    return [
      [...document.querySelectorAll('#view .corona-hb-gema')].map((g) => getComputedStyle(g).opacity),
      document.querySelectorAll('#view .corona-hb-destello, #view .corona-hb-barrido').length,
    ];
  }, ID);
  expect(r).toEqual([['1', '1', '1', '1'], 0]);
});

test('no tapa los ojos ni las cejas y no sube más que el moño de concentración', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    document.body.innerHTML = `<div style="width:480px;margin-top:100px">${hemi({ equip: [id] })}</div>`;
    const caja = (s) => document.querySelector(s).getBoundingClientRect(),
      svg = caja('svg'),
      corona = caja('.hemi-cabeza image');
    return {
      cejas: caja('.hemi-cejas').top - corona.bottom,
      arriba: (corona.top - svg.top) / 2,
      centro: (corona.left + corona.right) / 4 - svg.left / 2,
    };
  }, ID);
  expect(r.cejas).toBeGreaterThan(-4); // las puntas de las cejas, a los lados del borde curvo
  expect(r.arriba).toBeGreaterThan(-12);
  expect(r.centro).toBeCloseTo(118, 0);
});

test('al abrir la app hace su gesto, también con algo en la mano', async ({ app, page }) => {
  await app.abrir();
  const de = (...equip) =>
    page.evaluate((e) => gestosInicio('feliz', e, 0).map((g) => g.pose.anim), [ID, ...equip]);
  expect(await de()).toEqual(['anim-corona']);
  for (const otro of ['cafeGuardia', 'bisturiDorado', 'escudoFerritina', 'linternaPupilas'])
    expect(await de(otro), otro).toContain('anim-corona');
});

test('con movimiento reducido, las gemas quedan encendidas y nada se mueve', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ vista: 'tienda', estado: PUESTA });
  const svg = page.locator(`[data-item="${ID}"] svg.mascot`);
  await expect(svg.locator('.corona-hb-gema')).toHaveCount(4);
  for (const g of await svg.locator('.corona-hb-gema').all()) {
    await expect(g).toHaveCSS('opacity', '1');
    await expect(g).toHaveCSS('animation-name', 'none');
  }
  for (const d of await svg.locator('.corona-hb-destello').all()) await expect(d).toHaveCSS('opacity', '0');
});

test('ganada se ve en la tienda con su gesto y en el Armario; ya no está en el taller', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: PUESTA });
  const tarjeta = page.locator(`[data-item="${ID}"]`);
  await expect(tarjeta.locator('svg.anim-corona .corona-hb-gema')).toHaveCount(4);
  await expect(tarjeta).not.toContainText('taller');
  await page.evaluate(() => (location.hash = 'armario'));
  await expect(page.locator(`.prenda[data-prenda="${ID}"]`)).toHaveAttribute('aria-pressed', 'true');
});

test('de perfil también la lleva', async ({ app, page }) => {
  await app.abrir();
  const n = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: [id], paseante: true });
    return document.querySelectorAll('.suero-perfil image[href*="corona-hb.webp"]').length;
  }, ID);
  expect(n).toBe(1);
});
