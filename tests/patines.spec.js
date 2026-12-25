// Patines de emergencia: ilustración de Jorge; al abrir la app, Hemi cruza la tarjeta patinando y deja su estela.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'patinesEmergencia';
const con = (...ids) => ({ owned: ids, equip: ids });
// Lo que se ve de Hemi en la tarjeta de Inicio en cada segundo de la entrada
const entrada = (page, ts) =>
  page.evaluate((ts) => {
    primerInicio = null;
    route();
    const svg = document.querySelector('.hero svg.mascot'),
      h = armarHemi(svg),
      H = svg.closest('.hero').getBoundingClientRect(),
      e = svg.getBoundingClientRect().width / 240;
    return ts.map((t) => {
      moverHemi(h, t);
      const piel = svg.querySelector('.hemi-todo').getBoundingClientRect(),
        nubes = svg.querySelector('.patines-estela').getBoundingClientRect();
      return {
        izq: piel.left - H.left,
        der: piel.right - H.left,
        ancho: H.width,
        nubes: nubes.right - H.left,
        estela: +svg.querySelector('.patines-estela').style.opacity,
        viaje: new DOMMatrix(svg.querySelector('.hemi-alza').style.transform).e,
        giro: +svg
          .querySelector('.patin-rueda')
          .getAttribute('transform')
          .match(/rotate\(([-\d.e]+)/)[1],
        pies: [...svg.querySelectorAll('.hemi-pie')].map((g) =>
          g
            .getAttribute('transform')
            .match(/-?[\d.]+/g)
            .map(Number),
        ),
        e,
      };
    });
  }, ts);
const segundos = (hasta) => Array.from({ length: Math.round(hasta * 60) }, (_, i) => i / 60);

test('las imágenes de los patines existen y pesan poco', () => {
  for (const n of ['patin', 'patin-rueda', 'patin-estela'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('la entrada va primero, sea cual sea el orden en que se los puso', async ({ app, page }) => {
  await app.abrir();
  const de = (...equip) => page.evaluate((e) => gestosInicio('feliz', e, 0).map((g) => g.pose.anim), equip);
  expect(await de(ID)).toEqual(['anim-patina']);
  expect(await de(ID, 'sombreroChalan')).toEqual(['anim-patina', 'anim-chalan']);
  expect(await de('sombreroChalan', ID)).toEqual(['anim-patina', 'anim-chalan']);
  // si no están entre los dos últimos, no entra patinando
  expect(await de(ID, 'sombreroChalan', 'pulserasHierro')).toEqual(['anim-chalan', 'anim-hierro']);
  // paseando el porta-suero no suelta el soporte para patinar
  expect(await de(ID, 'portaSueroCompanero')).not.toContain('anim-patina');
});

for (const [nombre, width] of [
  ['celular', 390],
  ['computadora', 1280],
])
  test(`en ${nombre} entra por la derecha, cruza la tarjeta, sale por la izquierda y vuelve a su sitio`, async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await app.abrir({ estado: con(ID) });
    const ms = await page.evaluate(() => gestosInicio('feliz', S.equip, 0)[0].ms);
    const c = await entrada(page, segundos(ms / 1000));
    expect(c[0].izq).toBeGreaterThanOrEqual(c[0].ancho); // empieza fuera
    const sale = c.findIndex((q) => q.der <= 0 && q.nubes <= 0); // con la estela y todo
    expect(sale).toBeGreaterThan(30);
    expect(sale).toBeLessThan(120);
    const vuelve = c.findIndex((q, i) => i > sale && q.izq > q.ancho - 1);
    expect(vuelve).toBeGreaterThan(sale);
    expect(Math.abs(c.at(-1).viaje)).toBeLessThan(0.5);
    // siempre hacia la izquierda; solo salta cuando no se le ve
    for (let i = 1; i < c.length; i++) {
      if (i === vuelve) continue;
      expect(c[i].viaje, `cuadro ${i}`).toBeLessThanOrEqual(c[i - 1].viaje + 0.01);
    }
    expect(c[30].estela).toBe(1);
    expect(c.at(-1).estela).toBe(0);
    // los pies no saltan de un cuadro al siguiente
    const pie = (n) =>
      Math.max(
        ...c
          .slice(1)
          .map((q, i) => Math.hypot(q.pies[n][0] - c[i].pies[n][0], q.pies[n][1] - c[i].pies[n][1])),
      );
    expect(Math.max(pie(0), pie(1))).toBeLessThan(9);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
      0,
    );
  });

test('al pasar por la tarjeta no tapa los botones ni el texto', async ({ app, page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await app.abrir({ estado: con(ID) });
  const r = await page.evaluate(() => {
    primerInicio = null;
    route();
    const svg = document.querySelector('.hero svg.mascot'),
      h = armarHemi(svg),
      boton = document.querySelector('.hero .btn.gold').getBoundingClientRect(),
      [x, y] = [boton.left + boton.width / 2, boton.top + boton.height / 2];
    let encima = 0,
      tapa = 0;
    for (let t = 0; t < 1.6; t += 0.02) {
      moverHemi(h, t);
      const cuerpo = svg.querySelector('.hemi-todo').getBoundingClientRect();
      if (cuerpo.left < x && cuerpo.right > x) encima++;
      if (!document.elementFromPoint(x, y).closest('.btn')) tapa++;
    }
    return [encima > 0, tapa];
  });
  expect(r).toEqual([true, 0]);
});

test('entra de verdad: el reloj lo trae hasta su sitio aunque empiece fuera de la pantalla', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con(ID) });
  await page.waitForFunction(() => {
    const g = document.querySelector('.hero .hemi-alza');
    return g && Math.abs(new DOMMatrix(g.style.transform).e) > 200;
  });
  await page.waitForFunction(() => {
    const svg = document.querySelector('.hero svg.mascot');
    return (
      !svg.matches('.anim-patina') &&
      Math.abs(new DOMMatrix(svg.querySelector('.hemi-alza').style.transform).e) < 12
    );
  });
});

test('todos los días se desliza un poquito y las ruedas giran lo que avanza', async ({ app, page }) => {
  await app.abrir();
  const c = await page.evaluate((id) => {
    document.body.innerHTML = `<div class="x">${hemi({ animo: 'sonriente', equip: [id] })}</div>`;
    const svg = document.querySelector('.x svg'),
      h = armarHemi(svg);
    return Array.from({ length: 300 }, (_, i) => {
      moverHemi(h, i / 60);
      return [
        new DOMMatrix(svg.querySelector('.hemi-alza').style.transform).e,
        ...[...svg.querySelectorAll('.hemi-pie')].map(
          (g) =>
            Math.sign(g.getAttribute('transform').match(/scale\((-?[\d.]+)/)[1]) *
            +g
              .querySelector('.patin-rueda')
              .getAttribute('transform')
              .match(/rotate\(([-\d.e]+)/)[1],
        ),
      ];
    });
  }, ID);
  const xs = c.map((q) => q[0]);
  expect(Math.max(...xs)).toBeGreaterThan(5);
  expect(Math.min(...xs)).toBeLessThan(-5);
  expect(Math.max(...xs.map(Math.abs))).toBeLessThan(12);
  // rueda de 6,1 unidades de radio: hacia la derecha gira como el reloj, mire a donde mire el patín
  for (const [x, ...giros] of c)
    for (const g of giros) expect(Math.abs(g - (x / 6.109) * (180 / Math.PI))).toBeLessThan(0.5);
});

test('las ruedas pisan el mismo suelo que los zapatos y el soporte del suero no se levanta', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const caja = (equip, sel) => {
      document.body.innerHTML = `<div style="width:240px;margin:60px">${hemi({ animo: 'serio', equip })}</div>`;
      return [...document.querySelectorAll(sel)].map(
        (e) => e.getBoundingClientRect().bottom - document.querySelector('svg').getBoundingClientRect().top,
      );
    };
    return {
      ruedas: caja([id], '.patin-rueda image'),
      zapatos: caja(['zapatosGraduacion'], '.hemi-pie > image'),
      con: caja([id, 'portaSueroCompanero'], '.suero-inclina > image'),
      sin: caja(['portaSueroCompanero'], '.suero-inclina > image'),
    };
  }, ID);
  expect(r.ruedas.length).toBe(4);
  for (const y of r.ruedas) expect(Math.abs(y - r.zapatos[0])).toBeLessThan(2.5);
  expect(r.con[0]).toBeCloseTo(r.sin[0], 1);
});

test('en la tienda patina en su sitio con la estela detrás', async ({ app, page }) => {
  await app.abrir();
  const c = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.body.innerHTML = `<div class="x">${hemi({ animo: pose.animo, pose, equip: [id], cls: 'vivo tienda' })}</div>`;
    const svg = document.querySelector('.x svg'),
      h = armarHemi(svg);
    return [0, 0.5, 1, 1.5].map((t) => {
      moverHemi(h, t);
      return [
        new DOMMatrix(svg.querySelector('.hemi-alza').style.transform).e,
        +svg.querySelector('.patines-estela').style.opacity,
        svg.querySelector('.patin-rueda').getAttribute('transform'),
      ];
    });
  }, ID);
  expect(c.map((q) => q.slice(0, 2))).toEqual(Array(4).fill([0, 1]));
  expect(new Set(c.map((q) => q[2])).size).toBe(4);
});

test('las pantuflas del enterizo no se ponen sobre los patines', async ({ app, page }) => {
  await app.abrir();
  const pies = await page.evaluate((id) => {
    const p = Object.keys(DIBUJO_ACC).find((x) => DIBUJO_ACC[x].pantuflas);
    return [[p], [p, id]].map((equip) => (hemi({ equip }).match(/class="hemi-pie"/g) || []).length);
  }, ID);
  expect(pies).toEqual([4, 2]);
});

test('con movimiento reducido no cruza ni deja estela', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: con(ID) });
  const hero = page.locator('.hero svg.mascot');
  await expect(hero).not.toHaveClass(/anim-/);
  await expect(page.locator('.hero [data-accesorio="' + ID + '"]')).toHaveCount(1);
  const r = await page.evaluate((id) => {
    const estela = (pose) => {
      document.querySelector('#view').innerHTML = hemi({ equip: [id], pose, cls: 'vivo tienda' });
      const e = document.querySelector('#view .patines-estela');
      return e && getComputedStyle(e).opacity;
    };
    return [estela(null), estela(POSE_TIENDA[id])];
  }, ID);
  expect(r).toEqual([null, '0']);
});
