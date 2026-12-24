// Tienda: premios personales, catálogo de accesorios de Jorge, exclusivos y botiquín.
'use strict';

const { test, expect, HOY } = require('./ayudantes');

test('sin monedas suficientes no se puede canjear ni comprar', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 100 } });
  await expect(page.locator('[data-buy="p1"]')).toBeDisabled(); // 150
  await expect(page.locator('[data-buy="p2"]')).toBeDisabled(); // 300
  await expect(page.locator('[data-acc="pelitoSuerte"]')).toBeEnabled(); // 68
  await expect(page.locator('[data-acc="lentesRatonBiblioteca"]')).toBeEnabled(); // 85
  await expect(page.locator('[data-acc="gorraTurnoManana"]')).toBeDisabled(); // 102
});

test('canjear un premio pide confirmación y lo registra', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 200 } });
  await page.locator('[data-buy="p1"]').click();
  await expect(page.locator('#confirmBox')).toContainText(
    '¿Canjear “Un episodio de mi serie” por 150 monedas?',
  );
  await page.locator('#cn').click();
  await expect(page.locator('#confirmBox')).toBeEmpty();
  expect((await app.estado()).coins).toBe(200);

  await page.locator('[data-buy="p1"]').click();
  await page.locator('#cy').click();
  await expect(app.toasts()).toContainText('¡Disfruta: Un episodio de mi serie!');
  await expect(page.locator('#h-coins')).toHaveText('50');
  expect((await app.estado()).canjes).toEqual([
    { nombre: 'Un episodio de mi serie', costo: 150, fecha: HOY },
  ]);
  await expect(page.locator('#view')).toContainText(`${HOY} · Un episodio de mi serie · 150`);
});

test('agregar y quitar premios', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda' });
  await page.fill('#pn', 'Salida al cine');
  await page.fill('#pc', '250');
  await page.getByRole('button', { name: 'Agregar' }).click();
  const tarjeta = page.locator('.card', { hasText: 'Salida al cine' });
  await expect(tarjeta).toContainText('250');
  expect((await app.estado()).premios.at(-1)).toMatchObject({ nombre: 'Salida al cine', costo: 250 });

  await tarjeta.getByRole('button', { name: 'Quitar' }).click();
  await expect(page.locator('.card', { hasText: 'Salida al cine' })).toHaveCount(0);
  expect((await app.estado()).premios).toHaveLength(2);
});

test('un premio sin nombre no se agrega', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda' });
  await page.getByRole('button', { name: 'Agregar' }).click();
  expect((await app.estado()).premios).toHaveLength(2); // el formulario no se envió
});

test('un premio con nombre de solo espacios no se agrega (corregido en la fase 3)', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda' });
  await page.fill('#pn', '   ');
  await page.getByRole('button', { name: 'Agregar' }).click();
  await expect(app.toasts()).toContainText('Escribe un nombre para el premio');
  const premios = (await app.estado())?.premios ?? [];
  expect(premios.filter((p) => !p.nombre.trim())).toEqual([]);
});

test('comprar un accesorio lo equipa, y se puede quitar y volver a poner', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 100 } });
  await page.locator('[data-acc="lentesRatonBiblioteca"]').click();
  await expect(app.toasts()).toContainText('Hemi estrena lentes de ratón de biblioteca');
  await expect(page.locator('[data-eq="lentesRatonBiblioteca"]')).toHaveText('Puesto');
  await expect(page.locator('[data-acc="pelitoSuerte"]')).toBeDisabled(); // quedan 15
  expect(await app.estado()).toMatchObject({
    coins: 15,
    owned: ['lentesRatonBiblioteca'],
    equip: ['lentesRatonBiblioteca'],
  });

  await page.locator('[data-eq="lentesRatonBiblioteca"]').click();
  await expect(page.locator('[data-eq="lentesRatonBiblioteca"]')).toHaveText('Ponérselo');
  expect(await app.estado()).toMatchObject({ owned: ['lentesRatonBiblioteca'], equip: [] });
});

test('el pelito: rareza, texto y días estimados', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 0 } });
  const pelito = page.locator('[data-item="pelitoSuerte"]');
  await expect(pelito.locator('h3')).toHaveText('El pelito de la suerte');
  await expect(pelito.locator('.rareza')).toHaveText('Básico');
  await expect(pelito).toContainText('Dicen que da suerte en los exámenes.');
  await expect(pelito).toContainText('≈ 5 días de banqueo');
});

test('filtrar la tienda por espacio', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda' });
  await page.locator('.chip', { hasText: 'Pies' }).click();
  await expect(page.locator('[data-acc]')).toHaveCount(1);
  await expect(page.locator('.shop [data-item]')).toHaveCount(6);
  await expect(page.locator('.chip', { hasText: 'Pies' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.chip', { hasText: 'Todos' }).click();
  await expect(page.locator('[data-acc]')).toHaveCount(14);
});

test('en el celular, los filtros de la tienda miden 44 px o más de alto', async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.abrir({ vista: 'tienda' });
  const altos = await page
    .locator('.chip')
    .evaluateAll((cs) => cs.map((c) => c.getBoundingClientRect().height));
  expect(altos.length).toBe(9);
  for (const h of altos) expect(h).toBeGreaterThanOrEqual(44);
});

test('tocar el dibujo de un accesorio no lo compra', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 500 } });
  await page.locator('[data-item="pelitoSuerte"] svg').click();
  expect((await app.estado()).coins).toBe(500);
});

test('los accesorios puestos se ven en la mascota del inicio', async ({ app, page }) => {
  const puestos = [
    'chulloAndino',
    'lentesRatonBiblioteca',
    'bigoteDoctorCabecera',
    'zuecosQuirofano',
    'cafeGuardia',
  ];
  await app.abrir({ estado: { owned: puestos, equip: puestos } });
  await expect(page.locator('.cuarto svg.mascot')).toHaveAttribute('data-equip', puestos.join(' '));
});

test('un accesorio por espacio: ponerse otro de la cabeza quita el anterior', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { owned: ['chulloAndino', 'corona'], equip: ['corona'] } });
  await page.locator('[data-eq="chulloAndino"]').click();
  expect((await app.estado()).equip).toEqual(['chulloAndino']);
  await page.locator('[data-eq="corona"]').click();
  expect((await app.estado()).equip).toEqual(['corona']);
});

test('los exclusivos no se venden: se ganan con logros o etapas', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 9999 } });
  await expect(page.locator('[data-acc="corona"]')).toHaveCount(0);
  await expect(page.locator('[data-item="corona"] .meta')).toHaveText('«SatO₂ 100 %»');
  await expect(page.locator('[data-item="bataInterno"] .meta')).toHaveText('Interno · nivel 20');
  await expect(page.locator('h2.sec:has-text("Exclusivos") ~ .shop .item.bloqueado')).toHaveCount(20);
});

test('las prendas de etapa se ganan al evolucionar y se pueden quitar para lucir otra cosa', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { xp: 117450, owned: ['amboInterno'] } }); // Interno: nivel 20
  expect((await app.estado()).equip).toEqual(['fotocheck', 'libreta', 'bataInterno']);
  await page.locator('[data-eq="amboInterno"]').click(); // mismo espacio que la bata
  expect((await app.estado()).equip).toEqual(['fotocheck', 'libreta', 'amboInterno']);
});

test('estetoscopio arcoíris: se elige el color', async ({ app, page }) => {
  await app.abrir({
    vista: 'tienda',
    estado: { owned: ['estetoscopioArcoiris'], equip: ['estetoscopioArcoiris'] },
  });
  await page.getByRole('button', { name: 'Color: rosado' }).click();
  await expect(page.getByRole('button', { name: 'Color: morado' })).toBeVisible();
  await app.ir('inicio');
  await expect(page.locator('.cuarto [data-accesorio="estetoscopioArcoiris"]')).toHaveAttribute(
    'data-variante',
    'morado',
  );
});

test('los accesorios reaccionan al estado de Hemi', async ({ app, page }) => {
  const puestos = ['pelitoSuerte', 'zapatillasRacha'];
  await app.abrir({
    estado: {
      owned: puestos,
      equip: puestos,
      streak: 5,
      lastDay: HOY,
      inicio: '2026-11-01',
      ultimaApertura: '2026-11-23',
    },
  });
  // 3+ días sin llegar al mínimo → blanco: el pelito se marchita; 5 días de racha → zapatillas en el color 5
  await expect(page.locator('.cuarto [data-accesorio="pelitoSuerte"]')).toHaveAttribute(
    'data-variante',
    'marchito',
  );
  await expect(page.locator('.cuarto [data-accesorio="zapatillasRacha"]')).toHaveAttribute(
    'data-variante',
    'r5',
  );
});

test('migración: los accesorios provisionales pasan al catálogo y la medalla se devuelve', async ({
  app,
}) => {
  await app.abrir({
    estado: { coins: 10, owned: ['lentes', 'mascarilla', 'gorro', 'medalla'], equip: ['lentes', 'medalla'] },
  });
  expect(await app.estado()).toMatchObject({
    coins: 210,
    owned: ['lentesRatonBiblioteca', 'mascarillaTurno', 'gorroQuirofanoPrimerDia'],
    equip: ['lentesRatonBiblioteca'],
  });
});

test('botiquín: comprar una pastilla de sulfato ferroso y un certificado de guardia, y usarlo', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 200 } });
  await page.locator('[data-cons="sulfato"]').click();
  await expect(app.toasts()).toContainText('Compraste: Sulfato ferroso (1 pastilla)');
  await page.locator('[data-cons="guardia"]').click();
  expect(await app.estado()).toMatchObject({ coins: 200 - 128 - 68, inventario: { sulfato: 1, guardia: 1 } });
  await page.getByRole('button', { name: 'Usar hoy' }).click();
  await expect(app.toasts()).toContainText('hoy Hemi no se enferma');
  await expect(page.getByRole('button', { name: 'Usado hoy' })).toBeDisabled();
  expect(await app.estado()).toMatchObject({ guardias: [HOY], inventario: { guardia: 0 } });
});

test('sin monedas suficientes no se pueden comprar consumibles', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 67 } }); // sulfato 128, guardia 68
  await expect(page.locator('[data-cons="sulfato"]')).toBeDisabled();
  await expect(page.locator('[data-cons="guardia"]')).toBeDisabled();
});

test('el sulfato ferroso cuesta 128 monedas por pastilla', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 127 } });
  await expect(page.locator('[data-cons="sulfato"]')).toHaveText('128');
  await expect(page.locator('[data-cons="sulfato"]')).toBeDisabled();
  await expect(page.locator('[data-cons="guardia"]')).toBeEnabled();
});

test('el tratamiento completo son 3 pastillas: se compran de una en una', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 400 } });
  for (let i = 0; i < 3; i++) await page.locator('[data-cons="sulfato"]').click();
  expect(await app.estado()).toMatchObject({ coins: 400 - 3 * 128, inventario: { sulfato: 3 } });
  await expect(page.locator('[data-cons="sulfato"]')).toBeDisabled(); // quedan 16
});

test('todo premio (logro o etapa) se dibuja en Hemi al ponérselo', async ({ app, page }) => {
  await app.abrir();
  const sinDibujo = await page.evaluate(() =>
    CATALOGO.filter((a) => !a.c && !hemi({ equip: [a.id] }).includes(`data-accesorio="${a.id}"`)).map(
      (a) => a.id,
    ),
  );
  // Esperan la ilustración de Jorge (salen en el taller): al llegar una, sale de esta lista
  expect(sinDibujo).toEqual(['pulserasHierro', 'bisturiDorado', 'diplomaEnrollado']);
});
