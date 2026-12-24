// Armario (#armario): Hemi se prueba lo que ya es suyo. Se llega por el casillero desde el Inicio.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, neutro, dia } = require('./ayudantes');

const MIOS = ['gorroAprobe', 'ternoSustentacion', 'estetoscopioArcoiris', 'sombreroChalan'];
const CON = neutro({ owned: MIOS, equip: ['ternoSustentacion'] });
// Los logros de `neutro` regalan accesorios: deja solo estos
const soloMios = (page, owned) =>
  page.evaluate((owned) => {
    S.owned = owned;
    route();
  }, owned);
const puesto = (page) => page.locator('.vestidor svg.mascot').getAttribute('data-equip');

test('las imágenes del Armario existen y pesan poco', () => {
  for (const [n, kb] of [
    ['vestidor', 220],
    ['vestidor-celular', 220],
    ['vaso', 220],
    ['casillero-cerrado', 60],
    ['casillero-puerta', 60],
    ['casillero-abierto', 60],
  ])
    expect(fs.statSync(path.join(__dirname, '..', `img/armario/${n}.webp`)).size, n).toBeLessThan(kb * 1024);
});

test('muestra por zona solo los accesorios propios y deja marcada la pestaña Inicio', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: CON, vista: 'armario' });
  await soloMios(page, MIOS);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Armario');
  await expect(page.locator('#nav a.on')).toHaveAttribute('href', '#inicio');
  expect(await page.locator('.prenda').evaluateAll((l) => l.map((b) => b.dataset.prenda).sort())).toEqual(
    [...MIOS].sort(),
  );
  await expect(page.locator('.ropero h2')).toHaveText(['Cabeza', 'Cuello', 'Cuerpo']);
  await page.getByRole('link', { name: 'Volver al Inicio' }).click();
  await expect(page.locator('.cuarto')).toBeVisible();
});

test('un toque se lo pone y otro se lo quita, sin perder el foco, y queda guardado', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: CON, vista: 'armario' });
  const gorro = page.getByRole('button', { name: 'Gorro' }).first(),
    chalan = page.locator('[data-prenda="sombreroChalan"]'),
    aprobe = page.locator('[data-prenda="gorroAprobe"]');
  await expect(gorro).toBeVisible();
  await expect(aprobe).toHaveAttribute('aria-pressed', 'false');
  await aprobe.click();
  await expect(aprobe).toHaveAttribute('aria-pressed', 'true');
  await expect(aprobe).toBeFocused();
  await expect.poll(() => puesto(page)).toContain('gorroAprobe');
  // uno por zona
  await chalan.press('Enter');
  await expect(chalan).toHaveAttribute('aria-pressed', 'true');
  await expect(aprobe).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => puesto(page)).not.toContain('gorroAprobe');
  await chalan.click();
  await expect.poll(() => puesto(page)).toBe('ternoSustentacion');
  expect((await app.estado()).equip).toEqual(['ternoSustentacion']);
});

test('con el teclado, en celular, nada de la lista queda tapado', async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.abrir({ estado: CON, vista: 'armario' });
  const n = await page.locator('.ropero :is(button, a)').count();
  await page.locator('.armario-cabeza a').focus();
  for (let i = 0; i < n; i++) {
    await page.keyboard.press('Tab');
    const seVe = await page.evaluate(() => {
      const e = document.activeElement,
        r = e.getBoundingClientRect();
      return [r.top + 6, r.bottom - 6].every((y) =>
        e.contains(document.elementFromPoint(r.left + r.width / 2, y)),
      );
    });
    expect.soft(seVe, await page.evaluate(() => document.activeElement.textContent)).toBe(true);
  }
});

test('cambia el color del estetoscopio arcoíris', async ({ app, page }) => {
  await app.abrir({ estado: CON, vista: 'armario' });
  const antes = await page.evaluate(() => S.colorEsteto);
  await page.locator('[data-color]').click();
  const ahora = await page.evaluate(() => S.colorEsteto);
  expect(ahora).not.toBe(antes);
  await expect(page.locator('[data-color]')).toHaveText(`Color: ${ahora}`);
});

test('sin accesorios, manda a la Tienda', async ({ app, page }) => {
  await app.abrir({ estado: neutro(), vista: 'armario' });
  await soloMios(page, []);
  await expect(page.locator('.prenda')).toHaveCount(0);
  await page.getByRole('link', { name: 'Ir a la Tienda' }).click();
  await expect(page.locator('#nav a.on')).toHaveAttribute('href', '#tienda');
});

test('Hemi cabe entero sobre la alfombra y nada se sale a los lados', async ({ app, page }) => {
  // todo lo que tiene dibujo: la lista más larga posible
  await app.abrir({ vista: 'armario', estado: neutro({ xp: 1e6 }) });
  await page.evaluate(() => {
    S.owned = CATALOGO.filter((a) => DIBUJO_ACC[a.id]).map((a) => a.id);
    S.equip = ['sombreroMagoNota'];
    route();
  });
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 720],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const r = await page.evaluate(() => {
      const caja = (s) => document.querySelector(s).getBoundingClientRect(),
        v = caja('.vestidor'),
        h = caja('.vestidor svg.mascot'),
        gorro = caja('.vestidor [data-accesorio="sombreroMagoNota"]'),
        lista = caja('.ropero');
      return {
        dentro: h.left >= v.left && h.right <= v.right && gorro.top >= v.top && h.bottom <= v.bottom + 1,
        tapado: lista.left < h.right && lista.top < h.bottom - 1,
        sobra: document.documentElement.scrollWidth - innerWidth,
        chicos: [...document.querySelectorAll('#view :is(button, a)')].filter((b) => {
          const c = b.getBoundingClientRect();
          return c.width < 44 || c.height < 44;
        }).length,
      };
    });
    expect.soft(r, `${width} px`).toEqual({ dentro: true, tapado: false, sobra: 0, chicos: 0 });
  }
});

// ---------- El viaje por el casillero ----------
const enArmario = (page, timeout = 15000) =>
  expect(page.getByRole('heading', { name: 'Armario' })).toBeVisible({ timeout });
const limpio = async (page) => {
  await expect(page.locator('.viaje')).toHaveCount(0);
  await expect(page.locator('.casillero')).toHaveCount(0);
};

test('con clic derecho sobre Hemi viaja por el casillero hasta el Armario', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ name: 'Ana <b>' }) });
  const [x, y] = await page.locator('.cuarto').evaluate((c) => {
    c.scrollIntoView({ block: 'center' });
    const r = c.querySelector('svg.mascot').getBoundingClientRect();
    return [r.left + r.width * 0.49, r.top + r.height * 0.5];
  });
  await page.mouse.click(x, y, { button: 'right' });
  await expect(page.locator('.casillero .placa')).toHaveText('Ana <b>');
  await expect(page.locator('.viaje')).toBeFocused();
  await expect(page.locator('.cuarto svg.mascot')).toHaveClass(/\bcamina\b/, { timeout: 5000 });
  await expect(page.locator('.viaje .vaso')).toBeVisible({ timeout: 10000 });
  await enArmario(page);
  await expect(page.locator('.casillero.puerta')).toHaveCount(1); // sale por el casillero…
  await expect(page.locator('.viaje')).toHaveCount(0, { timeout: 10000 }); // …y este se va
  await limpio(page);
  await expect(page.getByRole('heading', { name: 'Armario' })).toBeFocused();
  // queda sobre la alfombra, de pie y entero
  const r = await page.locator('.vestidor .anda').evaluate((a) => ({
    suelto: a.getAnimations({ subtree: true }).filter((x) => !x.animationName).length,
    estilo: a.style.getPropertyValue('--lugar'),
  }));
  expect(r).toEqual({ suelto: 0, estilo: '' });
});

test('fuera de Hemi, el clic derecho es el de siempre', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  const frena = await page.evaluate(() =>
    ['.cuarto', '.cuarto .hemi-inclina path'].map((s) => {
      const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      document.querySelector(s).dispatchEvent(e);
      return e.defaultPrevented;
    }),
  );
  expect(frena).toEqual([false, true]);
});

test('en celular, mantenerlo presionado; un toque corto o deslizar no', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  const toca = (ms, mueve) =>
    page.evaluate(
      async ([ms, mueve]) => {
        const e = document.querySelector('.cuarto .hemi-inclina path'),
          da = (t, y) =>
            e.dispatchEvent(
              new PointerEvent(t, { bubbles: true, pointerType: 'touch', clientX: 100, clientY: y }),
            );
        da('pointerdown', 100);
        if (mueve) da('pointermove', 130);
        await new Promise((r) => setTimeout(r, ms));
        da('pointerup', 100);
        return document.querySelectorAll('.viaje').length;
      },
      [ms, mueve],
    );
  expect(await toca(200, false)).toBe(0);
  expect(await toca(700, true)).toBe(0);
  expect(await toca(700, false)).toBe(1);
});

test('aunque se pida dos veces hay un solo viaje, y un toque lo salta', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await page.evaluate(() => {
    irAlArmario();
    irAlArmario();
    $('#armario-btn').click();
  });
  await expect(page.locator('.viaje')).toHaveCount(1);
  await page.getByRole('button', { name: 'Saltar la animación' }).click();
  await enArmario(page, 1500);
  await limpio(page);
});

test('si lo llaman a medio saludo de apertura, deja el saludo y va', async ({ app, page }) => {
  for (const id of ['sombreroChalan', 'pulserasHierro']) {
    await app.abrir({ estado: neutro({ owned: [id], equip: [id] }) });
    const svg = page.locator('.cuarto svg.mascot');
    await expect(svg).toHaveClass(/anim-(chalan|hierro)/);
    await page.locator('#armario-btn').click();
    await expect(page.locator('.casillero.puerta')).toHaveCount(1);
    await expect(svg).not.toHaveClass(/anim-/);
    await page.locator('.viaje').click();
    await expect(page.locator('.vestidor svg.mascot')).toHaveAttribute('data-equip', id);
  }
});

test('el casillero sale del lado con más espacio', async ({ app, page }) => {
  for (const [lugar, lado] of [
    [0.1, 'derecha'],
    [0.9, 'izquierda'],
  ]) {
    await app.abrir({ estado: neutro() });
    const r = await page.evaluate(async (lugar) => {
      clearTimeout(relojPaseo);
      document.querySelector('.anda').style.setProperty('--lugar', lugar);
      irAlArmario();
      while (!document.querySelector('.casillero')) await new Promise(requestAnimationFrame);
      const c = document.querySelector('.casillero').getBoundingClientRect(),
        q = document.querySelector('.cuarto').getBoundingClientRect();
      return c.left + c.width / 2 > q.left + q.width / 2 ? 'derecha' : 'izquierda';
    }, lugar);
    expect(r).toBe(lado);
    await page.reload();
  }
});

test('si se va a otra pantalla a medio viaje, se queda en esa', async ({ app, page }) => {
  await app.abrir({ estado: neutro(), vista: 'progreso' });
  await app.ir('inicio');
  await page.locator('#armario-btn').click();
  await expect(page.locator('.viaje')).toHaveCount(1);
  await page.goBack();
  await limpio(page);
  await page.waitForTimeout(600);
  await expect(page.locator('#nav a.on')).toHaveAttribute('href', '#progreso');
});

test('si el Inicio se vuelve a dibujar a medio viaje, llega directo', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await page.locator('#armario-btn').click();
  await expect(page.locator('.casillero.puerta')).toHaveCount(1);
  await page.evaluate(() => route());
  await enArmario(page, 1500);
  await limpio(page);
});

test('si las imágenes no cargan, llega igual', async ({ app, page }) => {
  await page.route(/img\/armario/, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: '' }));
  await app.abrir({ estado: neutro() });
  await page.locator('#armario-btn').click();
  await enArmario(page);
  await expect(page.locator('.viaje')).toHaveCount(0, { timeout: 10000 });
  await limpio(page);
});

test('con «reducir movimiento» va directo', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: CON });
  await page.locator('#armario-btn').click();
  await enArmario(page, 1000);
  await limpio(page);
  await page.locator('[data-prenda="gorroAprobe"]').click();
  expect(await puesto(page)).toContain('gorroAprobe');
});

test('con repaso pendiente, Hemi viaja enojado y el cartel sale al llegar', async ({ app, page }) => {
  await app.abrir({
    estado: neutro({
      inicio: dia(-10),
      ultimaApertura: dia(-1),
      dias: { [dia(-1)]: 20 },
      srs: { f01: { box: 0, due: dia(-1), danger: false } },
      repasoHoy: { fecha: dia(-1), ids: ['f01'], hechas: [], atrasado: false },
    }),
  });
  await page.locator('#armario-btn').click();
  await expect(page.locator('.cuarto svg.mascot')).toHaveAttribute('data-indignado', '1');
  await page.waitForTimeout(2500); // el cartel del Inicio saldría a los 2 s
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toBeVisible({ timeout: 12000 });
  await limpio(page);
});
