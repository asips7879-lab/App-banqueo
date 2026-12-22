// La mochila es de Cachimbo y Externo: desde Interno (nivel 20) Hemi la deja, salvo que se active en Ajustes.
'use strict';

const { test, expect } = require('./ayudantes');

// Qué se dibuja de la mochila: la bolsa, la correa y las burbujas (textos O₂ y CO₂ incluidos)
const partes = (page, op) =>
  page.evaluate((op) => {
    const svg = op ? hemi(op) : document.querySelector('.hero svg.mascot').outerHTML;
    return {
      bolsa: svg.includes(CUERO.costura) && svg.includes('M160 76 C174 62'),
      correa: svg.includes(CORREA_D),
      burbujas: (svg.match(/class="hemi-burbuja"/g) || []).length,
    };
  }, op);
const CON = { bolsa: true, correa: true, burbujas: 6 };
const SIN = { bolsa: false, correa: false, burbujas: 6 };
const nivel = (page, n) => page.evaluate((n) => xpDelNivel(n), n);

test('se dibuja con mochila hasta Externo y sin ella desde Interno; las burbujas se quedan', async ({
  app,
  page,
}) => {
  await app.abrir();
  for (const etapa of [0, 1]) expect(await partes(page, { etapa }), `etapa ${etapa}`).toEqual(CON);
  for (const etapa of [2, 3, 4]) expect(await partes(page, { etapa }), `etapa ${etapa}`).toEqual(SIN);
  expect(await partes(page, { etapa: 2, mochila: true })).toEqual(CON);
  // con un peinado de imagen las burbujas van en otra capa: tampoco se pierden
  expect(await partes(page, { etapa: 2, equip: ['rulosEsponjosos'] })).toEqual(SIN);
});

test('sin mochila siguen indicando la salud: grises si está blanco', async ({ app, page }) => {
  await app.abrir();
  const texto = (salud) =>
    page.evaluate((salud) => (hemi({ etapa: 2, salud }).match(/>(C?O₂)</) || [])[1], salud);
  expect(await texto('normal')).toBe('O₂');
  expect(await texto('blanco')).toBe('CO₂');
});

test('la mano que sujetaba la correa queda suelta, salvo que lleve algo', async ({ app, page }) => {
  await app.abrir();
  const mano = (op) =>
    page.evaluate((op) => {
      document.body.innerHTML = `<div style="width:240px">${hemi({ animo: 'sonriente', ...op })}</div>`;
      return document.querySelector('.hemi-brazo-d').innerHTML;
    }, op);
  expect(await mano({ etapa: 2 })).toBe(await mano({ etapa: 2, animo: 'triste' })); // el brazo caído
  expect(await mano({ etapa: 2 })).not.toBe(await mano({ etapa: 1 }));
  const conLibreta = { equip: ['cafeGuardia'] };
  const sinIds = (s) => s.replace(/[a-z]+\d+/g, '');
  expect(sinIds(await mano({ etapa: 2, ...conLibreta }))).toBe(
    sinIds(await mano({ etapa: 1, ...conLibreta })),
  );
});

test('en Ajustes la opción sale desde Interno, apagada, y se recuerda', async ({ app, page }) => {
  await app.abrir({ vista: 'ajustes' });
  await expect(page.locator('#mochila')).toHaveCount(0); // Cachimbo
  const xp = await nivel(page, 20);
  await app.abrir({ vista: 'ajustes', estado: { xp } }); // partida vieja: no trae el campo `mochila`
  const op = page.getByRole('switch', { name: 'Llevar la mochila' });
  await expect(op).not.toBeChecked();
  await app.ir('inicio');
  expect(await partes(page)).toEqual(SIN);

  await app.ir('ajustes');
  await op.focus();
  await page.keyboard.press('Space');
  await expect(op).toBeChecked();
  expect((await app.estado()).mochila).toBe(true);
  await app.ir('inicio');
  expect(await partes(page)).toEqual(CON);
  await page.reload();
  expect(await partes(page)).toEqual(CON);

  await app.ir('ajustes');
  await op.click();
  await app.ir('inicio');
  expect(await partes(page)).toEqual(SIN);
});

test('en Cachimbo y Externo va siempre, aunque la partida diga que no', async ({ app, page }) => {
  await app.abrir({ estado: { xp: 0, mochila: false } });
  expect(await partes(page)).toEqual(CON);
});

test('la opción se une entre dos dispositivos: vale el que la cambió', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => [
    fusionar({ mochila: false }, { mochila: true }, { mochila: false }).mochila,
    fusionar({ mochila: false }, { mochila: false }, { mochila: true }).mochila,
    fusionar({}, { mochila: false }, {}).mochila, // el otro dispositivo aún no tiene esta versión
    fusionar({}, { mochila: true }, { mochila: false }).mochila,
  ]);
  expect(r).toEqual([true, true, false, true]);
});

test('al evolucionar a Interno, Resultados avisa que deja la mochila', async ({ app, page }) => {
  await app.abrir();
  const aviso = (evoluciono) =>
    page.evaluate((evoluciono) => {
      Q = { mode: 'practica', list: allQ().slice(0, 1), res: [], finished: true, cerrado: true };
      Q.res = [{ q: Q.list[0], sel: Q.list[0].correcta, ok: true }];
      Q.resultado = { ...resultadoExamen(Q), evoluciono, subio: true, nivel: 20, abrieron: 0 };
      renderResults();
      return document.querySelector('.evo').textContent;
    }, evoluciono);
  expect(await aviso(2)).toContain('Ya no necesita la mochila. Si la extrañas, actívala en Ajustes.');
  expect(await aviso(1)).not.toContain('mochila');
  expect(await aviso(3)).not.toContain('mochila');
});
