'use strict';
const { test, expect, HOY } = require('./ayudantes');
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
      deLogroConEtapa: LOG.flatMap(itemsDe).filter((id) => 'etapa' in accesorio(id)).length,
      conFase: CATALOGO.filter((a) => 'fase' in a).length,
    };
  });
  // Si Jorge mueve un accesorio de etapa, se anota aquí como excepción en fueraDeTramo.
  expect(r).toEqual({
    fueraDeTramo: [],
    porEtapa: [14, 17, 8, 17, 9],
    prendas: { fotocheck: 1, libreta: 1, bataInterno: 2, estetoscopio: 3, bataLarga: 4, birrete: 4 },
    deLogroConEtapa: 0,
    conFase: 0,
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
  ['gorroEquipoHemi', 7, {}, { motivo: 'etapa', etapa: 2, faltan: 13, fase: 0 }],
  ['gorroEquipoHemi', 8, {}, { motivo: 'etapa', etapa: 2, faltan: 12, fase: 1 }],
  ['gorroEquipoHemi', 19, {}, { motivo: 'etapa', etapa: 2, faltan: 1, fase: 4 }],
  ['gorroEquipoHemi', 20, {}, null],
  ['rulosEsponjosos', 1, {}, { motivo: 'etapa', etapa: 1, faltan: 7, fase: 1 }],
  ['rulosEsponjosos', 7, {}, { motivo: 'etapa', etapa: 1, faltan: 1, fase: 4 }],
  ['afroBolsillos', 20, {}, { motivo: 'etapa', etapa: 3, faltan: 8, fase: 1 }],
  ['afroBolsillos', 27, {}, { motivo: 'etapa', etapa: 3, faltan: 1, fase: 4 }],
  ['capaSuperOxigenado', 31, {}, { motivo: 'etapa', etapa: 4, faltan: 5, fase: 2 }],
  ['capaSuperOxigenado', 35, {}, { motivo: 'etapa', etapa: 4, faltan: 1, fase: 4 }],
  ['gorroAprobe', 1, {}, null],
  ['bufandaMadrugada', 1, {}, null],
  ['termometroRacha', 1, {}, null],
  ['poloYoHemoglobina', 1, {}, null],
  ['linternaPupilas', 1, {}, null],
  ['trajeEppPrimeraLinea', 1, {}, { motivo: 'etapa', etapa: 4, faltan: 35, fase: 0 }],
  ['trajeEppPrimeraLinea', 36, {}, null],
  ['aureolaSantoGuardia', 36, {}, null],
  ['bataInterno', 12, {}, { motivo: 'prenda', etapa: 2, faltan: 8, fase: 2 }],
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
    { streak: 30, lastDay: HOY },
    { motivo: 'logro', logro: 'vidaMedia', fase: 1, va: 30, meta: 120, unidad: 'días' },
  ],
  ['corona', 1, { mejorNota20: 19 }, { motivo: 'logro', logro: 'sato2', fase: 0 }],
  [
    'medallaPlatino',
    1,
    { total: 9000 },
    { motivo: 'logro', logro: 'bancoSangre', fase: 2, va: 9000, meta: 18000, unidad: 'preguntas' },
  ],
  [
    'caraMewing',
    1,
    { total: 9000 },
    { motivo: 'logro', logro: 'bancoSangre', fase: 2, va: 9000, meta: 18000, unidad: 'preguntas' },
  ],
  [
    'escudoFerritina',
    1,
    { streak: 120, lastDay: HOY },
    { motivo: 'logro', logro: 'ferritina', fase: 2, va: 120, meta: 240, unidad: 'días' },
  ],
  // Racha cortada (el último día fue hace semanas): la grieta se cierra y cuenta 0
  [
    'escudoFerritina',
    1,
    { streak: 200, lastDay: '2026-11-01' },
    { motivo: 'logro', logro: 'ferritina', fase: 0, va: 0, meta: 240, unidad: 'días' },
  ],
  [
    'haloCelulaMadre',
    1,
    { streak: 200, lastDay: '2026-11-01' },
    { motivo: 'logro', logro: 'celulaMadre', fase: 0, va: 0, meta: 300, unidad: 'días' },
  ],
];

test('bloqueo: etapa, prenda y logro, con su fase de grieta', async ({ app, page }) => {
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

// Hoy todo lo que tiene precio está dibujado: el próximo accesorio que llegue sin dibujo debe seguir saliendo en el taller
test('taller: un accesorio con precio y sin dibujo espera en el taller, en cualquier nivel', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { coins: 5000 } });
  const r = await page.evaluate(() => {
    const id = 'trajeEppPrimeraLinea';
    delete DIBUJO_ACC[id];
    return [1, 36].map((nivel) => {
      Object.assign(S, { owned: [], xp: xpDelNivel(nivel) });
      return [bloqueo(accesorio(id)), comprarAccesorio(id)];
    });
  });
  expect(r).toEqual([1, 36].map(() => [{ motivo: 'taller', fase: 0 }, false]));
});

test('comprar: lo bloqueado no se compra y nada cambia; un doble toque cobra una vez', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { coins: 1000 } }); // nivel 1
  const r = await page.evaluate(() => {
    const foto = () => JSON.stringify([S.coins, S.owned, S.equip]);
    const antes = foto();
    const negados = ['rulosEsponjosos', 'trajeEppPrimeraLinea', 'corona', 'noExiste'].map(comprarAccesorio);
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
    Object.assign(S, { xp: xpDelNivel(8), owned: [], abiertos: ['zuecosQuirofano'] });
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

// XP para llegar a cada nivel (xpDelNivel)
const XP = { 8: 10750, 19: 102950, 36: 525600 };

test('tienda de un cachimbo: los 85 accesorios, 14 a la venta y 71 bloqueados sin nombre ni dibujo', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 0 } });
  await expect(page.locator('#view [data-item]')).toHaveCount(85);
  await expect(page.locator('[data-acc]')).toHaveCount(14);
  const bloqueados = page.locator('.item.bloqueado');
  await expect(bloqueados).toHaveCount(71);
  await expect(bloqueados.locator('svg, h3, .rareza, button')).toHaveCount(0);
  await expect(page.locator('#view details', { hasText: 'más adelante' })).toHaveCount(0);
});

test('la tarjeta bloqueada dice cuándo se abre y cuánto falta, con la grieta de su fase', async ({
  app,
  page,
}) => {
  // total 1200 y no la racha semanal: la racha se recalcula al abrir la app
  await app.abrir({ vista: 'tienda', estado: { xp: XP[19], total: 1200 } });
  await page.evaluate(() => {
    delete DIBUJO_ACC.trajeEppPrimeraLinea; // como si aún no tuviera dibujo
    vTienda();
  });
  const ver = async (id, cuando, meta, falta, fase) => {
    const t = page.locator(`[data-item="${id}"]`);
    await expect(t.locator('.solo-lector')).toHaveText('Accesorio bloqueado.');
    await expect(t.locator('.cuando')).toHaveText(cuando);
    await expect(t.locator('.meta')).toHaveText(meta);
    if (falta) await expect(t.locator('.falta')).toHaveText(falta);
    else await expect(t.locator('.falta')).toHaveCount(0);
    await expect(t.locator('.vitrina .disco')).toHaveAttribute('style', new RegExp(`grieta-${fase}\\.webp`));
  };
  await ver('gorroEquipoHemi', 'Se abre en', 'Interno · nivel 20', 'Falta 1 nivel', 4);
  await ver('afroBolsillos', 'Se abre en', 'Residente · nivel 28', 'Faltan 9 niveles', 0);
  await ver('trajeEppPrimeraLinea', 'Todavía en el taller', 'Llega pronto', '', 0);
  await ver('bataInterno', 'Llega gratis en', 'Interno · nivel 20', 'Falta 1 nivel', 4);
  await ver('medallaPlata', 'Se gana con el logro', '«Hematopoyesis»', 'Vas 1200 de 5000 preguntas', 1);
});

test('orden por etapa y precio; lo tuyo de una etapa más alta sigue abierto y puesto', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { owned: ['afroBolsillos'], equip: ['afroBolsillos'] } });
  const cabeza = await page
    .locator('h3.sec:has-text("Cabeza") + .shop [data-item]')
    .evaluateAll((l) => l.slice(0, 5).map((e) => e.dataset.item));
  expect(cabeza).toEqual([
    'pelitoSuerte',
    'gorroAprobe',
    'copeteJefeGuardia',
    'gorraTurnoManana',
    'gorroQuirofanoPrimerDia',
  ]);
  await expect(page.locator('[data-item="afroBolsillos"]')).not.toHaveClass(/bloqueado/);
  await expect(page.locator('[data-eq="afroBolsillos"]')).toHaveText('Puesto');
});

test('al llegar a la etapa, la tarjeta se despega una sola vez', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: XP[8] } });
  const rulos = page.locator('[data-item="rulosEsponjosos"]');
  await expect(rulos).toHaveClass(/por-abrir/);
  await rulos.scrollIntoViewIfNeeded();
  await expect(rulos).not.toHaveClass(/por-abrir/);
  await expect(rulos.locator('[data-acc="rulosEsponjosos"]')).toBeVisible();
  expect((await app.estado()).abiertos).toContain('rulosEsponjosos');
  await app.ir('inicio');
  await app.ir('tienda');
  expect(await page.locator('.por-abrir[data-item="rulosEsponjosos"]').count()).toBe(0); // sin esperar
});

test('lo que no está en pantalla no se despega hasta que aparece', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: XP[36] } });
  const arriba = page.locator('[data-item="rulosEsponjosos"]'),
    abajo = page.locator('[data-item="desfibriladorRachas"]');
  await arriba.scrollIntoViewIfNeeded();
  await expect(arriba).not.toHaveClass(/por-abrir/);
  await expect(abajo).toHaveClass(/por-abrir/);
  expect((await app.estado()).abiertos).not.toContain('desfibriladorRachas');
  await abajo.scrollIntoViewIfNeeded();
  await expect(abajo).not.toHaveClass(/por-abrir/);
});

// Celular acostado o pantalla partida: la tarjeta entera no cabe al 60 %, pero la vitrina sí.
test('en una pantalla baja (celular acostado) la tarjeta igual se despega al verse', async ({
  app,
  page,
}) => {
  await page.setViewportSize({ width: 780, height: 260 });
  await app.abrir({ vista: 'tienda', estado: { xp: XP[8] } });
  const rulos = page.locator('[data-item="rulosEsponjosos"]');
  await expect(rulos).toHaveClass(/por-abrir/);
  await rulos.locator('.vitrina').scrollIntoViewIfNeeded();
  await expect(rulos).not.toHaveClass(/por-abrir/);
  await expect(rulos.locator('[data-acc="rulosEsponjosos"]')).toBeVisible();
});

test('un cachimbo no ve despegues: lo de su etapa ya está abierto', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda' });
  expect(await page.locator('.por-abrir').count()).toBe(0);
  expect((await app.estado())?.abiertos ?? []).toEqual([]); // sin nada guardado, app.estado() es null
});

test('sin animaciones: nada se despega y todo queda marcado', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ vista: 'tienda', estado: { xp: XP[8] } });
  expect(await page.locator('.por-abrir').count()).toBe(0);
  expect((await app.estado()).abiertos.sort()).toEqual([
    'amboInterno',
    'amboSalaOperaciones',
    'botasJebe',
    'corbataCasoClinico',
    'corbatinPediatra',
    'fotocheck',
    'gafasAntiKrebs',
    'gorraModoMaraton',
    'historiaClinicaTuRacha',
    'lentesProfesorAnatomia',
    'libreta',
    'libro3Kilos',
    'martilloReflejos',
    'mascarillaBurbujas',
    'monoConcentracion',
    'n95Batalla',
    'rulosEsponjosos',
    'sombreroSerums',
    'zuecosQuirofano',
  ]);
});

// Rota: llega vacía y decode() falla. Colgada: la red nunca responde (red muy lenta). Ninguna deja la tarjeta tapada.
for (const caso of ['rota', 'colgada'])
  test(`si las imágenes del despegue no cargan (${caso}), la tarjeta igual termina abierta`, async ({
    app,
    page,
  }, info) => {
    test.skip(info.project.name === 'file', 'page.route solo intercepta http');
    await page.route('**/img/grietas/despegue-*.webp', (r) =>
      caso === 'rota'
        ? r.fulfill({ status: 200, contentType: 'image/webp', body: '' })
        : new Promise(() => {}),
    );
    await app.abrir({ vista: 'tienda', estado: { xp: XP[8] } });
    const rulos = page.locator('[data-item="rulosEsponjosos"]');
    await expect(rulos).toHaveClass(/por-abrir/);
    await rulos.scrollIntoViewIfNeeded();
    await expect(rulos).not.toHaveClass(/por-abrir/);
    await expect(rulos.locator('[data-acc="rulosEsponjosos"]')).toBeVisible();
  });
