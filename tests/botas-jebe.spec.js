// Botas de jebe: ilustración de Jorge; Hemi salta en un charco al terminar un examen de 40 preguntas o más.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const PUESTO = { owned: ['botasJebe'], equip: ['botasJebe'] };

test('las imágenes de la bota existen y pesan poco', () => {
  for (const n of ['', '-frente'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/bota-jebe${n}.webp`)).size, n).toBeLessThan(
      60 * 1024,
    );
});

test('en todas las posturas la pierna entra por la boca de la bota, entre el fondo y el frente', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate(() =>
    Object.keys(PIERNAS).map((piernas) => {
      document.body.innerHTML = `<div style="width:480px">${hemi({ equip: ['botasJebe'], pose: { piernas } })}</div>`;
      const capa = document.querySelector('[data-accesorio="botasJebe"]');
      const orden = [...capa.children].map((e) => (e.querySelector('image') ? 'bota' : 'pierna'));
      // el final de cada pierna, en coordenadas de su bota: centrado y a la altura de la boca
      const { zapatos, i, d } = conBotas(PIERNAS[piernas], DIBUJO_ACC.botasJebe.cana);
      const fin = [i, d].map((ps, n) => {
        const bota = capa.children[n].getCTM().inverse();
        const p = new DOMPoint(...ps.at(-1)).matrixTransform(
          document.querySelector('.hemi-piernas').getCTM(),
        );
        const q = p.matrixTransform(bota);
        return [Math.abs(q.x) < 2, q.y < -20 && q.y > -30];
      });
      return {
        piernas,
        bien: fin.flat().every(Boolean),
        bota: orden[0],
        frente: orden.at(-1),
        n: zapatos.length,
      };
    }),
  );
  for (const x of r)
    expect(x).toEqual({ piernas: x.piernas, bien: true, bota: 'bota', frente: 'bota', n: 2 });
});

test('sin botas, las piernas y los zapatos quedan como siempre', async ({ app, page }) => {
  await app.abrir();
  const n = await page.evaluate(() => {
    document.body.innerHTML = hemi({ animo: 'feliz' });
    return document.querySelectorAll('.hemi-piernas image, .botas-charco').length;
  });
  expect(n).toBe(0);
});

// Muestra los resultados de un examen con esas preguntas, todas acertadas
const resultados = (page, n) =>
  page.evaluate((n) => {
    const base = PREGUNTAS[0];
    const list = Array.from({ length: n }, () => base);
    const res = list.map((q) => ({ q, ok: true, elegida: q.r, seguro: false }));
    Q = { mode: 'practica', list, res, i: n - 1, resultado: null };
    renderResults();
  }, n);
const charco = (page) => page.locator('.res-hemi .botas-charco');

test('con 40 preguntas salta en el charco y luego queda en calma; con 39, no hay charco', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: PUESTO });
  await resultados(page, 39);
  await expect(page.locator('.res-hemi [data-accesorio="botasJebe"]')).toHaveCount(1);
  await expect(charco(page)).toHaveCount(0);
  await resultados(page, 40);
  await expect(charco(page)).toHaveCount(1);
  const corre = () =>
    page
      .locator('.res-hemi svg')
      .evaluate(
        (e) => e.getAnimations({ subtree: true }).filter((a) => /^botas-/.test(a.animationName)).length,
      );
  expect(await corre()).toBe(1); // el chapuzón
  // a la par, Hemi salta (js/movimiento.js): a 1,8 s, lo más alto
  const alto = (s) =>
    page.locator('.res-hemi svg').evaluate((svg, s) => {
      const copia = svg.cloneNode(true);
      moverHemi(armarHemi(copia), s);
      return new DOMMatrix(copia.querySelector('.hemi-todo').style.transform).transformPoint({
        x: 118,
        y: 150,
      }).y;
    }, s);
  expect((await alto(0)) - (await alto(1.8))).toBeGreaterThan(20);
  await expect.poll(corre, { timeout: 9000 }).toBe(0);
  await expect(charco(page)).toBeVisible();
  await expect(charco(page).locator('.botas-chapuzon')).toHaveCSS('opacity', '0');
  // y no vuelve a saltar en el charco: sigue con su ánimo, sin un tirón al cambiar
  const tiron = await page.evaluate(() => {
    const svg = document.querySelector('.res-hemi svg').cloneNode(true);
    const antes = armarHemi(svg),
      h = calmar(antes, svg),
      t0 = h.part.inicio || 0;
    return [
      !!h.part.vueltas,
      Math.abs(antes.curvas.y(0)[0] - h.curvas.y(t0)[0]),
      ...h.brazos.map((b, i) =>
        Math.max(...b.curva(t0).map((v, j) => Math.abs(v - antes.brazos[i].curva(0)[j]))),
      ),
    ];
  });
  expect(tiron[0]).toBe(false);
  tiron.slice(1).forEach((d) => expect(d).toBeLessThan(0.01));
});

test('sin las botas puestas, un examen de 40 no trae charco', async ({ app, page }) => {
  await app.abrir();
  await resultados(page, 40);
  await expect(page.locator('.res-hemi svg')).toHaveCount(1);
  await expect(charco(page)).toHaveCount(0);
});

test('con reducir movimiento: de pie en el charco, sin salpicar', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  await resultados(page, 40);
  await expect(charco(page)).toBeVisible();
  await expect(charco(page).locator('.botas-chapuzon')).toHaveCSS('opacity', '0');
  expect(await charco(page).evaluate((g) => g.getAnimations({ subtree: true }).length)).toBe(0);
});

test('en la tienda se compran desde el nivel 8 y Hemi repite los saltos', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 238, xp: 10750 } });
  const t = page.locator('[data-item="botasJebe"]');
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('svg')).toHaveClass(/vivo/);
  const veces = await t
    .locator('.botas-chapuzon')
    .evaluate((g) => g.getAnimations().map((a) => [a.animationName, a.effect.getTiming().iterations]));
  expect(veces).toContainEqual(['botas-chapuzon', Infinity]);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain('botasJebe');
  expect(s.coins).toBe(0);
});
