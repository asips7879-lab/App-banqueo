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
        const mano = svg.querySelector('.hemi-brazo-i .hemi-mano > g:last-child');
        return {
          cuerpo: en(svg.querySelector('.hemi-todo'), 118, 110)[1],
          pies: [...svg.querySelectorAll('.hemi-pie')].map((p) => en(p, 0, 0)),
          rodillas: [...svg.querySelectorAll('.hemi-pierna path:last-child')].map(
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

test('se mueve fluido: ningún ánimo da saltos de un cuadro al siguiente ni al volver a empezar', async ({
  app,
  page,
}) => {
  await app.abrir();
  const partes = await page.evaluate(() =>
    [...Object.keys(ANIMOS), 'indignado'].map((a) => [a, (PARTITURAS[a] || PARTITURAS.calma).dur]),
  );
  for (const [animo, dur] of partes) {
    const op = animo === 'indignado' ? { animo: 'feliz', indignado: true } : { animo };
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
