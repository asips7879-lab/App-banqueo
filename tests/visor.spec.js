// Escudo anti-preguntas trampa: ilustración de Jorge; al fallar una pregunta, una X rebota en el visor.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { fotos, enPixeles } = require('./pixeles');

const ID = 'escudoAntiPreguntasTrampa';
const con = (...ids) => ({ owned: [ID, ...ids], equip: [ID, ...ids] });
// Responde bien o mal la primera pregunta de un examen
async function responder(page, bien, modo = 'practica') {
  await page.evaluate((m) => startQuiz(PREGUNTAS.slice(0, 2), m), modo);
  await expect(page.locator('.opt.ok, .opt.bad')).toHaveCount(0);
  const letra = await page.evaluate((bien) => {
    const { opciones, correcta } = Q.list[0];
    return bien ? correcta : Object.keys(opciones).find((l) => l !== correcta);
  }, bien);
  await page.locator(`.opt[data-l="${letra}"]`).click();
  await page.locator('#ok').click();
}
// Qué se ve en el segundo t de la escena, sin esperar al reloj del css
const enSegundo = (page, sel, t) =>
  page.evaluate(
    ([sel, t]) => {
      const svg = document.querySelector(`${sel} svg.mascot`);
      svg.getAnimations({ subtree: true }).forEach((a) => {
        a.pause();
        a.currentTime = t * 1000;
      });
      const ve = (c) => {
        const e = svg.querySelector(c);
        return !!e && +getComputedStyle(e).opacity > 0.5;
      };
      return {
        equis: ve('.visor-equis'),
        choque: ve('.visor-choque'),
        cara: ['.hemi-ojos', '.hemi-boca', '.hemi-ojos-fin', '.hemi-boca-fin'].map(ve).map(Number).join(''),
      };
    },
    [sel, t],
  );
const SERIO = '1100',
  TRANQUILO = '0011';

test('las imágenes del visor existen y pesan poco', () => {
  for (const n of ['visor', 'visor-equis', 'visor-choque'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('al fallar, la X llega, choca y se va; Hemi queda tranquilo', async ({ app, page }) => {
  await app.abrir({ estado: con() });
  await responder(page, false);
  await expect(page.locator('.fb-hemi svg')).toHaveAttribute('data-mueve', 'visor');
  const en = (t) => enSegundo(page, '.fb-hemi', t);
  expect(await en(0.1)).toEqual({ equis: false, choque: false, cara: SERIO });
  expect(await en(0.7)).toEqual({ equis: true, choque: false, cara: SERIO });
  expect(await en(1)).toEqual({ equis: true, choque: true, cara: TRANQUILO });
  expect(await en(2.5)).toEqual({ equis: false, choque: false, cara: TRANQUILO });
});

test('es una sola vez: al acabar sigue tranquilo y sin X', async ({ app, page }) => {
  await app.abrir({ estado: con() });
  await responder(page, false);
  const svg = page.locator('.fb-hemi svg');
  await expect(svg).toHaveAttribute('data-mueve', 'visor');
  await expect(svg).toHaveAttribute('data-mueve', 'serio', { timeout: 6000 });
  const r = await svg.evaluate((e) =>
    ['.visor-equis', '.visor-choque', '.hemi-ojos', '.hemi-ojos-fin'].map(
      (c) => +getComputedStyle(e.querySelector(c)).opacity,
    ),
  );
  expect(r).toEqual([0, 0, 0, 1]);
});

test('no rebota si acierta, sin el visor, en el simulacro ni al volver a la pregunta', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con() });
  const hay = () => page.locator('.visor-equis').count();
  await responder(page, true);
  expect(await page.locator('.fb-hemi [data-accesorio="' + ID + '"]').count()).toBe(1);
  expect(await hay()).toBe(0);
  await responder(page, false, 'simulacro');
  expect(await hay()).toBe(0);
  await responder(page, false);
  expect(await hay()).toBe(1);
  await page.evaluate(() => route()); // se fue a otra pantalla y volvió
  await expect(page.locator('.fb-hemi svg')).toBeVisible();
  expect(await hay()).toBe(0);
  await page.evaluate(() => (S.equip = []));
  await responder(page, false);
  expect(await hay()).toBe(0);
});

test('con los lentes de profesor y una fácil, también rebota; los lentes van detrás del visor', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con('lentesProfesorAnatomia') });
  await page.evaluate(() => PREGUNTAS.slice(0, 2).forEach((q) => (q.dificultad = 'Fácil')));
  await responder(page, false);
  expect(await page.locator('.fb-hemi .visor-equis').count()).toBe(1);
  const detras = await page.evaluate((id) => {
    const [visor, lentes] = [id, 'lentesProfesorAnatomia'].map((x) =>
      document.querySelectorAll(`.fb-hemi [data-accesorio="${x}"]`),
    );
    return [
      visor.length,
      lentes.length,
      !!(lentes[0].compareDocumentPosition(visor[0]) & Node.DOCUMENT_POSITION_FOLLOWING),
    ];
  }, ID);
  expect(detras).toEqual([1, 1, true]);
});

test('con la cara de mewing la X rebota y su cara no cambia', async ({ app, page }) => {
  await app.abrir({ estado: con('caraMewing') });
  await responder(page, false);
  const r = await page.evaluate(() => {
    const svg = document.querySelector('.fb-hemi svg');
    return ['.visor-equis', '.hemi-ojos-fin', '.hemi-boca-fin'].map((c) => svg.querySelectorAll(c).length);
  });
  expect(r).toEqual([1, 0, 0]);
});

test('en la tienda se repite; con movimiento reducido queda quieto en el choque', async ({ app, page }) => {
  await app.abrir();
  const pinta = () =>
    page.evaluate((id) => {
      const pose = POSE_TIENDA[id];
      document.querySelector('#view').innerHTML = hemi({
        animo: pose.animo,
        equip: [id],
        pose,
        cls: 'vivo tienda',
      });
      return getComputedStyle(document.querySelector('.visor-equis')).animationIterationCount;
    }, ID);
  expect(await pinta()).toBe('infinite');
  expect(await enSegundo(page, '#view', 3.7)).toEqual({ equis: true, choque: false, cara: SERIO });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pinta();
  expect(await enSegundo(page, '#view', 0)).toEqual({ equis: true, choque: true, cara: TRANQUILO });
});

// El color del cuerpo indica la salud: la lámina lo aclara apenas
test('a través del visor se reconoce el color de Hemi', async ({ app, page }) => {
  await app.abrir();
  const [con_, sin, saludes] = await page.evaluate((id) => {
    const saludes = Object.keys(PIEL);
    return [
      saludes.map((salud) => hemi({ salud, animo: 'sonriente', equip: [id] })),
      saludes.map((salud) => hemi({ salud, animo: 'sonriente' })),
      saludes,
    ];
  }, ID);
  const pngs = await fotos(page, [...con_, ...sin]);
  const colores = await enPixeles(
    page,
    pngs,
    (fs) =>
      fs.map((f) => {
        const e = f.width / 240,
          i = (Math.round(80 * e) * f.width + Math.round(121 * e)) * 4; // entre los ojos
        return [...f.data.slice(i, i + 3)];
      }),
    null,
  );
  const n = saludes.length;
  for (let i = 0; i < n; i++)
    for (const canal of [0, 1, 2])
      expect(Math.abs(colores[i][canal] - colores[n + i][canal]), saludes[i]).toBeLessThan(30);
});
