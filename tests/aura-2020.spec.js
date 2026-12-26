// Aura de 20/20: ilustración de Jorge; respira detrás de Hemi y se enciende el día en que saca 17 o más.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'aura2020';
const PUESTO = { owned: [ID], equip: [ID] };
const HEMI = '.cuarto svg.mascot';

test('las imágenes del aura existen y pesan poco', () => {
  for (const n of ['aura2020', 'poder-pelo', 'poder-seria', 'poder-grito', 'poder-furia'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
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

test('se transforma al compás: serio con el pelo dorado, grito con el aura en alto y el «20»', async ({
  app,
  page,
}) => {
  await app.abrir();
  const [duran, fotos, dur] = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id],
      { dur } = POSES_FLUIDAS.veinte;
    document.querySelector('#view').innerHTML = hemi({ equip: [id], animo: pose.animo, pose, cls: 'vivo' });
    const svg = document.querySelector('#view svg'),
      partes = [
        'poder-antes',
        'poder-seria',
        'poder-grito',
        'poder-furia',
        'poder-pelo',
        'aura20-doble',
        'aura20-nota',
      ],
      de = (c) => getComputedStyle(svg.querySelector(`.${c}`));
    const duran = [...partes, 'aura20-llama'].map((c) => parseFloat(de(c).animationDuration));
    const anims = svg.getAnimations({ subtree: true });
    return [
      duran,
      [0.2, 1.5, 3, 4.6, 6.2].map((t) => {
        anims.forEach((a) => {
          a.pause();
          a.currentTime = t * 1000;
        });
        return partes.filter((c) => +de(c).opacity > 0.9).join(' ');
      }),
      dur,
    ];
  }, ID);
  expect(new Set(duran)).toEqual(new Set([dur]));
  expect(fotos).toEqual([
    'poder-antes',
    'poder-seria poder-pelo',
    'poder-grito poder-pelo aura20-doble',
    'poder-furia poder-pelo aura20-doble aura20-nota',
    'poder-antes',
  ]);
});

test('con algo en la cabeza se transforma sin el pelo', async ({ app, page }) => {
  await app.abrir();
  const partes = (...equip) =>
    page.evaluate(
      ([id, equip]) => {
        document.body.innerHTML = hemi({ equip: [id, ...equip], pose: POSE_TIENDA[id] });
        return ['pelo', 'grito'].map((c) => !!document.querySelector(`.poder-${c}`));
      },
      [ID, equip],
    );
  expect(await partes()).toEqual([true, true]);
  expect(await partes('birrete')).toEqual([false, true]);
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

test('con movimiento reducido se queda quieta y no se transforma', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  const llama = page.locator(`${HEMI} .aura20-llama`);
  await expect(llama).toHaveCSS('animation-name', 'none');
  await expect(llama).toBeVisible();
  // tampoco se transforma: en la pose del gesto se ve su cara de siempre
  const r = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: [id], pose: POSE_TIENDA[id], cls: 'vivo' });
    return ['antes', 'seria', 'grito', 'furia', 'pelo'].map(
      (c) => getComputedStyle(document.querySelector(`.poder-${c}`)).opacity,
    );
  }, ID);
  expect(r).toEqual(['1', '0', '0', '0', '0']);
});

test('está a la venta en la tienda', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: 900000 } });
  await expect(page.locator(`[data-item="${ID}"] svg.anim-veinte .aura20-nota`)).toHaveCount(1);
  await expect(page.locator(`[data-item="${ID}"]`)).not.toContainText('taller');
});
