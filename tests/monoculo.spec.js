// Monóculo del diagnóstico diferencial: ilustración de Jorge; en preguntas largas el ojo se agranda detrás del cristal.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'monoculoDiagnosticoDiferencial';
const con = { owned: [ID], equip: [ID] };
// Empieza un examen cuya primera pregunta tiene `n` palabras
const preguntaDe = (page, n) =>
  page.evaluate((n) => {
    const q = { ...PREGUNTAS[0], enunciado: Array(n).fill('dolor').join(' ') };
    startQuiz([q, PREGUNTAS[1]], 'practica');
  }, n);
const grande = (page) => page.locator('.mini-hemi .monoculo-ojo');
// Deja las animaciones de css del segundo t, sin esperar al reloj
const enSegundo = (page, sel, t) =>
  page.evaluate(
    ([sel, t]) => {
      const svg = document.querySelector(sel);
      svg.getAnimations({ subtree: true }).forEach((a) => {
        a.pause();
        a.currentTime = t * 1000;
      });
      const ancho = (c) => svg.querySelector(c).getBoundingClientRect().width;
      const ve = (c) => +getComputedStyle(svg.querySelector(c)).opacity;
      return {
        ojo: ve('.monoculo-ojo'),
        pupila: ancho('.monoculo-pupila') / ancho('.hemi-pupila:last-child'),
        ceja: ve('.monoculo-ceja'),
        suya: ve('.hemi-ceja-d'),
      };
    },
    [sel, t],
  );

test('las imágenes del monóculo existen y pesan poco', () => {
  for (const n of ['monoculo', 'monoculo-cadena'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('el ojo se agranda desde 40 palabras y vuelve a su tamaño al responder', async ({ app, page }) => {
  await app.abrir({ estado: con });
  await preguntaDe(page, 39);
  await expect(page.locator('.mini-hemi [data-accesorio="' + ID + '"]')).toHaveCount(1);
  await expect(grande(page)).toHaveCount(0);
  await preguntaDe(page, 40);
  await expect(grande(page)).toBeVisible();
  await page.locator('.opt').first().click();
  await expect(grande(page)).toBeVisible();
  await page.locator('#ok').click();
  await expect(page.locator('#fb .fb-hemi')).toHaveCount(1);
  await expect(grande(page)).toBeHidden();
  expect(
    await page.evaluate(() => getComputedStyle(document.querySelector('.mini-hemi .hemi-ceja-d')).opacity),
  ).toBe('1');
});

test('crece de golpe con la ceja, se queda grande y no vuelve a crecer al redibujar la pregunta', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con });
  await preguntaDe(page, 45);
  const sel = '.mini-hemi svg.mascot';
  // el css descuenta lo que la pregunta lleva en pantalla: se mide como recién salida
  await page.evaluate((s) => document.querySelector(s).style.setProperty('--lleva', '0s'), sel);
  const antes = await enSegundo(page, sel, 0.3),
    despues = await enSegundo(page, sel, 2);
  expect(antes.ojo).toBe(0);
  expect(antes.suya).toBe(1);
  expect(despues.ojo).toBe(1);
  expect(despues.pupila).toBeGreaterThan(1.8);
  expect([despues.ceja, despues.suya]).toEqual([1, 0]);
  // con 30 s en pantalla ya sale grande
  const luego = await page.evaluate((id) => {
    const d = document.querySelector('.mini-hemi');
    d.innerHTML = hemi({ animo: 'pensando', cls: 'vivo', equip: [id], ctx: { larga: true, pregunta: 30 } });
    return +getComputedStyle(d.querySelector('.monoculo-ojo')).opacity;
  }, ID);
  expect(luego).toBe(1);
});

test('el ojo grande parpadea a la vez que el otro', async ({ app, page }) => {
  await app.abrir({ estado: con });
  await preguntaDe(page, 45);
  const altos = await page.evaluate(() => {
    const svg = document.querySelector('.mini-hemi svg.mascot');
    svg.getAnimations({ subtree: true }).forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });
    const ps = [...svg.querySelectorAll('.hemi-parpado')],
      sy = (e) => new DOMMatrix(getComputedStyle(e).transform).d;
    let cierra = 0;
    for (let t = 0; t < 5200; t += 40) {
      svg.getAnimations({ subtree: true }).forEach((a) => (a.currentTime = t));
      const ys = ps.map(sy);
      if (new Set(ys.map((y) => y.toFixed(2))).size > 1) return 'distintos';
      cierra = Math.max(cierra, ys[0]);
    }
    return [ps.length, cierra > 0.9];
  });
  expect(altos).toEqual([3, true]);
});

test('dormido, celebrando, indignado o con la cara de mewing, el ojo queda como está', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const hay = (op) => /monoculo-ojo/.test(hemi({ equip: [id], ctx: { larga: true }, ...op }));
    return [
      hay({ animo: 'pensando' }),
      hay({ animo: 'dormido' }),
      hay({ animo: 'celebrando' }),
      hay({ animo: 'pensando', indignado: true }),
      hay({ animo: 'pensando', equip: [id, 'caraMewing'] }),
      hay({ animo: 'pensando', ctx: {} }),
      hay({ animo: 'pensando', equip: [] }),
    ];
  }, ID);
  expect(r).toEqual([true, false, false, false, false, false, false]);
});

test('en la tienda el ojo crece y vuelve a su tamaño en cada vuelta', async ({ app, page }) => {
  await app.abrir();
  await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.body.innerHTML = `<div class="x">${hemi({ animo: pose.animo, pose, equip: [id], cls: `vivo tienda ${pose.anim}` })}</div>`;
  }, ID);
  const dur = await page.evaluate(() => armarHemi(document.querySelector('.x svg')).part.dur);
  expect(dur).toBe(5);
  const vistas = [];
  for (const t of [0.2, 2.5, 4.9, 7.5]) vistas.push((await enSegundo(page, '.x svg', t)).ojo);
  expect(vistas).toEqual([0, 1, 0, 1]);
});

test('la cadena cuelga de la argolla y se mece cuando Hemi se mueve', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    document.body.innerHTML = `<div style="width:240px">${hemi({ animo: 'sonriente', equip: [id] })}</div>`;
    const svg = document.querySelector('div svg'),
      h = armarHemi(svg),
      g = svg.querySelector('.monoculo-cadena'),
      giros = [];
    for (let t = 0; t < h.part.dur; t += 0.04) {
      moverHemi(h, t);
      giros.push(+g.getAttribute('transform').match(/rotate\((-?[\d.]+)/)[1]);
    }
    const salto = Math.max(...giros.slice(1).map((v, i) => Math.abs(v - giros[i])));
    return { rango: Math.max(...giros) - Math.min(...giros), tope: Math.max(...giros.map(Math.abs)), salto };
  }, ID);
  expect(r.rango).toBeGreaterThan(6);
  expect(r.tope).toBeLessThanOrEqual(13);
  expect(r.salto).toBeLessThan(6);
});

test('con movimiento reducido, en una pregunta larga el ojo sale grande y quieto', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: con });
  await preguntaDe(page, 45);
  await expect(grande(page)).toBeVisible();
  const r = await page.evaluate(() => {
    const svg = document.querySelector('.mini-hemi svg.mascot');
    const ve = (c) => getComputedStyle(svg.querySelector(c)).opacity;
    return [
      ve('.monoculo-ojo'),
      ve('.monoculo-ceja'),
      ve('.hemi-ceja-d'),
      ve('.monoculo-brillo'),
      svg.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
    ];
  });
  expect(r).toEqual(['1', '1', '0', '0', 0]);
});
