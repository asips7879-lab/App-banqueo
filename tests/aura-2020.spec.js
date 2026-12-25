// Aura de 20/20: ilustración de Jorge; respira detrás de Hemi y se enciende el día en que saca 17 o más.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'aura2020';
const PUESTO = { owned: [ID], equip: [ID] };
const HEMI = '.cuarto svg.mascot';

test('la imagen del aura existe y pesa poco', () => {
  expect(fs.statSync(path.join(__dirname, '..', 'img/accesorios/aura2020.webp')).size).toBeLessThan(
    60 * 1024,
  );
});

test('se enciende solo el día en que saca 17 o más', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const variante = (...bancos) =>
    page.evaluate((lista) => {
      S.bancos = lista.map(([nota, dias], i) => ({
        id: `b${i}`,
        ts: i + 1,
        fecha: addDays(today(), -dias),
        ids: [],
        nota,
      }));
      document.querySelector('#view').innerHTML = hemiAhora();
      const g = document.querySelector('#view [data-accesorio="aura2020"]');
      return [g.dataset.variante || '', g.querySelector('.aura20-doble').getAttribute('opacity')];
    }, bancos);
  expect(await variante()).toEqual(['', '0']);
  expect(await variante([16, 0])).toEqual(['', '0']);
  expect(await variante([20, 1])).toEqual(['', '0']); // fue ayer
  expect(await variante([17, 0])).toEqual(['encendida', '1']);
  expect(await variante([18, 0], [9, 0])).toEqual(['encendida', '1']); // otro examen flojo no la apaga
});

test('va detrás de Hemi, y en calma respira', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const r = await page.evaluate(() => {
    document.querySelector('#view').innerHTML = hemiAhora({ cls: 'vivo' });
    const de = (c) => document.querySelector(`#view ${c}`);
    return {
      detras: !!(de('.aura20').compareDocumentPosition(de('.hemi-brazo-i')) & 4),
      anim: getComputedStyle(de('.aura20-llama')).animationName,
    };
  });
  expect(r).toEqual({ detras: true, anim: 'aura20-respira' });
});

test('el gesto: aprieta los puños, el aura crece y salta el «20», al compás', async ({ app, page }) => {
  await app.abrir();
  const [anims, dur, cabe] = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.querySelector('#view').innerHTML =
      `<div style="width:240px;margin:60px">${hemi({ equip: [id], animo: pose.animo, pose, cls: 'vivo' })}</div>`;
    const de = (c) => document.querySelector(`#view ${c}`);
    const anims = ['aura20-llama', 'aura20-doble', 'aura20-nota'].map((c) => {
      const s = getComputedStyle(de(`.${c}`));
      return [s.animationName, parseFloat(s.animationDuration)];
    });
    // el «20» queda por encima de los ojos
    const n = de('.aura20-nota').getBBox();
    return [anims, POSES_FLUIDAS.veinte.dur, n.y + n.height < OJOS[0].y - OJOS[0].r];
  }, ID);
  expect(anims).toEqual([
    ['aura20-crece', dur],
    ['aura20-dobla', dur],
    ['aura20-nota', dur],
  ]);
  expect(cabe).toBe(true);
});

test('al abrir la app la enciende, también con algo en la mano derecha', async ({ app, page }) => {
  await app.abrir();
  const de = (...equip) =>
    page.evaluate((e) => gestosInicio('feliz', e, 0).map((g) => g.pose.anim), [ID, ...equip]);
  expect(await de()).toEqual(['anim-veinte']);
  expect(await de('cafeGuardia')).toContain('anim-veinte');
  expect(await de('linternaPupilas')).not.toContain('anim-veinte');
});

test('camina de perfil con ella, ajustada a su silueta', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const r = await page.evaluate(() => {
    const svg = document.querySelector('.cuarto svg.mascot'),
      ancho = () => svg.querySelector('.aura20-llama').getBoundingClientRect().width / svg.clientWidth;
    document.head.insertAdjacentHTML(
      'beforeend',
      '<style>*{animation:none!important;transition:none!important}</style>',
    );
    const frente = ancho();
    svg.classList.add('gira', 'camina');
    return [svg.querySelectorAll('.suero-perfil').length > 0, ancho() / frente];
  });
  expect(r[0]).toBe(true);
  expect(r[1]).toBeLessThan(0.75);
});

test('con movimiento reducido se queda quieta y sin «20»', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  const llama = page.locator(`${HEMI} .aura20-llama`);
  await expect(llama).toHaveCSS('animation-name', 'none');
  await expect(llama).toBeVisible();
  await expect(page.locator(`${HEMI} .aura20-nota`)).toHaveCount(0);
});

test('está a la venta en la tienda', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: 900000 } });
  await expect(page.locator(`[data-item="${ID}"] svg.anim-veinte .aura20-nota`)).toHaveCount(1);
  await expect(page.locator(`[data-item="${ID}"]`)).not.toContainText('taller');
});
