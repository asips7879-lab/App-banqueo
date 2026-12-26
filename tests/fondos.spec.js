// Fondo vivo del cuarto de Hemi, por etapa (js/fondos.js): el campus de Cachimbo, el laboratorio de Externo, la entrada del
// hospital de Interno y el piso de hospitalización de Residente, con su gente en movimiento.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('./ayudantes');

const EXTERNO = { xp: 12000 };
const INTERNO = { xp: 117450 };
const RESIDENTE = { xp: 277550 };
const ETAPAS = [
  ['cachimbo', { xp: 150 }],
  ['externo', EXTERNO],
  ['interno', INTERNO],
  ['residente', RESIDENTE],
];

for (const [lugar, estado] of ETAPAS)
  test(`${lugar}: las imágenes existen, se ven todas y pesan poco`, async ({ app, page }) => {
    const dir = path.join(__dirname, '..', 'img/fondos', lugar);
    const kb = fs.readdirSync(dir).map((f) => fs.statSync(path.join(dir, f)).size / 1024);
    expect(kb.length).toBeGreaterThan(20);
    expect(Math.max(...kb)).toBeLessThan(400);
    expect(kb.reduce((a, b) => a + b)).toBeLessThan(700);
    await app.abrir({ estado });
    await expect(page.locator('.cuarto .paisaje')).toHaveAttribute('aria-hidden', 'true');
    const { rotas, usadas } = await page.locator('.paisaje img').evaluateAll(async (is) => ({
      usadas: is.map((i) => i.src.split('/').pop()),
      rotas: (
        await Promise.all(
          is.map((i) =>
            i.decode().then(
              () => 0,
              () => i.src,
            ),
          ),
        )
      ).filter(Boolean),
    }));
    expect(rotas).toEqual([]);
    expect(fs.readdirSync(dir).filter((f) => !usadas.includes(f))).toEqual([]); // ni una de más
  });

test('cada etapa ve su fondo; las que faltan, el provisional', async ({ app, page }) => {
  await app.abrir();
  await expect(page.locator('.cuarto .paisaje.cachimbo .escena')).toHaveCount(1);
  await app.abrir({ estado: EXTERNO });
  expect(await page.evaluate(() => STAGES[stageOf(levelInfo(S.xp).l)].n)).toBe('Externo');
  await expect(page.locator('.cuarto .paisaje.externo .escena')).toHaveCount(1);
  await app.abrir({ estado: INTERNO });
  expect(await page.evaluate(() => STAGES[stageOf(levelInfo(S.xp).l)].n)).toBe('Interno');
  await expect(page.locator('.cuarto .paisaje.interno .escena')).toHaveCount(1);
  await app.abrir({ estado: RESIDENTE });
  expect(await page.evaluate(() => STAGES[stageOf(levelInfo(S.xp).l)].n)).toBe('Residente');
  await expect(page.locator('.cuarto .paisaje.residente .escena')).toHaveCount(1);
  await app.abrir({ estado: { xp: 1e6 } });
  await expect(page.locator('.cuarto .anda')).toHaveCount(1);
  await expect(page.locator('.cuarto .paisaje')).toHaveCount(0);
});

test('el fondo tapa todo el cuadro, vaya Hemi donde vaya', async ({ app, page }) => {
  await app.abrir({ estado: EXTERNO }); // la lámina mide lo mismo en todas las etapas
  for (const width of [320, 390, 700, 900, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const falta = await page.evaluate(() => {
      const cuarto = document.querySelector('.cuarto'),
        peor = [];
      for (const x of [0, 0.5, 1]) {
        cuarto.style.setProperty('--camara', x);
        const c = cuarto.querySelector('.paisaje').getBoundingClientRect();
        for (const capa of cuarto.querySelectorAll('.capa-fondo')) {
          const r = capa.getBoundingClientRect();
          peor.push(r.left - c.left, c.right - r.right, r.top - c.top, c.bottom - r.bottom);
        }
      }
      return Math.max(...peor);
    });
    expect(falta, `${width}`).toBeLessThan(1);
  }
});

test('las imágenes del fondo se pintan enteras y la gente pisa el suelo, en cualquier tamaño', async ({
  app,
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await app.abrir();
  const mira = () =>
    page.evaluate(() => {
      const campus = document.querySelector('.escena').getBoundingClientRect(),
        u = campus.width / 2000,
        mal = [...document.querySelectorAll('.capa-fondo img')]
          .filter((i) => getComputedStyle(i).clipPath !== 'none')
          .map((i) => i.src);
      for (const g of document.querySelectorAll('.gente')) {
        const [a] = g.getAnimations(),
          dur = a?.effect.getComputedTiming().duration;
        for (const p of [0.1, 0.35, 0.6, 0.85]) {
          if (a) a.currentTime = dur * p;
          const r = g.getBoundingClientRect(),
            pies = (r.bottom - campus.top) / u;
          if (pies < 600 || pies > 945 || r.height / u > 180)
            mal.push([g.dataset.quien, p, pies, r.height / u]);
        }
      }
      return mal;
    });
  expect(await mira()).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  expect(await mira()).toEqual([]);
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.waitForTimeout(100);
  expect(await mira()).toEqual([]);
});

// Chrome no rehace lo que ya está pintando si cambia el tamaño del cuarto: la gente acababa caminando por el cielo.
test('las animaciones del fondo se miden en porcentajes, no en medidas del cuarto', async ({ app, page }) => {
  for (const [, estado] of ETAPAS) {
    await app.abrir({ estado });
    const mal = await page.evaluate(() =>
      document
        .querySelector('.paisaje')
        .getAnimations({ subtree: true })
        .flatMap((a) => a.effect.getKeyframes().map((k) => k.translate))
        .filter((t) => /cq|var|[1-9]px/.test(t)),
    );
    expect(mal).toEqual([]);
  }
});

for (const [lugar, estado, cuantos] of [
  ['cachimbo', { xp: 150 }, 7],
  ['interno', INTERNO, 7],
  ['residente', RESIDENTE, 5], // siete en cinco grupos; los otros ocho trabajan en su sitio
])
  test(`${lugar}: la gente del fondo camina y siempre hay alguien a la vista`, async ({ app, page }) => {
    await app.abrir({ estado });
    await page.setViewportSize({ width: 390, height: 844 });
    const r = await page.evaluate(() => {
      const cuarto = document.querySelector('.cuarto'),
        gente = [...cuarto.querySelectorAll(':is(.gente, .trabaja)')],
        anims = gente.map((g) => g.getAnimations()[0]),
        reloj = anims.map((a) => a?.currentTime), // cada uno donde va: comparten el reloj de la página
        c = cuarto.getBoundingClientRect(),
        menos = [];
      for (const x of [0, 0.5, 1]) {
        cuarto.style.setProperty('--camara', x);
        for (let t = 0; t < 120; t += 3) {
          anims.forEach((a, i) => a && (a.currentTime = reloj[i] + t * 1000));
          menos.push(
            gente.filter((g) => {
              const q = g.getBoundingClientRect();
              return q.right > c.left + 10 && q.left < c.right - 10 && getComputedStyle(g).opacity > 0.5;
            }).length,
          );
        }
      }
      return {
        caminan: gente.filter((g, i) => g.matches('.gente') && anims[i]).length,
        menos: Math.min(...menos),
      };
    });
    expect(r.caminan).toBeGreaterThanOrEqual(cuantos);
    expect(r.menos).toBeGreaterThanOrEqual(1);
  });

for (const [lugar, estado] of ETAPAS)
  test(`${lugar}: avanzan lo que dan sus pasos, los pies no resbalan`, async ({ app, page }) => {
    await app.abrir({ estado });
    const mal = await page.evaluate(() => {
      const u = document.querySelector('.escena').offsetWidth / 2000,
        fuera = [];
      for (const g of document.querySelectorAll('.gente')) {
        const [a] = g.getAnimations(),
          [pasos] = g.querySelector('span img')?.getAnimations() ?? [];
        if (!a || !pasos) continue; // quieto o sobre ruedas
        a.pause();
        const { avance } = g.dataset,
          ciclo = pasos.effect.getComputedTiming().duration,
          dur = a.effect.getComputedTiming().duration;
        for (let i = 1; i < 20; i++) {
          const en = [0, 100].map((d) => {
            a.currentTime = (dur * i) / 20 + d;
            const r = g.getBoundingClientRect();
            return { x: (r.left + r.right) / 2, y: r.bottom, ancho: r.width / g.offsetWidth };
          });
          const dy = Math.abs(en[1].y - en[0].y),
            dx = Math.abs(en[1].x - en[0].x);
          if (dy > dx * 0.25 || dx < 0.05) continue; // de costado; al fondo o de frente no se nota
          const pide = (avance * u * en[0].ancho * 100) / ciclo; // en 100 ms
          if (Math.abs(dx / pide - 1) > 0.15) fuera.push([g.dataset.quien, i, dx / pide]);
        }
      }
      return fuera;
    });
    expect(mal).toEqual([]);
  });

// Los dibujos miran todos a la derecha (docs/hemi/recorte/campus.py, `voltea`)
for (const [lugar, estado] of ETAPAS)
  test(`${lugar}: nadie camina de espaldas`, async ({ app, page }) => {
    await app.abrir({ estado });
    const mal = await page.evaluate(() =>
      [...document.querySelectorAll('.gente')].flatMap((g) => {
        const [a] = g.getAnimations();
        if (!a) return [];
        a.pause();
        const dur = a.effect.getComputedTiming().duration,
          fuera = [];
        for (let i = 0.5; i < 60; i++) {
          const [x0, x1] = [0, 40].map((d) => {
            a.currentTime = (dur * i) / 60 + d;
            const r = g.getBoundingClientRect();
            return (r.left + r.right) / 2;
          });
          const mira = Math.sign(parseFloat(getComputedStyle(g).scale));
          if (Math.abs(x1 - x0) > 0.02 && Math.sign(x1 - x0) !== mira)
            fuera.push([g.dataset.quien, i, x1 - x0, mira]);
        }
        return fuera;
      }),
    );
    expect(mal).toEqual([]);
  });

for (const [lugar, estado, cuantos] of [
  ['externo', EXTERNO, 13],
  ['residente', RESIDENTE, 8],
])
  test(`${lugar}: cada quien hace lo suyo, y se nota`, async ({ app, page }) => {
    await app.abrir({ estado });
    const cuanto = await page.evaluate(() => {
      const u = document.querySelector('.escena').offsetWidth / 2000,
        todas = document.querySelector('.paisaje').getAnimations({ subtree: true });
      todas.forEach((a) => a.pause());
      // lo que se corre, en píxeles de la lámina, el punto que más se mueve de cada uno (o de su brazo)
      const donde = (e) => {
        const r = e.getBoundingClientRect();
        return [r.left, r.right, r.top, r.bottom];
      };
      const mide = {};
      for (const t of document.querySelectorAll('.trabaja')) {
        const cosas = [t, ...t.querySelectorAll('.parte')],
          vistos = cosas.map(() => []);
        for (let ms = 0; ms < 12000; ms += 150) {
          todas.forEach((a) => (a.currentTime = ms));
          cosas.forEach((c, i) => vistos[i].push(donde(c)));
        }
        mide[t.dataset.quien] = Math.max(
          ...vistos.flatMap((v) =>
            [0, 1, 2, 3].map((e) => Math.max(...v.map((r) => r[e])) - Math.min(...v.map((r) => r[e]))),
          ),
        );
        mide[t.dataset.quien] /= u;
      }
      return mide;
    });
    expect(Object.keys(cuanto).length).toBe(cuantos);
    for (const [quien, px] of Object.entries(cuanto)) {
      expect(px, quien).toBeGreaterThan(3);
      if (quien !== 'profe') expect(px, quien).toBeLessThan(30); // nadie se desarma ni se sale de su sitio
    }
  });

test('Externo: el profesor camina mirando a donde va y señala dentro de la pizarra', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: EXTERNO });
  const r = await page.evaluate(() => {
    const u = document.querySelector('.escena').offsetWidth / 2000,
      cero = document.querySelector('.escena').getBoundingClientRect().left,
      p = document.querySelector('[data-quien="profe"]'),
      brazo = p.querySelector('.parte'),
      anims = p.getAnimations({ subtree: true }),
      dur = p.getAnimations()[0].effect.getComputedTiming().duration,
      mal = [],
      lados = new Set();
    let punta = [9e9, 0];
    anims.forEach((a) => a.pause());
    const x = (ms) => {
      anims.forEach((a) => (a.currentTime = ms));
      const q = p.getBoundingClientRect();
      return (q.left + q.right) / 2;
    };
    for (let i = 0.5; i < 120; i++) {
      const ms = (dur * i) / 120,
        dx = x(ms + 30) - x(ms),
        s = parseFloat(getComputedStyle(p).scale); // el dibujo mira a la izquierda
      lados.add(Math.sign(s));
      if (Math.abs(dx) > 0.02 && Math.sign(dx) === Math.sign(s)) mal.push([i, dx, s]);
      const b = brazo.getBoundingClientRect();
      punta = [Math.min(punta[0], (b.left - cero) / u), Math.max(punta[1], (b.right - cero) / u)];
    }
    return { mal, lados: lados.size, punta };
  });
  expect(r.mal).toEqual([]);
  expect(r.lados).toBe(2);
  expect(r.punta[0]).toBeGreaterThan(1185);
  expect(r.punta[1]).toBeLessThan(1392);
});

test('Externo: el de gafas sale a caminar sin verse dos veces ni desaparecer', async ({ app, page }) => {
  await app.abrir({ estado: EXTERNO });
  const r = await page.evaluate(() => {
    const [anda, fijo] = ['gafas-anda', 'gafas'].map((q) => document.querySelector(`[data-quien="${q}"]`)),
      a = anda.getAnimations()[0],
      b = fijo.getAnimations().find((x) => x.effect.getKeyframes().some((k) => 'opacity' in k)),
      dur = a.effect.getComputedTiming().duration,
      ve = (e) => +getComputedStyle(e).opacity,
      mal = [];
    let camina = 0;
    [a, b].forEach((x) => x.pause());
    for (let i = 0; i < 200; i++) {
      a.currentTime = b.currentTime = (dur * (i + 0.5)) / 200;
      if (ve(anda) + ve(fijo) !== 1) mal.push([i, ve(anda), ve(fijo)]);
      camina += ve(anda);
    }
    // al salir está justo encima del que trabaja (sin contar que se mece)
    fijo.getAnimations().forEach((x) => x === b || x.cancel());
    a.currentTime = b.currentTime = 1;
    const [p, q] = [anda, fijo].map((e) => e.getBoundingClientRect()),
      u = document.querySelector('.escena').offsetWidth / 2000;
    return {
      mal,
      camina: camina / 200,
      igual: b.effect.getComputedTiming().duration === dur,
      dx: Math.abs((p.left - q.left) / u - 3), // sus cajas: 1424 y 1421
    };
  });
  expect(r.mal).toEqual([]);
  expect(r.igual).toBe(true);
  expect(r.camina).toBeGreaterThan(0.25);
  expect(r.camina).toBeLessThan(0.7);
  expect(r.dx).toBeLessThan(2);
});

// Interno: la ambulancia va en dos copias, detrás y delante de la jardinera
test('Interno: la ambulancia da la vuelta y vuelve a su sitio, sin verse doble ni desaparecer', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: INTERNO });
  const r = await page.evaluate(() => {
    const copias = [...document.querySelectorAll('.gente[data-quien="ambulancia"]')],
      anims = copias.map((c) => c.getAnimations()[0]),
      dur = anims[0].effect.getComputedTiming().duration,
      u = document.querySelector('.escena').offsetWidth / 2000,
      mal = [],
      visto = [];
    anims.forEach((a) => a.pause());
    for (let i = 0; i <= 480; i++) {
      anims.forEach((a) => (a.currentTime = Math.min(dur - 1, (dur * i) / 480)));
      const ve = copias.map((c) => +getComputedStyle(c).opacity),
        q = copias[ve.indexOf(1)]?.getBoundingClientRect();
      if (ve[0] + ve[1] !== 1 || !q) mal.push([i, ...ve]);
      else visto.push([(q.left + q.right) / 2 / u, q.bottom / u, ve[1]]);
    }
    const x = visto.map((v) => v[0]),
      salto = Math.max(...visto.slice(1).map((v, i) => Math.hypot(v[0] - visto[i][0], v[1] - visto[i][1])));
    return {
      mal,
      copias: copias.length,
      ancho: Math.max(...x) - Math.min(...x),
      cerca: visto.filter((v) => v[2]).length / visto.length,
      vuelve: Math.hypot(x[0] - x.at(-1), visto[0][1] - visto.at(-1)[1]),
      salto,
    };
  });
  expect(r.mal).toEqual([]);
  expect(r.copias).toBe(2);
  expect(r.ancho).toBeGreaterThan(700); // rodea la jardinera
  expect(r.cerca).toBeGreaterThan(0.08); // y pasa por delante
  expect(r.vuelve).toBeLessThan(1);
  expect(r.salto).toBeLessThan(40); // en 0,1 s: no brinca al cambiar de copia
});

test('Interno: nadie está en la calle cuando pasa la ambulancia', async ({ app, page }) => {
  await app.abrir({ estado: INTERNO });
  const r = await page.evaluate(() => {
    const cero = document.querySelector('.escena').getBoundingClientRect(),
      u = cero.width / 2000,
      gente = [...document.querySelectorAll('.gente')].filter((g) => g.getAnimations().length),
      anims = gente.map((g) => g.getAnimations()[0]),
      choques = [];
    let cruzan = 0,
      antes = null;
    anims.forEach((a) => a.pause());
    const reloj = anims.map((a) => a.currentTime); // cada uno donde va: comparten el reloj de la página
    for (let t = 0; t < 48000; t += 100) {
      anims.forEach((a, i) => (a.currentTime = reloj[i] + t));
      const pisa = gente
        .filter((g) => +getComputedStyle(g).opacity === 1)
        .map((g) => {
          const q = g.getBoundingClientRect();
          return {
            quien: g.dataset.quien,
            x: ((q.left + q.right) / 2 - cero.left) / u,
            y: (q.top + q.height * 0.96 - cero.top) / u,
            ancho: q.width / u,
          };
        });
      const coche = pisa.find((p) => p.quien === 'ambulancia'),
        anda = antes && Math.hypot(coche.x - antes.x, coche.y - antes.y) > 0.5;
      antes = coche;
      for (const p of pisa) {
        if (p === coche) continue;
        // la calle entre las dos rampas
        if (p.x > 1080 && p.x < 1260 && p.y > 692 && p.y < 805) cruzan++;
        if (
          anda &&
          Math.abs(p.x - coche.x) < (coche.ancho + p.ancho) / 2 &&
          p.y > coche.y - 14 &&
          p.y < coche.y + 30
        )
          choques.push([
            t,
            p.quien,
            Math.round(p.x),
            Math.round(p.y),
            Math.round(coche.x),
            Math.round(coche.y),
          ]);
      }
    }
    return { choques, cruzan };
  });
  expect(r.choques).toEqual([]);
  expect(r.cruzan).toBeGreaterThan(60); // la prueba mira de verdad: camilla, silla y familia cruzan
});

test('Interno: las luces de la ambulancia no destellan (menos de tres por segundo)', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: INTERNO });
  const ms = await page.locator('.sirena').evaluateAll((ss) =>
    ss.map((s) => {
      const t = s.getAnimations()[0].effect.getComputedTiming();
      return t.duration * (t.direction.startsWith('alternate') ? 2 : 1);
    }),
  );
  expect(ms.length).toBe(4);
  expect(Math.min(...ms)).toBeGreaterThan(334);
});

// Residente: por el ascensor se sale y se entra; las puertas se abren para eso y nada más
test('Residente: el ascensor está abierto cuando alguien entra o sale, y solo entonces', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: RESIDENTE });
  const r = await page.evaluate(() => {
    const cero = document.querySelector('.escena').getBoundingClientRect(),
      u = cero.width / 2000,
      gente = [...document.querySelectorAll('.gente')],
      hojas = [...document.querySelectorAll('.puerta')],
      anims = [...gente, ...hojas].map((g) => g.getAnimations()[0]),
      reloj = anims.map((a) => a.currentTime), // comparten el reloj de la página
      mal = [];
    let abiertas = 0,
      usan = 0;
    anims.forEach((a) => a.pause());
    for (let t = 0; t < 60000; t += 100) {
      anims.forEach((a, i) => (a.currentTime = reloj[i] + t));
      const abre = hojas.map((h) => 1 - parseFloat(getComputedStyle(h).scale)),
        dentro = gente.filter((g) => {
          const q = g.getBoundingClientRect(),
            x = ((q.left + q.right) / 2 - cero.left) / u,
            y = (q.top + q.height * 0.96 - cero.top) / u;
          return +getComputedStyle(g).opacity > 0 && x > 1770 && y < 700;
        });
      if (Math.max(...abre) > 0.05) abiertas++;
      if (dentro.length) usan++;
      if (dentro.length > 1) mal.push([t, 'dos a la vez']);
      if (dentro.length && Math.min(...abre) < 0.8) mal.push([t, dentro[0].dataset.quien, ...abre]);
    }
    return { mal, hojas: hojas.length, abiertas: abiertas / 600, usan };
  });
  expect(r.mal).toEqual([]);
  expect(r.hojas).toBe(2);
  expect(r.usan).toBeGreaterThan(3); // la prueba mira de verdad
  expect(r.abiertas).toBeLessThan(0.3);
});

test('Residente: nadie se cruza en el pasillo angosto, y la silla no pasa sobre el mostrador', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: RESIDENTE });
  const r = await page.evaluate(() => {
    const cero = document.querySelector('.escena').getBoundingClientRect(),
      u = cero.width / 2000,
      gente = [...document.querySelectorAll('.gente')],
      anims = gente.map((g) => g.getAnimations()[0]),
      reloj = anims.map((a) => a.currentTime),
      juntos = [],
      encima = [];
    let pasan = 0;
    anims.forEach((a) => a.pause());
    for (let t = 0; t < 60000; t += 100) {
      anims.forEach((a, i) => (a.currentTime = reloj[i] + t));
      const van = gente
        .filter((g) => +getComputedStyle(g).opacity > 0)
        .map((g) => {
          const q = g.getBoundingClientRect();
          return [
            g.dataset.quien,
            ((q.left + q.right) / 2 - cero.left) / u,
            (q.top + q.height * 0.96 - cero.top) / u,
            (q.right - cero.left) / u,
          ];
        })
        .filter(([, x, y]) => x < 1400 && y < 800 && x > 980);
      pasan += van.length > 0;
      if (van.length > 1) juntos.push([t, ...van.map((v) => v[0])]);
      // el mostrador empieza en 1150 y su frente llega hasta 860
      for (const [quien, , y, derecha] of van)
        if (y > 620 && derecha > 1160) encima.push([t, quien, derecha]);
    }
    return { juntos, encima, pasan };
  });
  expect(r.juntos).toEqual([]);
  expect(r.encima).toEqual([]);
  expect(r.pasan).toBeGreaterThan(20);
});

// Hasta dónde llegan los muebles de cada lámina, en sus píxeles: más abajo solo hay piso
const MUEBLES = { cachimbo: 800, externo: 968, interno: 1020, residente: 905 };
for (const [lugar, estado] of ETAPAS)
  test(`${lugar}: Hemi camina por el piso, no sobre los muebles, y nada lo tapa`, async ({ app, page }) => {
    await app.abrir({ estado });
    for (const width of [320, 390, 768, 1000, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      for (const lado of [0, 0.5, 1]) {
        const r = await page.evaluate((lado) => {
          const cuarto = document.querySelector('.cuarto'),
            anda = cuarto.querySelector('.anda');
          anda.style.setProperty('--lugar', lado);
          cuarto.style.setProperty('--camara', lado);
          const h = anda.querySelector('svg').getBoundingClientRect(),
            c = cuarto.getBoundingClientRect(),
            b = cuarto.querySelector('#armario-btn').getBoundingClientRect(),
            u = cuarto.querySelector('.escena').offsetWidth / 2000,
            suela = h.top + (h.height * 216) / 240;
          return {
            suela: 1125 - (c.bottom - suela) / u,
            aire: c.bottom - suela,
            boton: b.bottom > h.top + h.height * 0.17 && b.left < h.right && b.right > h.left,
          };
        }, lado);
        expect(r.suela, `${width} px`).toBeGreaterThan(MUEBLES[lugar] + 15);
        expect(r.aire, `${width} px`).toBeGreaterThan(20);
        expect(r.boton, `la percha sobre Hemi a ${width} px`).toBe(false);
      }
    }
  });

test('la cámara sigue a Hemi y se queda quieta cuando va al casillero', async ({ app, page }) => {
  await app.abrir();
  const donde = () => page.locator('.escena').evaluate((c) => c.getBoundingClientRect().left);
  const antes = await donde();
  await page.evaluate(async () => {
    clearTimeout(relojPaseo);
    const anda = document.querySelector('.cuarto .anda');
    const va = caminar(anda, 1);
    anda.getAnimations()[0].finish();
    document.querySelectorAll('.capa-fondo').forEach((c) => c.getAnimations().forEach((a) => a.finish()));
    await va;
  });
  const despues = await donde();
  expect(despues).toBeLessThan(antes - 40);
  await page.locator('#armario-btn').click();
  await expect(page.locator('.cuarto .casillero').first()).toBeAttached();
  await expect(page.locator('.cuarto .camina')).toHaveCount(1);
  expect(Math.abs((await donde()) - despues)).toBeLessThan(1);
});

test('si el Inicio se vuelve a dibujar, todos siguen donde iban', async ({ app, page }) => {
  for (const [lugar, estado] of ETAPAS) {
    await app.abrir({ estado });
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => {
      const vivas = () => document.querySelector('.paisaje').getAnimations({ subtree: true }),
        lee = () => vivas().map((a) => a.currentTime),
        gente = () =>
          [...document.querySelectorAll('.gente')].map(
            (g) =>
              g.getBoundingClientRect().left - document.querySelector('.escena').getBoundingClientRect().left,
          ),
        maximo = (a, b) => Math.max(...b.map((x, i) => Math.abs(x - a[i])));
      const [t, x] = [lee(), gente()];
      route();
      return { cuantas: t.length, igual: lee().length, reloj: maximo(t, lee()), salto: maximo(x, gente()) };
    });
    expect(r.cuantas, lugar).toBeGreaterThan(10);
    expect(r.igual, lugar).toBe(r.cuantas);
    expect(r.reloj, lugar).toBeLessThan(150);
    expect(r.salto, lugar).toBeLessThan(3);
  }
});

test('con reducir movimiento la gente está, pero quieta', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [lugar, estado] of ETAPAS) {
    await app.abrir({ estado });
    const r = await page.evaluate(() => ({
      gente: [...document.querySelectorAll(':is(.gente, .trabaja)')].filter(
        (g) => +getComputedStyle(g).opacity,
      ).length,
      vivas: document
        .querySelector('.paisaje')
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === 'running').length,
    }));
    expect(r.gente, lugar).toBeGreaterThanOrEqual(8);
    expect(r.vivas, lugar).toBe(0);
  }
});
