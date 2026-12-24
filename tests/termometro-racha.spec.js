// Termómetro de racha: ilustración de Jorge. El líquido sube con los días de racha y se llena a los 7.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { fotos, enPixeles } = require('./pixeles');

const PUESTO = { owned: ['termometroRacha'], equip: ['termometroRacha'] };
const termometro = (page) => page.locator('.cuarto [data-accesorio="termometroRacha"]');
const animadas = (g) =>
  g.evaluate((e) => e.getAnimations({ subtree: true }).map((a) => a.animationName)).then((l) => l.sort());

test('las imágenes del termómetro existen y pesan poco', () => {
  for (const n of ['', '-liquido', '-llama', '-chispas'])
    expect(
      fs.statSync(path.join(__dirname, '..', `img/accesorios/termometro${n}.webp`)).size,
      n,
    ).toBeLessThan(60 * 1024);
});

test('el líquido sube un poco cada día y se queda lleno desde los 7', async ({ app, page }) => {
  await app.abrir();
  const svgs = await page.evaluate(() =>
    [0, 1, 2, 3, 4, 5, 6, 7, 30].map((racha) => hemi({ equip: ['termometroRacha'], ctx: { racha } })),
  );
  // Alto del líquido: filas de color cálido en el tubo, entre los dedos y el pulgar (x = 11,5; y de 66 a 120, donde acaba el tubo)
  const altos = await enPixeles(page, await fotos(page, svgs), (datos) =>
    datos.map((d) => {
      const e = d.width / 240;
      let n = 0;
      for (let y = Math.round(66 * e); y < 120 * e; y++) {
        const i = (y * d.width + Math.round(11.5 * e)) * 4;
        if (d.data[i] - d.data[i + 2] > 60) n++;
      }
      return n / e;
    }),
  );
  for (let i = 1; i < 8; i++) expect(altos[i], `${i} días`).toBeGreaterThan(altos[i - 1] + 3);
  expect(altos[7]).toBeGreaterThan(40);
  expect(altos[8]).toBe(altos[7]);
});

test('la llama se prende con el primer día de racha y las chispas salen a los 7', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() =>
    [0, 1, 6, 7].map((racha) => {
      const s = hemi({ equip: ['termometroRacha'], ctx: { racha } });
      return [s.includes('termo-llama'), s.includes('termo-chispas')];
    }),
  );
  expect(r).toEqual([
    [false, false],
    [true, false],
    [true, false],
    [true, true],
  ]);
});

test('Hemi lo rodea con la mano izquierda y el derecho sigue la pose', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    const dibujo = (equip) => {
      const d = document.createElement('div');
      d.innerHTML = hemi({ animo: 'feliz', equip });
      return d;
    };
    const [con, sin] = [dibujo(['termometroRacha']), dibujo([])];
    const brazo = con.querySelector('.hemi-brazo-escudo');
    return {
      izquierdo: con.querySelectorAll('.hemi-brazo-i').length,
      // la palma queda detrás del termómetro; los dedos y el pulgar, delante
      orden: [...brazo.children]
        .map((e) => (e.matches('[data-accesorio]') ? 'termometro' : e.matches('g') ? 'palma' : 'trazo'))
        .join(' ')
        .replace(/(trazo ?)+/g, 'trazos ')
        .trim(),
      // de la muñeca al borde del cuerpo: se ve el brazo
      brazoLibre: CU.x - CU.rx - DIBUJO_ACC.termometroRacha.brazo.at(-1)[0] > 10,
      igual: con.querySelector('.hemi-brazo-d').innerHTML === sin.querySelector('.hemi-brazo-d').innerHTML,
    };
  });
  expect(r).toEqual({ izquierdo: 0, orden: 'trazos palma termometro trazos', brazoLibre: true, igual: true });
});

test('en Inicio la llama se mueve; con reducir movimiento queda quieta', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  const poner = (racha) =>
    page.evaluate((racha) => {
      document.querySelector('.cuarto .mascot').outerHTML = hemi({
        equip: ['termometroRacha'],
        ctx: { racha },
        cls: 'vivo',
      });
    }, racha);
  await poner(3);
  expect(await animadas(termometro(page))).toEqual(['termo-llama']);
  await poner(7);
  expect(await animadas(termometro(page))).toEqual(['termo-chispas', 'termo-llama']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await animadas(termometro(page))).toEqual([]);
  await expect(termometro(page).locator('.termo-chispas')).toHaveCSS('opacity', '1');
});

test('en la tienda se compra desde el nivel 1 y el líquido sube hasta llenarse', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 77 } });
  const t = page.locator('[data-item="termometroRacha"]');
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator('svg')).toHaveClass(/anim-termometro/);
  await expect(t.locator('.termo-chispas')).toHaveCount(1);
  await expect(t.locator('.hace')).toContainText('al llegar a 7');
  await t.locator('[data-acc]').click();
  const s = await app.estado();
  expect(s.owned).toContain('termometroRacha');
  expect(s.coins).toBe(0);
});
