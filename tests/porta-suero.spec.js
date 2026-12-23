// Porta-suero compañero: ilustración de Jorge. Hemi lo pasea y el goteo se acelera en las preguntas.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'portaSueroCompanero';
const PUESTO = { owned: [ID], equip: [ID] };
const montar = (page, animo, ctx = {}) =>
  page.evaluate(
    ([id, animo, ctx]) => {
      document.body.innerHTML = `<div id="h" style="width:240px;margin:80px">${hemi({ animo, equip: [id], etapa: 3, mochila: false, ctx, cls: 'vivo' })}</div>`;
      const n = (s) => document.querySelectorAll(`#h .suero-${s}`).length;
      return { rapido: n('rapido'), feliz: n('feliz'), alegria: n('alegria') };
    },
    [ID, animo, ctx],
  );
// Cuánto tarda una gota en caer
const goteo = (page, donde) =>
  page
    .locator(`${donde} .suero-gota`)
    .first()
    .evaluate((e) => parseFloat(getComputedStyle(e).animationDuration));
const animaciones = (page, donde) =>
  page
    .locator(`${donde} svg.mascot`)
    .evaluate((e) => [
      ...new Set(
        e
          .getAnimations({ subtree: true })
          .map((a) => a.animationName)
          .filter((n) => /^suero-/.test(n)),
      ),
    ])
    .then((l) => l.sort());

test('las imágenes del porta-suero existen y pesan poco', () => {
  for (const n of ['soporte', 'bolsa', 'feliz', 'gota', 'rapido', 'alegria'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/suero-${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('la mano rodea el tubo y el brazo queda estirado, lejos del cuerpo', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const d = document.createElement('div');
    d.innerHTML = hemi({ animo: 'sonriente', equip: [id] });
    return {
      izquierdo: d.querySelectorAll('.hemi-brazo-i').length,
      // la palma queda detrás del tubo; los dedos y el pulgar, delante
      orden: [...d.querySelector('.hemi-brazo-escudo').children]
        .map((e) =>
          e.matches('.suero-frente, .suero-perfil')
            ? 'brazo'
            : e.matches('[data-accesorio]')
              ? 'suero'
              : e.matches('g')
                ? 'palma'
                : 'trazo',
        )
        .join(' ')
        .replace(/(trazo ?)+/g, 'trazos ')
        .trim(),
      brazoLibre: CU.x - CU.rx - DIBUJO_ACC[id].brazo.at(-1)[0] > 18,
    };
  }, ID);
  expect(r).toEqual({ izquierdo: 0, orden: 'brazo brazo palma suero trazos', brazoLibre: true });
});

test('la bolsa sonríe cuando Hemi está feliz y el goteo rápido sale solo en las preguntas', async ({
  app,
  page,
}) => {
  await app.abrir();
  expect(await montar(page, 'sonriente')).toEqual({ rapido: 0, feliz: 0, alegria: 0 });
  const lento = await goteo(page, '#h');
  expect(await montar(page, 'feliz')).toEqual({ rapido: 0, feliz: 1, alegria: 1 });
  expect(await montar(page, 'celebrando')).toEqual({ rapido: 0, feliz: 1, alegria: 1 });
  expect(await montar(page, 'pensando', { examen: true })).toEqual({ rapido: 1, feliz: 0, alegria: 0 });
  expect(await goteo(page, '#h')).toBeLessThan(lento / 2);
});

test('no tapa ojos, cejas ni burbujas', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['sonriente', 'enojado', 'triste', 'pensando', 'celebrando']) {
    const [con, sin] = await page.evaluate(
      ([id, animo]) => [[id], []].map((equip) => hemi({ animo, equip, mochila: true })),
      [ID, animo],
    );
    expect(await tapadosPx(page, con, sin), animo).toEqual([]);
  }
});

// Recorre la caminata completa (12 s): los bordes del porta-suero y de las burbujas, por dónde va el cuerpo (en
// unidades de Hemi), hacia dónde mira y, de frente, qué piernas se ven
const caminata = (page, donde) =>
  page.locator(donde).evaluate((svg) => {
    const todas = svg.getAnimations({ subtree: true }),
      l = todas.filter((a) => /^suero-/.test(a.animationName));
    todas.forEach((a) => {
      a.pause();
      a.currentTime = 0; // las burbujas, siempre en el mismo sitio
    });
    const x = [],
      cuerpo = [],
      mira = [],
      pies = [];
    const visto = (e) => e && getComputedStyle(e).opacity === '1';
    const h = armarHemi(svg);
    for (let ms = 0; ms < 12000; ms += 75) {
      l.forEach((a) => (a.currentTime = ms));
      for (const e of svg.querySelectorAll('.suero-inclina image, .hemi-burbuja')) {
        const r = e.getBoundingClientRect();
        x.push(r.left, r.right);
      }
      cuerpo.push(parseFloat(getComputedStyle(svg.querySelector('.hemi-inclina')).translate) || 0);
      const perfil = svg.querySelector('.suero-perfil');
      const lado = !visto(perfil)
        ? 'frente'
        : getComputedStyle(svg.querySelector('.suero-voltea')).scale.startsWith('-1')
          ? 'izquierda'
          : 'derecha';
      // de frente o de perfil, nunca los dos ni ninguno
      if (perfil && visto(perfil) === visto(svg.querySelector('.suero-frente'))) mira.push('ERROR');
      if (mira.at(-1)?.lado !== lado) mira.push({ lado, de: cuerpo.at(-1) });
      mira.at(-1).a = cuerpo.at(-1);
      // de frente, qué pie levanta (los pasos los da js/movimiento.js)
      moverHemi(h, 0);
      const alto = [...svg.querySelectorAll('.hemi-pie')]
        .slice(0, 2)
        .map((e) => SUELO - e.getAttribute('transform').match(/-?[\d.]+/g)[1] > 5);
      const v = alto[0] ? 'i' : alto[1] ? 'd' : 'o';
      if (v !== 'o' && pies.at(-1) !== v) pies.push(v);
    }
    return { izq: Math.min(...x), der: Math.max(...x), cuerpo, mira, pies: pies.join(' ') };
  });

test('en Inicio camina mirando hacia donde va, a la derecha y de vuelta, sin salirse ni pisar el texto', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: PUESTO });
  for (const width of [320, 360, 390, 430, 640, 641, 700, 800, 1023, 1024, 1280, 1600]) {
    await page.setViewportSize({ width, height: 700 });
    const r = await caminata(page, '.hero svg.mascot');
    // en el celular Hemi va arriba del texto; en pantallas anchas, a su derecha
    const [min, max] = await page.evaluate(() => {
      const c = document.querySelector('.hero').getBoundingClientRect(),
        texto = document.querySelector('.hero h2, .hero h1').parentElement.getBoundingClientRect();
      return innerWidth > 640 ? [texto.right, c.right] : [Math.min(c.left, 0), innerWidth];
    });
    expect.soft(r.izq, `${width} px`).toBeGreaterThanOrEqual(min);
    expect.soft(r.der, `${width} px`).toBeLessThanOrEqual(max);
    expect.soft(Math.max(...r.cuerpo) - Math.min(...r.cuerpo), `${width} px`).toBeGreaterThanOrEqual(38);
    expect.soft(r.mira.map((m) => m.lado).join(' ')).toBe('frente derecha frente izquierda frente');
    expect.soft(r.mira[1].a).toBeGreaterThan(r.mira[1].de + 30);
    expect.soft(r.mira[3].a).toBeLessThan(r.mira[3].de - 30);
  }
});

test('de perfil lleva lo que se gana en cada etapa, y da pasos', async ({ app, page }) => {
  await app.abrir();
  for (const [etapa, equip, mochila] of [
    [3, ['bataInterno', 'estetoscopio', 'libreta'], false],
    [4, ['bataLarga', 'estetoscopio', 'libreta', 'birrete'], true],
  ]) {
    const r = await page.evaluate(
      ([etapa, equip, mochila, id]) => {
        document.body.innerHTML = `<div class="hero">${hemi({ animo: 'sonriente', etapa, mochila, equip: [id, ...equip], cls: 'vivo' })}</div>`;
        const svg = document.querySelector('svg.mascot'),
          h = armarHemi(svg),
          paseo = svg.querySelector('.hemi-inclina').getAnimations()[0];
        paseo.pause();
        const pies = [];
        for (let ms = 2500; ms < 3400; ms += 50) {
          paseo.currentTime = ms;
          moverHemi(h, ms / 1000);
          pies.push(
            [...svg.querySelectorAll('.suero-zancada .hemi-pie')].map((e) =>
              e
                .getAttribute('transform')
                .match(/-?[\d.]+/g)
                .slice(0, 2)
                .map(Number),
            ),
          );
        }
        return { perfil: svg.querySelectorAll('.suero-voltea').length, pies, SUELO };
      },
      [etapa, equip, mochila, ID],
    );
    expect(r.perfil).toBe(1);
    // cada pie avanza por el aire y vuelve por el piso, y siempre hay uno apoyado
    for (const n of [0, 1]) {
      const x = r.pies.map((p) => p[n][0]),
        sube = r.pies.map((p) => r.SUELO - p[n][1]);
      expect(Math.max(...x) - Math.min(...x)).toBeGreaterThan(35);
      expect(Math.max(...sube)).toBeGreaterThan(7);
    }
    expect(Math.max(...r.pies.map((p) => r.SUELO - Math.max(p[0][1], p[1][1])))).toBeLessThan(6);
  }
});

test('con un accesorio sin dibujo de perfil camina de frente, paso a paso', async ({ app, page }) => {
  await app.abrir({ estado: { owned: [ID, 'botasJebe'], equip: [ID, 'botasJebe'] } });
  const r = await caminata(page, '.hero svg.mascot');
  expect(r.mira.map((m) => m.lado)).toEqual(['frente']);
  expect(r.pies).toMatch(/^(i d|d i)( i d| d i){6,}( i| d)?$/); // un pie y luego el otro, a la ida y a la vuelta
  // pero los ojos van hacia donde camina
  const ojos = await page.locator('.hero .hemi-mirar').evaluate((e) => {
    const [a] = e.getAnimations().filter((a) => a.animationName === 'suero-mira');
    return [3000, 8500].map((ms) => ((a.currentTime = ms), parseFloat(getComputedStyle(e).translate)));
  });
  expect(ojos).toEqual([5, -5]);
});

test('las ruedas no se despegan del piso al caminar', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const sube = await page.locator('.hero svg.mascot').evaluate((svg) => {
    const l = svg.getAnimations({ subtree: true }),
      y = [];
    l.forEach((a) => a.pause());
    for (let ms = 0; ms < 12000; ms += 75) {
      l.forEach((a) => (a.currentTime = ms));
      y.push(svg.querySelector('.suero-inclina > image').getBoundingClientRect().bottom);
    }
    return ((Math.max(...y) - Math.min(...y)) * 240) / svg.getBoundingClientRect().width;
  });
  expect(sube).toBeLessThan(6); // unidades de Hemi; el saltito de siempre pasa de 12
});

test('dormido o agotado no camina', async ({ app, page }) => {
  await app.abrir();
  for (const [animo, camina] of [
    ['sonriente', 1],
    ['dormido', 0],
    ['agotado', 0],
  ]) {
    await montar(page, animo);
    await expect(page.locator('#h .suero-voltea'), animo).toHaveCount(camina);
    await expect(page.locator('#h .suero-paseo'), animo).toHaveCount(camina);
  }
});

test('con reducir movimiento Hemi queda de pie, quieto', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  expect(await animaciones(page, '.hero')).toEqual([]);
  await expect(page.locator('.hero .suero-gota').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('.hero .suero-frente').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('.hero .suero-perfil').first()).toHaveCSS('opacity', '0');
});

test('en las preguntas Hemi no pasea y gotea rápido', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await page.evaluate(() => startQuiz(PREGUNTAS.slice(0, 2), 'practica'));
  expect(await animaciones(page, '.mini-hemi')).toEqual(['suero-gota']);
  await expect(page.locator('.mini-hemi .suero-rapido')).toHaveCount(1);
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
  await expect(page.locator('.fb-hemi .suero-rapido')).toHaveCount(1);
});

test('en la tienda se compra desde el nivel 28 y muestra el goteo rápido y la carita', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda' });
  await page.evaluate(() => {
    Object.assign(S, { coins: 595, xp: xpDelNivel(28) });
    route();
  });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  // la carita y el goteo rápido se turnan
  const visibles = (ms) =>
    t.locator('svg.mascot').evaluate((svg, ms) => {
      for (const a of svg.getAnimations({ subtree: true }))
        if (/^suero-/.test(a.animationName)) {
          a.pause();
          a.currentTime = ms;
        }
      return ['rapido', 'feliz'].filter(
        (n) => getComputedStyle(svg.querySelector(`.suero-${n}`)).opacity > 0.5,
      );
    }, ms);
  await expect.poll(() => visibles(500)).toEqual([]);
  expect(await visibles(4000)).toEqual(['rapido']);
  expect(await visibles(7000)).toEqual(['feliz']);
  // camina dentro de su tarjeta
  for (const width of [320, 390, 700, 1280, 1600]) {
    await page.setViewportSize({ width, height: 700 });
    const r = await caminata(page, `[data-item="${ID}"] svg.mascot`),
      caja = await t.evaluate((e) => e.getBoundingClientRect().toJSON());
    expect.soft(r.izq, `${width} px`).toBeGreaterThanOrEqual(caja.left);
    expect.soft(r.der, `${width} px`).toBeLessThanOrEqual(caja.right);
  }
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
