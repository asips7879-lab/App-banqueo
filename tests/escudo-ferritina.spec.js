// Escudo de ferritina: ilustración de Jorge puesta en Hemi y las 4 escenas del logro «Ferritina».
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, dia, LOGROS } = require('./ayudantes');
const { accesorioEn, tapadosPx } = require('./pixeles');

const RAIZ = path.join(__dirname, '..');
const ESCENAS = [1, 2, 3, 4].map((n) => `img/logros/escudo-ferritina-${n}.webp`);

test('las imágenes del escudo existen y pesan poco', () => {
  expect(fs.statSync(path.join(RAIZ, 'img/accesorios/escudo-ferritina.webp')).size).toBeLessThan(60 * 1024);
  for (const f of ESCENAS) expect(fs.statSync(path.join(RAIZ, f)).size, f).toBeLessThan(100 * 1024);
});

// ---------- Hemi con el escudo ----------
test('Hemi lleva la ilustración del escudo en un brazo y el otro sigue la pose', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    const dibujo = (equip) => {
      const d = document.createElement('div');
      d.innerHTML = hemi({ animo: 'feliz', equip });
      return d;
    };
    const [con, sin] = [dibujo(['escudoFerritina']), dibujo([])];
    return {
      img: con
        .querySelector('.hemi-brazo-escudo [data-accesorio="escudoFerritina"] image')
        .getAttribute('href'),
      izquierdo: con.querySelectorAll('.hemi-brazo-i').length,
      igual: con.querySelector('.hemi-brazo-d').innerHTML === sin.querySelector('.hemi-brazo-d').innerHTML,
    };
  });
  expect(r).toEqual({ img: 'img/accesorios/escudo-ferritina.webp', izquierdo: 0, igual: true });
});

test('el escudo no tapa ojos, cejas, boca, mochila ni burbujas en ningún ánimo', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate(() =>
    [...Object.keys(ANIMOS).map((animo) => ({ animo })), { animo: 'sonriente', indignado: true }].map((c) => [
      JSON.stringify(c),
      hemi({ ...c, equip: ['escudoFerritina'] }),
      hemi(c),
    ]),
  );
  const boca = [
    [104, 122],
    [118, 124],
    [130, 122],
  ];
  for (const [cara, con, sin] of casos) {
    expect(await tapadosPx(page, con, sin), cara).toEqual([]);
    expect(await accesorioEn(page, con, boca), cara).toEqual(['', '', '']);
  }
});

test('en la tienda Hemi repite las 4 escenas: guardia, empuje, bloqueo y pulgar arriba', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { owned: ['escudoFerritina'] } });
  const svg = page.locator('[data-item="escudoFerritina"] svg');
  await expect(svg).toHaveClass(/anim-escudo/);
  for (const i of [0, 1, 2, 3])
    await expect(svg.locator(`.hemi-brazo-d.hemi-fase-${i}, .hemi-fase-${i}`)).not.toHaveCount(0);
  await expect(svg.locator('.hemi-brazo-escudo')).toHaveCount(1);
});

// ---------- El logro ----------
const SIN_FERRITINA = LOGROS.filter((l) => l !== 'ferritina');
const GANADO = { logros: SIN_FERRITINA, streak: 240, lastDay: dia(-1), owned: [], equip: [] };
const celebra = (page) => page.locator('#celebra');
const saltar = (page) => celebra(page).getByRole('button', { name: 'Saltar' });
const continuar = (page) => celebra(page).getByRole('button', { name: 'Continuar' });

test('Ferritina da el escudo y se lo pone en lugar de lo que tenía en la mano', async ({ app }) => {
  await app.abrir({ estado: { ...GANADO, owned: ['cafeGuardia'], equip: ['cafeGuardia'] } });
  const s = await app.estado();
  expect(s.owned).toContain('escudoFerritina');
  expect(s.equip).toEqual(['escudoFerritina']);
});

test('quien ya tenía el logro conserva lo que lleva puesto y no ve la celebración', async ({ app, page }) => {
  await app.abrir({
    estado: { logros: [...LOGROS], owned: ['escudoFerritina', 'cafeGuardia'], equip: ['cafeGuardia'] },
  });
  expect((await app.estado()).equip).toEqual(['cafeGuardia']);
  await expect(celebra(page)).toHaveCount(0);
});

test('al ganarlo pasan las 4 escenas y termina sola en el cierre', async ({ app, page }) => {
  await app.abrir({ estado: GANADO });
  await expect(celebra(page)).toBeVisible();
  await expect(app.toasts()).not.toContainText('Ferritina');
  const imgs = celebra(page).locator('.celebra-escenas img');
  expect(await imgs.evaluateAll((l) => l.map((i) => i.getAttribute('src')))).toEqual(ESCENAS);
  await expect(continuar(page)).toBeFocused({ timeout: 9000 });
  await expect(imgs).toHaveCount(0);
  await expect(celebra(page).locator(`img[src="${ESCENAS[3]}"]`)).toBeVisible();
  await expect(celebra(page).getByRole('heading')).toHaveText('¡Logro: Ferritina (Hierro de reserva)!');
  await expect(continuar(page)).toHaveAccessibleDescription('Escudo de ferritina Hemi ya lo lleva puesto.');
  await continuar(page).click();
  await expect(celebra(page)).toHaveCount(0);
});

for (const forma of ['Saltar', 'Escape'])
  test(`las escenas: ${forma} lleva al cierre`, async ({ app, page }) => {
    await app.abrir({ estado: GANADO });
    await expect(saltar(page)).toBeVisible();
    if (forma === 'Saltar') await saltar(page).click();
    else await page.keyboard.press('Escape');
    await expect(continuar(page)).toBeFocused();
    await expect(saltar(page)).toHaveCount(0);
  });

test('las escenas: con reducir movimiento sale solo la última', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: GANADO });
  await expect(continuar(page)).toBeFocused();
  await expect(celebra(page).locator('img')).toHaveCount(1);
  await expect(celebra(page).locator('img')).toHaveAttribute('src', ESCENAS[3]);
});

test('las escenas: si una no carga, va al cierre con el premio', async ({ app, page }) => {
  await page.route('**/escudo-ferritina-2.webp', (r) =>
    r.fulfill({ status: 200, contentType: 'image/webp', body: 'no es una imagen' }),
  );
  await app.abrir({ estado: GANADO });
  await expect(continuar(page)).toBeFocused({ timeout: 2500 }); // antes de lo que duran las escenas
  await expect(celebra(page)).toContainText('Escudo de ferritina');
});

test('Banco de sangre y Ferritina a la vez: una ventana después de la otra', async ({ app, page }) => {
  await app.abrir({
    estado: { ...GANADO, logros: SIN_FERRITINA.filter((l) => l !== 'bancoSangre'), total: 18000 },
  });
  await expect(celebra(page)).toHaveCount(1);
  await expect(celebra(page).getByRole('heading', { includeHidden: true })).toContainText('Banco de sangre');
  await saltar(page).click();
  await continuar(page).click();
  await expect(celebra(page)).toHaveCount(1);
  await expect(celebra(page).getByRole('heading', { includeHidden: true })).toContainText('Ferritina');
  await saltar(page).click();
  await continuar(page).click();
  await expect(celebra(page)).toHaveCount(0);
  expect((await app.estado()).equip).toEqual(
    expect.arrayContaining(['medallaPlatino', 'caraMewing', 'escudoFerritina']),
  );
});
