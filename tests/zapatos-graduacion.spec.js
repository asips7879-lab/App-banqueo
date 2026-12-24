// Zapatos de graduación: ilustración de Jorge; cuando Hemi celebra, zapatea (tap-tap con un pie y con el otro).
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'zapatosGraduacion';
// Giro de cada zapato (0: suela en el piso) y rayitas del golpe a lo largo de dos zapateos
const zapateo = (page, op) =>
  page.evaluate((op) => {
    document.body.innerHTML = `<div class="x">${hemi(op)}</div>`;
    const svg = document.querySelector('.x svg'),
      h = armarHemi(svg);
    return Array.from({ length: 144 }, (_, i) => {
      moverHemi(h, i / 60);
      return {
        punta: [...svg.querySelectorAll('.hemi-pie')].map((g) =>
          Math.abs(+g.getAttribute('transform').match(/rotate\(([-\d.]+)/)[1]),
        ),
        rayas: [...svg.querySelectorAll('.zapato-tap')].map((g) => +g.getAttribute('opacity')),
        tobillo: [...svg.querySelectorAll('.hemi-pie')].map(
          (g) => +g.getAttribute('transform').match(/translate\([-\d.]+ ([-\d.]+)/)[1],
        ),
      };
    });
  }, op);
// Cuántas veces baja la punta de golpe
const golpes = (cuadros, n) =>
  cuadros.filter((q, i) => i && cuadros[i - 1].punta[n] > 6 && q.punta[n] <= 6).length;

test('la imagen del zapato existe y pesa poco', () => {
  expect(fs.statSync(path.join(__dirname, '..', 'img/accesorios/zapato-graduacion.webp')).size).toBeLessThan(
    40 * 1024,
  );
});

test('al celebrar zapatea: tap-tap con un pie y tap-tap con el otro, con sus rayitas', async ({
  app,
  page,
}) => {
  await app.abrir();
  const c = await zapateo(page, { animo: 'celebrando', equip: [ID] });
  expect([golpes(c, 0), golpes(c, 1)]).toEqual([2, 2]);
  for (const q of c) {
    expect(Math.min(...q.punta), 'siempre pisa con uno').toBeLessThan(1);
    expect(Math.min(...q.tobillo), 'no salta').toBeGreaterThan(195);
  }
  for (const n of [0, 1]) expect(Math.max(...c.map((q) => q.rayas[n]))).toBeGreaterThan(0.8);
});

test('sin celebrar no zapatea, y sin los zapatos celebra como siempre', async ({ app, page }) => {
  await app.abrir();
  const [feliz, sin] = await page.evaluate(
    (id) => [hemi({ animo: 'feliz', equip: [id] }), hemi({ animo: 'celebrando' })],
    ID,
  );
  expect(feliz).not.toContain('zapato-tap');
  expect(sin).toContain('data-piernas="correr"');
  expect(sin).toContain('data-mueve="celebrando"');
});

test('con el terno se acomoda la solapa mientras zapatea', async ({ app, page }) => {
  await app.abrir();
  await page.evaluate((id) => {
    S.equip = ['ternoSustentacion', id];
    startQuiz(
      Array.from({ length: 20 }, (_, i) => PREGUNTAS[i % PREGUNTAS.length]),
      'practica',
    );
    clearInterval(Q.tick);
    Q.res = Q.list.map((q, i) => ({ q, ok: i < 18 }));
    Q.finished = true;
    renderResults();
  }, ID);
  await expect(page.locator('.res-hemi svg.anim-solapa .zapato-tap')).toHaveCount(2);
  const c = await page.evaluate((id) => POSE_TIENDA.ternoSustentacion, ID);
  const cuadros = await zapateo(page, {
    animo: 'celebrando',
    equip: ['ternoSustentacion', ID],
    pose: c,
  });
  expect(golpes(cuadros, 0) + golpes(cuadros, 1)).toBeGreaterThanOrEqual(3);
});

test('al abrir la app zapatea, y en los gestos en que salta no zapatea en el aire', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const equip = ['corbatinPediatra', id],
      gestos = gestosInicio('feliz', equip, 0);
    return gestos.map(({ pose }) => [
      pose.anim,
      hemi({ animo: pose.animo, equip, pose }).includes('zapato-tap'),
    ]);
  }, ID);
  expect(r).toEqual([
    ['anim-porra', false],
    ['anim-zapateo', true],
  ]);
});

test('en la tienda zapatea; con movimiento reducido no hay rayitas ni destello', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ vista: 'tienda', estado: { xp: 900000 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await expect(t.locator('svg.anim-zapateo')).toHaveCount(1);
  await expect(t).not.toContainText('taller');
  for (const g of await t.locator('.zapato-tap, .zapato-brillo').all())
    await expect(g).toHaveCSS('opacity', '0');
});

test('con el porta-suero camina de perfil con los zapatos puestos', async ({ app, page }) => {
  await app.abrir();
  const n = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ animo: 'sonriente', equip: ['portaSueroCompanero', id] });
    return document.querySelectorAll('.suero-zancada image').length;
  }, ID);
  expect(n).toBe(2);
});
