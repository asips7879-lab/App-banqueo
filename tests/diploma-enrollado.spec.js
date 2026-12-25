// Diploma enrollado (premio de «Simulacro de fuego»): ilustración de Jorge. Hemi lo despliega y lo muestra.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, hemiEn } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'diplomaEnrollado';
const PUESTO = { owned: [ID], equip: [ID] };
const HERO = '.cuarto svg.mascot';
// Qué se ve: enrollado o abierto, cuánto mide el papel (en unidades de Hemi) y si lleva el sello y los destellos
const comoVa = (page, donde) =>
  page.locator(donde).evaluate((svg) => {
    const ve = (q) => {
      const e = svg.querySelector(q);
      return !!e?.getBoundingClientRect().width && getComputedStyle(e).opacity > 0.5;
    };
    const y = (q) => svg.querySelector(q)?.getScreenCTM()?.f || 0;
    return {
      enrollado: ve('.diploma-cerrado'),
      lazo: ve('.diploma-cerrado') && ve('.diploma-lazo'),
      abierto: ve('.diploma-abierto'),
      largo: Math.round((y('.diploma-rodillo') - y('.diploma-abierto')) / svg.getScreenCTM().d),
      sello: ve('.diploma-sello'),
      destellos: ve('.diploma-destellos'),
    };
  });

test('las imágenes existen y pesan poco', () => {
  let total = 0;
  for (const n of ['rollo', 'lazo', 'hoja', 'rodillo', 'sello'])
    total += fs.statSync(path.join(__dirname, '..', `img/accesorios/diploma-${n}.webp`)).size;
  expect(total).toBeLessThan(60 * 1024);
});

test('va enrollado en la mano izquierda y no tapa ojos, cejas ni burbujas', async ({ app, page }) => {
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

test('al abrir la app lo despliega, cae el sello y lo vuelve a enrollar', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await expect(page.locator(HERO)).toHaveClass(/anim-diploma/);
  const en = async (s) => {
    await hemiEn(page, HERO, s, 'diploma-');
    return comoVa(page, HERO);
  };
  const cerrado = { enrollado: true, lazo: true, abierto: false, sello: false, destellos: false };
  expect(await en(0.1)).toMatchObject(cerrado);
  expect(await en(1.6)).toMatchObject({ enrollado: true, lazo: false });
  const medio = await en(2.15);
  expect(medio).toMatchObject({ enrollado: false, abierto: true, sello: false });
  const abierto = await en(3.6);
  expect(abierto).toMatchObject({ enrollado: false, abierto: true, sello: true, destellos: true });
  expect(abierto.largo).toBeGreaterThan(medio.largo + 10); // el papel baja
  expect(await en(5.55)).toMatchObject(cerrado);
});

test('abierto no tapa la cara ni el cuerpo de Hemi', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  for (const s of [2.3, 3, 4]) {
    await hemiEn(page, HERO, s, 'diploma-');
    const [papel, ojo] = await page.locator(HERO).evaluate((svg) => {
      const e = svg.getScreenCTM().d;
      return [
        svg.querySelector('.diploma-rodillo').getBoundingClientRect().right / e,
        svg.querySelector('.hemi-ojos-fin, .hemi-ojos').getBoundingClientRect().left / e,
      ];
    });
    expect(ojo - papel, `${s} s`).toBeGreaterThan(8);
  }
});

test('con el escudo o el termómetro pasa a la derecha y no lo abre', async ({ app, page }) => {
  await app.abrir();
  for (const otro of ['escudoFerritina', 'termometroRacha', 'gorraTurnoManana']) {
    const [lado, mueve, gestos] = await page.evaluate(
      (equip) => {
        const d = document.createElement('div');
        d.innerHTML = hemi({ animo: 'feliz', equip, ctx: { despliega: true } });
        const donde = d
          .querySelector('[data-accesorio="diplomaEnrollado"]')
          .closest('.hemi-brazo-i, .hemi-brazo-d');
        return [
          donde.classList[0],
          d.firstChild.dataset.mueve,
          gestosInicio('feliz', equip, 0).map((g) => g.pose.anim),
        ];
      },
      [ID, otro],
    );
    const libre = otro === 'gorraTurnoManana';
    expect(lado, otro).toBe(libre ? 'hemi-brazo-i' : 'hemi-brazo-d');
    expect(mueve === 'diploma', otro).toBe(libre);
    expect(gestos.includes('anim-diploma'), otro).toBe(libre);
  }
});

// Termina un examen de n preguntas con esos aciertos y dice cómo quedó el Hemi de los resultados
const resultados = (page, n, aciertos, equip) =>
  page.evaluate(
    async ([n, aciertos, equip]) => {
      S.owned = [...new Set([...S.owned, ...equip])];
      S.equip = equip;
      const qs = Array.from({ length: n }, (_, i) => PREGUNTAS[i % PREGUNTAS.length]);
      startQuiz(qs, 'practica');
      Q.res = Q.list.map((q, i) => ({ q, sel: q.correcta, ok: i < aciertos, conf: 'seguro' }));
      finishQuiz();
      await new Promise((r) => setTimeout(r, 50));
      const svg = document.querySelector('.res-hemi svg');
      return [
        svg.dataset.mueve,
        svg.dataset.equip.split(' ').includes('diplomaEnrollado'),
        svg.classList.contains('anim-solapa'),
      ];
    },
    [n, aciertos, equip],
  );

test('en los resultados lo despliega una vez con 14 o más', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  expect((await resultados(page, 20, 13, [ID]))[0]).not.toBe('diploma');
  expect((await resultados(page, 20, 20, [ID]))[0]).toBe('diploma');
  await expect(page.locator('.res-hemi svg')).toHaveAttribute('data-piernas', 'quieto');
  expect((await resultados(page, 20, 14, [ID]))[0]).toBe('diploma');
  await expect(page.locator('.res-hemi svg')).not.toHaveAttribute('data-mueve', 'diploma', { timeout: 9000 });
  expect((await comoVa(page, '.res-hemi svg')).enrollado).toBe(true);
});

test('en los resultados, con el terno y 17 o más sale solo el gesto del terno; con las botas, el charco', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: PUESTO });
  const TERNO = 'ternoSustentacion';
  const [mueve, lleva, solapa] = await resultados(page, 20, 20, [ID, TERNO]);
  expect([mueve === 'diploma', lleva, solapa]).toEqual([false, false, true]);
  expect(await page.evaluate(() => S.equip)).toContain(ID); // sigue puesto
  expect(await resultados(page, 20, 15, [ID, TERNO])).toEqual(['diploma', true, false]);
  expect((await resultados(page, 40, 40, [ID, 'botasJebe']))[0]).not.toBe('diploma');
});

test('con reducir movimiento lo lleva enrollado y quieto', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  const cerrado = { enrollado: true, lazo: true, abierto: false, destellos: false };
  expect(await comoVa(page, HERO)).toMatchObject(cerrado);
  await app.abrir({ vista: 'tienda', estado: { ...PUESTO, abiertos: [ID] } });
  const t = `[data-item="${ID}"] svg.mascot`;
  await page.locator(t).scrollIntoViewIfNeeded();
  expect(await comoVa(page, t)).toMatchObject(cerrado);
});
