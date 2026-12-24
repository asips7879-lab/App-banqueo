// Bata manchada de café: ilustración de Jorge; la mancha crece con los exámenes terminados hoy.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'bataManchadaCafe';
const PUESTA = { owned: [ID], equip: [ID] };
const HOY = '2026-11-24';
const examen = (id, fecha) => ({ id, ts: 1, nota: 12, fecha, ids: [], modo: 'practica', total: 20 });
// Manchas que se ven en el Hemi de `donde` (por el número de su imagen) y sus animaciones
const mancha = (page, donde = '.cuarto') =>
  page.locator(`${donde} [data-accesorio="${ID}"]`).evaluate((g) => ({
    n: [...g.querySelectorAll('.cafe-mancha')]
      .filter((m) => +getComputedStyle(m).opacity > 0)
      .map(
        (m) =>
          +m
            .querySelector('image')
            .getAttribute('href')
            .match(/(\d)\.webp$/)[1],
      ),
    anim: g
      .getAnimations({ subtree: true })
      .filter((a) => /^cafe-/.test(a.animationName))
      .map((a) => a.effect.getTiming().iterations),
  }));
// Termina de verdad un examen y pinta sus resultados
const terminar = (page, mode = 'practica') =>
  page.evaluate((mode) => {
    const list = PREGUNTAS.slice(0, 2);
    Q = { mode, list, res: list.map((q) => ({ q, ok: true, seguro: false })), i: 0 };
    cerrarExamen();
    renderResults();
  }, mode);

test('las imágenes de la bata existen y pesan poco', () => {
  for (const n of ['bata-cafe', 'bata-cafe-manga', ...[1, 2, 3, 4].map((i) => `cafe-mancha-${i}`)])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('la mancha crece con los exámenes de hoy; los de ayer no cuentan', async ({ app, page }) => {
  for (const [hoy, n] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [7, 4],
  ]) {
    const bancos = [examen('ayer', '2026-11-23'), examen('antes', '2026-11-20')];
    for (let i = 0; i < hoy; i++) bancos.push(examen(`h${i}`, HOY));
    await app.abrir({ estado: { ...PUESTA, bancos } });
    expect(await mancha(page), `${hoy} exámenes`).toEqual({ n: [n], anim: [] });
  }
});

test('al terminar un examen crece con un rebote, hasta la más grande', async ({ app, page }) => {
  await app.abrir({ estado: PUESTA });
  for (const n of [2, 3, 4]) {
    await terminar(page);
    expect(await mancha(page, '.res-hemi')).toEqual({ n: [n], anim: [1] });
  }
  await terminar(page);
  expect(await mancha(page, '.res-hemi')).toEqual({ n: [4], anim: [] });
});

test('el repaso no mancha la bata', async ({ app, page }) => {
  await app.abrir({ estado: PUESTA });
  await terminar(page, 'repaso');
  expect(await mancha(page, '.res-hemi')).toEqual({ n: [1], anim: [] });
});

test('con reducir movimiento cambia de tamaño sin rebote', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTA });
  await terminar(page);
  expect(await mancha(page, '.res-hemi')).toEqual({ n: [2], anim: [] });
  expect(
    await page.evaluate((id) => {
      document.body.innerHTML = `<div class="cuarto">${hemi({ equip: [id], pose: POSE_TIENDA[id], cls: 'vivo tienda' })}</div>`;
    }, ID),
  ).toBeUndefined();
  expect(await mancha(page)).toEqual({ n: [4], anim: [] });
});

test('en la tienda se compra desde Interno y la mancha crece sin parar, de una en una', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 298, xp: 120000 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => (await mancha(page, `[data-item="${ID}"]`)).anim)
    .toEqual(Array(4).fill(Infinity));
  for (const [ms, n] of [
    [1000, 1],
    [3000, 2],
    [5000, 3],
    [7000, 4],
  ]) {
    await t.evaluate((e, ms) => {
      for (const a of e.getAnimations({ subtree: true }).filter((a) => /^cafe-/.test(a.animationName))) {
        a.pause();
        a.currentTime = ms; // con su retraso: -8, -6, -4 y -2 s
      }
    }, ms);
    expect((await mancha(page, `[data-item="${ID}"]`)).n, `${ms} ms`).toEqual([n]);
  }
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});

// Caras del Hemi de `donde` que se ven en el momento `ms` de sus animaciones: 'calma' o el nivel de sorpresa
const caras = (page, donde, ms) =>
  page.locator(donde).evaluate((e, ms) => {
    for (const a of e.getAnimations({ subtree: true }).filter((a) => /^cafe-/.test(a.animationName))) {
      a.pause();
      a.currentTime = ms;
    }
    return [...e.querySelectorAll('.cafe-calma, .cafe-asombro')]
      .filter((g) => +getComputedStyle(g).opacity > 0.5)
      .map((g) => g.dataset.nivel ?? 'calma');
  }, ms);

test('cada mancha sorprende más: ojos, cejas y boca crecen', async ({ app, page }) => {
  await app.abrir();
  const medidas = await page.evaluate((id) => {
    document.body.innerHTML = `<div style="width:240px">${hemi({ equip: [id], pose: POSE_TIENDA[id] })}</div>`;
    return [...document.querySelectorAll('.cafe-asombro')].map((g) => {
      const boca = g.querySelector('.hemi-boca').getBoundingClientRect();
      const cejas = g.querySelector('.hemi-cejas').getBoundingClientRect();
      const ojo = g.querySelector('ellipse[stroke]').getBoundingClientRect();
      return [boca.height, -cejas.top, ojo.width];
    });
  }, ID);
  expect(medidas).toHaveLength(4);
  for (let i = 1; i < 4; i++) {
    expect(medidas[i][0], `boca ${i}`).toBeGreaterThan(medidas[i - 1][0]);
    expect(medidas[i][1], `cejas ${i}`).toBeGreaterThan(medidas[i - 1][1]);
    expect(medidas[i][2], `ojos ${i}`).toBeGreaterThanOrEqual(medidas[i - 1][2]);
  }
});

test('en Resultados se sorprende mientras la mancha crece y luego reacciona a su nota', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: PUESTA });
  for (const n of ['1', '2', '3']) {
    await terminar(page);
    expect(await caras(page, '.res-hemi', 0)).toEqual(['calma']);
    expect(await caras(page, '.res-hemi', 1500)).toEqual([n]);
    expect(await caras(page, '.res-hemi', 9000)).toEqual(['calma']);
  }
  await terminar(page); // ya no crece: no hay sorpresa
  expect(await page.locator('.res-hemi .cafe-asombro').count()).toBe(0);
});

test('sin la bata, o con movimiento reducido, no hay cara de sorpresa en Resultados', async ({
  app,
  page,
}) => {
  await app.abrir();
  await terminar(page);
  expect(await page.locator('.res-hemi .cafe-asombro').count()).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTA });
  await terminar(page);
  expect(await caras(page, '.res-hemi', 0)).toEqual(['calma']);
});

test('en la tienda la cara va con su mancha; con la cara de mewing no cambia', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: 120000 } });
  const t = `[data-item="${ID}"]`;
  await page.locator(t).scrollIntoViewIfNeeded();
  await expect.poll(async () => (await mancha(page, t)).anim.length).toBe(4);
  for (const [ms, n] of [
    [1000, '0'],
    [3000, '1'],
    [5000, '2'],
    [7000, '3'],
  ])
    expect(await caras(page, t, ms), `${ms} ms`).toEqual([n]);
  const conMewing = await page.evaluate(
    (id) => hemi({ equip: [id, 'caraMewing'], pose: POSE_TIENDA[id] }).includes('cafe-asombro'),
    ID,
  );
  expect(conMewing).toBe(false);
});
