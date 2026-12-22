// Linterna de guardia nocturna: ilustración de Jorge; de 7 p. m. a 6 a. m. se enciende y proyecta un haz.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'linternaGuardiaNocturna';
// Qué cuadros de la linterna se ven en Hemi; con `ms`, sus animaciones quedan quietas en ese momento
const cuadros = (page, donde, ms = 0) =>
  page.evaluate(
    ([id, donde, ms]) => {
      const g = document.querySelector(`${donde} [data-accesorio="${id}"]`);
      for (const a of g.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = ms;
      }
      return [...g.querySelectorAll('[data-cuadro]')]
        .filter((e) => getComputedStyle(e).opacity === '1')
        .map((e) => e.dataset.cuadro);
    },
    [ID, donde, ms],
  );
const montar = (page, ctx) =>
  page.evaluate(
    ([id, ctx]) => {
      document.body.innerHTML = `<div id="h" style="width:240px;margin:80px">${hemi({ animo: 'feliz', equip: [id], ctx, cls: 'vivo' })}</div>`;
      return {
        haz: document.querySelectorAll('.guardia-haz').length,
        noche: document.querySelectorAll('.guardia-noche').length,
        prende: document.querySelectorAll('.guardia-enciende').length,
      };
    },
    [ID, ctx],
  );

test('las imágenes de la linterna existen y pesan poco', () => {
  for (const n of ['apagada', 'parpadeo', 'prende', 'encendida', 'haz', 'polilla', 'noche'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/guardia-${n}.webp`)).size, n).toBeLessThan(
      50 * 1024,
    );
});

test('encendida de 7 p. m. a 6 a. m. y apagada el resto del día', async ({ app, page }) => {
  await app.abrir();
  for (let hora = 0; hora < 24; hora++) {
    const luz = hora >= 19 || hora < 6;
    const r = await montar(page, { hora });
    expect(r, `${hora} h`).toEqual({ haz: +luz, noche: +luz, prende: +luz });
    expect(await cuadros(page, '#h', 5000), `${hora} h`).toEqual([luz ? 'encendida' : 'apagada']);
  }
  await montar(page, {});
  expect(await cuadros(page, '#h')).toEqual(['apagada']);
});

test('al encenderse parpadea dos veces, prende y se queda encendida', async ({ app, page }) => {
  await app.abrir();
  await montar(page, { hora: 22 });
  const vistos = [];
  for (let ms = 0; ms < 5000; ms += 50) {
    const v = await cuadros(page, '#h', ms);
    expect(v, `${ms} ms`).toHaveLength(1);
    if (vistos.at(-1) !== v[0]) vistos.push(v[0]);
  }
  expect(vistos).toEqual(['apagada', 'parpadeo', 'apagada', 'parpadeo', 'prende', 'encendida']);
});

test('con reducir movimiento aparece ya encendida', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  await montar(page, { hora: 22 });
  expect(await cuadros(page, '#h')).toEqual(['encendida']);
});

test('encendida no tapa ojos, cejas ni mochila', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['sonriente', 'enojado', 'triste', 'pensando', 'cansado']) {
    const [con, sin] = await page.evaluate(
      ([id, animo]) =>
        [[id], []].map((equip) => hemi({ animo, equip, mochila: true, ctx: { hora: 22, examen: true } })),
      [ID, animo],
    );
    expect(await tapadosPx(page, con, sin), animo).toEqual([]);
  }
});

test('de noche alumbra en Inicio; en las preguntas ya está encendida, sin parpadear', async ({
  app,
  page,
}) => {
  await app.abrir();
  await page.evaluate((id) => {
    Date.prototype.getHours = () => 23;
    S.owned.push(id);
    S.equip = [id];
    route();
  }, ID);
  await expect(page.locator('#view .guardia-enciende')).toHaveCount(1);
  await page.evaluate(() => startQuiz(PREGUNTAS.slice(0, 2), 'practica'));
  const quieta = async (donde) => {
    expect(await cuadros(page, donde)).toEqual(['encendida']);
    await expect(page.locator(`${donde} .guardia-enciende`)).toHaveCount(0);
  };
  await quieta('.mini-hemi');
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
  await quieta('.fb-hemi');
});

test('en la tienda se compra desde el nivel 20 y prende y apaga sin parar, a cualquier hora', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda' });
  await page.evaluate(() => {
    Object.assign(S, { coins: 272, xp: xpDelNivel(20) });
    route();
  });
  const t = page.locator(`[data-item="${ID}"]`);
  await t.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      t.evaluate((e) => [
        ...new Set(
          e
            .getAnimations({ subtree: true })
            .filter((a) => /^guardia-/.test(a.animationName))
            .map((a) => a.effect.getTiming().iterations),
        ),
      ]),
    )
    .toEqual([Infinity]);
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain(ID);
  expect(s.coins).toBe(0);
});
