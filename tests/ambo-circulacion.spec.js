// Ambo «Circulación»: ilustración de Jorge; los glóbulos del estampado circulan por la tela.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'amboCirculacion';
const PUESTO = { owned: [ID], equip: [ID] };
const HERO = '.cuarto svg.mascot';
// Sitio de cada glóbulo en unidades de Hemi
const sitios = (svg) =>
  svg.evaluate((s) => {
    const m = s.querySelector('[data-accesorio]').getScreenCTM().inverse();
    return [...s.querySelectorAll('.globulo')].map((g) => {
      const r = g.querySelector('image').getBoundingClientRect(),
        p = new DOMPoint(r.x + r.width / 2, r.y + r.height / 2).matrixTransform(m);
      return [p.x, p.y];
    });
  });

test('las imágenes de los glóbulos existen y pesan poco', () => {
  for (const n of [1, 2, 3, 4])
    expect(
      fs.statSync(path.join(__dirname, '..', `img/accesorios/globulo-${n}.webp`)).size,
      `${n}`,
    ).toBeLessThan(8 * 1024);
});

test('la chaqueta va ceñida al cuerpo, con manga corta y pantalón', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: [id] });
    const tela = document.querySelector(`[data-accesorio="${id}"] clipPath path`),
      largo = tela.getTotalLength(),
      holgura = Array.from({ length: 200 }, (_, i) => tela.getPointAtLength((largo * i) / 200))
        .filter((p) => p.y > 145 && Math.hypot((p.x - CU.x) / CU.rx, (p.y - CU.y) / CU.ry) > 0.9)
        .map((p) => (Math.hypot((p.x - CU.x) / CU.rx, (p.y - CU.y) / CU.ry) - 1) * CU.ry);
    return {
      n: holgura.length,
      min: Math.min(...holgura),
      max: Math.max(...holgura),
      mangas: document.querySelectorAll('.hemi-manga .flujo').length,
      piernas: document.querySelectorAll('.hemi-pierna .flujo').length,
      sin: hemi().includes('flujo'),
    };
  }, ID);
  expect(r.n).toBeGreaterThan(20);
  expect(r.min).toBeGreaterThan(1.4); // tapa el borde del cuerpo
  expect(r.max).toBeLessThan(7);
  expect([r.mangas, r.piernas, r.sin]).toEqual([6, 6, false]);
});

test('los glóbulos circulan todos hacia el mismo lado y sin saltos', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const en = async (u) => {
    await page.locator(HERO).evaluate((s, u) => {
      for (const a of s.getAnimations({ subtree: true })) {
        a.pause();
        if (a.animationName === 'circula') a.currentTime = u * a.effect.getComputedTiming().duration;
      }
    }, u);
    return sitios(page.locator(HERO));
  };
  const a = await en(0),
    b = await en(0.02),
    c = await en(1);
  expect(a.length).toBeGreaterThan(10);
  let avanzan = 0;
  a.forEach(([x, y], i) => {
    const d = Math.hypot(b[i][0] - x, b[i][1] - y);
    if (d < 12) avanzan += b[i][0] > x - 1; // el que llega al final vuelve a empezar, fuera de la tela
    expect(Math.hypot(c[i][0] - x, c[i][1] - y), 'da la vuelta completa').toBeLessThan(1);
  });
  expect(avanzan).toBeGreaterThanOrEqual(a.length - 2);
});

test('circulan más lento en las preguntas y más rápido al celebrar', async ({ app, page }) => {
  await app.abrir();
  const [examen, calma, celebra] = await page.evaluate(
    (id) =>
      [{ animo: 'sonriente', ctx: { examen: true } }, { animo: 'sonriente' }, { animo: 'celebrando' }].map(
        (op) => {
          document.querySelector('#view').innerHTML = hemi({ ...op, equip: [id], cls: 'vivo' });
          const dura = (s) => parseFloat(getComputedStyle(document.querySelector(s)).animationDuration);
          return [
            dura('#view .globulo'),
            dura('#view .hemi-manga .flujo'),
            dura('#view .hemi-pierna .flujo'),
          ];
        },
      ),
    ID,
  );
  for (const i of [0, 1, 2]) {
    expect(examen[i]).toBeGreaterThan(calma[i] * 1.5);
    expect(celebra[i]).toBeLessThan(calma[i] / 1.5);
  }
});

test('con movimiento reducido quedan quietos, repartidos por la tela', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  await expect(page.locator(`${HERO} .globulo`).first()).toHaveCSS('animation-name', 'none');
  const xs = (await sitios(page.locator(HERO))).map(([x]) => x);
  expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(90);
});

test('está a la venta en la tienda y se ve de perfil con el porta-suero', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: 900000 } });
  await expect(page.locator(`[data-item="${ID}"] svg.anim-presume .globulo`).first()).toBeAttached();
  await expect(page.locator(`[data-item="${ID}"]`)).not.toContainText('taller');
  const perfil = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: ['portaSueroCompanero', id] });
    return document.querySelectorAll('.suero-cuerpo .flujo').length;
  }, ID);
  expect(perfil).toBeGreaterThan(0);
});
