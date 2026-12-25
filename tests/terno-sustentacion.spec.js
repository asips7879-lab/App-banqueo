// Terno de sustentación: calcado de las ilustraciones de Jorge; con 17 o más Hemi se acomoda la solapa.
'use strict';

const { test, expect } = require('./ayudantes');

const ID = 'ternoSustentacion';
const RESIDENTE = { xp: 900000 };
// ¿Se acomoda la solapa en los resultados de un examen de 20 con `bien` aciertos, llevando `equip`?
const luce = (page, bien, equip = [ID]) =>
  page.evaluate(
    ([bien, equip]) => {
      startQuiz(
        Array.from({ length: 20 }, (_, i) => PREGUNTAS[i % PREGUNTAS.length]),
        'practica',
      );
      clearInterval(Q.tick);
      S.equip = equip;
      Q.res = Q.list.map((q, i) => ({ q, ok: i < bien }));
      Q.finished = true;
      renderResults();
      return document.querySelector('.res-hemi svg').classList.contains('anim-solapa');
    },
    [bien, equip],
  );

test('se dibuja con saco, manga larga con puño y pantalón', async ({ app, page }) => {
  await app.abrir({ estado: { owned: [ID], equip: [ID] } });
  const svg = page.locator('.cuarto svg.mascot').first();
  await expect(svg.locator(`[data-accesorio="${ID}"]`)).toHaveCount(1);
  await expect(svg.locator('.suero-frente .hemi-manga[data-puno]')).toHaveCount(2);
  expect(
    await page.evaluate(
      (id) => [hemi({ equip: [id] }), hemi()].map((s) => s.includes(DIBUJO_ACC[id].pantalon.color)),
      ID,
    ),
  ).toEqual([true, false]);
});

test('el saco va ceñido: sigue el contorno del cuerpo y no lo deja asomar', async ({ app, page }) => {
  await app.abrir();
  const holgura = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: [id] });
    const saco = document.querySelector(`[data-accesorio="${id}"] clipPath path`),
      largo = saco.getTotalLength();
    // cuánto se separa del cuerpo, del hombro al ruedo (sin el corte del centro)
    return Array.from({ length: 200 }, (_, i) => saco.getPointAtLength((largo * i) / 200))
      .filter((p) => p.y > 145 && Math.abs(p.x - CU.x) > 8)
      .map((p) => (Math.hypot((p.x - CU.x) / CU.rx, (p.y - CU.y) / CU.ry) - 1) * CU.ry);
  }, ID);
  expect(holgura.length).toBeGreaterThan(20);
  expect(Math.min(...holgura)).toBeGreaterThan(1.4); // tapa el borde del cuerpo
  expect(Math.max(...holgura)).toBeLessThan(7);
});

test('manga, puño y pantalón se doblan con el brazo y la pierna', async ({ app, page }) => {
  await app.abrir();
  const [a, b] = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: [id], animo: 'celebrando' });
    const svg = document.querySelector('svg'),
      h = armarHemi(svg);
    return [0.2, 0.9].map((t) => {
      moverHemi(h, t);
      return [...svg.querySelectorAll('.hemi-manga > path, .hemi-pierna > path')].map((e) =>
        e.getAttribute('d'),
      );
    });
  }, ID);
  expect(a.length).toBe(2 * 6 + 2 * 2);
  a.forEach((d, i) => expect(d, `trazo ${i}`).not.toBe(b[i]));
});

test('se acomoda la solapa desde 17 en 20, y solo con el terno puesto y la mano libre', async ({
  app,
  page,
}) => {
  await app.abrir();
  expect(await luce(page, 16)).toBe(false);
  expect(await luce(page, 17)).toBe(true);
  await expect(page.locator('.res-hemi svg')).toHaveAttribute('data-animo', 'celebrando');
  expect(await luce(page, 20, [])).toBe(false);
  expect(await luce(page, 20, [ID, 'escudoFerritina'])).toBe(false);
  expect(await luce(page, 20, [ID, 'linternaPupilas'])).toBe(false);
});

test('en la tienda toma la solapa y la suelta; con movimiento reducido la sostiene', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: RESIDENTE });
  await expect(page.locator(`[data-item="${ID}"] svg.anim-solapa`)).toHaveCount(1);
  await expect(page.locator(`[data-item="${ID}"]`)).not.toContainText('taller');
  const x = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.body.innerHTML = hemi({ equip: [id], animo: pose.animo, pose });
    const svg = document.querySelector('svg'),
      h = armarHemi(svg),
      // en unidades de Hemi: la mano a la vista
      mano = () => {
        const r = svg.getBoundingClientRect(),
          g = [...svg.querySelector('.hemi-brazo-i .hemi-mano').children].find(
            (e) => e.style.display !== 'none',
          ),
          m = g.getBoundingClientRect();
        return ((m.left + m.width / 2 - r.left) * 240) / r.width;
      };
    const quieta = mano();
    return [quieta, ...[0.1, 1.3, 2, 4.6].map((t) => (moverHemi(h, t), mano()))];
  }, ID);
  const [quieta, antes, toma, tira, despues] = x;
  for (const v of [quieta, toma, tira]) expect(v).toBeGreaterThan(62); // sobre la solapa
  for (const v of [antes, despues]) expect(v).toBeLessThan(52); // colgando, a un lado
});

test('la solapa va al compás de la mano y se queda quieta con movimiento reducido', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: RESIDENTE });
  const dura = () =>
    page
      .locator(`[data-item="${ID}"] .terno-solapa`)
      .evaluate((g) => [
        getComputedStyle(g).animationName,
        parseFloat(getComputedStyle(g).animationDuration),
      ]);
  const tarjeta = page.locator(`[data-item="${ID}"]`);
  await tarjeta.scrollIntoViewIfNeeded();
  await expect.poll(async () => (await dura())[0]).toBe('terno-solapa');
  expect((await dura())[1]).toBe(await page.evaluate(() => POSES_FLUIDAS.solapa.dur));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(
    await page
      .locator(`[data-item="${ID}"] .terno-solapa`)
      .evaluate((g) => g.getAnimations().filter((a) => a.playState === 'running').length),
  ).toBe(0);
});
