// Ojeras de Interno y Residente: fuertes al empezar la etapa, se borran nivel a nivel y no quedan al pasar a la siguiente.
'use strict';

const { test, expect } = require('./ayudantes');

// Opacidad de las ojeras del Hemi de hoy en cada nivel (0 si no tiene)
const porNivel = (page, niveles) =>
  page.evaluate(
    (niveles) =>
      niveles.map((n) => {
        S.xp = xpDelNivel(n);
        return +(hemiAhora().match(/class="hemi-ojeras" opacity="([\d.]+)"/)?.[1] || 0);
      }),
    niveles,
  );

test('se desvanecen con cada nivel y vuelven al empezar Residente', async ({ app, page }) => {
  await app.abrir();
  const interno = await porNivel(page, [20, 21, 22, 23, 24, 25, 26, 27]),
    residente = await porNivel(page, [28, 29, 30, 31, 32, 33, 34, 35]);
  for (const etapa of [interno, residente]) {
    expect(etapa[0]).toBe(1);
    expect(etapa[7]).toBeGreaterThan(0);
    etapa.slice(1).forEach((o, i) => expect(o).toBeLessThan(etapa[i]));
  }
  expect(await porNivel(page, [1, 8, 19, 36, 50])).toEqual([0, 0, 0, 0, 0]);
});

test('de perfil, con el porta-suero, se desvanecen igual', async ({ app, page }) => {
  await app.abrir();
  const ojeras = await page.evaluate(() =>
    [28, 32, 36].map((n) => {
      S.xp = xpDelNivel(n);
      const svg = hemiAhora({ animo: 'sonriente', salud: 'normal', equip: ['portaSueroCompanero'] });
      return [...svg.matchAll(/class="hemi-ojeras" opacity="([\d.]+)"/g)].map((m) => +m[1]);
    }),
  );
  expect(ojeras).toEqual([[1, 1], [0.5, 0.5], []]); // de frente y de perfil
});
