// Fondo vivo del cuarto de Hemi, por etapa (js/fondos.js): el campus de Cachimbo con su gente en movimiento.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('./ayudantes');

const ESPECIALISTA = { xp: 1e6 };

test('las imágenes del campus existen y pesan poco', () => {
  const dir = path.join(__dirname, '..', 'img/fondos/cachimbo');
  const kb = fs.readdirSync(dir).map((f) => fs.statSync(path.join(dir, f)).size / 1024);
  expect(kb.length).toBeGreaterThan(20);
  expect(Math.max(...kb)).toBeLessThan(400);
  expect(kb.reduce((a, b) => a + b)).toBeLessThan(700);
});

test('Cachimbo ve el campus; las otras etapas, el fondo provisional', async ({ app, page }) => {
  await app.abrir();
  await expect(page.locator('.cuarto .campus')).toHaveCount(1);
  await expect(page.locator('.cuarto .paisaje')).toHaveAttribute('aria-hidden', 'true');
  const rotas = await page.locator('.paisaje img').evaluateAll(async (is) =>
    (
      await Promise.all(
        is.map((i) =>
          i.decode().then(
            () => 0,
            () => i.src,
          ),
        ),
      )
    ).filter(Boolean),
  );
  expect(rotas).toEqual([]);
  await app.abrir({ estado: ESPECIALISTA });
  expect(await page.evaluate(() => stageOf(levelInfo(S.xp).l))).toBeGreaterThan(0);
  await expect(page.locator('.cuarto .anda')).toHaveCount(1);
  await expect(page.locator('.cuarto .paisaje')).toHaveCount(0);
});

test('el fondo tapa todo el cuadro, vaya Hemi donde vaya', async ({ app, page }) => {
  await app.abrir();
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
      const campus = document.querySelector('.campus').getBoundingClientRect(),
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
  await app.abrir();
  const mal = await page.evaluate(() =>
    document
      .querySelector('.paisaje')
      .getAnimations({ subtree: true })
      .flatMap((a) => a.effect.getKeyframes().map((k) => k.translate))
      .filter((t) => /cq|var|[1-9]px/.test(t)),
  );
  expect(mal).toEqual([]);
});

test('la gente del fondo camina y siempre hay alguien a la vista', async ({ app, page }) => {
  await app.abrir();
  await page.setViewportSize({ width: 390, height: 844 });
  const r = await page.evaluate(() => {
    const cuarto = document.querySelector('.cuarto'),
      gente = [...cuarto.querySelectorAll('.gente')],
      anims = gente.map((g) => g.getAnimations()[0]),
      c = cuarto.getBoundingClientRect(),
      menos = [];
    for (const x of [0, 0.5, 1]) {
      cuarto.style.setProperty('--camara', x);
      for (let t = 0; t < 120; t += 3) {
        anims.forEach((a) => a && (a.currentTime = t * 1000));
        menos.push(
          gente.filter((g) => {
            const q = g.getBoundingClientRect();
            return q.right > c.left + 10 && q.left < c.right - 10 && getComputedStyle(g).opacity > 0.5;
          }).length,
        );
      }
    }
    return { caminan: anims.filter(Boolean).length, menos: Math.min(...menos) };
  });
  expect(r.caminan).toBeGreaterThanOrEqual(7);
  expect(r.menos).toBeGreaterThanOrEqual(1);
});

test('avanzan lo que dan sus pasos: los pies no resbalan', async ({ app, page }) => {
  await app.abrir();
  const mal = await page.evaluate(() => {
    const u = document.querySelector('.campus').offsetWidth / 2000,
      fuera = [];
    for (const g of document.querySelectorAll('.gente')) {
      const [a] = g.getAnimations();
      if (!a) continue;
      a.pause();
      const { avance } = g.dataset,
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
        const pide = (avance * u * en[0].ancho) / 9; // en 100 ms de un ciclo de 900
        if (Math.abs(dx / pide - 1) > 0.15) fuera.push([g.dataset.quien, i, dx / pide]);
      }
    }
    return fuera;
  });
  expect(mal).toEqual([]);
});

// Los dibujos miran todos a la derecha (docs/hemi/recorte/campus.py, `voltea`)
test('nadie camina de espaldas', async ({ app, page }) => {
  await app.abrir();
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
        if (Math.sign(x1 - x0) !== mira) fuera.push([g.dataset.quien, i, x1 - x0, mira]);
      }
      return fuera;
    }),
  );
  expect(mal).toEqual([]);
});

test('la cámara sigue a Hemi y se queda quieta cuando va al casillero', async ({ app, page }) => {
  await app.abrir();
  const donde = () => page.locator('.campus').evaluate((c) => c.getBoundingClientRect().left);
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

test('si el Inicio se vuelve a dibujar, la gente sigue donde iba', async ({ app, page }) => {
  await app.abrir();
  const salto = await page.evaluate(() => {
    const lee = () =>
      [...document.querySelectorAll('.gente')].map((g) => {
        const r = g.getBoundingClientRect(),
          c = document.querySelector('.campus').getBoundingClientRect();
        return r.left - c.left;
      });
    const a = lee();
    route();
    return Math.max(...lee().map((x, i) => Math.abs(x - a[i])));
  });
  expect(salto).toBeLessThan(3);
});

test('con reducir movimiento la gente está, pero quieta', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  expect(await page.locator('.gente').count()).toBeGreaterThanOrEqual(8);
  const vivas = await page.evaluate(
    () =>
      document
        .querySelector('.paisaje')
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === 'running').length,
  );
  expect(vivas).toBe(0);
});
