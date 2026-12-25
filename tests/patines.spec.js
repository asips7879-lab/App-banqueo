// Patines de emergencia: ilustración de Jorge; al abrir la app, Hemi cruza su cuarto patinando y deja su estela.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'patinesEmergencia';
const con = (...ids) => ({ owned: ids, equip: ids });
// Lo que se ve de Hemi en su cuarto en cada segundo de la entrada
const entrada = (page, ts) =>
  page.evaluate((ts) => {
    primerInicio = null;
    route();
    const svg = document.querySelector('.cuarto svg.mascot'),
      h = armarHemi(svg),
      H = svg.closest('.cuarto').getBoundingClientRect(),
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
  test(`en ${nombre} entra por la derecha, cruza el cuarto, sale por la izquierda y vuelve a su sitio`, async ({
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

test('si lo mandan al Armario a media entrada, va al casillero y no vuelve a cruzar', async ({
  app,
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 }); // en una pantalla baja el cuarto no se ve al abrir
  await app.abrir({ estado: con(ID) });
  await page.waitForFunction(() => {
    const g = document.querySelector('.cuarto .hemi-alza');
    return g && new DOMMatrix(g.style.transform).e < 0;
  });
  await page.locator('#armario-btn').click();
  await expect(page.locator('.cuarto svg.mascot')).toHaveClass(/camina/);
  const lejos = await page.evaluate(async () => {
    const xs = [],
      fin = performance.now() + 8000;
    await new Promise((r) => setTimeout(r, 600)); // lo que tarda en enlazar los dos movimientos
    while (performance.now() < fin && document.querySelector('.cuarto')) {
      const g = document.querySelector('.cuarto .hemi-alza');
      if (g) xs.push(Math.abs(new DOMMatrix(g.style.transform).e));
      await new Promise(requestAnimationFrame);
    }
    return Math.max(...xs);
  });
  expect(lejos).toBeLessThan(12);
  await expect(page.locator('.vestidor svg.mascot')).toHaveCount(1);
});

test('por su cuarto va rodando, de perfil: apenas mueve los pies y las ruedas giran lo que avanza', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con(ID) });
  const c = await page.evaluate(() => {
    primerInicio = -1e6;
    route();
    const anda = document.querySelector('.cuarto .anda');
    clearTimeout(relojPaseo);
    caminar(anda, 1);
    const svg = anda.querySelector('svg.mascot');
    svg.classList.add('camina');
    const h = armarHemi(svg, false, PARTITURAS.paseo),
      { anim, largo } = anda.tramo,
      { delay, duration } = anim.effect.getTiming();
    anim.pause();
    return Array.from({ length: 41 }, (_, i) => {
      anim.currentTime = delay + (duration * i * 0.99) / 40;
      moverHemi(h, i / 20);
      const pie = svg.querySelector('.suero-zancada .hemi-pie');
      return {
        alto: +pie.getAttribute('transform').match(/translate\(\S+ (\S+)\)/)[1],
        giro: +pie
          .querySelector('.patin-rueda')
          .getAttribute('transform')
          .match(/rotate\(([-\d.]+)/)[1],
        va: anim.effect.getComputedTiming().progress * largo,
      };
    });
  });
  for (const q of c) {
    expect(Math.abs(q.giro - (q.va / 6.109) * (180 / Math.PI))).toBeLessThan(0.5);
    expect(q.alto).toBeGreaterThan(200); // caminando sube a 194
  }
  expect(c.at(-1).giro).toBeGreaterThan(700);
});

test('entra de verdad: el reloj lo trae hasta su sitio aunque empiece fuera de la pantalla', async ({
  app,
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 }); // en una pantalla baja el cuarto no se ve al abrir
  await app.abrir({ estado: con(ID) });
  await page.waitForFunction(() => {
    const g = document.querySelector('.cuarto .hemi-alza');
    return g && Math.abs(new DOMMatrix(g.style.transform).e) > 200;
  });
  await page.waitForFunction(() => {
    const svg = document.querySelector('.cuarto svg.mascot');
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
  const hero = page.locator('.cuarto svg.mascot');
  await expect(hero).not.toHaveClass(/anim-/);
  await expect(page.locator('.cuarto [data-accesorio="' + ID + '"]')).toHaveCount(1);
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
