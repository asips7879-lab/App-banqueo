// Traje EPP de primera línea: ilustraciones de Jorge; el visor se empaña y Hemi lo limpia con la mano.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'trajeEppPrimeraLinea';
const PUESTO = { owned: [ID], equip: [ID] };
const ESPECIALISTA = { xp: 900000 };

test('la capucha existe y pesa poco', () => {
  expect(fs.statSync(path.join(__dirname, '..', 'img/accesorios/epp-capucha.webp')).size).toBeLessThan(
    45 * 1024,
  );
});

test('no tapa ojos, cejas, mochila ni burbujas, y deja ver el color de la salud', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate(
    (id) =>
      ['sonriente', 'saltando', 'enojado', 'triste', 'pensando', 'cansado', 'agotado'].map((animo) => [
        animo,
        hemi({ animo, equip: [id] }),
        hemi({ animo }),
      ]),
    ID,
  );
  // 203,148: ahí pasa la manga ancha de la mano que toma la correa, como con las demás prendas de manga larga
  for (const [animo, con, sin] of casos)
    expect
      .soft(
        (await tapadosPx(page, con, sin, 60)).filter((t) => t !== 'mochila 203,148'),
        animo,
      )
      .toEqual([]);
  // la abertura del visor cae sobre la depresión de la cara, y el cuerpo asoma dentro
  const colores = await page.evaluate(
    (id) =>
      Object.keys(PIEL).map(
        (salud) =>
          new DOMParser()
            .parseFromString(hemi({ salud, equip: [id] }), 'text/html')
            .querySelectorAll(`[fill="${PIEL[salud].hondo}"]`).length > 0,
      ),
    ID,
  );
  expect(colores.every(Boolean)).toBe(true);
});

test('el mameluco cubre el borde del cuerpo; manga, elástico y pantalón se doblan con Hemi', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    document.body.innerHTML = hemi({ equip: [id], animo: 'celebrando' });
    const svg = document.querySelector('svg'),
      tela = svg.querySelector(`[data-accesorio="${id}"] clipPath path`),
      largo = tela.getTotalLength(),
      holgura = Array.from({ length: 200 }, (_, i) => tela.getPointAtLength((largo * i) / 200))
        .filter((p) => p.y > 145)
        .map((p) => (Math.hypot((p.x - CU.x) / CU.rx, (p.y - CU.y) / CU.ry) - 1) * CU.ry),
      h = armarHemi(svg);
    const trazos = [0.2, 0.9].map((t) => {
      moverHemi(h, t);
      return [...svg.querySelectorAll('.hemi-manga > path, .hemi-pierna > path')].map((e) =>
        e.getAttribute('d'),
      );
    });
    return { menor: Math.min(...holgura), mayor: Math.max(...holgura), trazos };
  }, ID);
  expect(r.menor).toBeGreaterThan(1.4);
  expect(r.mayor).toBeLessThan(8);
  const [a, b] = r.trazos;
  expect(a.length).toBe(2 * 7 + 2 * 4);
  a.forEach((d, i) => expect(d, `trazo ${i}`).not.toBe(b[i]));
});

test('con algo en la cabeza o con el escudo antitrampa va sin capucha; con lentes y N95, por encima', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const partes = (op) => {
      const svg = new DOMParser().parseFromString(hemi({ animo: 'sonriente', ...op }), 'text/html');
      const todos = [...svg.querySelectorAll('[data-accesorio]')],
        en = (e) => todos.indexOf(e);
      const capucha = svg.querySelector('[data-parte="capucha"]');
      return {
        traje: !!svg.querySelector(`[data-accesorio="${id}"]:not([data-parte])`),
        capucha: !!capucha,
        encima: todos.filter((e) => !e.dataset.parte && e.dataset.accesorio !== id && en(e) > en(capucha))
          .length,
      };
    };
    return [
      { equip: [id] },
      { equip: [id, 'birrete'] },
      { equip: [id], extra: ['birrete'] },
      { equip: [id, 'escudoAntiPreguntasTrampa'] },
      { equip: [id, 'lentesProfesorAnatomia', 'n95Batalla'] },
    ].map(partes);
  }, ID);
  expect(r.map((x) => x.traje)).toEqual([true, true, true, true, true]);
  expect(r.map((x) => x.capucha)).toEqual([true, false, false, false, true]);
  expect(r[4].encima).toBe(0);
});

test('la mandíbula del mewing no sale por debajo de la capucha ni el estetoscopio por el visor', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const recorte = (otro) => {
      document.body.innerHTML = hemi({ animo: 'sonriente', equip: [id, otro] });
      const clip =
        document.querySelector(`[data-accesorio="${otro}"]`).closest('[clip-path]') ||
        document.querySelector(`[data-accesorio="${otro}"] [clip-path]`);
      return document.querySelector(clip.getAttribute('clip-path').slice(4, -1)).firstChild.getBBox();
    };
    const cara = recorte('caraMewing'),
      cuello = recorte('estetoscopioDorado');
    return [cara.y + cara.height, cuello.y, EPP_IMG[1] + EPP_IMG[3]];
  }, ID);
  expect(r[0]).toBeLessThan(r[2]); // acaba antes que el borde de la capucha
  expect(r[1]).toBeGreaterThan(136.5); // empieza donde termina el visor
});

test('se empaña y la palma lo limpia: el vaho se va por donde ya pasó la mano', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(async (id) => {
    const pose = POSE_TIENDA[id];
    window.requestAnimationFrame = () => 0;
    document.body.innerHTML = `<div style="width:480px;margin:100px">${hemi({ animo: pose.animo, equip: [id], pose, cls: 'vivo' })}</div>`;
    const svg = document.querySelector('svg.mascot'),
      h = armarHemi(svg),
      u = 2; // píxeles por unidad
    const animadas = svg.getAnimations({ subtree: true }).filter((a) => /^epp-/.test(a.animationName));
    return {
      dur: [...new Set(animadas.map((a) => a.effect.getTiming().duration))],
      partitura: POSES_FLUIDAS.empana.dur * 1000,
      ver: [0.2, 1.6, 2.6, 2.95, 3.6, 4.6].map((t) => {
        moverHemi(h, t);
        animadas.forEach((a) => (a.pause(), (a.currentTime = t * 1000)));
        const x = (e) => {
          const c = e.getBoundingClientRect();
          return (c.left + c.width / 2 - svg.getBoundingClientRect().left) / u;
        };
        const corre = (s) => new DOMMatrix(getComputedStyle(svg.querySelector(s)).transform).e;
        const mano = [...svg.querySelector('.hemi-brazo-i .hemi-mano').children].find(
          (e) => e.style.display !== 'none',
        );
        return {
          vaho: +getComputedStyle(svg.querySelector('.epp-vaho')).opacity,
          mano: x(mano),
          ida: corre('.epp-borra-1'),
          vuelta: corre('.epp-borra-2'),
          quietos: [1, 2].map((n) => corre(`.epp-borra-${n}`) + corre(`.epp-queda-${n}`)),
        };
      }),
    };
  }, ID);
  expect(r.dur).toEqual([r.partitura]);
  const [calma, empanado, ida, tope, vuelta, limpio] = r.ver;
  expect(calma.vaho).toBeLessThan(0.1);
  expect(empanado.vaho).toBeGreaterThan(0.75);
  expect([empanado.ida, empanado.vuelta]).toEqual([0, 0]);
  // el borde de la franja (62 más lo corrido) va con la mano
  expect(Math.abs(62 + ida.ida - ida.mano)).toBeLessThan(26);
  expect(tope.mano).toBeGreaterThan(ida.mano + 15);
  expect(tope.ida).toBeGreaterThan(95);
  expect(vuelta.mano).toBeLessThan(tope.mano - 15);
  expect(Math.abs(168 + vuelta.vuelta - vuelta.mano)).toBeLessThan(26);
  expect(limpio.vaho).toBe(0);
  for (const { quietos } of r.ver) for (const q of quietos) expect(Math.abs(q)).toBeLessThan(0.01);
});

test('el vaho de la respiración no llega a los ojos y en el examen no sale', async ({ app, page }) => {
  await app.abrir();
  const [techo, examen, gesto] = await page.evaluate((id) => {
    const lee = (op) =>
      new DOMParser()
        .parseFromString(hemi({ equip: [id], ...op }), 'text/html')
        .querySelector('.epp-aliento');
    const e = lee({});
    return [
      e.getAttribute('cy') - e.getAttribute('ry'),
      lee({ ctx: { examen: true } }),
      lee({ pose: POSE_TIENDA[id] }),
    ];
  }, ID);
  expect(techo).toBeGreaterThan(105); // los ojos terminan en 105,6
  expect([examen, gesto]).toEqual([null, null]);
});

test('al abrir la app lo limpia, si tiene capucha y la mano izquierda libre', async ({ app, page }) => {
  await app.abrir();
  const de = (...equip) =>
    page.evaluate((e) => gestosInicio('feliz', e, 0).map((g) => g.pose.anim), [ID, ...equip]);
  expect(await de()).toEqual(['anim-empana']);
  expect(await de('escudoFerritina')).not.toContain('anim-empana');
  expect(await de('birrete')).not.toContain('anim-empana');
});

test('con el Aura de 20/20 se transforma sin el pelo, para que no salga de la capucha', async ({
  app,
  page,
}) => {
  await app.abrir();
  const pelo = await page.evaluate(
    (id) =>
      [['aura2020'], ['aura2020', id]].map((equip) =>
        hemi({ equip, pose: POSE_TIENDA.aura2020 }).includes('poder-pelo'),
      ),
    ID,
  );
  expect(pelo).toEqual([true, false]);
});

test('pasea de perfil con su capucha; con birrete, sin ella', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await expect(page.locator('.cuarto svg.mascot .suero-perfil')).toHaveCount(1);
  const r = await page.evaluate(
    (id) => [[id], [id, 'birrete']].map((puesto) => !!DIBUJO_ACC[id].perfil.encima({ puesto })),
    ID,
  );
  expect(r).toEqual([true, false]);
});

test('en la tienda ya no está en el taller, y con movimiento reducido queda limpio y quieto', async ({
  app,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ vista: 'tienda', estado: ESPECIALISTA });
  const tarjeta = page.locator(`[data-item="${ID}"]`);
  await expect(tarjeta).not.toContainText('taller');
  await expect(tarjeta.locator('svg.anim-empana')).toHaveCount(1);
  for (const s of ['.epp-vaho', '.epp-brillo']) {
    await expect(tarjeta.locator(s)).toHaveCSS('opacity', '0');
    await expect(tarjeta.locator(s)).toHaveCSS('animation-name', 'none');
  }
});
