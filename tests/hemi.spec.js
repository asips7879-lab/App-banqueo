// Rediseño del cuerpo de Hemi: guantes blancos siempre y accesorios de la cara a la medida.
'use strict';

const { test, expect } = require('./ayudantes');

test('Hemi lleva sus dos guantes blancos en todos los ánimos, posturas y colores', async ({ app, page }) => {
  await app.abrir();
  const sinGuantes = await page.evaluate(() => {
    const casos = [];
    for (const salud of Object.keys(PIEL)) {
      for (const animo of Object.keys(ANIMOS)) casos.push({ salud, animo });
      for (const brazos of Object.keys(BRAZOS)) casos.push({ salud, animo: 'feliz', pose: { brazos } });
    }
    const caja = document.createElement('div');
    return casos.filter((c) => {
      caja.innerHTML = hemi(c);
      return ['i', 'd'].some(
        (lado) =>
          !caja.querySelector(`.hemi-brazo-${lado} .hemi-mano > g:last-child [fill="${GUANTE.blanco}"]`),
      );
    });
  });
  expect(sinGuantes).toEqual([]);
});

test('los lentes y la mascarilla llegan al borde del cuerpo sin salirse', async ({ app, page }) => {
  await app.abrir();
  const bordes = await page.evaluate(() =>
    ['lentesRatonBiblioteca', 'lentesMeFueBien', 'lentesEsp', 'mascarillaTurno'].map((id) => {
      document.querySelector('#view').innerHTML = `<div style="width:240px">${hemi({ equip: [id] })}</div>`;
      const x0 = document.querySelector('#view svg').getBoundingClientRect().left;
      const r = document.querySelector(`#view [data-accesorio="${id}"]`).getBoundingClientRect();
      return { id, izq: r.left - x0, der: r.right - x0 };
    }),
  );
  for (const { id, izq, der } of bordes) {
    expect(Math.abs(izq - 48), `${id}: izquierda`).toBeLessThan(8);
    expect(Math.abs(der - 188), `${id}: derecha`).toBeLessThan(8);
  }
});

// Mueve a Hemi al segundo t de su partitura (js/movimiento.js) y mide, en unidades del dibujo
const cuadros = (page, op, ts) =>
  page.evaluate(
    ([op, ts]) => {
      document.querySelector('#view').innerHTML = hemi(op);
      const svg = document.querySelector('#view svg');
      svg.classList.add('fluido');
      const h = armarHemi(svg);
      const en = (e, x, y) => {
        const q = new DOMPoint(x, y).matrixTransform(svg.getCTM().inverse().multiply(e.getCTM()));
        return [q.x, q.y];
      };
      return ts.map((t) => {
        moverHemi(h, t);
        const mano = svg.querySelector('.hemi-brazo-i .hemi-mano > g:last-child') || svg;
        return {
          cuerpo: en(svg.querySelector('.hemi-todo'), 118, 110)[1],
          pies: [...svg.querySelectorAll('.hemi-pie')].map((p) => en(p, 0, 0)),
          rodillas: [...svg.querySelectorAll('.hemi-pierna path[d*="Q"]:last-child')].map(
            (p) =>
              en(
                p,
                ...p
                  .getAttribute('d')
                  .match(/Q(\S+) (\S+)/)
                  .slice(1)
                  .map(Number),
              )[0],
          ),
          mano: en(mano, 0, 0),
        };
      });
    },
    [op, ts],
  );

test('salta con las rodillas: al agacharse se doblan y los pies no se mueven; en el aire se despegan', async ({
  app,
  page,
}) => {
  await app.abrir();
  const [pie, abajo, aire] = await cuadros(page, { animo: 'sonriente' }, [5.4, 5.82, 6.33]);
  expect(abajo.cuerpo - pie.cuerpo).toBeGreaterThan(8);
  expect(pie.rodillas[0] - abajo.rodillas[0]).toBeGreaterThan(6);
  expect(abajo.rodillas[1] - pie.rodillas[1]).toBeGreaterThan(6);
  abajo.pies.forEach(([x, y], i) => {
    expect(Math.abs(x - pie.pies[i][0])).toBeLessThan(0.5);
    expect(Math.abs(y - pie.pies[i][1])).toBeLessThan(0.5);
  });
  expect(pie.cuerpo - aire.cuerpo).toBeGreaterThan(20);
  aire.pies.forEach(([, y], i) => expect(pie.pies[i][1] - y).toBeGreaterThan(12));
});

test('se mueve fluido: ningún ánimo ni pose de la tienda da saltos de un cuadro al siguiente ni al volver a empezar', async ({
  app,
  page,
}) => {
  await app.abrir();
  const partes = await page.evaluate(() => [
    ...[...Object.keys(ANIMOS), 'indignado'].map((a) => [
      a,
      a === 'indignado' ? { animo: 'feliz', indignado: true } : { animo: a },
      (PARTITURAS[a] || PARTITURAS.calma).dur,
    ]),
    // accesorios con su propia secuencia
    ...Object.entries({ martillo: 'martilloReflejos', linterna: 'linternaPupilas' }).map(([k, id]) => [
      k,
      { animo: 'sonriente', equip: [id], pose: POSE_TIENDA[id] },
      PARTITURAS[k].dur,
    ]),
    // una pose de la tienda por cada partitura
    ...Object.keys(POSES_FLUIDAS).map((k) => {
      const [id, pose] = Object.entries(POSE_TIENDA).find(([, v]) => v.anim === `anim-${k}`);
      return [
        k,
        { animo: pose.animo, equip: [id], pose, ctx: pose.ctx, cls: pose.anim },
        POSES_FLUIDAS[k].dur,
      ];
    }),
  ]);
  expect(partes.length).toBeGreaterThan(42);
  for (const [animo, op, dur] of partes) {
    const n = Math.round(dur * 60);
    const c = await cuadros(
      page,
      op,
      Array.from({ length: n + 2 }, (_, i) => i / 60),
    );
    const paso = (f) =>
      Math.max(...c.slice(1).map((q, i) => Math.hypot(...f(q).map((v, j) => v - f(c[i])[j]))));
    expect(
      paso((q) => [q.cuerpo]),
      `${animo}: cuerpo`,
    ).toBeLessThan(4);
    if (animo === 'termometro') continue; // esa mano sostiene el termómetro
    expect(
      paso((q) => q.mano),
      `${animo}: mano`,
    ).toBeLessThan(11);
    expect(
      paso((q) => q.pies[0]),
      `${animo}: pie`,
    ).toBeLessThan(9); // la patada del salto, lo más rápido
  }
});

// Regla de Jorge: el diseño y el movimiento de Hemi son los mismos con todos los accesorios, también los que vengan
test('todos los accesorios se mueven con js/movimiento.js, puestos y en la tienda', async ({ app, page }) => {
  await app.abrir();
  const mal = await page.evaluate(async () => {
    const mal = [];
    const ids = Object.keys(DIBUJO_ACC);
    for (const id of ids) {
      const pose = POSE_TIENDA[id];
      if (!pose) mal.push(`${id}: sin pose en la tienda`);
      if (pose?.anim && !POSES_FLUIDAS[pose.anim.slice(5)]) mal.push(`${id}: ${pose.anim} sin partitura`);
      for (const op of [{ animo: 'sonriente' }, { animo: pose?.animo, pose, cls: 'tienda' }]) {
        document.querySelector('#view').innerHTML = hemi({ ...op, equip: [id], cls: `vivo ${op.cls || ''}` });
        await new Promise((r) => setTimeout(r)); // el reloj lo toma al agregarlo
        const svg = document.querySelector('#view svg'),
          h = svg.classList.contains('fluido') && armarHemi(svg);
        const brazos = svg.querySelectorAll('.hemi-brazo-i, .hemi-brazo-d, .hemi-brazo-escudo').length;
        if (!h || !h.piernas || h.brazos.length + !!h.escudo !== brazos || brazos < 2)
          mal.push(`${id}: ${op.cls || 'puesto'}`);
      }
    }
    return ids.length > 60 ? mal : [`solo ${ids.length} accesorios`];
  });
  expect(mal).toEqual([]);
});

test('en las poses por escenas el brazo está en el mismo sitio al cambiar de una a otra', async ({
  app,
  page,
}) => {
  await app.abrir();
  const lejos = await page.evaluate(() =>
    ['medallaPlatino', 'caraMewing', 'escudoFerritina', 'haloCelulaMadre'].flatMap((id) => {
      const pose = POSE_TIENDA[id];
      document.querySelector('#view').innerHTML = hemi({ animo: pose.animo, equip: [id], pose });
      const svg = document.querySelector('#view svg'),
        h = armarHemi(svg),
        n = pose.fases.length;
      return Array.from({ length: n }, (_, i) => {
        moverHemi(h, (i * h.part.dur) / n);
        return ['i', 'd'].map((lado) => {
          const x = [...svg.querySelectorAll(`.hemi-brazo-${lado} .hemi-mano > g:last-child`)].map(
            (e) => e.getCTM().e,
          );
          return x.length ? Math.max(...x) - Math.min(...x) : 0;
        });
      }).flat();
    }),
  );
  expect(Math.max(...lejos)).toBeLessThan(0.5);
});

test('con «reducir movimiento» Hemi se queda quieto; sin él, el reloj lo mueve', async ({ app, page }) => {
  await app.abrir();
  const cambia = () =>
    page.evaluate(async () => {
      document.querySelector('#view').innerHTML = hemi({ animo: 'sonriente', cls: 'vivo' });
      const svg = document.querySelector('#view svg'),
        antes = svg.outerHTML;
      await new Promise((r) => setTimeout(r, 300));
      return svg.outerHTML !== antes;
    });
  expect(await cambia()).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await cambia()).toBe(false);
});

// `traba`: lo que un equipo lento tarda en pintar; el css no empieza hasta entonces
for (const [equipo, traba] of [
  ['', 0],
  [' (equipo lento)', 300],
])
  test(`en la tienda, al volver a la vista el movimiento empieza a la par de lo que anima el css${equipo}`, async ({
    app,
    page,
  }) => {
    await app.abrir();
    // el guiño de la melena (css) debe coincidir con la mano abajo (js)
    const mano = () =>
      page.evaluate(async () => {
        const svg = document.querySelector('#view svg');
        const guino = svg.querySelector('.hemi-ojos-fin');
        const lejos = [];
        const fin = performance.now() + 2700;
        while (performance.now() < fin) {
          await new Promise(requestAnimationFrame);
          if (getComputedStyle(guino).opacity === '1')
            lejos.push(svg.querySelector('.hemi-brazo-i .hemi-mano').getBoundingClientRect().left);
        }
        return Math.max(...lejos) - Math.min(...lejos);
      });
    await page.evaluate(async (traba) => {
      window.trabar = async () => {
        await null;
        for (const fin = performance.now() + traba; performance.now() < fin; );
      };
      const pose = POSE_TIENDA.melenaAlViento;
      document.querySelector('#view').innerHTML = hemi({
        animo: 'sonriente',
        equip: ['melenaAlViento'],
        pose,
        cls: `vivo tienda ${pose.anim}`,
      });
      await trabar();
    }, traba);
    expect(await mano()).toBeLessThan(6);
    // sale de la vista y vuelve a media vuelta
    await page.evaluate(async () => {
      const svg = document.querySelector('#view svg');
      svg.classList.remove('vivo');
      await new Promise((r) => setTimeout(r, 1300));
      svg.classList.add('vivo');
      await trabar();
    });
    expect(await mano()).toBeLessThan(6);
  });
