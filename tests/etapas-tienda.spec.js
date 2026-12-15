'use strict';
const { test, expect } = require('./ayudantes');
const fs = require('fs');
const path = require('path');

test('cada accesorio trae su etapa: por precio, las prendas de su etapa y los de logro sin etapa', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    const porPrecio = (c) => (c <= 102 ? 0 : c <= 238 ? 1 : c <= 298 ? 2 : c <= 680 ? 3 : 4);
    const conPrecio = CATALOGO.filter((a) => a.c);
    return {
      fueraDeTramo: conPrecio.filter((a) => a.etapa !== porPrecio(a.c)).map((a) => a.id),
      porEtapa: [0, 1, 2, 3, 4].map((e) => conPrecio.filter((a) => a.etapa === e).length),
      prendas: Object.fromEntries(
        Object.values(PRENDAS_ETAPA)
          .flat()
          .map((id) => [id, accesorio(id).etapa]),
      ),
      deLogroConEtapa: LOG.filter((l) => l.item && 'etapa' in accesorio(l.item)).length,
    };
  });
  // Si Jorge mueve un accesorio de etapa, se anota aquí como excepción en fueraDeTramo.
  expect(r).toEqual({
    fueraDeTramo: [],
    porEtapa: [14, 17, 9, 17, 9],
    prendas: { fotocheck: 1, libreta: 1, bataInterno: 2, estetoscopio: 3, bataLarga: 4, birrete: 4 },
    deLogroConEtapa: 0,
  });
});

test('partida vieja: lo que ya era tuyo entra abierto, sin despegue', async ({ app }) => {
  await app.abrir({ estado: { owned: ['afroBolsillos'], equip: ['afroBolsillos'] } });
  expect((await app.estado()).abiertos).toEqual(['afroBolsillos']);
});

test('partida con abiertos: no se toca al cargar', async ({ app }) => {
  await app.abrir({ estado: { owned: ['afroBolsillos'], abiertos: [] } });
  expect((await app.estado()).abiertos).toEqual([]);
});

test('abiertos se unen entre dispositivos, también con una partida vieja', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => [
    fusionar({ abiertos: ['a'] }, { abiertos: ['a', 'b'] }, { abiertos: ['a', 'c'] }).abiertos.sort(),
    fusionar({}, { abiertos: ['b'] }, {}).abiertos,
  ]);
  expect(r).toEqual([['a', 'b', 'c'], ['b']]);
});

// [id, nivel, estado extra, bloqueo esperado]
const CASOS = [
  ['gorroEquipoHemi', 3, {}, { motivo: 'etapa', etapa: 2, faltan: 5, fase: 0 }],
  ['gorroEquipoHemi', 4, {}, { motivo: 'etapa', etapa: 2, faltan: 4, fase: 1 }],
  ['gorroEquipoHemi', 7, {}, { motivo: 'etapa', etapa: 2, faltan: 1, fase: 4 }],
  ['gorroEquipoHemi', 8, {}, null],
  ['rulosEsponjosos', 1, {}, { motivo: 'etapa', etapa: 1, faltan: 3, fase: 2 }],
  ['afroBolsillos', 9, {}, { motivo: 'etapa', etapa: 3, faltan: 4, fase: 1 }],
  ['afroBolsillos', 12, {}, { motivo: 'etapa', etapa: 3, faltan: 1, fase: 4 }],
  ['capaSuperOxigenado', 16, {}, { motivo: 'etapa', etapa: 4, faltan: 4, fase: 2 }],
  ['gorroAprobe', 1, {}, { motivo: 'taller', fase: 0 }],
  ['aureolaSantoGuardia', 20, {}, { motivo: 'taller', fase: 0 }],
  ['bataInterno', 5, {}, { motivo: 'prenda', etapa: 2, faltan: 3, fase: 2 }],
  ['afroBolsillos', 1, { owned: ['afroBolsillos'] }, null],
  [
    'bandana',
    1,
    { rachaSem: { semanas: 2 } },
    { motivo: 'logro', logro: 'oxigenado', fase: 2, va: 2, meta: 4, unidad: 'semanas' },
  ],
  [
    'capa',
    1,
    { streak: 30 },
    { motivo: 'logro', logro: 'vidaMedia', fase: 1, va: 30, meta: 120, unidad: 'días' },
  ],
  ['corona', 1, { mejorNota20: 19 }, { motivo: 'logro', logro: 'sato2', fase: 0 }],
];

test('bloqueo: etapa, taller, prenda y logro, con su fase de grieta', async ({ app, page }) => {
  await app.abrir();
  for (const [id, nivel, extra, esperado] of CASOS) {
    const r = await page.evaluate(
      ([id, nivel, extra]) => {
        Object.assign(S, { owned: [], xp: xpDelNivel(nivel) }, extra);
        return bloqueo(accesorio(id));
      },
      [id, nivel, extra],
    );
    expect(r, `${id} en nivel ${nivel}`).toEqual(esperado);
  }
});

test('comprar: lo bloqueado no se compra y nada cambia; un doble toque cobra una vez', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { coins: 1000 } }); // nivel 1
  const r = await page.evaluate(() => {
    const foto = () => JSON.stringify([S.coins, S.owned, S.equip]);
    const antes = foto();
    const negados = ['rulosEsponjosos', 'gorroAprobe', 'corona', 'noExiste'].map(comprarAccesorio);
    const igual = foto() === antes;
    const toques = [comprarAccesorio('pelitoSuerte'), comprarAccesorio('pelitoSuerte')];
    return { negados, igual, toques, coins: S.coins, owned: S.owned };
  });
  expect(r).toEqual({
    negados: [false, false, false, false],
    igual: true,
    toques: [true, false],
    coins: 932,
    owned: ['pelitoSuerte'],
  });
});

test('porAbrir: lo de Cachimbo nunca; lo abierto y no visto sí; lo ya visto no', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    Object.assign(S, { xp: xpDelNivel(4), owned: [], abiertos: ['zuecosQuirofano'] });
    return ['pelitoSuerte', 'rulosEsponjosos', 'zuecosQuirofano', 'gorroEquipoHemi'].map((id) =>
      porAbrir(accesorio(id)),
    );
  });
  expect(r).toEqual([false, true, false, false]);
});

test('las imágenes de la pared existen, miden 383 px y son livianas', async ({ app, page }) => {
  const nombres = [0, 1, 2, 3, 4]
    .map((i) => `grieta-${i}`)
    .concat([1, 2, 3, 4, 5, 6].map((i) => `despegue-${i}`));
  for (const n of nombres)
    expect(fs.statSync(path.join(__dirname, '..', 'img', 'grietas', n + '.webp')).size, n).toBeLessThan(
      60_000,
    );
  await app.abrir();
  const anchos = await page.evaluate(
    (nombres) =>
      Promise.all(
        nombres.map(async (n) => {
          const im = new Image();
          im.src = `img/grietas/${n}.webp`;
          await im.decode();
          return [im.naturalWidth, im.naturalHeight];
        }),
      ),
    nombres,
  );
  expect(anchos).toEqual(nombres.map(() => [383, 383]));
});
