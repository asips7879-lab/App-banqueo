// Tienda: premios personales y accesorios de la mascota.
'use strict';

const { test, expect, HOY } = require('./ayudantes');

test('sin monedas suficientes no se puede canjear ni comprar', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 100 } });
  await expect(page.locator('[data-buy="p1"]')).toBeDisabled(); // 150
  await expect(page.locator('[data-buy="p2"]')).toBeDisabled(); // 300
  await expect(page.locator('[data-acc="lentes"]')).toBeEnabled(); // 60
  await expect(page.locator('[data-acc="mascarilla"]')).toBeEnabled(); // 80
  await expect(page.locator('[data-acc="gorro"]')).toBeDisabled(); // 120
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
  await page.locator('[data-acc="lentes"]').click();
  await expect(app.toasts()).toContainText('Hemi estrena lentes de lectura');
  await expect(page.locator('[data-eq="lentes"]')).toHaveText('Puesto');
  await expect(page.locator('[data-acc="mascarilla"]')).toBeDisabled(); // quedan 40
  expect(await app.estado()).toMatchObject({ coins: 40, owned: ['lentes'], equip: ['lentes'] });

  await page.locator('[data-eq="lentes"]').click();
  await expect(page.locator('[data-eq="lentes"]')).toHaveText('Ponérselo');
  expect(await app.estado()).toMatchObject({ owned: ['lentes'], equip: [] });
  await page.locator('[data-eq="lentes"]').click();
  await expect(page.locator('[data-eq="lentes"]')).toHaveText('Puesto');
});

test('los accesorios puestos se ven en la mascota del inicio', async ({ app, page }) => {
  await app.abrir({
    estado: { owned: ['lentes', 'mascarilla', 'gorro'], equip: ['lentes', 'mascarilla', 'gorro'] },
  });
  await expect(page.locator('.hero svg')).toHaveAttribute('data-equip', 'lentes mascarilla gorro');
});

test('un accesorio por espacio: ponerse otro de la cabeza quita el anterior', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { owned: ['gorro', 'corona'], equip: ['corona'] } });
  await page.locator('[data-eq="gorro"]').click();
  expect((await app.estado()).equip).toEqual(['gorro']);
  await page.locator('[data-eq="corona"]').click();
  expect((await app.estado()).equip).toEqual(['corona']);
});

test('los exclusivos no se venden: se ganan con logros', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 9999 } });
  await expect(page.locator('[data-acc="corona"]')).toHaveCount(0);
  await expect(page.locator('.item.bloqueado', { hasText: 'Corona' })).toContainText('Logro: SatO₂ 100 %');
  await expect(page.locator('.item.bloqueado')).toHaveCount(7);
});

test('botiquín: comprar sulfato ferroso (3 dosis) y un certificado de guardia, y usarlo', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 200 } });
  await page.locator('[data-cons="sulfato"]').click();
  await expect(app.toasts()).toContainText('Compraste: Sulfato ferroso (caja de 3 dosis)');
  await page.locator('[data-cons="guardia"]').click();
  expect(await app.estado()).toMatchObject({ coins: 200 - 75 - 60, inventario: { sulfato: 3, guardia: 1 } });
  await page.getByRole('button', { name: 'Usar hoy' }).click();
  await expect(app.toasts()).toContainText('hoy Hemi no se enferma');
  await expect(page.getByRole('button', { name: 'Usado hoy' })).toBeDisabled();
  expect(await app.estado()).toMatchObject({ guardias: [HOY], inventario: { guardia: 0 } });
});

test('sin monedas suficientes no se pueden comprar consumibles', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 59 } }); // sulfato 75, guardia 60
  await expect(page.locator('[data-cons="sulfato"]')).toBeDisabled();
  await expect(page.locator('[data-cons="guardia"]')).toBeDisabled();
});

test('el sulfato ferroso cuesta 75 monedas', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 74 } });
  await expect(page.locator('[data-cons="sulfato"]')).toHaveText('75');
  await expect(page.locator('[data-cons="sulfato"]')).toBeDisabled();
  await expect(page.locator('[data-cons="guardia"]')).toBeEnabled();
});
