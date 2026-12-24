// N95 de batalla: ilustración de Jorge; al terminar un examen Hemi se la quita y le queda la marca unos segundos.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'n95Batalla';
const PUESTO = { owned: [ID], equip: [ID] };
// Dónde está la N95 del Hemi de `sel` (cara, frente: a medio camino, cuelga) y si se ve la marca
const LEER = (sel) => {
  const svg = document.querySelector(sel);
  const ve = (n) => {
    const e = svg.querySelector('.n95-' + n);
    return !!e && getComputedStyle(e).display !== 'none';
  };
  const marca = svg.querySelector('.n95-marca');
  return {
    en: ['cara', 'frente', 'cuelga'].filter(ve).join('+'),
    marca: marca ? +(+getComputedStyle(marca).opacity).toFixed(1) : 0,
    boca: !!svg.querySelector('.hemi-boca'),
  };
};
const leer = (page, donde) => page.evaluate(LEER, `${donde} svg.mascot`);
// Los momentos `ts` de la escena, sin esperar al reloj
const escena = (page, op, ts) =>
  page.evaluate(
    ([op, ts, LEER]) => {
      document.body.innerHTML = `<div class="x">${hemi(op)}</div>`; // sin «vivo»: aquí la mueve la prueba
      const h = armarHemi(document.querySelector('.x svg')),
        leer = eval(LEER);
      return ts.map((t) => (moverHemi(h, t), leer('.x svg')));
    },
    [op, ts, `(${LEER})`],
  );
// Termina de verdad un examen de n preguntas, pinta sus resultados y dice cómo se ve Hemi en su primer cuadro
const resultados = (page, n = 2) =>
  page.evaluate(
    ([n, LEER]) => {
      const list = PREGUNTAS.slice(0, n);
      Q = { mode: 'practica', list, res: list.map((q) => ({ q, ok: true, seguro: false })), i: 0 };
      cerrarExamen();
      renderResults();
      return new Promise((listo) =>
        requestAnimationFrame(() => requestAnimationFrame(() => listo(eval(LEER)('.res-hemi svg.mascot')))),
      );
    },
    [n, `(${LEER})`],
  );
const pose = (page) => page.evaluate((id) => POSE_TIENDA[id], ID);

test('las imágenes de la N95 existen y pesan poco', () => {
  for (const n of ['n95', 'n95-mano', 'n95-marca'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('en el Inicio, las preguntas y la explicación la lleva puesta', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  // pasado el gesto con que abre la app
  await page.evaluate(() => {
    primerInicio -= 20000;
    route();
  });
  const puesta = { en: 'cara', marca: 0, boca: false };
  expect(await leer(page, '.cuarto')).toEqual(puesta);
  await page.evaluate(() => startQuiz(PREGUNTAS.slice(0, 2), 'practica'));
  expect(await leer(page, '.mini-hemi')).toEqual(puesta);
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
  await expect(page.locator('.fb-hemi svg')).toBeVisible();
  expect(await leer(page, '.fb-hemi')).toEqual(puesta);
});

test('en Resultados se la quita, la marca se borra y sigue con la N95 en la mano', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  expect((await resultados(page)).en).toBe('cara'); // empieza con ella puesta
  const svg = page.locator('.res-hemi svg');
  await expect(svg).toHaveAttribute('data-mueve', 'n95');
  await expect
    .poll(() => leer(page, '.res-hemi'), { intervals: [50] })
    .toEqual({ en: 'cuelga', marca: 1, boca: true });
  await expect
    .poll(() => svg.evaluate((e) => e.dataset.mueve === e.dataset.animo), { timeout: 12000 })
    .toBe(true);
  await page.waitForTimeout(700); // el paso a su ánimo dura medio segundo
  expect(await leer(page, '.res-hemi')).toEqual({ en: 'cuelga', marca: 0, boca: true });
});

test('la tienda: se la quita, se borra la marca y se la vuelve a poner', async ({ app, page }) => {
  await app.abrir();
  const p = await pose(page);
  const r = await escena(page, { equip: [ID], animo: p.animo, pose: p }, [0.5, 1.15, 2, 4.8, 6.3, 6.95, 7.5]);
  expect(r.map((x) => x.en)).toEqual(['cara', 'frente', 'cuelga', 'cuelga', 'cuelga', 'frente', 'cara']);
  expect(r.map((x) => x.marca)).toEqual([0, 1, 1, 1, 0, 0, 0]);
});

test('en cada momento se ve una sola N95: ni la mano vacía ni dos a la vez', async ({ app, page }) => {
  await app.abrir();
  const ts = Array.from({ length: 159 }, (_, i) => i * 0.05);
  const p = await pose(page);
  const veces = [
    await escena(page, { equip: [ID], animo: p.animo, pose: p }, ts),
    await escena(page, { equip: [ID], animo: 'feliz', pose: { ctx: { suelta: true } } }, ts.slice(0, 132)),
  ];
  for (const v of veces)
    expect(v.map((x, i) => [ts[i], x.en]).filter(([, en]) => !/^(cara|frente|cuelga)$/.test(en))).toEqual([]);
});

test('no se la quita con la izquierda ocupada, en el charco, con la solapa ni indignado', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const ve = (op) => /n95-cuelga/.test(hemi({ animo: 'feliz', pose: { ctx: { suelta: true } }, ...op }));
    const ocupan = Object.keys(DIBUJO_ACC).filter(ocupaIzquierda);
    return {
      libre: ve({ equip: [id, 'cafeGuardia'] }),
      ocupada: ocupan.filter((o) => ve({ equip: [id, o] })),
      cuantos: ocupan.length,
      charco: ve({ equip: [id, 'botasJebe'], pose: { ctx: { suelta: true, charco: true } } }),
      solapa: ve({
        equip: [id, 'ternoSustentacion'],
        pose: { ...POSE_TIENDA.ternoSustentacion, ctx: { suelta: true } },
      }),
      indignado: ve({ equip: [id], indignado: true }),
    };
  }, ID);
  expect(r).toEqual({
    libre: true,
    ocupada: [],
    cuantos: r.cuantos,
    charco: false,
    solapa: false,
    indignado: false,
  });
  expect(r.cuantos).toBeGreaterThan(4);
});

test('la marca va en la piel: debajo de la ropa y de los ojos', async ({ app, page }) => {
  await app.abrir();
  const antes = await page.evaluate((id) => {
    const d = document.createElement('div');
    d.innerHTML = hemi({
      equip: [id, 'amboSalaOperaciones'],
      animo: 'feliz',
      pose: { ctx: { suelta: true } },
    });
    const marca = d.querySelector('.n95-marca');
    return ['[data-accesorio="amboSalaOperaciones"]', '.hemi-mirar'].map(
      (s) => !!(marca.compareDocumentPosition(d.querySelector(s)) & Node.DOCUMENT_POSITION_FOLLOWING),
    );
  }, ID);
  expect(antes).toEqual([true, true]);
});

test('la cinta del fotocheck pasa por debajo de la N95; el estetoscopio, por encima', async ({
  app,
  page,
}) => {
  await app.abrir();
  const encima = await page.evaluate(
    (id) =>
      ['fotocheck', 'corbataCasoClinico', 'estetoscopio', 'bufandaMadrugada'].map((c) => {
        const d = document.createElement('div');
        d.innerHTML = hemi({ equip: [id, c] });
        const cosa = d.querySelector(`[data-accesorio="${c}"]`);
        return !!(
          d.querySelector('.n95-cara').compareDocumentPosition(cosa) & Node.DOCUMENT_POSITION_FOLLOWING
        );
      }),
    ID,
  );
  expect(encima).toEqual([false, false, true, true]);
});

test('con movimiento reducido queda quieta en la mano, con la marca', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  await resultados(page);
  expect(await leer(page, '.res-hemi')).toEqual({ en: 'cuelga', marca: 1, boca: true });
});
