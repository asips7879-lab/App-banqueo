// Lentes de profesor de anatomía: ilustración de Jorge; Hemi mira por encima del marco si fallas una fácil.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'lentesProfesorAnatomia';
const Q = (n, dificultad) => ({
  id: `lp${n}`,
  curso: 'Anatomía',
  tema: 'Prueba',
  dificultad,
  enunciado: `Pregunta ${n}`,
  opciones: { A: 'uno', B: 'dos', C: 'tres', D: 'cuatro' },
  correcta: 'A',
  explicacion: 'Porque sí.',
});
// Hemi con los lentes; con `ms`, la animación queda quieta en ese momento. Devuelve dónde está el marco, en unidades.
const montar = (page, op, ms) =>
  page.evaluate(
    ([id, op, ms]) => {
      document.body.innerHTML = `<div style="width:240px;margin:80px">${hemi({ equip: [id], cls: 'vivo', ...op })}</div>`;
      const svg = document.querySelector('svg');
      const g = svg.querySelector(`[data-accesorio="${id}"]`);
      const a = [
        ...g.getAnimations({ subtree: true }),
        ...(svg.querySelector('.hemi-cejas')?.getAnimations({ subtree: true }) || []),
      ];
      for (const x of a.filter((x) => /^lentes-/.test(x.animationName))) {
        x.pause();
        x.currentTime = ms;
      }
      const alto = (e) => new DOMMatrix(getComputedStyle(e).transform).f;
      const ceja = svg.querySelector('.lentes-ceja');
      return {
        marco:
          Math.round(
            (+g.querySelector('image').getAttribute('y') + alto(g.querySelector('.lentes-resbala'))) * 10,
          ) / 10,
        ceja: ceja && Math.round(alto(ceja) * 10) / 10,
      };
    },
    [ID, op, ms],
  );
// Responde la pregunta y devuelve los ojos y la boca de la Hemi que reacciona
const responder = async (page, app, q, letra, equip = [ID]) => {
  await app.abrir({ estado: { xp: 10750, owned: equip, equip } });
  return page.evaluate(
    ([q, letra]) => {
      Q = { list: [q], i: 0, mode: 'practica', res: [], start: Date.now(), desde: Date.now() };
      renderQuiz();
      Q.sel = letra;
      Q.conf = 'dudo';
      Q.res.push({ q, sel: letra, ok: letra === q.correcta, conf: 'dudo' });
      mostrarRespuesta();
      return !!document.querySelector('.fb-hemi .lentes-ceja');
    },
    [q, letra],
  );
};

test('la imagen de los lentes existe y pesa poco', () => {
  expect(fs.statSync(path.join(__dirname, '..', 'img/accesorios/lentes-profesor.webp')).size).toBeLessThan(
    30 * 1024,
  );
});

test('el marco deja libres las pupilas: con los ojos a medio cerrar baja un poco', async ({ app, page }) => {
  await app.abrir();
  const normal = await montar(page, { animo: 'sonriente' }, 0);
  expect(normal.ceja).toBeNull();
  for (const animo of ['feliz', 'pensando', 'euforico', 'celebrando'])
    expect(await montar(page, { animo }, 0), animo).toEqual(normal);
  const serio = await montar(page, { animo: 'serio' }, 0);
  expect(serio.marco).toBeGreaterThan(normal.marco + 3);
  expect((await montar(page, { animo: 'cansado' }, 0)).marco).toBeGreaterThan(serio.marco);
});

test('con sospecha los lentes resbalan, sube la ceja y así se quedan', async ({ app, page }) => {
  await app.abrir();
  const { marco } = await montar(page, { animo: 'sonriente' }, 0);
  const pose = { ojos: 'sospecha' };
  const antes = await montar(page, { animo: 'serio', pose }, 0);
  const fin = await montar(page, { animo: 'serio', pose }, 1e5);
  expect(antes.marco).toBeCloseTo(marco, 1);
  expect(fin.marco).toBeCloseTo(marco + 6.5, 1);
  expect(antes.ceja).toBeGreaterThan(3);
  expect(fin.ceja).toBe(0);
});

test('con reducir movimiento aparece ya mirando por encima', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const { marco } = await montar(page, { animo: 'sonriente' }, 0);
  const r = await montar(page, { animo: 'serio', pose: { ojos: 'sospecha' } }, 0);
  expect(r.marco).toBeCloseTo(marco + 6.5, 1);
  expect(r.ceja).toBe(0);
});

test('sospecha solo si fallas una pregunta fácil con los lentes puestos', async ({ app, page }) => {
  expect(await responder(page, app, Q(1, 'Fácil'), 'B')).toBe(true);
  expect(await responder(page, app, Q(2, 'Fácil'), 'A')).toBe(false);
  expect(await responder(page, app, Q(3, 'Media'), 'B')).toBe(false);
  expect(await responder(page, app, Q(4, 'Muy difícil'), 'B')).toBe(false);
  expect(await responder(page, app, Q(5, 'Fácil'), 'B', [])).toBe(false);
});

test('en la tienda se compra desde el nivel 8 y mira con sospecha sin parar', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 187, xp: 10750 } });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      t.evaluate((e) =>
        e
          .getAnimations({ subtree: true })
          .filter((a) => /^lentes-/.test(a.animationName))
          .map((a) => a.effect.getTiming().iterations),
      ),
    )
    .toEqual([Infinity, Infinity]);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
