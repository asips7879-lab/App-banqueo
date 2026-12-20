// Medalla de platino, Cara de mewing y video del logro «Banco de sangre» (dibujos recortados de Jorge).
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, dia, LOGROS } = require('./ayudantes');

const RAIZ = path.join(__dirname, '..');
const CARAS = ['normal', 'guino', 'cansado', 'agotado'];
const SALUDES = ['normal', 'hierro', 'palido', 'blanco'];
const IMAGENES = [
  'img/logros/medalla-platino.webp',
  'img/logros/banco-sangre.webp',
  ...CARAS.flatMap((c) => SALUDES.map((s) => `img/caras/mewing-${c}-${s}.webp`)),
];
const VIDEO = 'video/banco-sangre.mp4';

test('los archivos de la medalla, las caras y el video existen y pesan poco', () => {
  for (const f of IMAGENES) expect(fs.statSync(path.join(RAIZ, f)).size, f).toBeLessThan(60 * 1024);
  expect(fs.statSync(path.join(RAIZ, VIDEO)).size).toBeLessThanOrEqual(1258291);
});

test('el servidor manda el video como video/mp4', async ({ page }) => {
  test.skip(test.info().project.name !== 'http', 'solo por http');
  const r = await page.request.get(VIDEO);
  expect(r.headers()['content-type']).toBe('video/mp4');
});

// ---------- Dibujo: medalla y cara de mewing ----------
const { OJOS_PUNTOS, MOCHILA, accesorioEn, fotos, enPixeles, tapadosPx } = require('./pixeles');

const CON_CARA = {
  sonriente: 'normal',
  feliz: 'normal',
  saltando: 'normal',
  euforico: 'normal',
  celebrando: 'normal',
  serio: 'normal',
  pensando: 'normal',
  cansado: 'cansado',
  agotado: 'agotado',
};
const SIN_CARA = ['triste', 'muy_triste', 'enojado', 'dormido', 'obnubilado'];
const HONDO = {
  normal: [0xd4, 0x21, 0x19],
  hierro: [0xa2, 0x12, 0x1a],
  palido: [0xe5, 0x9f, 0x99],
  blanco: [0xee, 0xe6, 0xda],
};
// Borde de la cara donde no hay líneas del dibujo (sienes, mejillas y frente): por cada punto se recorre la normal de
// 3 unidades fuera a 2,5 dentro (hacia 118,105), de media en media unidad. Una costura sería un salto entre vecinos;
// el sombreado del dibujo de Jorge junto a la cara es un degradado y no salta.
const BORDE = [
  [77, 81],
  [75.9, 94.5],
  [76.25, 90],
  [75.5, 99],
  [143, 61.5],
  [150, 65],
  [160.25, 85.5],
  [162, 94],
  [161.9, 98],
  [161.75, 102.5],
  [159.75, 120],
  [154.5, 137.5],
];

test('la medalla de platino es la imagen recortada y no tapa cara, mochila ni burbujas', async ({
  app,
  page,
}) => {
  await app.abrir();
  const [sin, con, cara, ambas] = await page.evaluate(() => [
    hemi({ animo: 'sonriente' }),
    hemi({ animo: 'sonriente', equip: ['medallaPlatino'] }),
    hemi({ animo: 'sonriente', equip: ['caraMewing'] }),
    hemi({ animo: 'sonriente', equip: ['caraMewing', 'medallaPlatino'] }),
  ]);
  expect(con).toMatch(/<g data-accesorio="medallaPlatino"><image href="img\/logros\/medalla-platino\.webp"/);
  expect(await tapadosPx(page, con, sin)).toEqual([]);
  expect(await tapadosPx(page, ambas, cara)).toEqual([]);
  expect(await accesorioEn(page, con, [[118, 185]])).toEqual(['medallaPlatino']);
});

test('caraVisible decide qué cara se ve', async ({ app, page }) => {
  await app.abrir();
  const t = await page.evaluate(() =>
    Object.keys(ANIMOS).map((a) => [a, caraVisible(a, false), caraVisible(a, true)]),
  );
  expect(t.length).toBe(Object.keys(CON_CARA).length + SIN_CARA.length);
  for (const [a, cara, indignado] of t) {
    expect(cara, a).toBe(CON_CARA[a] || null);
    expect(indignado, a + ' indignado').toBeNull();
  }
});

test('con la cara puesta se ve la imagen y no los ojos ni la boca de Hemi', async ({ app, page }) => {
  await app.abrir();
  const svgs = await page.evaluate(
    ([con, sin, saludes]) => ({
      con: con.flatMap((animo) =>
        saludes.map((salud) => [animo, salud, hemi({ etapa: 3, animo, salud, equip: ['caraMewing'] })]),
      ),
      sin: [...sin.map((animo) => [animo, hemi({ animo, equip: ['caraMewing'] })])].concat([
        ['indignado', hemi({ animo: 'sonriente', indignado: true, equip: ['caraMewing'] })],
      ]),
    }),
    [Object.keys(CON_CARA), SIN_CARA, SALUDES],
  );
  for (const [animo, salud, svg] of svgs.con) {
    const c = CON_CARA[animo];
    expect(svg, `${animo} ${salud}`).toContain(
      `<g data-accesorio="caraMewing" class="hemi-ojos"><image href="img/caras/mewing-${c}-${salud}.webp"`,
    );
    expect(svg).not.toContain('hemi-boca');
    expect(svg).not.toContain('hemi-pupilas');
    expect(svg).not.toContain('hemi-cejas');
    expect(svg, 'sin ojeras del residente').not.toContain('M82 108 Q94 113 106 108');
    if (c !== 'normal')
      expect(svg.indexOf('hemi-efecto'), 'sudor encima').toBeGreaterThan(svg.indexOf('img/caras'));
  }
  for (const [animo, svg] of svgs.sin) {
    expect(svg, animo).not.toContain('img/caras');
    expect(svg, animo).toContain('hemi-boca');
  }
});

test('la cara toma el color de Hemi sin costura', async ({ app, page }) => {
  await app.abrir();
  const casos = SALUDES.flatMap((salud) =>
    ['sonriente', 'cansado', 'agotado'].map((animo) => [salud, animo]),
  );
  const svgs = await page.evaluate(
    (casos) => casos.map(([salud, animo]) => hemi({ animo, salud, equip: ['caraMewing'] })),
    casos,
  );
  const r = await enPixeles(
    page,
    await fotos(page, svgs),
    (datos, borde) => {
      const px = (a, [x, y]) => {
        const e = a.width / 240,
          i = (Math.round(y * e) * a.width + Math.round(x * e)) * 4;
        return [a.data[i], a.data[i + 1], a.data[i + 2]];
      };
      return datos.map((a) => {
        const saltos = borde.map(([x, y]) => {
          const d = Math.hypot(118 - x, 105 - y),
            u = [(118 - x) / d, (105 - y) / d];
          let m = 0,
            antes = null;
          for (let t = -3; t <= 2.5; t += 0.5) {
            const q = px(a, [x + t * u[0], y + t * u[1]]);
            if (antes) m = Math.max(m, ...[0, 1, 2].map((k) => Math.abs(q[k] - antes[k])));
            antes = q;
          }
          return m;
        });
        const centro = [0, 0, 0];
        let n = 0;
        for (let x = 128; x <= 134; x++)
          for (let y = 100; y <= 106; y++, n++) px(a, [x, y]).forEach((v, k) => (centro[k] += v));
        return { saltos, centro: centro.map((v) => v / n) };
      });
    },
    BORDE,
  );
  casos.forEach(([salud, animo], i) => {
    r[i].saltos.forEach((d, j) => expect(d, `${salud} ${animo} borde ${BORDE[j]}`).toBeLessThan(24));
    HONDO[salud].forEach((v, k) =>
      expect(Math.abs(r[i].centro[k] - v), `${salud} ${animo} centro`).toBeLessThan(45),
    );
  });
});

test('los lentes caen sobre los ojos de la cara y el pelo no la tapa', async ({ app, page }) => {
  await app.abrir();
  const [lentes, cara, ...pelos] = await page.evaluate(() => [
    hemi({ animo: 'sonriente', equip: ['lentesRatonBiblioteca', 'caraMewing'] }),
    hemi({ animo: 'sonriente', equip: ['caraMewing'] }),
    ...['copeteJefeGuardia', 'melenaAlViento', 'rulosEsponjosos', 'afroBolsillos']
      .filter((id) => DIBUJO_ACC[id])
      .map((id) => hemi({ animo: 'sonriente', equip: [id, 'caraMewing'] })),
  ]);
  expect(
    await accesorioEn(page, lentes, [
      [94, 90],
      [142, 90],
    ]),
  ).toEqual(['lentesRatonBiblioteca', 'lentesRatonBiblioteca']);
  expect(pelos.length).toBe(4);
  for (const svg of pelos) expect(await tapadosPx(page, svg, cara)).toEqual([]);
});

test('dos Hemis con la cara en la misma página no repiten ids', async ({ app, page }) => {
  await app.abrir();
  const ids = await page.evaluate(() => {
    const d = document.createElement('div');
    const pose = { ojosFin: 'guino' };
    d.innerHTML =
      hemi({ animo: 'sonriente', equip: ['caraMewing', 'medallaPlatino'], pose }) +
      hemi({ animo: 'cansado', salud: 'palido', equip: ['caraMewing', 'medallaPlatino'], pose });
    return [...d.querySelectorAll('[id]')].map((e) => e.id);
  });
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});

// ---------- El logro da y pone los dos objetos ----------
test('la cara de mewing está en la tienda como exclusiva', async ({ app, page }) => {
  await app.abrir();
  const c = await page.evaluate(() => CATALOGO.find((x) => x.id === 'caraMewing'));
  expect(c).toMatchObject({
    n: 'Cara de mewing',
    espacio: 'cara',
    rareza: 'Exclusivo',
    c: null,
    obtiene: 'Logro «Banco de sangre»',
  });
});

test('Banco de sangre da 300 monedas, la medalla y la cara, y se las pone', async ({ app, page }) => {
  const puestos = ['bigoteDoctorCabecera', 'medallaPlata'];
  await app.abrir({
    estado: {
      logros: LOGROS.filter((l) => l !== 'bancoSangre'),
      total: 18000,
      coins: 0,
      owned: puestos,
      equip: puestos,
    },
  });
  let s = await app.estado();
  expect(s.owned).toEqual(expect.arrayContaining(['medallaPlatino', 'caraMewing']));
  expect(s.equip).toEqual(expect.arrayContaining(['medallaPlatino', 'caraMewing']));
  expect(s.equip).not.toContain('bigoteDoctorCabecera');
  expect(s.equip).not.toContain('medallaPlata');
  expect(s.coins).toBe(300);
  await page.reload();
  s = await app.estado();
  expect(s.coins).toBe(300);
  expect(s.owned.filter((id) => id === 'caraMewing')).toHaveLength(1);
});

test('ningún otro logro pone su accesorio', async ({ app }) => {
  await app.abrir({
    estado: {
      logros: LOGROS.filter((l) => l !== 'ferritina'),
      streak: 240,
      lastDay: dia(-1),
      owned: [],
      equip: [],
    },
  });
  const s = await app.estado();
  expect(s.owned).toContain('escudoFerritina');
  expect(s.equip).not.toContain('escudoFerritina');
});

test('partida vieja con el logro recibe la cara sin ponérsela', async ({ app }) => {
  await app.abrir({
    estado: {
      logros: [...LOGROS],
      total: 18000,
      coins: 50,
      owned: ['medallaPlatino'],
      equip: ['medallaPlatino'],
    },
  });
  const s = await app.estado();
  expect(s.owned).toEqual(expect.arrayContaining(['medallaPlatino', 'caraMewing']));
  expect(s.equip).toEqual(['medallaPlatino']);
  expect(s.coins).toBe(50);
});

test('Progreso nombra los dos premios', async ({ app, page }) => {
  await app.abrir({ estado: { logros: LOGROS.filter((l) => l !== 'bancoSangre') } });
  await app.ir('progreso');
  await expect(page.locator('.logro', { hasText: 'Banco de sangre' })).toContainText(
    '+300 monedas y Medalla de platino (exclusivo) y Cara de mewing (exclusivo)',
  );
});
