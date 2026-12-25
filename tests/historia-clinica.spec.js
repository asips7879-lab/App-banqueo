// Historia clínica de tu racha: ilustración de Jorge con la nota del último examen y los días de racha.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'historiaClinicaTuRacha';
const PUESTO = { owned: [ID], equip: [ID] };
const examen = (id, ts, nota) => ({
  id,
  ts,
  nota,
  fecha: '2026-12-20',
  ids: [],
  modo: 'practica',
  total: 20,
});
// Lo que se lee en el tablero del Hemi que esté dentro de `donde`
const tablero = (page, donde = '.cuarto') =>
  page.locator(`${donde} [data-accesorio="${ID}"]`).evaluate((g) => ({
    textos: [...g.querySelectorAll('text')].map((t) => t.textContent),
    sello: !!g.querySelector('.historia-sello'),
    escribe: !!g.querySelector('.historia-escribe'),
  }));
// Termina de verdad un examen de `n` preguntas del banco con esos aciertos
const terminar = (page, aciertos, { mode = 'practica', n = 20 } = {}) =>
  page.evaluate(
    ([aciertos, mode, n]) => {
      const list = Array.from({ length: n }, (_, i) => PREGUNTAS[i % PREGUNTAS.length]);
      Q = {
        mode,
        list,
        res: list.map((q, i) => ({ q, ok: i < aciertos, elegida: q.r, seguro: false })),
        i: 0,
      };
      cerrarExamen();
      renderResults();
    },
    [aciertos, mode, n],
  );
const animaciones = (page, donde) =>
  page.locator(`${donde} [data-accesorio="${ID}"]`).evaluate((g) =>
    g
      .getAnimations({ subtree: true })
      .filter((a) => a.animationName.startsWith('historia-'))
      .map((a) => a.effect.getTiming().iterations),
  );

test('las imágenes existen y pesan poco', () => {
  for (const n of ['tablero', 'sello', 'lapicero', 'brillos'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/historia-${n}.webp`)).size, n).toBeLessThan(
      60 * 1024,
    );
});

test('muestra la nota del examen más reciente, los días de racha y el sello desde 11', async ({
  app,
  page,
}) => {
  const ver = async (bancos, racha) => {
    await app.abrir({ estado: { ...PUESTO, bancos } });
    await page.evaluate((racha) => {
      S.streak = racha;
      S.lastDay = today();
    }, racha);
    await app.ir('ajustes');
    await app.ir('inicio');
    return tablero(page);
  };
  // el más reciente es por hora, no por orden: un banco repetido se queda en su sitio de la lista
  expect(await ver([examen('b1', 100, 9), examen('b2', 300, 16.5), examen('b3', 200, 20)], 12)).toEqual({
    textos: ['16.5', '12 días'],
    sello: true,
    escribe: false,
  });
  expect(await ver([examen('b1', 1, 11)], 1)).toEqual({
    textos: ['11', '1 día'],
    sello: true,
    escribe: false,
  });
  expect(await ver([examen('b1', 1, 10.9)], 0)).toEqual({
    textos: ['10.9', '0 días'],
    sello: false,
    escribe: false,
  });
  expect(await ver([], 3)).toEqual({ textos: ['—', '3 días'], sello: false, escribe: false });
});

test('una nota que no es un número no entra al dibujo', async ({ app, page }) => {
  await app.abrir({ estado: { ...PUESTO, bancos: [examen('b1', 1, '<b id="x">20</b>')] } });
  expect(await tablero(page)).toMatchObject({ textos: ['—', expect.any(String)], sello: false });
  await expect(page.locator('#x')).toHaveCount(0);
});

test('al terminar un examen se escribe la nota una vez y queda el sello', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await terminar(page, 16);
  expect(await tablero(page, '.res-hemi')).toMatchObject({ textos: ['16', expect.any(String)], sello: true });
  expect(await animaciones(page, '.res-hemi')).toEqual([1, 1, 1, 1]); // lapicero, tapa, sello y brillos
  await expect.poll(() => animaciones(page, '.res-hemi'), { timeout: 9000 }).toEqual([]);
  const res = page.locator('.res-hemi');
  await expect(res.locator('.historia-lapicero')).toHaveCSS('opacity', '0');
  await expect(res.locator('.historia-brillos')).toHaveCSS('opacity', '0');
  await expect(res.locator('.historia-tapa')).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
  await app.ir('ajustes');
  await app.ir('inicio');
  expect(await tablero(page)).toMatchObject({ sello: true, escribe: false });
});

test('si desaprueba se escribe la nota, sin sello ni brillos', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await terminar(page, 8);
  expect(await tablero(page, '.res-hemi')).toMatchObject({
    textos: ['8', expect.any(String)],
    sello: false,
    escribe: true,
  });
  await expect(page.locator('.res-hemi .historia-brillos')).toHaveCount(0);
});

test('el repaso no cambia la nota ni la escribe', async ({ app, page }) => {
  await app.abrir({ estado: { ...PUESTO, bancos: [examen('b1', 1, 14)] } });
  await terminar(page, 2, { mode: 'repaso', n: 10 });
  expect(await tablero(page, '.res-hemi')).toMatchObject({
    textos: ['14', expect.any(String)],
    sello: true,
    escribe: false,
  });
});

test('va en la mano izquierda; con el escudo o el termómetro, en la derecha y sin brillos', async ({
  app,
  page,
}) => {
  await app.abrir();
  const lado = (otro) =>
    page.evaluate(
      ([ID, otro]) => {
        document.body.innerHTML = hemi({
          animo: 'feliz',
          equip: [ID, ...otro],
          ctx: { nota: 18, escribe: true },
        });
        const g = document.querySelector(`[data-accesorio="${ID}"]`);
        return [!!g.closest('.hemi-brazo-d'), !!g.querySelector('.historia-brillos')];
      },
      [ID, otro],
    );
  expect(await lado([])).toEqual([false, true]);
  expect(await lado(['escudoFerritina'])).toEqual([true, false]);
  expect(await lado(['termometroRacha'])).toEqual([true, false]);
});

test('la secuencia no tapa ojos, cejas, mochila ni burbujas', async ({ app, page }) => {
  await app.abrir();
  const [con, sin] = await page.evaluate((ID) => {
    const base = { animo: 'feliz' };
    return [
      hemi({ ...base, equip: [ID], ctx: { nota: 18, escribe: true } }).replaceAll(' opacity="0"', ''),
      hemi(base),
    ];
  }, ID);
  expect(await tapadosPx(page, con, sin)).toEqual([]);
});

test('con reducir movimiento la nota y el sello ya están puestos', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: PUESTO });
  await terminar(page, 20);
  expect(await animaciones(page, '.res-hemi')).toEqual([]);
  const res = page.locator('.res-hemi');
  await expect(res.locator('.historia-lapicero')).toHaveCSS('opacity', '0');
  await expect(res.locator('.historia-sello')).toHaveCSS('opacity', '1');
  await expect(res.locator('.historia-tapa')).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
});

test('en la tienda se compra desde el nivel 8, con un ejemplo que se repite', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 187, xp: 10750, bancos: [examen('b1', 1, 5)] } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('svg.mascot')).toHaveClass(/vivo/);
  expect(await tablero(page, `[data-item="${ID}"]`)).toEqual({
    textos: ['18', '7 días'],
    sello: true,
    escribe: true,
  });
  expect(await animaciones(page, `[data-item="${ID}"]`)).toEqual([Infinity, Infinity, Infinity, Infinity]);
  await expect(t.locator('.hace')).toContainText(
    'Tablero con la nota de tu último examen y tus días de racha. Si apruebas, lleva sello.',
  );
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
