// Hemi reacciona al tocarlo en su cuarto de Inicio (js/reacciones.js): cada parte, en cada color, y el enojo.
'use strict';

const { test, expect, neutro, HOY } = require('./ayudantes');

const PARTES = [
  'mano',
  'correa',
  'ojoI',
  'ojoD',
  'mejillaI',
  'mejillaD',
  'boca',
  'barriga',
  'cabeza',
  'pieI',
  'pieD',
  'mochila',
];
// Días de antes con `n` preguntas (la meta de Cachimbo es de 20 a 40)
const antes = (...ns) => Object.fromEntries(ns.map((n, i) => [`2026-11-${23 - i}`, n]));
// Una partida por cada estado de salud y de ánimo
const ESTADOS = {
  rojo: { inicio: '2026-11-20', dias: antes(25, 25, 25) },
  hierro: { inicio: '2026-11-20', dias: antes(60, 25, 25) },
  palido: { inicio: '2026-11-10', dias: antes(1, 25, 25) },
  blanco: { inicio: '2026-11-10', dias: antes(1, 1, 1, 1, 25) },
};
const hemi = (page) => page.locator('.cuarto svg.mascot');
const nube = (page) => page.locator('.cuarto .nube-hemi');

// Dónde queda ahora, en la pantalla, un punto de Hemi (del dibujo, 240 × 240) o el centro de una de sus piezas
const donde = (page, que) =>
  page.evaluate((que) => {
    const svg = document.querySelector('.cuarto svg.mascot');
    if (Array.isArray(que)) {
      const q = new DOMPoint(...que).matrixTransform(svg.querySelector('.hemi-todo').getScreenCTM());
      return [q.x, q.y];
    }
    const r = svg.querySelector(que).getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }, que);
const SITIOS = {
  mano: '.hemi-brazo-i .hemi-mano',
  correa: '.hemi-brazo-d .hemi-mano',
  ojoI: [88, 90],
  ojoD: [138, 90],
  mejillaI: [62, 116],
  mejillaD: [161, 114],
  boca: [113, 124],
  barriga: [112, 158],
  cabeza: [118, 50],
  pieI: '.hemi-pie:nth-last-child(2)',
  pieD: '.hemi-pie:last-child',
  mochila: [202, 122],
};
const tocar = async (page, parte) => page.mouse.click(...(await donde(page, SITIOS[parte])));
const alCuarto = (page) => page.locator('.cuarto').evaluate((c) => c.scrollIntoView({ block: 'center' }));

for (const width of [390, 1280])
  test(`cada parte del cuerpo reacciona a su clic (${width} px)`, async ({ app, page }) => {
    await page.setViewportSize({ width, height: 900 });
    await app.abrir({ estado: neutro(ESTADOS.rojo) });
    await alCuarto(page);
    for (const parte of PARTES) {
      await page.evaluate(() => {
        toquesHemi.n = 0;
        vInicio();
      });
      await page.waitForTimeout(120);
      await tocar(page, parte);
      await expect(hemi(page), parte).toHaveAttribute('data-toca', parte);
    }
    // la mano con que se tapa la boca cuenta como la boca
    await page.evaluate(() => vInicio());
    await page.waitForTimeout(120);
    await tocar(page, 'boca');
    await page.waitForTimeout(400);
    await page.mouse.click(...(await donde(page, SITIOS.mano)));
    await expect(hemi(page)).toHaveAttribute('data-toca', 'boca');
  });

test('reacciona en todos los colores, cada uno a su ritmo, y vuelve a su ánimo', async ({ app, page }) => {
  const ritmo = {};
  for (const [nombre, estado] of Object.entries(ESTADOS)) {
    await app.abrir({ estado: neutro(estado) });
    const r = await page.evaluate((partes) => {
      // la cara recién dibujada, sin lo que ya movió el motor
      const cara = (pose) => {
        const caja = document.createElement('div');
        caja.innerHTML = hemiDeInicio(pose);
        return caja.querySelector('.suero-cara').innerHTML.replace(/(id|url\()[^ )]*/g, '');
      };
      vInicio();
      const antes = cara(),
        guardado = JSON.stringify(S);
      const caras = partes.map((p) => {
        const a = document.querySelector('.cuarto .anda');
        toquesHemi.n = 0;
        tocarHemi(a, p);
        const s = a.querySelector('svg.mascot');
        const { pose } = reaccionHemi(p, { animo: animo(), salud: salud(), equip: S.equip });
        return [
          s.dataset.toca === p,
          cara(pose) !== antes,
          s.dataset.salud,
          s.dataset.animo,
          s.partitura.dur,
        ];
      });
      return { caras, estable: cara() === antes, igual: JSON.stringify(S) === guardado };
    }, PARTES);
    const salud = nombre === 'rojo' ? 'normal' : nombre;
    for (const [i, [toca, cambia, color]] of r.caras.entries()) {
      expect(toca, `${nombre}: ${PARTES[i]}`).toBe(true);
      expect(cambia, `${nombre}: cara de ${PARTES[i]}`).toBe(true);
      expect(color).toBe(salud);
    }
    expect(r.estable, 'la comparación de caras sirve').toBe(true);
    expect(r.igual, 'no toca la partida').toBe(true);
    ritmo[nombre] = r.caras[PARTES.indexOf('barriga')][4];
    await expect(hemi(page)).not.toHaveAttribute('data-toca', { timeout: 5000 });
    await expect(hemi(page)).toHaveAttribute('data-animo', r.caras[0][3]);
  }
  expect(ritmo.hierro).toBeLessThan(ritmo.rojo);
  expect(ritmo.rojo).toBeLessThan(ritmo.palido);
  expect(ritmo.palido).toBeLessThan(ritmo.blanco);
});

test('triste también reacciona; dormido se despierta de un susto', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ inicio: '2026-11-01', ultimaApertura: '2026-11-21', dias: antes() }) });
  await expect(hemi(page)).toHaveAttribute('data-animo', /triste/);
  const toca = (parte) =>
    page.evaluate((p) => {
      tocarHemi(document.querySelector('.cuarto .anda'), p);
      return document.querySelector('.cuarto svg.mascot').innerHTML.replace(/(id|url\()[^ )]*/g, '');
    }, parte);
  expect(await toca('barriga')).not.toBe(await toca('boca'));
  await app.abrir({ estado: neutro(ESTADOS.rojo) });
  await page.clock.setFixedTime(new Date(HOY + 'T03:00:00-05:00'));
  await page.evaluate(() => vInicio());
  await expect(hemi(page)).toHaveAttribute('data-animo', 'dormido');
  expect(await toca('barriga')).toBe(await toca('boca'));
  await expect(hemi(page)).not.toHaveAttribute('data-toca', { timeout: 5000 });
  await expect(hemi(page)).toHaveAttribute('data-animo', 'dormido');
});

test('cada clic empieza al instante; mientras reacciona no camina y después sigue su paseo', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro(ESTADOS.rojo) });
  const r = await page.evaluate(async () => {
    const anda = document.querySelector('.cuarto .anda'),
      svg = () => anda.querySelector('svg.mascot'),
      x = () => anda.getBoundingClientRect().left,
      espera = (ms) => new Promise((r) => setTimeout(r, ms));
    clearTimeout(relojPaseo);
    caminar(anda, 1);
    await espera(900);
    const enCamino = x();
    tocarHemi(anda, 'barriga');
    const parado = x();
    await espera(150);
    tocarHemi(anda, 'ojoI');
    const otra = svg().dataset.toca;
    await espera(600);
    const quieto = x();
    await espera(1500);
    return {
      corrido: Math.abs(parado - enCamino) + Math.abs(quieto - parado),
      otra,
      clases: svg().getAttribute('class'),
      libre: !anda.ocupado && relojPaseo > 0,
      hemis: anda.querySelectorAll('svg.mascot').length,
      nan: anda.innerHTML.includes('NaN'),
    };
  });
  expect(r.corrido).toBeLessThan(3);
  expect(r).toMatchObject({ otra: 'ojoI', libre: true, hemis: 1, nan: false });
  expect(r.clases).not.toMatch(/gira|camina/);
});

test('ir al Armario no hace reaccionar; a media reacción, la deja y va', async ({ app, page }) => {
  await app.abrir({ estado: neutro(ESTADOS.rojo) });
  await alCuarto(page);
  await page.mouse.click(...(await donde(page, SITIOS.barriga)), { button: 'right' });
  await expect(page.locator('.viaje')).toHaveCount(1);
  await expect(hemi(page)).not.toHaveAttribute('data-toca');
  await page.locator('.viaje').click();
  await expect(page.locator('.vestidor')).toBeVisible();
  await app.abrir({ estado: neutro(ESTADOS.rojo) });
  await alCuarto(page);
  await tocar(page, 'barriga');
  await page.evaluate(() => void irAlArmario());
  await expect(hemi(page)).not.toHaveAttribute('data-toca');
  await page.waitForTimeout(1700);
  await expect(page.locator('.cuarto .anda svg.mascot')).toHaveCount(1);
  expect(await page.evaluate(() => document.querySelector('.cuarto .anda').ocupado)).toBe(true);
});

const seguidos = (page, n, parte = 'barriga') =>
  page.evaluate(
    ([n, parte]) => {
      for (let i = 0; i < n; i++) tocarHemi(document.querySelector('.cuarto .anda'), parte);
    },
    [n, parte],
  );

test('al noveno clic se enoja y se le pasa banqueando', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ ...ESTADOS.rojo, xp: 100 }), reloj: true });
  await seguidos(page, 8);
  await expect(nube(page)).toHaveCount(0);
  await page.clock.runFor(10500); // 10 s sin tocarlo: la cuenta vuelve a cero
  await seguidos(page, 8, 'boca');
  await expect(nube(page)).toHaveCount(0);
  const guardado = await page.evaluate(() => JSON.stringify(S));
  await seguidos(page, 1);
  await expect(nube(page)).toHaveText('Ya basta, ponte a banquear mejor');
  await expect(page.locator('.cuarto [role="status"] .nube-hemi')).toHaveCount(1); // se anuncia
  await page.clock.runFor(3000);
  await expect(hemi(page)).toHaveAttribute('data-indignado', '1');
  expect(await page.evaluate(() => relojPaseo > 0 && !$('.anda').tramo)).toBeTruthy();
  await page.clock.runFor(15000);
  await expect(hemi(page)).not.toHaveClass(/gira|camina/); // no camina
  await seguidos(page, 1, 'ojoI'); // si sigue, otra vez el gesto y la nube
  await expect(hemi(page)).toHaveAttribute('data-toca', 'ojoI');
  await expect(nube(page)).toHaveCount(1);
  await page.clock.runFor(3000);
  await expect(hemi(page)).toHaveAttribute('data-indignado', '1');
  expect(await page.evaluate(() => JSON.stringify(S))).toBe(guardado);

  // Banquea: con 1 baja los brazos, serio; con 5 se le pasa y lo dice una vez
  const responde = (n) =>
    page.evaluate((n) => {
      S.dias[today()] = (S.dias[today()] || 0) + n;
      vInicio();
    }, n);
  await responde(1);
  await expect(hemi(page)).not.toHaveAttribute('data-indignado');
  await expect(nube(page)).toHaveCount(0);
  const cara = () =>
    page.evaluate(() => document.querySelector('.cuarto .hemi-boca').innerHTML.replace(/hb\d+/g, ''));
  const serio = await cara();
  await responde(3);
  expect(await cara()).toBe(serio);
  await responde(1);
  await expect(nube(page)).toHaveText('¡Eso! Así me gusta.');
  expect(await cara()).not.toBe(serio);
  await page.clock.runFor(9000);
  await expect(nube(page)).toHaveCount(0);
  await page.evaluate(() => vInicio());
  await expect(nube(page)).toHaveCount(0);
});

test('el enojo sigue al volver a abrir, pero no al día siguiente ni en otra partida', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro(ESTADOS.rojo) });
  const enojado = () =>
    page.evaluate(() => {
      vInicio();
      return !!document.querySelector('.cuarto [data-indignado]');
    });
  await seguidos(page, 9);
  await page.reload();
  await expect(nube(page)).toHaveText('Ya basta, ponte a banquear mejor');
  await page.evaluate(() => {
    const e = JSON.parse(localStorage.getItem('banqueo-jorg-enojo'));
    localStorage.setItem('banqueo-jorg-enojo', JSON.stringify({ ...e, fecha: '2026-11-23' }));
  });
  await page.reload();
  expect(await enojado()).toBe(false);
  await seguidos(page, 9);
  expect(await enojado()).toBe(true);
  await page.evaluate(() => (location.hash = 'ajustes'));
  await page.locator('#rst').click();
  await page.locator('#rsy').click();
  await expect(page.locator('.cuarto')).toBeVisible();
  expect(await enojado()).toBe(false);
  // sin permiso para guardar en el dispositivo, igual reacciona
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('lleno');
    };
  });
  await seguidos(page, 9);
  await expect(nube(page)).toHaveCount(1);
});

test('con repasos atrasados se molesta desde el primer clic y conserva su nube', async ({ app, page }) => {
  const ayer = '2026-11-23';
  await app.abrir({
    estado: neutro({
      ...ESTADOS.rojo,
      ultimaApertura: ayer,
      srs: { f01: { box: 0, due: ayer, danger: false } },
      repasoHoy: { fecha: ayer, ids: ['f01'], hechas: [], atrasado: false },
    }),
  });
  await page.evaluate(() => clearTimeout(esperaAlarma));
  const texto = await nube(page).textContent();
  await seguidos(page, 1);
  await expect(hemi(page)).toHaveAttribute('data-toca', 'barriga');
  await expect(nube(page)).toHaveText(texto);
  await expect(hemi(page)).toHaveAttribute('data-indignado', '1', { timeout: 5000 });
});

test('ningún accesorio se cae ni cambia de mano al reaccionar', async ({ app, page }) => {
  await app.abrir({ estado: neutro(ESTADOS.rojo) });
  const mal = await page.evaluate((partes) => {
    const fallas = [],
      anda = () => document.querySelector('.cuarto .anda'),
      lleva = (id) =>
        ['i', 'd', 'escudo']
          .filter((l) =>
            anda().querySelector(
              `.suero-frente .hemi-brazo-${l} [data-accesorio="${id}"], .hemi-brazo-${l} [data-accesorio="${id}"]`,
            ),
          )
          .join();
    for (const id of Object.keys(DIBUJO_ACC)) {
      S.equip = [id];
      primerInicio = -1e6; // sin el gesto con que abre la app
      vInicio();
      const antes = lleva(id);
      for (const parte of partes) {
        toquesHemi.n = 0;
        tocarHemi(anda(), parte);
        const svg = anda().querySelector('svg.mascot');
        if (!svg.querySelector(`[data-accesorio="${id}"]`)) fallas.push(`${id} se cae: ${parte}`);
        if (lleva(id) !== antes) fallas.push(`${id} cambia de mano: ${parte}`);
        const h = armarHemi(svg);
        [0, 0.3, 0.9].forEach((t) => moverHemi(h, t));
        if (/NaN|undefined/.test(svg.innerHTML)) fallas.push(`${id} se rompe: ${parte}`);
      }
    }
    return fallas;
  }, PARTES);
  expect(mal).toEqual([]);
});

test('con el teclado y con «reducir movimiento» también reacciona', async ({ app, page }) => {
  await app.abrir({ estado: neutro(ESTADOS.palido) });
  const boton = page.getByRole('button', { name: 'Hacerle cosquillas a Hemi' });
  await boton.focus();
  await page.keyboard.press('Enter');
  await expect(hemi(page)).toHaveAttribute('data-toca', 'barriga');
  await expect(boton).toBeFocused();
  await expect(hemi(page)).not.toHaveAttribute('data-toca', { timeout: 5000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => vInicio());
  await seguidos(page, 1);
  const quieto = () => page.evaluate(() => document.querySelector('.cuarto .hemi-todo').style.transform);
  await expect(hemi(page)).toHaveAttribute('data-toca', 'barriga');
  expect(await quieto()).toBe('');
  await expect(hemi(page)).not.toHaveAttribute('data-toca', { timeout: 5000 });
});

test('las reacciones son fluidas: sin saltos de un cuadro al siguiente', async ({ app, page }) => {
  await app.abrir({ estado: neutro(ESTADOS.rojo) });
  const saltos = await page.evaluate((partes) => {
    const fallas = [];
    for (const animo of ['sonriente', 'euforico', 'cansado', 'agotado', 'triste', 'dormido'])
      for (const molesto of [false, true])
        for (const parte of [...partes, 'gorro']) {
          if (parte === 'gorro' && !molesto) continue;
          const salud = { euforico: 'hierro', cansado: 'palido', agotado: 'blanco' }[animo] || 'normal';
          const { pose, partitura } = reaccionHemi(parte, { animo, salud, molesto, equip: [] });
          document.querySelector('#view').innerHTML = hemi({ animo, salud, pose });
          const svg = document.querySelector('#view svg');
          svg.classList.add('fluido');
          svg.partitura = partitura;
          const h = armarHemi(svg),
            en = (e, x, y) => {
              const q = new DOMPoint(x, y).matrixTransform(svg.getCTM().inverse().multiply(e.getCTM()));
              return [q.x, q.y];
            };
          let antes;
          for (let t = 0; t <= partitura.dur; t += 1 / 60) {
            moverHemi(h, t);
            const q = [
              ['cuerpo', 5, en(svg.querySelector('.hemi-todo'), 118, 110)],
              ...['i', 'd'].map((l) => [
                'mano ' + l,
                12,
                en(svg.querySelector(`.hemi-brazo-${l} .hemi-mano > g:last-child`), 0, 0),
              ]),
              ['pie', 9, en(svg.querySelector('.hemi-pie'), 0, 0)],
            ];
            q.forEach(([n, max, p], i) => {
              const paso = antes ? Math.hypot(p[0] - antes[i][2][0], p[1] - antes[i][2][1]) : 0;
              if (paso > max)
                fallas.push(`${animo}${molesto ? ' molesto' : ''}, ${parte}: ${n} ${paso.toFixed(1)}`);
            });
            antes = q;
          }
        }
    return [...new Set(fallas.map((f) => f.replace(/ [\d.]+$/, '')))];
  }, PARTES);
  expect(saltos).toEqual([]);
});
