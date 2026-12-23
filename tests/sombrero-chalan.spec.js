// Sombrero de chalán: ilustración de Jorge. Hemi se lo quita para saludar al abrir la app.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'sombreroChalan';
const con = (...mas) => ({ owned: [ID, ...mas], equip: [ID, ...mas] });
const HERO = '.hero svg.mascot';
// Qué se ve en cada momento del saludo y hasta dónde llega el sombrero en la pantalla
const saludo = (page, donde, tiempos) =>
  page.locator(donde).evaluate((svg, tiempos) => {
    const h = armarHemi(svg),
      vivo = svg.classList.contains('fluido');
    const l = svg.getAnimations({ subtree: true }).filter((a) => /^chalan-/.test(a.animationName));
    const visto = (e) => {
      for (; e && e !== svg; e = e.parentElement) if (getComputedStyle(e).opacity === '0') return false;
      return true;
    };
    l.forEach((a) => a.pause());
    return tiempos.map((ms) => {
      l.forEach((a) => (a.currentTime = ms));
      if (vivo) moverHemi(h, ms / 1000);
      const cuales = (s) => [...svg.querySelectorAll(s)].filter(visto);
      const [sombrero, ...otros] = cuales('[data-accesorio="sombreroChalan"] image');
      const r = sombrero.getBoundingClientRect();
      return {
        sitio: otros.length
          ? 'DOS'
          : sombrero.closest('.hemi-fase-2')
            ? 'alto'
            : sombrero.closest('.hemi-fase-3')
              ? 'pecho'
              : 'cabeza',
        brazos: cuales('.hemi-brazo-i').length,
        boca: cuales('.hemi-boca, .hemi-boca-fin')
          .map((e) => e.getAttribute('class'))
          .join(),
        izq: r.left,
        arriba: r.top,
      };
    });
  }, tiempos);

test('las imágenes del sombrero existen y pesan poco', () => {
  for (const n of ['puesto', 'alto', 'perfil'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/chalan-${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('no tapa ojos, cejas ni burbujas', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['sonriente', 'enojado', 'triste', 'pensando', 'celebrando']) {
    const [puesto, sin] = await page.evaluate(
      ([id, animo]) => [[id], []].map((equip) => hemi({ animo, equip, mochila: true })),
      [ID, animo],
    );
    expect(await tapadosPx(page, puesto, sin), animo).toEqual([]);
  }
});

test('puesto va al centro de la cabeza, también al volver a ponérselo', async ({ app, page }) => {
  await app.abrir({ estado: con() });
  const r = await page.locator(HERO).evaluate((svg) => {
    const l = svg.getAnimations({ subtree: true }).filter((a) => /^chalan-/.test(a.animationName));
    l.forEach((a) => a.pause());
    const centro = (e) => {
      const { left, width } = e.getBoundingClientRect();
      return left + width / 2;
    };
    const u = svg.getBoundingClientRect().width / 240,
      h = armarHemi(svg);
    return [100, 600, 4400, 4900].map((ms) => {
      l.forEach((a) => (a.currentTime = ms));
      moverHemi(h, ms / 1000);
      return Math.abs((centro(svg.querySelector('.chalan-puesto image')) - centro(svg)) / u - (CU.x - 120));
    });
  });
  for (const lejos of r) expect(lejos).toBeLessThan(1.5);
});

test('al abrir la app Hemi agarra el sombrero, lo levanta y hace la venia, una sola vez', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con() });
  const veces = await page.locator(HERO).evaluate((svg) => [
    ...new Set(
      svg
        .getAnimations({ subtree: true })
        .filter((a) => /^chalan-/.test(a.animationName))
        .map((a) => a.effect.getTiming().iterations),
    ),
  ]);
  expect(veces).toEqual([1]);
  const r = await saludo(page, HERO, [100, 800, 1600, 3200, 4200, 4900]);
  expect(r.map((x) => x.sitio)).toEqual(['cabeza', 'cabeza', 'alto', 'pecho', 'cabeza', 'cabeza']);
  expect(r.every((x) => x.brazos === 1)).toBe(true);
  expect(r.map((x) => x.boca)).toEqual([
    'hemi-boca',
    'hemi-boca',
    'hemi-boca-fin',
    'hemi-boca',
    'hemi-boca',
    'hemi-boca',
  ]);
  // al volver al Inicio más tarde ya no saluda
  await page.evaluate(() => {
    primerInicio -= 6000;
    route();
  });
  await expect(page.locator(HERO)).not.toHaveClass(/anim-chalan/);
  await expect(page.locator(`${HERO} [data-accesorio="${ID}"] image`)).toHaveCount(1);
});

test('la mano sostiene el sombrero: el ala va entre el pulgar y los dedos, y se mueven juntos', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con() });
  const r = await page.locator(HERO).evaluate((svg) => {
    const l = svg.getAnimations({ subtree: true }).filter((a) => /^chalan-/.test(a.animationName));
    l.forEach((a) => a.pause());
    const acc = svg.querySelector('[data-accesorio="sombreroChalan"]');
    // en cada fase: el pulgar, luego el sombrero y encima el guante
    const orden = [1, 2, 3].map((n) => {
      const pulgar = acc.querySelector(`.hemi-fase-${n} path`),
        ala = acc.querySelector(n === 1 ? '.chalan-puesto image' : `.hemi-fase-${n} image`),
        mano = svg.querySelector(`.hemi-fase-${n} .hemi-brazo-i`),
        antes = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return antes(pulgar, ala) && antes(ala, mano);
    });
    // de que lo agarra a que lo suelta: el pulgar y el sombrero, siempre en la mano
    const h = armarHemi(svg),
      u = svg.getBoundingClientRect().width / 240,
      sueltos = [];
    const visto = (e) => {
      for (; e && e !== svg; e = e.parentElement) if (getComputedStyle(e).opacity === '0') return false;
      return true;
    };
    for (let ms = 800; ms <= 4300; ms += 50) {
      l.forEach((a) => (a.currentTime = ms));
      moverHemi(h, ms / 1000);
      const [mano, pulgar, ala] = ['.hemi-brazo-i .hemi-mano', '.chalan-pulgar', '[data-centro] image'].map(
        (s) => [...svg.querySelectorAll(s)].find(visto).getBoundingClientRect(),
      );
      const lejos = Math.max(
        ala.left - mano.right,
        mano.left - ala.right,
        ala.top - mano.bottom,
        mano.top - ala.bottom,
      );
      const x = (r) => r.left + r.width / 2,
        y = (r) => r.top + r.height / 2;
      if (lejos > -4 * u || Math.hypot(x(mano) - x(pulgar), y(mano) - y(pulgar)) > 16 * u) sueltos.push(ms);
    }
    return { orden, sueltos };
  });
  expect(r).toEqual({ orden: [true, true, true], sueltos: [] });
});

test('al terminar el saludo Hemi sigue con su movimiento de siempre, con el sombrero puesto', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con() });
  await expect(page.locator(HERO)).toHaveClass(/anim-chalan/);
  await page
    .locator(HERO)
    .evaluate((svg) =>
      svg.getAnimations({ subtree: true }).forEach((a) => /^chalan-/.test(a.animationName) && a.finish()),
    );
  await expect(page.locator(HERO)).toHaveClass(/\bfluido\b/);
  await expect(page.locator(HERO)).not.toHaveClass(/anim-chalan/);
  await expect(page.locator(`${HERO} [data-accesorio="${ID}"] image`)).toHaveCount(1);
});

test('si el Inicio se vuelve a dibujar a medio saludo, sigue donde iba', async ({ app, page }) => {
  await app.abrir({ estado: con() });
  const ms = await page.evaluate(() => {
    primerInicio = performance.now() - 2000;
    route();
    const a = document
      .querySelector('.hero .chalan-puesto')
      .getAnimations()
      .find((a) => a.animationName === 'chalan-puesto');
    return a.effect.getTiming().delay;
  });
  expect(ms).toBeLessThanOrEqual(-2000);
  expect(ms).toBeGreaterThan(-3000);
});

test('el sombrero en alto no pisa el texto ni se sale de la pantalla', async ({ app, page }) => {
  await app.abrir({ estado: con() });
  const tiempos = Array.from({ length: 50 }, (_, i) => i * 100);
  for (const width of [320, 390, 640, 641, 800, 1024, 1280, 1600]) {
    await page.setViewportSize({ width, height: 700 });
    const r = await saludo(page, HERO, tiempos);
    const [min, techo, sobra] = await page.evaluate(() => {
      const c = document.querySelector('.hero').getBoundingClientRect(),
        texto = document.querySelector('.hero h1').parentElement.getBoundingClientRect();
      const burbujas = [...document.querySelectorAll('.hero .hemi-burbuja')].map(
        (e) => e.getBoundingClientRect().right,
      );
      return [
        innerWidth > 640 ? texto.right : 0,
        c.top,
        Math.min(c.right, innerWidth) - Math.max(...burbujas),
      ];
    });
    expect.soft(Math.min(...r.map((x) => x.izq)), `${width} px, izquierda`).toBeGreaterThanOrEqual(min);
    expect.soft(sobra, `${width} px, derecha`).toBeGreaterThanOrEqual(0);
    expect.soft(Math.min(...r.map((x) => x.arriba)), `${width} px, arriba`).toBeGreaterThanOrEqual(techo);
  }
});

test('saluda solo de buen ánimo y con la mano izquierda libre', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const saluda = (animo, ...mas) => poseInicio(animo, [id, ...mas], true) === POSE_TIENDA[id];
    return {
      si: [saluda('sonriente'), saluda('feliz'), saluda('feliz', 'libreta'), saluda('feliz', 'caraMewing')],
      no: [
        saluda('triste'),
        saluda('euforico'),
        saluda('sonriente', 'escudoFerritina'),
        saluda('sonriente', 'portaSueroCompanero'),
        saluda('sonriente', 'linternaPupilas'),
        poseInicio('sonriente', [id]) !== null,
        poseInicio('sonriente', [], true) !== null,
      ],
    };
  }, ID);
  expect(r).toEqual({ si: Array(4).fill(true), no: Array(7).fill(false) });
});

test('con el porta-suero se ve también de perfil', async ({ app, page }) => {
  await app.abrir({ estado: con('portaSueroCompanero') });
  await expect(page.locator('.hero .suero-voltea image[href*="chalan-perfil"]')).toHaveCount(1);
});

test('con reducir movimiento lo lleva puesto y quieto', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: con() });
  const [r] = await saludo(page, HERO, [0]);
  expect(r).toMatchObject({ sitio: 'cabeza', brazos: 1, boca: 'hemi-boca' });
  expect(
    await page
      .locator(HERO)
      .evaluate(
        (svg) => svg.getAnimations({ subtree: true }).filter((a) => /^chalan/.test(a.animationName)).length,
      ),
  ).toBe(0);
});

test('en las preguntas lo lleva puesto, sin saludar', async ({ app, page }) => {
  await app.abrir({ estado: con() });
  await page.evaluate(() => startQuiz(PREGUNTAS.slice(0, 2), 'practica'));
  await expect(page.locator(`.mini-hemi [data-accesorio="${ID}"] image`)).toHaveCount(1);
  await expect(page.locator('.mini-hemi .anim-chalan')).toHaveCount(0);
});

test('en la tienda se compra desde el nivel 28 y saluda sin parar', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda' });
  await page.evaluate(() => {
    Object.assign(S, { coins: 595, xp: xpDelNivel(28) });
    route();
  });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  const veces = () =>
    t.locator('svg.mascot').evaluate((svg) =>
      svg
        .getAnimations({ subtree: true })
        .filter((a) => /^chalan-/.test(a.animationName))
        .every((a) => a.effect.getTiming().iterations === Infinity && a.playState === 'running'),
    );
  await expect(t.locator('svg.mascot')).toHaveClass(/vivo/);
  expect(await veces()).toBe(true);
  const r = await saludo(page, `[data-item="${ID}"] svg.mascot`, [100, 1600, 3200]);
  expect(r.map((x) => x.sitio)).toEqual(['cabeza', 'alto', 'pecho']);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
