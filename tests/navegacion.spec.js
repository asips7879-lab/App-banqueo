// Vistas, navegación, encabezado, mascota y diseño responsive.
'use strict';

const { test, expect, HOY, dia } = require('./ayudantes');

const VISTAS = [
  ['inicio', 'Hemi'],
  ['banquear', 'Arma tu banqueo'],
  ['repaso', 'Repaso espaciado'],
  ['tienda', 'Tienda'],
  ['progreso', 'Progreso'],
  ['ajustes', 'Ajustes'],
];

test('las seis vistas cargan desde la navegación', async ({ app, page }) => {
  await app.abrir();
  for (const [vista, titulo] of VISTAS) {
    await app.ir(vista);
    await expect(page.locator('#view h1').first()).toHaveText(titulo);
    await expect(page).toHaveURL(new RegExp(`#${vista}$`));
  }
});

test('una dirección desconocida muestra Inicio', async ({ app, page }) => {
  await app.abrir({ vista: 'no-existe' });
  await expect(page.locator('.hero h1')).toHaveText('Hemi');
  await expect(page.locator('#nav a.on')).toHaveText('Inicio');
});

test('el encabezado muestra el nivel y las monedas', async ({ app, page }) => {
  await app.abrir({ estado: { xp: 700, coins: 42 } });
  await expect(page.locator('#h-lvl')).toHaveText('Nv 3');
  await expect(page.locator('#h-coins')).toHaveText('42');
});

const PRENDAS = [
  '',
  'fotocheck libreta',
  'fotocheck libreta bataInterno',
  'libreta bataInterno estetoscopio',
  'libreta estetoscopio bataLarga birrete',
];
// Curva: 175 × L^1,5 XP por nivel, redondeado a 50. Etapas: Cachimbo 1, Externo 4, Interno 8, Residente 13, Especialista 20.
for (const [xp, nivel, etapa, i] of [
  [0, 1, 'Cachimbo', 0],
  [199, 1, 'Cachimbo', 0],
  [200, 2, 'Cachimbo', 0],
  [1600, 4, 'Externo', 1],
  [10750, 8, 'Interno', 2],
  [38650, 13, 'Residente', 3],
  [117450, 20, 'Especialista', 4],
]) {
  test(`${xp} XP → nivel ${nivel}, etapa ${etapa}`, async ({ app, page }) => {
    await app.abrir({ estado: { xp } });
    await expect(page.locator('.hero .small').first()).toHaveText(`${etapa} · Nivel ${nivel}`);
    const hemi = page.locator('.hero svg');
    await expect(hemi).toHaveAttribute('data-etapa', String(i));
    // Las prendas de la etapa se ganan y se ponen solas (Cachimbo: solo la mochila)
    await expect(hemi).toHaveAttribute('data-equip', PRENDAS[i]);
  });
}

test('las etapas cambian la ropa, nunca el color: el color es la salud', async ({ app, page }) => {
  await app.abrir({ estado: { xp: 117450 } });
  await expect(page.locator('.hero svg')).toHaveAttribute('data-salud', 'normal');
});

test('en móvil la navegación va abajo y ninguna vista se desborda a lo ancho', async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.abrir();
  for (const [vista] of VISTAS) {
    await app.ir(vista);
    const caja = await page.locator('#nav').boundingBox();
    expect(caja.y + caja.height).toBeGreaterThan(800);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('en escritorio la navegación va arriba', async ({ app, page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await app.abrir();
  const caja = await page.locator('#nav').boundingBox();
  expect(caja.y).toBeLessThan(10);
});

for (const ancho of [1000, 1023]) {
  test(`a ${ancho} px (tablet) la navegación va abajo, con íconos`, async ({ app, page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await app.abrir();
    const caja = await page.locator('#nav').boundingBox();
    expect(caja.y).toBeGreaterThan(700);
    await expect(page.locator('#nav a svg').first()).toBeVisible();
  });
}

for (const ancho of [1024, 1100, 1280]) {
  test(`a ${ancho} px la navegación va arriba sin chocar con el nivel y las monedas`, async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await app.abrir({ estado: { xp: 3675, coins: 12345 } }); // píldoras anchas: "Nv 15" y 12345
    const espacio = await page.evaluate(() => {
      const pildoras = [...document.querySelectorAll('header .pill')].map(
        (e) => e.getBoundingClientRect().right,
      );
      return document.querySelector('#nav a').getBoundingClientRect().left - Math.max(...pildoras);
    });
    expect(espacio).toBeGreaterThanOrEqual(40);
    expect((await page.locator('#nav').boundingBox()).y).toBeLessThan(10);
  });
}

test('Hemi se mueve en Inicio, pero las miniaturas de la tienda quedan quietas', async ({ app, page }) => {
  await app.abrir();
  const hero = page.locator('.hero svg.mascot');
  await expect(hero).toHaveClass(/\bvivo\b/);
  const enMovimiento = await hero.evaluate((svg) => svg.getAnimations({ subtree: true }).length);
  expect(enMovimiento).toBeGreaterThan(0);
  await app.ir('tienda');
  await expect(page.locator('.item svg.mascot').first()).toBeVisible();
  expect(await page.locator('.item svg.mascot.vivo').count()).toBe(0);
});

test('con "reducir movimiento" Hemi no se anima', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const hero = page.locator('.hero svg.mascot');
  await expect(hero).toHaveClass(/\bvivo\b/);
  expect(await hero.evaluate((svg) => svg.getAnimations({ subtree: true }).length)).toBe(0);
});
