'use strict';
const { test, expect } = require('./ayudantes');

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
