// Bigote de morsa sabia: ilustración de Jorge; cada cierto rato Hemi suspira y el bigote se levanta con el viento.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { fotos, enPixeles } = require('./pixeles');

const ID = 'bigoteMorsaSabia';
// Recorre la partitura cada 1/25 s y anota qué se ve: el bigote, los ojos y el soplido
const recorre = (page, op) =>
  page.evaluate((op) => {
    document.body.innerHTML = `<div class="x">${hemi(op)}</div>`; // sin «vivo»: aquí lo mueve la prueba
    const svg = document.querySelector('.x svg'),
      h = armarHemi(svg);
    const ve = (c) => {
      const e = svg.querySelector(c),
        s = e && getComputedStyle(e);
      return !!e && s.display !== 'none' && +s.opacity > 0.4;
    };
    const cuadros = [];
    for (let t = 0; t < h.part.dur; t += 0.04) {
      moverHemi(h, t);
      cuadros.push({
        t,
        caido: ve('.morsa-caido'),
        alto: ve('.morsa-alto'),
        abiertos: ve('.hemi-ojos') || !svg.querySelector('.hemi-ojos'),
        cerrados: ve('.hemi-ojos-fin'),
        soplo: ve('.morsa-soplo'),
      });
    }
    return { dur: h.part.dur, cuadros };
  }, op);
// Cuántas veces empieza algo a lo largo del recorrido
const veces = (cuadros, que) => cuadros.filter((c, i) => c[que] && i && !cuadros[i - 1][que]).length;

test('las imágenes del bigote existen y pesan poco', () => {
  for (const n of ['morsa', 'morsa-alto', 'morsa-soplo'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('suspira una vez por vuelta: cierra los ojos, sopla y el bigote se levanta y vuelve a caer', async ({
  app,
  page,
}) => {
  await app.abrir();
  for (const animo of ['sonriente', 'feliz', 'serio', 'pensando', 'triste', 'cansado']) {
    const { dur, cuadros } = await recorre(page, { animo, equip: [ID] });
    expect(dur, animo).toBeGreaterThan(11);
    expect(dur, animo).toBeLessThan(17);
    for (const que of ['alto', 'cerrados', 'soplo']) expect(veces(cuadros, que), `${animo}: ${que}`).toBe(1);
    // siempre un solo bigote y unos solos ojos
    expect(cuadros.filter((c) => c.caido === c.alto || c.abiertos === c.cerrados)).toEqual([]);
    // solo sopla con los ojos cerrados
    expect(cuadros.filter((c) => c.soplo && !c.cerrados)).toEqual([]);
    // el soplido y los ojos cerrados son un rato; empieza y acaba con el bigote caído
    expect(cuadros.filter((c) => c.cerrados).length * 0.04, animo).toBeLessThan(2);
    expect([cuadros[0].caido, cuadros.at(-1).caido]).toEqual([true, true]);
  }
});

test('no suspira celebrando, enojado, dormido, indignado, con otro gesto ni en una escena propia', async ({
  app,
  page,
}) => {
  await app.abrir();
  const casos = [
    ...['celebrando', 'euforico', 'saltando', 'enojado', 'dormido'].map((animo) => ({ animo })),
    { animo: 'sonriente', indignado: true },
    { animo: 'sonriente', equip: [ID, 'martilloReflejos'] },
    { animo: 'sonriente', equip: [ID, 'linternaPupilas'] },
  ];
  for (const op of casos) {
    const { cuadros } = await recorre(page, { equip: [ID], ...op });
    expect(
      cuadros.filter((c) => !c.caido || c.alto || c.soplo),
      JSON.stringify(op),
    ).toEqual([]);
  }
  const hay = await page.evaluate(
    (id) => /morsa-soplo/.test(hemi({ animo: 'sonriente', equip: [id], pose: POSE_TIENDA.sombreroChalan })),
    ID,
  );
  expect(hay).toBe(false);
});

test('sin el bigote las partituras de siempre no cambian', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = hemi({ animo: 'sonriente' });
    return armarHemi(d.firstChild).part === PARTITURAS.sonriente;
  });
  expect(r).toBe(true);
});

test('en la tienda suspira cada 5 segundos', async ({ app, page }) => {
  await app.abrir();
  const pose = await page.evaluate((id) => POSE_TIENDA[id], ID);
  const { dur, cuadros } = await recorre(page, {
    animo: pose.animo,
    equip: [ID],
    pose,
    cls: `tienda ${pose.anim}`,
  });
  expect(dur).toBeGreaterThan(4.5);
  expect(dur).toBeLessThan(5.6);
  expect(veces(cuadros, 'soplo')).toBe(1);
});

test('el suspiro no da saltos: ni el cuerpo ni las manos van más rápido que sin el bigote', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    // lo más que se mueven de un cuadro al siguiente, también al volver a empezar
    const rapido = (op) => {
      document.body.innerHTML = `<div style="width:240px">${hemi(op)}</div>`;
      const svg = document.querySelector('div svg'),
        h = armarHemi(svg);
      const max = [0, 0, 0];
      let antes = null;
      for (let t = 0; t <= h.part.dur + 0.05; t += 1 / 60) {
        moverHemi(h, t);
        const ya = ['.hemi-todo', '.hemi-brazo-i .hemi-mano', '.hemi-brazo-d .hemi-mano'].map((c, i) =>
          new DOMPoint(...(i ? [0, 0] : [118, 110])).matrixTransform(
            svg.querySelector(c + (i ? ' > g:last-child' : '')).getScreenCTM(),
          ),
        );
        if (antes)
          ya.forEach((p, i) => (max[i] = Math.max(max[i], Math.hypot(p.x - antes[i].x, p.y - antes[i].y))));
        antes = ya;
      }
      return max;
    };
    const pose = POSE_TIENDA[id];
    return [
      ...SUSPIRAN.map((animo) => ({ animo })),
      { animo: pose.animo, pose, cls: `tienda ${pose.anim}` },
    ].map((op) => {
      const con = rapido({ ...op, equip: [id] }),
        sin = op.pose ? [0, 0, 0] : rapido(op);
      return [
        op.animo,
        con.every((v, i) => v <= Math.max(sin[i] + 0.1, i ? 6 : 3)),
        con.map((v) => v.toFixed(1)),
      ];
    });
  }, ID);
  expect(r.filter(([, bien]) => !bien)).toEqual([]);
});

test('lo del cuello pasa por debajo del bigote', async ({ app, page }) => {
  await app.abrir();
  const encima = await page.evaluate(
    (id) =>
      ['fotocheck', 'bufandaMadrugada', 'estetoscopio', 'medallaPlatino'].filter((c) => {
        const d = document.createElement('div');
        d.innerHTML = hemi({ equip: [id, c] });
        const cosa = d.querySelector(`[data-accesorio="${c}"]`);
        return (
          d.querySelector('.morsa-caido').compareDocumentPosition(cosa) & Node.DOCUMENT_POSITION_FOLLOWING
        );
      }),
    ID,
  );
  expect(encima).toEqual([]);
});

test('al saltar, el bigote se mece y sus dos mitades hacen lo mismo', async ({ app, page }) => {
  await app.abrir();
  const g = await page.evaluate((id) => {
    document.body.innerHTML = `<div>${hemi({ animo: 'celebrando', equip: [id] })}</div>`;
    const svg = document.querySelector('div svg'),
      h = armarHemi(svg),
      giros = [];
    for (let t = 0; t < h.part.dur; t += 0.04) {
      moverHemi(h, t);
      giros.push(
        [...svg.querySelectorAll('.morsa-caido .morsa-mitad')].map((m) => m.getAttribute('transform')),
      );
    }
    return { distintos: new Set(giros.map((x) => x[0])).size, iguales: giros.every(([a, b]) => a === b) };
  }, ID);
  expect(g.distintos).toBeGreaterThan(10);
  expect(g.iguales).toBe(true);
});

test('con movimiento reducido queda quieto y caído', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: { owned: [ID], equip: [ID] } });
  const r = await page.evaluate(() =>
    ['.morsa-caido', '.morsa-alto', '.morsa-soplo', '.hemi-ojos', '.hemi-ojos-fin'].map((c) => {
      const s = getComputedStyle(document.querySelector('.cuarto svg.mascot ' + c));
      return s.display !== 'none' && s.opacity !== '0';
    }),
  );
  expect(r).toEqual([true, false, false, true, false]);
});

test('ningún ánimo asoma la boca por encima del bigote ni pierde los ojos', async ({ app, page }) => {
  await app.abrir();
  const animos = await page.evaluate(() => Object.keys(ANIMOS));
  const [svgs, sinBoca] = await page.evaluate(
    ([id, animos]) => {
      const con = animos.map((animo) => hemi({ animo, equip: [id] }));
      return [
        con,
        con.map((s) => {
          const d = document.createElement('div');
          d.innerHTML = s;
          d.querySelectorAll('.hemi-boca').forEach((b) => b.remove());
          return d.innerHTML;
        }),
      ];
    },
    [ID, animos],
  );
  const distintos = await enPixeles(
    page,
    await fotos(page, [...svgs, ...sinBoca]),
    (f, n) =>
      Array.from({ length: n }, (_, i) => {
        const [a, b] = [f[i], f[n + i]],
          e = a.width / 240;
        let cuantos = 0;
        // encima del borde de arriba del bigote, entre los ojos y hasta sus puntas
        for (let y = Math.round(96 * e); y < 107 * e; y++)
          for (let x = Math.round(73 * e); x < 153 * e; x++) {
            const j = (y * a.width + x) * 4;
            if ([0, 1, 2].some((c) => Math.abs(a.data[j + c] - b.data[j + c]) > 40)) cuantos++;
          }
        return cuantos;
      }),
    animos.length,
  );
  expect(animos.filter((_, i) => distintos[i] > 3)).toEqual([]);
});
