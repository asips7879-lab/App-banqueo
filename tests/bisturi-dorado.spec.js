// Bisturí dorado (premio de «Mano de cirujano»): ilustración de Jorge. Hemi lo gira entre los dedos y lo levanta.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, hemiEn } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'bisturiDorado';
const PUESTO = { owned: [ID], equip: [ID] };
const HERO = '.cuarto svg.mascot';
// Hacia dónde apunta la hoja (0: arriba), a qué altura va la mano y si se ven los destellos
const comoVa = (page, donde) =>
  page.locator(donde).evaluate((svg) => {
    const m = svg.getScreenCTM().inverse().multiply(svg.querySelector('.bisturi-gira').getScreenCTM());
    const e = svg.querySelector('.bisturi-destellos');
    return {
      giro: Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI),
      alto: Math.round(m.f),
      brilla: !!e && getComputedStyle(e).opacity > 0.5,
    };
  });

test('la imagen existe y pesa poco', () => {
  expect(fs.statSync(path.join(__dirname, '..', 'img/accesorios/bisturi.webp')).size).toBeLessThan(40 * 1024);
});

test('va en la mano izquierda y no tapa ojos, cejas ni burbujas', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['sonriente', 'enojado', 'triste', 'pensando', 'celebrando']) {
    const [puesto, sin, lado] = await page.evaluate(
      ([id, animo]) => {
        const [a, b] = [[id], []].map((equip) => hemi({ animo, equip, mochila: true }));
        const d = document.createElement('div');
        d.innerHTML = a;
        return [a, b, !!d.querySelector(`.hemi-brazo-i [data-accesorio="${id}"]`)];
      },
      [ID, animo],
    );
    expect(lado, animo).toBe(true);
    expect(await tapadosPx(page, puesto, sin), animo).toEqual([]);
  }
});

test('al abrir la app lo gira, lo levanta con destellos y vuelve a su pose', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await expect(page.locator(HERO)).toHaveClass(/anim-bisturi/);
  const en = async (s) => {
    await hemiEn(page, HERO, s, 'bisturi-');
    return comoVa(page, HERO);
  };
  const quieto = await en(0.1);
  expect(Math.abs(quieto.giro)).toBeLessThan(15);
  expect(quieto.brilla).toBe(false);
  const giros = [];
  for (const s of [1.1, 1.25, 1.4, 1.55, 1.7]) giros.push((await en(s)).giro);
  expect(giros.some((g) => Math.abs(g) > 90)).toBe(true); // da la vuelta
  const alto = await en(2.8);
  expect(Math.abs(alto.giro)).toBeLessThan(20); // la hoja, arriba
  expect(alto.alto).toBeLessThan(quieto.alto - 30);
  expect(alto.brilla).toBe(true);
});

test('con el escudo o el termómetro pasa a la derecha y no hace el gesto', async ({ app, page }) => {
  await app.abrir();
  for (const otro of ['escudoFerritina', 'termometroRacha', 'pulserasHierro']) {
    const [lado, gestos] = await page.evaluate(
      (equip) => {
        const d = document.createElement('div');
        d.innerHTML = hemi({ animo: 'feliz', equip, saca: true });
        const donde = d
          .querySelector('[data-accesorio="bisturiDorado"]')
          .closest('.hemi-brazo-i, .hemi-brazo-d');
        return [donde.classList[0], gestosInicio('feliz', equip, 0).map((g) => g.pose.anim)];
      },
      [ID, otro],
    );
    const libre = otro === 'pulserasHierro';
    expect(lado, otro).toBe(libre ? 'hemi-brazo-i' : 'hemi-brazo-d');
    expect(gestos.includes('anim-bisturi'), otro).toBe(libre);
  }
});

test('al acertar una Difícil o Muy difícil lo gira una vez; en las demás, no', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const responde = (dificultad, acierta) =>
    page.evaluate(
      async ([dificultad, acierta]) => {
        const q = { ...PREGUNTAS[0], dificultad };
        startQuiz([q], 'practica');
        const l = [...document.querySelectorAll('.opt')].find(
          (b) => (b.dataset.l === Q.list[0].correcta) === acierta,
        );
        l.click();
        document.querySelector('#ok').click();
        return document.querySelector('.fb-hemi svg').dataset.mueve;
      },
      [dificultad, acierta],
    );
  expect(await responde('Difícil', true)).toBe('bisturi');
  expect(await responde('Muy difícil', true)).toBe('bisturi');
  expect(await responde('Muy difícil', false)).not.toBe('bisturi');
  expect(await responde('Media', true)).not.toBe('bisturi');
  expect(await responde('Difícil', true)).toBe('bisturi');
  await expect(page.locator('.fb-hemi svg')).toHaveAttribute('data-mueve', 'feliz', { timeout: 7000 });
  // al volver a Banquear, la respuesta ya vista no repite el giro
  await page.evaluate(() => route());
  await expect(page.locator('.fb-hemi svg')).toHaveAttribute('data-mueve', 'feliz');
});

test('con reducir movimiento lo lleva quieto y sin destellos', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  const r = await comoVa(page, HERO);
  expect(Math.abs(r.giro)).toBeLessThan(15);
  expect(r.brilla).toBe(false);
  await app.abrir({ vista: 'tienda', estado: { ...PUESTO, abiertos: [ID] } });
  const t = `[data-item="${ID}"] svg.mascot`;
  await page.locator(t).scrollIntoViewIfNeeded();
  expect((await comoVa(page, t)).brilla).toBe(false);
});
