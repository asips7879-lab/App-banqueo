// Plaqui, la plaqueta que acompaña a Hemi: lo sigue, le pone curitas, celebra con él y lo abraza si está pálido.
'use strict';

const { test, expect, LOGROS } = require('./ayudantes');

const PUESTA = {
  owned: ['plaqui'],
  equip: ['plaqui'],
  logros: [...LOGROS, 'megacariocito'],
  marcas: ['secretos'],
};
const pintar = (page, opciones) =>
  page.evaluate(
    (o) => (document.querySelector('#view').innerHTML = hemi({ equip: ['plaqui'], ...o })),
    opciones,
  );

test('está al lado de Hemi: no le tapa el cuerpo, pisa donde él y le llega a la rodilla', async ({
  app,
  page,
}) => {
  await app.abrir();
  await page.evaluate(() => {
    document.body.innerHTML = `<div style="width:480px;margin:120px">${hemi({ equip: ['plaqui'], animo: 'sonriente' })}</div>`;
  });
  const r = await page.evaluate(() => {
    const u = (e) => {
      const s = document.querySelector('svg').getBoundingClientRect(),
        c = document.querySelector(e).getBoundingClientRect();
      return {
        izq: (c.left - s.left) / 2,
        der: (c.right - s.left) / 2,
        abajo: (c.bottom - s.top) / 2,
        alto: c.height / 2,
      };
    };
    const todo = document.querySelector('.hemi-todo'),
      plaqui = document.querySelector('.plaqui');
    return {
      p: u('.plaqui-cuerpo'),
      pies: u('.hemi-piernas'),
      suyos: u('.plaqui-pierna-i'),
      detras: !!(plaqui.compareDocumentPosition(todo) & Node.DOCUMENT_POSITION_FOLLOWING),
    };
  });
  expect(r.detras).toBe(true);
  expect(r.p.der).toBeLessThan(48); // ahí empieza el cuerpo de Hemi
  expect(Math.abs(r.suyos.abajo - r.pies.abajo)).toBeLessThan(3);
  expect(r.p.alto).toBeGreaterThan(60);
  expect(r.p.alto).toBeLessThan(85);
});

test('si Hemi está pálido o blanco le abraza la pierna; si está sano, no', async ({ app, page }) => {
  await app.abrir();
  // un brazo por detrás de la pierna y ella por delante
  for (const [salud, animo, n] of [
    ['normal', 'feliz', 0],
    ['palido', 'cansado', 2],
    ['blanco', 'agotado', 2],
  ]) {
    await pintar(page, { salud, animo });
    await expect(page.locator('.hemi-piernas .plaqui-abraza'), salud).toHaveCount(n);
  }
});

test('al fallar le pega una curita y al volver a ver la respuesta sigue puesta', async ({ app, page }) => {
  await app.abrir({ estado: PUESTA });
  await app.empezar();
  await app.responder({ acertar: false });
  await expect(page.locator('.fb-hemi .plaqui-curita')).toHaveCount(1);
  await expect(page.locator('.fb-hemi .hemi-todo .curita-puesta')).toHaveCount(1);
  await expect(page.locator('.fb-hemi .curita-puesta')).toHaveCSS('opacity', '1');
  expect(await page.locator('.fb-hemi').evaluate((e) => e.offsetWidth)).toBeGreaterThanOrEqual(100);
});

test('celebra cada 5 aciertos seguidos, no antes', async ({ app, page }) => {
  await app.abrir({ estado: { ...PUESTA, run: 3 } });
  await app.empezar();
  await app.responder();
  await expect(page.locator('.fb-hemi .plaqui')).toHaveCount(1);
  await expect(page.locator('.fb-hemi .plaqui-fiesta')).toHaveCount(0);
  await app.siguiente();
  await app.responder();
  await expect(page.locator('.fb-hemi .plaqui-fiesta')).toHaveCount(1);
});

test('su gesto va primero al abrir la app y se combina con cualquier cosa en las manos', async ({
  app,
  page,
}) => {
  await app.abrir();
  const de = (...equip) =>
    page.evaluate(
      (e) => gestosInicio('feliz', e, 0).map((g) => [g.pose.anim, g.pose.ctx.plaqui === 'entra']),
      equip,
    );
  expect(await de('plaqui')).toEqual([['anim-plaqui', true]]);
  expect((await de('plaqui', 'coronaHemoglobina'))[0]).toEqual(['anim-plaqui', true]);
  for (const otro of ['cafeGuardia', 'bisturiDorado', 'escudoFerritina', 'linternaPupilas'])
    expect(
      (await de(otro, 'plaqui')).map((g) => g[0]),
      otro,
    ).toContain('anim-plaqui');
  // con patines entra primero Hemi, y ella ya está ahí
  expect((await de('plaqui', 'patinesEmergencia'))[1]).toEqual(['anim-plaqui', false]);
});

test('con el sombrero de chalán, cada quien saluda en su propio gesto', async ({ app, page }) => {
  await app.abrir();
  const de = (id) =>
    page.evaluate((id) => {
      const pose = POSE_TIENDA[id];
      const d = document.createElement('div');
      d.innerHTML = hemi({ equip: ['plaqui', 'sombreroChalan'], animo: pose.animo, pose });
      return [!!d.querySelector('.plaqui-saluda'), pose.ctx.saluda || false];
    }, id);
  expect(await de('plaqui')).toEqual([true, false]);
  expect((await de('sombreroChalan'))[0]).toBe(false);
});

test('sus movimientos van a la par del saludo de Hemi', async ({ app, page }) => {
  await app.abrir();
  const { css, dur } = await page.evaluate(() => {
    const pose = POSE_TIENDA.plaqui;
    document.querySelector('#view').innerHTML = hemi({
      equip: ['plaqui'],
      animo: pose.animo,
      pose,
      cls: 'vivo',
    });
    const de = (c) =>
      document
        .querySelector('#view ' + c)
        .getAnimations()[0]
        .effect.getTiming().duration;
    return {
      css: ['.plaqui-salto', '.plaqui-brazo-d', '.plaqui-brazo-i'].map(de),
      dur: POSES_FLUIDAS.plaqui.dur * 1000,
    };
  });
  expect(css).toEqual([dur, dur, dur]);
});

test('al caminar se queda atrás de Hemi: a la izquierda si va a la derecha, y al revés', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: PUESTA });
  // de qué lado termina y lo más cerca que estuvo de salirse del cuarto
  const caminata = (hasta) =>
    page.evaluate(async (hasta) => {
      const anda = document.querySelector('.cuarto .anda'),
        cuarto = document.querySelector('.cuarto').getBoundingClientRect();
      clearTimeout(relojPaseo);
      cambiarHemi(anda.querySelector('svg.mascot')); // sin su gesto
      const svg = anda.querySelector('svg.mascot'),
        caja = (e) => e.getBoundingClientRect();
      let borde = Infinity,
        sigue = true;
      caminar(anda, hasta).then(() => (sigue = false));
      while (sigue) {
        const p = caja(svg.querySelector('.plaqui-cuerpo'));
        borde = Math.min(borde, p.left - cuarto.left, cuarto.right - p.right);
        await new Promise(requestAnimationFrame);
      }
      const centro = ({ left, right }) => (left + right) / 2;
      return {
        lado: Math.sign(centro(caja(svg.querySelector('.plaqui-cuerpo'))) - centro(caja(svg))),
        borde,
      };
    }, hasta);
  for (const [hasta, lado] of [
    [1, -1],
    [0, 1],
    [1, -1],
  ]) {
    const r = await caminata(hasta);
    expect(r.lado).toBe(lado);
    expect(r.borde).toBeGreaterThan(0);
  }
});

test('en cualquier punto del cuarto se ve entera', async ({ app, page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  for (const lugar of [0, 0.5, 1]) {
    await app.abrir({ estado: PUESTA });
    const r = await page.evaluate(async (lugar) => {
      clearTimeout(relojPaseo);
      lugarHemi = lugar;
      document.querySelector('.cuarto .anda').remove();
      route();
      await new Promise((r) => setTimeout(r, 700));
      const c = document.querySelector('.cuarto').getBoundingClientRect(),
        p = document.querySelector('.cuarto .plaqui-lado').getBoundingClientRect();
      return [p.left - c.left, c.right - p.right];
    }, lugar);
    expect(Math.min(...r), `lugar ${lugar}`).toBeGreaterThan(0);
  }
});

test('con movimiento reducido se queda quieta y la curita ya está puesta', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTA });
  await app.empezar();
  await app.responder({ acertar: false });
  await expect(page.locator('.fb-hemi .curita-puesta')).toHaveCSS('opacity', '1');
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => a.effect.target.closest?.('.plaqui') && a.effect.getTiming().iterations > 1).length,
    ),
  ).toBe(0);
});

test('ganada se ve en la tienda y en el Armario; ya no está en el taller', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: PUESTA });
  const tarjeta = page.locator('[data-item="plaqui"]');
  await expect(tarjeta.locator('svg.anim-plaqui .plaqui')).toHaveCount(1);
  await expect(tarjeta).not.toContainText('taller');
  await page.evaluate(() => (location.hash = 'armario'));
  await expect(page.locator('.prenda[data-prenda="plaqui"]')).toHaveAttribute('aria-pressed', 'true');
});
