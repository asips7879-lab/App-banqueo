// Aureola de santo de guardia: ilustración de Jorge; flota sobre Hemi, brilla más con su racha y en su gesto él junta las manos.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'aureolaSantoGuardia';
const PUESTA = { owned: [ID], equip: [ID] };
// La dibuja al doble (2 px por unidad) y mide sus piezas, en unidades de Hemi
const medir = (page, op = {}) =>
  page.evaluate(
    ([id, op]) => {
      document.body.innerHTML = `<div style="width:480px;margin:200px">${hemi({ animo: 'sonriente', ...op, equip: [id, ...(op.equip || [])] })}</div>`;
      const svg = document.querySelector('svg.mascot').getBoundingClientRect();
      const caja = (s) => {
        const e = document.querySelector(s);
        if (!e) return null;
        const c = e.getBoundingClientRect();
        return { x: (c.x - svg.x) / 2, y: (c.y - svg.y) / 2, ancho: c.width / 2, alto: c.height / 2 };
      };
      return {
        aro: caja('.aureola-aro'),
        halo: caja('[data-accesorio="haloCelulaMadre"] image'),
        luz: +document.querySelector('.aureola-luz')?.style.getPropertyValue('--luz') || 0,
        destellos: document.querySelectorAll('.aureola-destello').length,
        notas: document.querySelectorAll('.aureola-nota').length,
      };
    },
    [ID, op],
  );
const abajo = ({ y, alto }) => y + alto * 0.624; // el lienzo es cuadrado: el aro termina al 62,4 %

test('las imágenes de la aureola existen y pesan poco', () => {
  for (const n of ['aro', 'resplandor', 'destello', 'nota'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/aureola-${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('brilla más con cada día de racha y a los 7 le salen destellos', async ({ app, page }) => {
  await app.abrir();
  const r = [];
  for (const racha of [0, 1, 4, 7, 30]) r.push(await medir(page, { ctx: { racha } }));
  const luz = r.map((x) => x.luz);
  expect(luz[0]).toBe(0);
  expect(luz[1]).toBeGreaterThan(0.2);
  expect(luz[2]).toBeGreaterThan(luz[1]);
  expect(luz[3]).toBe(1);
  expect(luz[4]).toBe(1);
  expect(r.map((x) => x.destellos)).toEqual([0, 0, 0, 3, 3]);
  expect(r.every((x) => x.notas === 0)).toBe(true); // las notas, solo en el gesto
});

test('flota sin tocar la cabeza, el afro ni el halo de célula madre', async ({ app, page }) => {
  await app.abrir();
  const { aro } = await medir(page);
  expect(aro.x + aro.ancho / 2).toBeCloseTo(118, 0);
  expect(abajo(aro)).toBeLessThan(30); // la cabeza empieza en 38
  const conAfro = await medir(page, { equip: ['afroBolsillos'] });
  expect(abajo(conAfro.aro)).toBeLessThan(abajo(aro) - 5);
  const conHalo = await medir(page, { equip: ['haloCelulaMadre'] });
  expect(abajo(conHalo.aro)).toBeLessThan(conHalo.halo.y);
});

test('el birrete de la evolución toma su sitio', async ({ app, page }) => {
  await app.abrir();
  expect((await medir(page, { extra: ['birrete'] })).aro).toBeNull();
});

test('junta las palmas: suben abiertas, se tocan sin tapar la boca y las vuelve a bajar', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.body.innerHTML = `<div style="width:480px;margin:200px">${hemi({ animo: pose.animo, equip: [id], pose })}</div>`;
    const svg = document.querySelector('svg.mascot'),
      h = armarHemi(svg);
    return [0, 0.95, 1.6, 2.6, 3.6, 4.9].map((t) => {
      moverHemi(h, t);
      const palmas = ['i', 'd'].map((l) =>
          svg.querySelector(`.hemi-brazo-${l} .guante-palma`).getBoundingClientRect(),
        ),
        juntas = palmas.every((c) => c.width > 0); // ocultas miden 0
      return {
        juntas,
        hueco: (palmas[1].left - palmas[0].right) / 2,
        bajoBoca: (palmas[0].top - svg.querySelector('.hemi-boca').getBoundingClientRect().bottom) / 2,
      };
    });
  }, ID);
  expect(r.map((x) => x.juntas)).toEqual([false, false, true, true, true, false]);
  for (const x of r.filter((x) => x.juntas)) {
    expect(x.hueco).toBeGreaterThan(-4); // solo se pisan los contornos
    expect(x.hueco).toBeLessThan(1);
    expect(x.bajoBoca).toBeGreaterThan(-1);
  }
});

test('al abrir la app hace su gesto con cualquier racha, si tiene las dos manos libres', async ({
  app,
  page,
}) => {
  await app.abrir();
  const de = (...equip) =>
    page.evaluate((e) => gestosInicio('feliz', e, 0).map((g) => g.pose.anim), [ID, ...equip]);
  expect(await de()).toEqual(['anim-aureola']);
  expect(await de('portaSueroCompanero')).not.toContain('anim-aureola');
  expect(await de('cafeGuardia')).not.toContain('anim-aureola');
});

test('en la tienda se ve entera dentro de su tarjeta, encendida y con notas', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: PUESTA });
  const tarjeta = page.locator(`[data-item="${ID}"]`);
  await expect(tarjeta).not.toContainText('taller');
  await expect(tarjeta.locator('svg.anim-aureola .aureola-nota')).toHaveCount(4);
  const [aro, borde] = await Promise.all([
    tarjeta.locator('.aureola-aro').boundingBox(),
    tarjeta.boundingBox(),
  ]);
  expect(aro.y + aro.height * 0.13).toBeGreaterThan(borde.y); // el resplandor empieza al 13 % del lienzo
});

test('con movimiento reducido queda quieta y encendida', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ vista: 'tienda', estado: PUESTA });
  const svg = page.locator(`[data-item="${ID}"] svg.mascot`);
  await expect(svg.locator('.aureola-luz')).toHaveCSS('opacity', '1');
  for (const s of ['.aureola-flota', '.aureola-luz', '.aureola-destello', '.aureola-nota'])
    for (const e of await svg.locator(s).all()) await expect(e).toHaveCSS('animation-name', 'none');
});

test('al pasear de perfil queda sobre la cabeza', async ({ app, page }) => {
  await app.abrir({ estado: PUESTA });
  const lejos = await page.evaluate(async () => {
    const svg = document.querySelector('.cuarto svg.mascot');
    svg.style.setProperty('animation', 'none');
    svg.classList.add('gira', 'camina');
    await new Promise((r) => setTimeout(r, 500));
    const centro = (e) => {
      const c = e.getBoundingClientRect();
      return c.x + c.width / 2;
    };
    const u = svg.getBoundingClientRect().width / 240;
    return (centro(svg.querySelector('.aureola-aro')) - centro(svg.querySelector('.suero-voltea'))) / u;
  });
  expect(Math.abs(lejos)).toBeLessThan(14);
});

test('en el Armario la miniatura no se sale de su recuadro', async ({ app, page }) => {
  await app.abrir({ vista: 'armario', estado: PUESTA });
  const prenda = page.locator(`[data-prenda="${ID}"]`);
  const [aro, borde] = await Promise.all([
    prenda.locator('.aureola-aro').boundingBox(),
    prenda.boundingBox(),
  ]);
  expect(aro.y + aro.height * 0.13).toBeGreaterThan(borde.y);
});
