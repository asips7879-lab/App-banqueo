// El estudiante guía a Hemi por su cuarto de Inicio (js/paseo.js): los extremos, las flechas y la inclinación del celular.
'use strict';

const { test, expect, neutro, HOY } = require('./ayudantes');

const hemi = (page) => page.locator('.cuarto svg.mascot');
const centrar = (page) => page.locator('.cuarto').evaluate((c) => c.scrollIntoView({ block: 'center' }));
// Dónde está Hemi (0, a la izquierda; 1, a la derecha), hacia dónde camina y dónde va el fondo
const mira = (page) =>
  page.evaluate(() => {
    const anda = document.querySelector('.cuarto .anda'),
      { classList } = anda.querySelector('svg.mascot');
    return {
      x: dondeEsta(anda),
      va: classList.contains('gira') ? (classList.contains('izq') ? 'izquierda' : 'derecha') : 'quieto',
      fondo: document.querySelector('.escena').getBoundingClientRect().left,
    };
  });
const va = async (page) => (await mira(page)).va;
// Un punto del cuarto, en fracciones de su ancho y de su alto
const punto = async (page, fx, fy = 0.5) => {
  const r = await page.locator('.cuarto').boundingBox();
  return [r.x + r.width * fx, r.y + r.height * fy];
};
// Un dedo sobre el cuarto: 'pointerdown', 'pointerup' o 'pointercancel' (el navegador se lo lleva para bajar la página)
const dedo = async (page, tipo, fx) => {
  const [x, y] = await punto(page, fx);
  await page.evaluate(
    ([tipo, x, y]) => {
      // con un puntero inventado no hay captura
      HTMLElement.prototype.setPointerCapture = () => {};
      const e = { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: x, clientY: y };
      document.elementFromPoint(x, y).dispatchEvent(new PointerEvent(tipo, e));
    },
    [tipo, x, y],
  );
};
const antes = (...ns) => Object.fromEntries(ns.map((n, i) => [`2026-11-${23 - i}`, n]));
const AGOTADO = { inicio: '2026-11-10', dias: antes(1, 1, 1, 1, 25) };

for (const [lado, fx, signo] of [
  ['izquierda', 0.05, -1],
  ['derecha', 0.95, 1],
])
  test(`un clic en el extremo de la ${lado}: unos pasos hacia allá`, async ({ app, page }) => {
    await app.abrir({ estado: neutro() });
    await centrar(page);
    const { x, fondo } = await mira(page);
    await page.mouse.click(...(await punto(page, fx)));
    expect(await va(page)).toBe(lado);
    await expect.poll(() => va(page)).toBe('quieto');
    const luego = await mira(page);
    expect((luego.x - x) * signo).toBeGreaterThan(0.05);
    expect((luego.x - x) * signo).toBeLessThan(0.35);
    expect((luego.fondo - fondo) * signo).toBeLessThan(-20); // el escenario pasa hacia el otro lado
  });

test('presionado sigue caminando, el escenario avanza y se detiene en el borde del dibujo', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro() });
  await centrar(page);
  await page.mouse.move(...(await punto(page, 0.95)));
  await page.mouse.down();
  await page.waitForTimeout(2000); // bastante más de lo que dura un clic
  const { x, fondo } = await mira(page);
  await page.waitForTimeout(300);
  const luego = await mira(page);
  expect(luego.va).toBe('derecha');
  expect(luego.x).toBeGreaterThan(x + 0.01);
  expect(luego.fondo).toBeLessThan(fondo - 5);
  await expect.poll(() => va(page), { timeout: 8000 }).toBe('quieto');
  const fin = await page.evaluate(() => {
    const [cuarto, escena] = ['.cuarto', '.escena'].map((s) =>
      document.querySelector(s).getBoundingClientRect(),
    );
    return { x: dondeEsta(document.querySelector('.anda')), queda: escena.right - cuarto.right };
  });
  expect(fin.x).toBe(1);
  expect(fin.queda).toBeGreaterThanOrEqual(-1); // el fondo sigue tapando el cuadro
  await page.mouse.up();
});

test('al soltar se detiene donde va', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await centrar(page);
  await page.mouse.move(...(await punto(page, 0.05)));
  await page.mouse.down();
  await page.waitForTimeout(1700);
  await page.mouse.move(...(await punto(page, 0.6))); // aunque el puntero ya no esté en el extremo
  await page.mouse.up();
  await expect.poll(() => va(page), { timeout: 1000 }).toBe('quieto');
  const { x } = await mira(page);
  expect(x).toBeGreaterThan(0.02);
  expect(x).toBeLessThan(0.45);
});

test('cada extremo es el 20 % del ancho, alto como el cuarto, y el centro no mueve a Hemi', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro() });
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const r = await page.evaluate(() => {
      const c = document.querySelector('.cuarto').getBoundingClientRect();
      return [...document.querySelectorAll('.cuarto .lado')].map((e) => {
        const b = e.getBoundingClientRect();
        return [(b.left - c.left) / c.width, b.width / c.width, b.height / c.height, b.width];
      });
    });
    expect(r).toHaveLength(2);
    for (const [i, x] of [0, 0.8].entries()) {
      expect(r[i][0], `${width} px`).toBeCloseTo(x, 1);
      expect(r[i][1]).toBeCloseTo(0.2, 2);
      expect(r[i][2]).toBeGreaterThan(0.98);
      expect(r[i][3]).toBeGreaterThanOrEqual(44);
    }
  }
  await centrar(page);
  await page.mouse.click(...(await punto(page, 0.5, 0.06)));
  expect(await va(page)).toBe('quieto');
});

test('la percha y las cosquillas siguen funcionando con Hemi en un extremo', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await centrar(page);
  await page.evaluate(() => {
    clearTimeout(relojPaseo);
    document.querySelector('.anda').style.setProperty('--lugar', 1);
  });
  // su cuerpo está sobre el extremo: el clic le hace cosquillas; en el hueco de al lado, el extremo
  const en = (x, y) =>
    page.evaluate(
      ([x, y]) => {
        const q = new DOMPoint(x, y).matrixTransform(
            document.querySelector('.cuarto .hemi-todo').getScreenCTM(),
          ),
          e = document.elementFromPoint(q.x, q.y);
        return e.closest('.hemi-inclina') ? 'hemi' : e.className;
      },
      [x, y],
    );
  expect(await en(150, 160)).toBe('hemi');
  expect(await en(225, 40)).toBe('lado der');
  await page.locator('#armario-btn').click();
  await expect(page.locator('.viaje')).toBeVisible();
});

test('con las flechas del teclado, mientras se mantienen presionadas', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1600);
  expect(await va(page)).toBe('derecha');
  await page.keyboard.down('ArrowLeft'); // cambia de idea sin soltar la otra
  expect(await va(page)).toBe('izquierda');
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(1600);
  expect(await va(page)).toBe('izquierda');
  await page.keyboard.up('ArrowLeft');
  await expect.poll(() => va(page), { timeout: 1000 }).toBe('quieto');
  // las del navegador (Alt + flecha: atrás) no son para Hemi, ni las de la guía abierta
  await page.evaluate(() =>
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true }),
    ),
  );
  expect(await va(page)).toBe('quieto');
  await page.locator('#ayuda-btn').click();
  await page.keyboard.down('ArrowRight');
  expect(await va(page)).toBe('quieto');
  await page.keyboard.up('ArrowRight');
});

test('con el lector de pantalla o Enter en el extremo, unos pasos', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await page.getByRole('button', { name: 'Caminar a la derecha' }).focus();
  await page.keyboard.press('Enter');
  expect(await va(page)).toBe('derecha');
  await expect.poll(() => va(page)).toBe('quieto');
  expect((await mira(page)).x).toBeLessThan(0.85);
});

test('si la ventana pierde el foco con la flecha presionada, se detiene y vuelve a pasear', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro() });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new Event('blur')));
  await expect.poll(() => va(page), { timeout: 1000 }).toBe('quieto');
  expect(await page.evaluate(() => document.querySelector('.anda').lado)).toBe(0);
});

test('con el dedo: tocar da unos pasos, mantener sigue y deslizar para bajar la página no lo mueve', async ({
  app,
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.abrir({ estado: neutro() });
  await centrar(page);
  await dedo(page, 'pointerdown', 0.95);
  await dedo(page, 'pointercancel', 0.95);
  await page.waitForTimeout(300);
  expect(await va(page)).toBe('quieto');
  expect((await mira(page)).x).toBe(0.5);

  await dedo(page, 'pointerdown', 0.95);
  await dedo(page, 'pointerup', 0.95);
  expect(await va(page)).toBe('derecha');
  await expect.poll(() => va(page)).toBe('quieto');

  await dedo(page, 'pointerdown', 0.05);
  await page.waitForTimeout(1900);
  expect(await va(page)).toBe('izquierda');
  await dedo(page, 'pointerup', 0.05);
  await expect.poll(() => va(page), { timeout: 1000 }).toBe('quieto');
});

test('molesto obedece, el globo va con él sin cortarse, y al parar vuelve a cruzar los brazos', async ({
  app,
  page,
}) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await app.abrir({ estado: neutro() });
    await page.evaluate(() => {
      guardarEnojo({ fecha: today(), van: 0 });
      vInicio();
    });
    const dibujo = () => hemi(page).evaluate((s) => [s.dataset.indignado, s.dataset.mueve].join());
    const suyo = await dibujo();
    const { corta, lejos } = await page.evaluate(async () => {
      const anda = document.querySelector('.anda'),
        cuarto = anda.parentElement.getBoundingClientRect();
      let corta = -Infinity,
        lejos = -Infinity;
      for (const lado of [1, -1, 1]) {
        guiar(anda, lado, true);
        const { anim, camara } = anda.tramo;
        for (const a of [anim, ...camara]) a.pause();
        const dura = anim.effect.getComputedTiming().activeDuration;
        for (let i = 0; i <= 20; i++) {
          for (const a of [anim, ...camara]) a.currentTime = PASEO.giro + (dura * i) / 20.001;
          const n = anda.querySelector('.nube-hemi').getBoundingClientRect(),
            h = anda.getBoundingClientRect();
          corta = Math.max(corta, cuarto.left - n.left, n.right - cuarto.right);
          // Hemi, debajo de su globo
          lejos = Math.max(lejos, n.left - (h.left + h.width / 2), h.left + h.width / 2 - n.right);
        }
      }
      for (const a of [anda.tramo.anim, ...anda.tramo.camara]) a.play();
      await alto(anda);
      return { corta, lejos };
    });
    expect.soft(corta, `${width} px`).toBeLessThanOrEqual(0);
    expect.soft(lejos, `${width} px`).toBeLessThan(0);
    await expect.poll(() => va(page)).toBe('quieto');
    expect(await dibujo()).toBe(suyo);
    await expect(page.locator('.cuarto .nube-hemi')).toBeVisible();
  }
});

test('dormido, en anemia severa o con «reducir movimiento» no se le guía', async ({ app, page }) => {
  await app.abrir({ estado: { ...neutro(), ...AGOTADO } });
  await expect(hemi(page)).toHaveAttribute('data-animo', 'agotado');
  await expect(page.locator('.cuarto .lado')).toHaveCount(0);
  await page.keyboard.press('ArrowRight');
  expect(await va(page)).toBe('quieto');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: neutro() });
  await expect(page.locator('.cuarto .lado')).toHaveCount(0);
  await page.keyboard.press('ArrowRight');
  expect(await va(page)).toBe('quieto');
});

test('mientras lo guían no se va por su cuenta; después vuelve a pasear', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  const r = await page.evaluate(async () => {
    const anda = document.querySelector('.anda'),
      espera = (ms) => new Promise((r) => setTimeout(r, ms));
    pasear(anda);
    caminar(anda, 1).then(() => pasear(anda)); // iba a la derecha por su cuenta
    await espera(400);
    relojPaseo = 0;
    guiar(anda, -1, true);
    await espera(400);
    const guiado = relojPaseo;
    await alto(anda);
    return { guiado, luego: relojPaseo, ocupado: anda.ocupado };
  });
  expect(r.guiado).toBe(0);
  expect(r.luego).toBeGreaterThan(0);
  expect(r.ocupado).toBe(false);
});

test('a medio gesto (al abrir la app o al tocarlo) lo deja y camina', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ owned: ['sombreroChalan'], equip: ['sombreroChalan'] }) });
  expect(await hemi(page).evaluate((s) => 'va' in s)).toBe(true);
  await page.keyboard.down('ArrowRight');
  expect(await hemi(page).evaluate((s) => 'va' in s)).toBe(false);
  expect(await va(page)).toBe('derecha');
  await page.keyboard.up('ArrowRight');
  await expect.poll(() => va(page)).toBe('quieto');
  await page.evaluate(() => tocarHemi(document.querySelector('.anda'), 'barriga'));
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(2600); // más de lo que dura la reacción
  expect(await va(page)).toBe('izquierda');
  await page.keyboard.up('ArrowLeft');
});

test('tocarlo mientras camina lo detiene y hace reaccionar', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await page.keyboard.press('ArrowRight'); // unos pasos: se detendría solo en un segundo
  await page.waitForTimeout(400);
  await page.evaluate(() => tocarHemi(document.querySelector('.anda'), 'barriga'));
  await page.waitForTimeout(1000);
  expect(await hemi(page).getAttribute('data-toca')).toBe('barriga'); // no se la cortó
  expect(await page.evaluate(() => document.querySelector('.anda').ocupado)).toBe(true);
});

test('arranca y frena sin que los pies patinen ni den saltos', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await centrar(page);
  const r = await page.evaluate(async () => {
    const anda = document.querySelector('.anda'),
      escena = document.querySelector('.escena'),
      escala = 240 / anda.offsetWidth;
    guiar(anda, 1, true);
    await new Promise((r) => setTimeout(r, PASEO.giro + 60)); // ya de lado
    const h = armarHemi(anda.querySelector('svg.mascot'), false, PARTITURAS.paseo);
    // Los dos pies sobre el suelo del escenario, en unidades de Hemi, en ese instante del tramo
    const pies = (ms) => {
      const { anim, camara } = anda.tramo;
      for (const a of [anim, ...camara]) {
        a.pause();
        a.currentTime = ms;
      }
      moverHemi(h, 1);
      const suelo = (anda.getBoundingClientRect().left - escena.getBoundingClientRect().left) * escala;
      return [...document.querySelectorAll('.cuarto .suero-zancada .hemi-pie')].map((e) => {
        const [x, y] = e.getAttribute('transform').match(/-?[\d.]+/g);
        return { x: +x + suelo, visto: +x, apoyado: SUELO - y < 0.5 };
      });
    };
    const patina = (de, a) => {
      let total = [0, 0],
        antes = pies(de);
      for (let ms = de + 20; ms <= a; ms += 20) {
        const luego = pies(ms);
        for (const n of [0, 1])
          if (antes[n].apoyado && luego[n].apoyado) total[n] += Math.abs(luego[n].x - antes[n].x);
        antes = luego;
      }
      return Math.max(...total);
    };
    const arranca = patina(PASEO.giro, PASEO.giro + 400),
      antes = pies(1400);
    alto(anda);
    const luego = pies(0),
      salto = Math.max(...[0, 1].map((n) => Math.abs(luego[n].visto - antes[n].visto))),
      dura = anda.tramo.anim.effect.getComputedTiming().activeDuration,
      frena = patina(0, dura - 1),
      [a, b] = pies(dura - 1);
    return { arranca, salto, frena, dura, abiertos: Math.abs(a.visto - b.visto) };
  });
  // de golpe, al arrancar, 27; su paseo, que toma velocidad de a pocos, 7
  expect(r.arranca).toBeLessThan(13);
  expect(r.salto).toBeLessThan(1);
  expect(r.frena).toBeLessThan(13);
  expect(r.abiertos).toBeLessThan(12); // de pie, no a media zancada
  expect(r.dura).toBeLessThan(500);
});

test('si el Inicio se vuelve a dibujar mientras lo guían, Hemi se queda donde iba y vuelve a pasear', async ({
  app,
  page,
}) => {
  // con repasos atrasados (indignado) también: antes no se movía del centro
  const atrasado = {
    srs: { f01: { box: 1, due: '2026-11-22' } },
    repasoHoy: { fecha: HOY, ids: ['f01'], hechas: [], atrasado: true },
  };
  for (const repaso of [{}, atrasado]) {
    await app.abrir({ estado: neutro(repaso) });
    await page.keyboard.press('Escape'); // el cartel «Hora de repasar»
    const r = await page.evaluate(async () => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms)),
        anda = document.querySelector('.anda');
      guiar(anda, 1, true);
      await espera(900);
      soltar(anda);
      const x = dondeEsta(anda);
      vInicio();
      const nueva = document.querySelector('.anda');
      relojPaseo = -1;
      await espera(500); // se cumple lo que quedaba del toque, con el Hemi de antes
      return { x, luego: dondeEsta(nueva), reloj: relojPaseo, molesto: indignado() };
    });
    expect(r.molesto).toBe('srs' in repaso);
    expect(r.x).toBeGreaterThan(0.55);
    expect(r.luego).toBeCloseTo(r.x, 1);
    expect(r.reloj).toBe(-1); // el de antes no toca el paseo del nuevo
  }
});
