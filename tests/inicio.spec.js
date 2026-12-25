// Inicio: la barra grande con mini Hemis que se asoman y Hemi, que camina en su cuarto.
'use strict';

const { test, expect, neutro } = require('./ayudantes');

const DORADO = 'linear-gradient(90deg, rgb(228, 163, 3), rgb(255, 212, 31))';

test('la barra de XP y «Banquear ahora» llevan el dorado de Jorge', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ xp: 100 }) });
  const barra = page.getByRole('progressbar', { name: 'Experiencia' });
  await expect(barra.locator('i')).toHaveCSS('background-image', DORADO);
  await expect(page.locator('.hero .btn.gold')).toHaveCSS('background-image', DORADO);
  // los demás botones dorados siguen como estaban
  await expect(page.locator('[data-claim]').first()).toHaveCSS('background-image', 'none');
  const { alto, llena, dice } = await barra.evaluate((b) => ({
    alto: b.offsetHeight,
    llena: b.firstElementChild.offsetWidth / b.offsetWidth,
    dice: b.getAttribute('aria-valuenow') / b.getAttribute('aria-valuemax'),
  }));
  expect(alto).toBeGreaterThanOrEqual(24);
  expect(llena).toBeCloseTo(dice, 1);
});

test('los mini Hemis se asoman de 2 a 3 por ronda, por toda la barra y sin pisar los textos', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro({ xp: 100, owned: ['birrete'], equip: ['birrete'] }) });
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const r = await page.evaluate(() => {
      const caja = (e) => e.getBoundingClientRect(),
        barra = caja(document.querySelector('.xp')),
        textos = ['#mensaje', '.xp-texto'].map((s) => caja(document.querySelector(s))),
        rondas = [];
      for (let i = 0; i < 40; i++) {
        document.querySelectorAll('.asomado').forEach((e) => e.remove());
        asomarHemis();
        const l = [...document.querySelectorAll('.asomado')].map((e) => ({ e, c: caja(e) }));
        rondas.push({
          n: l.length,
          arriba: l.filter(({ c }) => c.bottom <= barra.top + 1).length,
          abajo: l.filter(({ c }) => c.top >= barra.bottom - 1).length,
          x: l.map(({ c }) => ((c.left + c.right) / 2 - barra.left) / barra.width),
          fuera: l.some(({ c }) => c.left < barra.left - 1 || c.right > barra.right + 1),
          pisa: l.some(({ c }) => textos.some((t) => c.bottom > t.top + 1 && c.top < t.bottom - 1)),
          encima: l.some(({ c }, i) => l.some((o, j) => j > i && c.left < o.c.right && c.right > o.c.left)),
          equip: l.some(({ e }) => e.querySelector('svg').dataset.equip),
        });
      }
      return rondas;
    });
    for (const v of r) {
      expect(v, `${width} px`).toMatchObject({ fuera: false, pisa: false, encima: false, equip: false });
      expect([2, 3]).toContain(v.n);
      expect(v.arriba + v.abajo).toBe(v.n);
    }
    const x = r.flatMap((v) => v.x);
    expect(Math.min(...x), `${width} px`).toBeLessThan(0.25);
    expect(Math.max(...x), `${width} px`).toBeGreaterThan(0.75);
    expect(r.some((v) => v.arriba) && r.some((v) => v.abajo)).toBe(true);
  }
});

test('los mini Hemis salen cada 5 segundos, no estorban y se van solos', async ({ app, page }) => {
  await app.abrir({ estado: neutro(), reloj: true });
  await page.clock.runFor(5000);
  await expect.poll(() => page.locator('.asomado').count()).toBeGreaterThanOrEqual(2);
  await expect(page.locator('.asoma')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('.asoma')).toHaveCSS('pointer-events', 'none');
  await expect(page.locator('.asomado')).toHaveCount(0, { timeout: 6000 });
  // fuera del Inicio no sale ninguno
  await app.ir('progreso');
  await page.clock.runFor(11000);
  await expect(page.locator('.asomado')).toHaveCount(0);
});

test('con «reducir movimiento» no se asoma nadie', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: neutro(), reloj: true });
  await page.clock.runFor(11000);
  await expect(page.locator('.asomado')).toHaveCount(0);
});

// ---------- Hemi en su cuarto ----------
// Recorre la caminata de `desde` a `hasta` en 60 instantes: hacia dónde mira, si se sale del cuarto y cuánto resbala el
// pie apoyado (en unidades de Hemi)
const caminata = (page, desde, hasta) =>
  page.evaluate(
    async ([desde, hasta]) => {
      primerInicio -= 20000; // pasados los gestos con que abre la app
      route();
      clearTimeout(relojPaseo);
      const anda = document.querySelector('.anda'),
        svg = anda.querySelector('svg.mascot'),
        cuarto = anda.parentElement.getBoundingClientRect(),
        escala = 240 / anda.offsetWidth;
      anda.style.setProperty('--lugar', desde);
      const llega = caminar(anda, hasta),
        { anim, camara } = anda.tramo,
        suelo = document.querySelector('.campus') || anda.parentElement; // el campus se corre con la cámara
      await new Promise((r) => setTimeout(r, PASEO.giro + 60)); // ya de lado
      [anim, ...camara].forEach((a) => a.pause());
      svg.getAnimations({ subtree: true }).forEach((a) => a instanceof CSSTransition && a.finish());
      const h = armarHemi(svg, false, PARTITURAS.paseo),
        visto = (e) => e && getComputedStyle(e).opacity === '1',
        perfil = svg.querySelector('.suero-perfil'),
        lados = new Set(),
        pasos = [],
        pies = [];
      let fuera = 0;
      const { activeDuration } = anim.effect.getComputedTiming();
      for (let i = 0; i <= 60; i++) {
        for (const a of [anim, ...camara]) a.currentTime = PASEO.giro + (activeDuration * i) / 60.001;
        moverHemi(h, 1);
        lados.add(
          !visto(perfil)
            ? 'frente'
            : getComputedStyle(svg.querySelector('.suero-voltea')).scale.startsWith('-1')
              ? 'izquierda'
              : 'derecha',
        );
        if (perfil && visto(perfil) === visto(svg.querySelector('.suero-frente'))) lados.add('ERROR');
        for (const e of svg.querySelectorAll(
          '.hemi-burbuja, [data-accesorio] image, .hemi-mano, .hemi-pie',
        )) {
          const r = e.getBoundingClientRect();
          fuera = Math.max(fuera, cuarto.left - r.left, r.right - cuarto.right);
        }
        // de frente, qué pie levanta
        const alto = [...svg.querySelectorAll('.hemi-pie')]
          .slice(0, 2)
          .findIndex((e) => SUELO - e.getAttribute('transform').match(/-?[\d.]+/g)[1] > 5);
        if (alto >= 0 && pies.at(-1) !== alto) pies.push(alto);
        const signo = hasta < desde ? -1 : 1;
        pasos.push(
          [...svg.querySelectorAll('.suero-zancada .hemi-pie')].map((e) => {
            const [x, y] = e.getAttribute('transform').match(/-?[\d.]+/g);
            return {
              x:
                +x +
                (anda.getBoundingClientRect().left - suelo.getBoundingClientRect().left) * escala * signo,
              apoyado: SUELO - y < 0.5,
            };
          }),
        );
      }
      const resbala = [0, 1].flatMap((n) =>
        pasos
          .slice(8, 53)
          .map((p, i, l) =>
            i && p[n]?.apoyado && l[i - 1][n].apoyado ? Math.abs(p[n].x - l[i - 1][n].x) : 0,
          ),
      );
      const levanta = svg.querySelectorAll('.suero-zancada').length && pasos.flat().some((p) => !p.apoyado);
      const ojos = parseFloat(getComputedStyle(svg.querySelector('.hemi-mirar')).translate);
      anim.finish();
      await llega;
      return {
        pies: pies.join(''),
        lados: [...lados].join(' '),
        fuera,
        resbala: Math.max(...resbala),
        levanta: !!levanta,
        ojos,
        queda: +anda.style.getPropertyValue('--lugar'),
        clases: svg.className.baseVal,
      };
    },
    [desde, hasta],
  );
const con = (...ids) => neutro({ owned: ids, equip: ids, xp: 1e6 });

test('Hemi vive en su cuarto y ya no en la portada', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await expect(page.locator('.cuarto svg.mascot.vivo.mira')).toHaveCount(1);
  await expect(page.locator('.hero > svg.mascot')).toHaveCount(0);
  // en celular, el cuarto va justo debajo de la portada; en computadora, es la tercera tarjeta
  const sitio = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.hero, .cuarto, #meta')]
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .map((e) => e.id || e.classList[e.classList.length - 1]),
    );
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await sitio()).toEqual(['hero', 'cuarto', 'meta']);
  await page.setViewportSize({ width: 1280, height: 800 });
  expect(
    await page.evaluate(() => {
      const [m, c] = ['#meta', '.cuarto'].map((s) => document.querySelector(s).getBoundingClientRect());
      return c.left > m.right && Math.abs(c.top - m.top) < 2 && Math.abs(c.height - m.height) < 2;
    }),
  ).toBe(true);
});

for (const [nombre, ids, perfil, xp = 1e6] of [
  ['sin nada puesto', [], true],
  ['con terno, libreta y birrete', ['ternoSustentacion'], true],
  ['con el porta-suero', ['portaSueroCompanero'], true],
  ['con el sombrero de chalán', ['sombreroChalan'], true],
  ['con el gorro de «Aprobé»', ['gorroAprobe'], false],
  ['en el campus de Cachimbo', [], true, 150],
])
  test(`camina de lado a lado mirando hacia donde va, sin salirse ni resbalar: ${nombre}`, async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: { ...con(...ids), xp } });
    expect(await page.locator('.campus').count()).toBe(xp < 1000 ? 1 : 0);
    for (const width of [320, 390, 800, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      for (const [desde, hasta, lado, ojos] of [
        [0, 1, 'derecha', 5],
        [1, 0, 'izquierda', -5],
      ]) {
        const r = await caminata(page, desde, hasta);
        expect.soft(r.lados, `${width} px`).toBe(perfil ? lado : 'frente');
        expect.soft(r.ojos).toBeCloseTo(ojos, 1);
        expect.soft(r.fuera, `${width} px`).toBeLessThanOrEqual(1);
        expect.soft(r.queda).toBe(hasta);
        expect.soft(r.clases).not.toMatch(/(^| )(gira|camina)( |$)/);
        if (perfil) {
          expect.soft(r.levanta).toBe(true);
          expect.soft(r.resbala, `${width} px`).toBeLessThan(1);
        } else expect.soft(r.pies, `${width} px`).toMatch(/01|10/); // un pie y luego el otro
      }
    }
  });

test('pasea solo; dormido, agotado, indignado o con «reducir movimiento», no', async ({ app, page }) => {
  await app.abrir({ estado: neutro(), reloj: true });
  const svg = page.locator('.cuarto svg.mascot');
  await page.clock.runFor(12000);
  await expect(svg).toHaveClass(/\bgira\b/);
  const pasea = (animo, indignado) =>
    page.evaluate(
      ([animo, indignado]) => {
        const anda = document.querySelector('.anda');
        anda.tramo?.anim.cancel();
        anda.innerHTML = hemiAhora({ animo, indignado, cls: 'vivo mira', paseante: true });
        relojPaseo = 0;
        pasear(anda);
        return relojPaseo > 0;
      },
      [animo, indignado],
    );
  expect(await pasea('triste', false)).toBe(true);
  for (const caso of [
    ['dormido', false],
    ['agotado', false],
    ['sonriente', true],
  ])
    expect(await pasea(...caso), caso.join(' ')).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await pasea('sonriente', false)).toBe(false);
});

test('caminar a medio saludo del sombrero de chalán no lo descoloca', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  const r = await page.evaluate(async () => {
    const anda = document.querySelector('.anda');
    anda.parentElement.scrollIntoView();
    clearTimeout(relojPaseo);
    anda.innerHTML = hemiAhora({
      cls: 'vivo mira',
      paseante: true,
      equip: ['sombreroChalan'],
      pose: POSE_TIENDA.sombreroChalan,
    });
    await caminar(anda, 0.6, 1000);
    await new Promise((r) => setTimeout(r, 1200)); // ya con el sombrero en la mano
    return [...anda.querySelectorAll('[data-centro]')].map((e) => e.getAttribute('transform')).join();
  });
  expect(r).toContain('translate');
  expect(r).not.toContain('NaN');
});

test('si el Inicio se vuelve a dibujar a medio camino, Hemi y el campus siguen donde estaban', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro() });
  const r = await page.evaluate(async () => {
    clearTimeout(relojPaseo);
    const anda = document.querySelector('.anda');
    caminar(anda, 1);
    for (const a of [anda.tramo.anim, ...anda.tramo.camara]) a.currentTime = 1500;
    const x = () => ['.anda', '.campus'].map((s) => document.querySelector(s).getBoundingClientRect().left),
      antes = x();
    vInicio();
    return x().map((v, i) => Math.abs(v - antes[i]));
  });
  expect(Math.max(...r)).toBeLessThan(3);
});
