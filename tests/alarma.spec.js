// Alarma de repaso: cartel "Hora de repasar" y bloqueo.
'use strict';

const { test, expect, HOY, dia, neutro, bancoGrande, entradaExterna } = require('./ayudantes');

const PENDIENTE = neutro({ srs: { f01: { box: 0, due: HOY, danger: false } } });
const irA = (page, vista) => page.evaluate((v) => (location.hash = v), '#' + vista);
const cartel = (page) => page.getByRole('alertdialog', { name: 'Hora de repasar' });

test.describe('cartel "Hora de repasar"', () => {
  test('con repaso pendiente, bloquea Inicio, Banquear, Tienda, Progreso y Cuaderno', async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: PENDIENTE });
    for (const v of ['inicio', 'banquear', 'tienda', 'progreso', 'cuaderno']) {
      await irA(page, v);
      await expect(cartel(page)).toBeVisible();
    }
  });

  test('Repaso y Ajustes quedan libres', async ({ app, page }) => {
    await app.abrir({ vista: 'repaso', estado: PENDIENTE });
    await expect(cartel(page)).toBeHidden();
    await app.ir('ajustes');
    await expect(cartel(page)).toBeHidden();
  });

  test('título, texto, imagen, un solo botón con el foco, y "A repasar" lleva al repaso', async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: PENDIENTE });
    const c = cartel(page);
    await expect(c).toContainText('Click en "A repasar" para continuar.');
    await expect(c.getByRole('button')).toHaveCount(1);
    await expect(c.getByRole('button', { name: 'A repasar' })).toBeFocused();
    await expect.poll(() => c.locator('img').evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
    await c.getByRole('button', { name: 'A repasar' }).click();
    await expect(page).toHaveURL(/#repaso$/);
    await expect(c).toBeHidden();
  });

  test('Escape no lo cierra, ni dos veces seguidas', async ({ app, page }) => {
    await app.abrir({ estado: PENDIENTE });
    await expect(cartel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(cartel(page)).toBeVisible();
  });

  test('al terminar la lista del día, el cartel ya no aparece', async ({ app, page }) => {
    await app.abrir({ estado: PENDIENTE });
    await cartel(page).getByRole('button', { name: 'A repasar' }).click();
    await page.locator('#rgo').click();
    await app.responder();
    await app.siguiente();
    await app.ir('inicio');
    await expect(cartel(page)).toBeHidden();
  });

  test('un banqueo empezado antes de medianoche se termina y se ven los resultados', async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: neutro({ srs: { f01: { box: 0, due: dia(1), danger: false } } }) });
    await app.empezar({ cantidad: 2 });
    await app.responder();
    await app.siguiente();
    await app.cambiarFecha(dia(1));
    await app.responder();
    await app.siguiente();
    await expect(page.locator('#again')).toBeVisible(); // resultados
    await expect(cartel(page)).toBeHidden();
    await irA(page, 'inicio');
    await expect(cartel(page)).toBeVisible();
  });

  test('si la nube vuelve a dibujar con el cartel abierto, no se duplica ni da error', async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: PENDIENTE });
    await expect(cartel(page)).toBeVisible();
    await page.evaluate(() => {
      route();
      route();
    });
    await expect(page.locator('dialog#alarma')).toHaveCount(1);
    await expect(cartel(page)).toBeVisible();
  });

  test('una pregunta de la lista que ya no está en el banco no bloquea', async ({ app, page }) => {
    await app.abrir({
      estado: neutro({
        srs: { x99: { box: 0, due: HOY, danger: false } },
        repasoHoy: { fecha: HOY, ids: ['x99'], hechas: [], atrasado: true },
      }),
    });
    await expect(page.locator('#view h1')).toBeVisible();
    await expect(cartel(page)).toBeHidden();
  });

  test('en un celular de 360 px cabe con 16 px de margen y el botón mide 44 px o más', async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await app.abrir({ estado: PENDIENTE });
    // se mide cuando terminó la animación de entrada
    await cartel(page).evaluate((d) => Promise.all(d.getAnimations().map((a) => a.finished)));
    const caja = await cartel(page).boundingBox();
    expect(caja.x).toBeGreaterThanOrEqual(15.5);
    expect(caja.x + caja.width).toBeLessThanOrEqual(344.5);
    const boton = await cartel(page).getByRole('button').boundingBox();
    expect(boton.height).toBeGreaterThanOrEqual(44);
    expect(boton.width).toBeGreaterThanOrEqual(44);
  });
});

// ---------- Hemi indignado ----------
// Quedó una lista de repaso sin terminar. `ultima`: último día que abrió la app (y cumplió su meta).
const atrasado = (ultima) =>
  neutro({
    inicio: dia(-10),
    ultimaApertura: ultima,
    dias: { [ultima]: 20 },
    srs: { f01: { box: 0, due: ultima, danger: false } },
    repasoHoy: { fecha: ultima, ids: ['f01'], hechas: [], atrasado: false },
  });
const CASOS = [
  ['ayer no terminó el repaso', dia(-1), 'normal', 'sonriente', 'Tienes repasos atrasados. ¡Ponte al día!'],
  ['1 día sin entrar', dia(-2), 'palido', 'cansado', 'Me falta oxígeno… y tus repasos se acumularon.'],
  ['2 días sin entrar', dia(-3), 'palido', 'triste', 'Te extrañé estos días… y tus repasos se acumularon.'],
  [
    '3 o más días sin entrar',
    dia(-4),
    'blanco',
    'muy_triste',
    'Pensé que no volverías… y tus repasos se acumularon.',
  ],
];

test.describe('Hemi indignado', () => {
  test('con la melena, el indignado no se arregla el pelo', async ({ app, page }) => {
    await app.abrir({
      estado: { ...atrasado(dia(-1)), owned: ['melenaAlViento'], equip: ['melenaAlViento'] },
    });
    const hemi = page.locator('.cuarto svg.mascot');
    await expect(hemi).toHaveAttribute('data-indignado', '1');
    await expect(hemi).not.toHaveClass(/\banim-melena\b/);
  });
  for (const [caso, ultima, salud, animo, mensaje] of CASOS)
    test(`${caso}: ${salud}, ${animo} e indignado`, async ({ app, page }) => {
      await app.abrir({ estado: atrasado(ultima) });
      const hemi = page.locator('.cuarto svg.mascot');
      await expect(hemi).toHaveAttribute('data-salud', salud);
      await expect(hemi).toHaveAttribute('data-animo', animo);
      await expect(hemi).toHaveAttribute('data-indignado', '1');
      await expect(hemi.locator('.hemi-ceja-indignada')).toHaveCount(1);
      await expect(page.locator('#mensaje')).toHaveText(mensaje);
      await expect(page.locator('.nube-hemi')).toHaveText('Ey ¿Por qué no estás repasando???');
      // El aire de arriba es para cuando salta: el indignado no salta y su nube va pegada a él.
      await expect(page.locator('.cuarto .mascot')).toHaveCSS('margin-top', '0px');
    });

  test('la cara: los ánimos alegres pasan a enojo; los de cansancio, tristeza y enojo se quedan', async ({
    app,
    page,
  }) => {
    await app.abrir();
    const caras = await page.evaluate(() =>
      Object.fromEntries(
        [
          'sonriente',
          'feliz',
          'euforico',
          'serio',
          'dormido',
          'cansado',
          'agotado',
          'triste',
          'muy_triste',
          'enojado',
        ].map((a) => [a, caraIndignada(a)]),
      ),
    );
    const enojo = { ojos: 'indignados', boca: 'indignada', brazos: 'cruzados', extra: 'indignacion' };
    expect(caras).toEqual({
      sonriente: enojo,
      feliz: enojo,
      euforico: enojo,
      serio: enojo,
      dormido: enojo,
      cansado: { ojos: 'cansados', boca: 'triste', brazos: 'cruzados', extra: 'sudor' },
      agotado: { ojos: 'cansados', boca: 'triste', brazos: 'cruzados', extra: 'sudor' },
      triste: { ojos: 'tristes', boca: 'triste', brazos: 'cruzados' },
      muy_triste: { ojos: 'llorosos', boca: 'llanto', brazos: 'cruzados' },
      enojado: { ojos: 'enojados', boca: 'grito', brazos: 'cruzados', extra: 'vapor' },
    });
  });

  for (const [ultima, animo, zapatea] of [
    [dia(-1), 'sonriente', true],
    [dia(-3), 'triste', false],
  ])
    test(`golpecitos con el pie: ${animo} ${zapatea ? 'sí' : 'no (conserva su suspiro)'}`, async ({
      app,
      page,
    }) => {
      await app.abrir({ estado: atrasado(ultima) });
      // su partitura (js/movimiento.js): la del indignado levanta la punta del pie; las demás conservan la suya
      const mueve = await page.locator('.cuarto svg.mascot').getAttribute('data-mueve');
      expect(mueve).toBe(zapatea ? 'indignado' : animo);
      expect(await page.evaluate((m) => !!PARTITURAS[m].punta, mueve)).toBe(zapatea);
    });

  test('primero Hemi indignado y a los 2 segundos el cartel', async ({ app, page }) => {
    await app.abrir({ estado: atrasado(dia(-1)), reloj: true });
    await expect(page.locator('.nube-hemi')).toBeVisible();
    await expect(cartel(page)).toBeHidden();
    await page.clock.runFor(2100);
    await expect(cartel(page)).toBeVisible();
  });

  test('día de gracia: sin lista de ayer no se indigna, y el cartel sale directo', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ srs: { f01: { box: 0, due: dia(-3), danger: false } } }) });
    await expect(cartel(page)).toBeVisible();
    await expect(page.locator('.cuarto svg.mascot')).not.toHaveAttribute('data-indignado', '1');
    await expect(page.locator('.nube-hemi')).toHaveCount(0);
  });

  test('al terminar el repaso se le pasa', async ({ app, page }) => {
    await app.abrir({ estado: atrasado(dia(-1)) });
    await cartel(page).getByRole('button', { name: 'A repasar' }).click();
    await page.locator('#rgo').click();
    await app.responder();
    await app.siguiente();
    await app.ir('inicio');
    await expect(page.locator('.cuarto svg.mascot')).not.toHaveAttribute('data-indignado', '1');
    await expect(cartel(page)).toBeHidden();
  });

  test('con "reducir movimiento", ni el cartel ni el pie se animan', async ({ app, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await app.abrir({ estado: atrasado(dia(-1)) });
    expect(
      await page
        .locator('.cuarto svg.mascot .hemi-piernas')
        .evaluate((g) => getComputedStyle(g).animationName),
    ).toBe('none');
    await expect(cartel(page)).toBeVisible();
    expect(await page.locator('#alarma').evaluate((d) => getComputedStyle(d).animationName)).toBe('none');
  });
});

// ---------- Revisión final: dos dispositivos, cuaderno y gesto "Atrás" ----------
test.describe('lista del día después de sincronizar con otro dispositivo', () => {
  test('lo que otro dispositivo ya repasó sale de la lista: sin cartel ni Hemi indignado', async ({
    app,
    page,
  }) => {
    await app.abrir({
      reloj: true,
      estado: neutro({
        srs: { f01: { box: 2, due: dia(2), danger: false } },
        repasoHoy: { fecha: HOY, ids: ['f01'], hechas: [], atrasado: true },
      }),
    });
    await expect(page.locator('.nube-hemi')).toHaveCount(0);
    await page.clock.runFor(2500);
    await expect(cartel(page)).toBeHidden();
    await expect(page.locator('.mission', { has: page.locator('[data-claim="repaso"]') })).toContainText(
      'Repasa tus pendientes (hoy no tienes)',
    );
  });

  test('si lo atrasado ya lo repasó en otro dispositivo, Hemi no se indigna por lo que vence hoy', async ({
    app,
    page,
  }) => {
    await app.abrir({
      estado: neutro({
        srs: { f01: { box: 2, due: dia(2), danger: false }, f02: { box: 0, due: HOY, danger: false } },
        repasoHoy: { fecha: HOY, ids: ['f01', 'f02'], hechas: [], atrasado: true },
      }),
    });
    await expect(cartel(page)).toBeVisible();
    await expect(page.locator('.nube-hemi')).toHaveCount(0);
  });

  test('lo que otro dispositivo falló y vence hoy entra a la lista de hoy', async ({ app }) => {
    const hoy = { box: 0, due: HOY, danger: false };
    await app.abrir({
      vista: 'tienda',
      estado: neutro({
        srs: { f01: hoy, f02: hoy, f03: { box: 0, due: dia(1), danger: false } },
        repasoHoy: { fecha: HOY, ids: ['f01'], hechas: [], atrasado: false },
      }),
    });
    expect((await app.estado()).repasoHoy.ids).toEqual(['f01', 'f02']);
  });

  test('sin cupo en la lista, lo que llega de otro dispositivo pasa a mañana', async ({ app }) => {
    const banco = bancoGrande(31);
    const hoy = { box: 0, due: HOY, danger: false };
    const srs = Object.fromEntries(banco.map((q) => [q.id, { ...hoy }]));
    const ids = banco.slice(0, 30).map((q) => q.id);
    await app.abrir({
      banco,
      estado: neutro({ srs, repasoHoy: { fecha: HOY, ids, hechas: [], atrasado: false } }),
    });
    const s = await app.estado();
    expect(s.repasoHoy.ids).toHaveLength(30);
    expect(s.srs.g31.due).toBe(dia(1));
  });
});

test('con repaso pendiente, la tarjeta del cuaderno en Repaso no abre ni empieza nada y dice por qué', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'repaso', estado: { ...PENDIENTE, cuaderno: [entradaExterna()] } });
  const tarjeta = page.locator('#cu-card');
  await expect(tarjeta.getByRole('link')).toHaveCount(0);
  for (const nombre of ['Abrir mi cuaderno', 'Repasar cuaderno']) {
    const boton = tarjeta.getByRole('button', { name: nombre });
    await expect(boton).toBeDisabled();
    await expect(boton).toHaveAccessibleDescription(
      'Termina tu repaso de hoy para abrir o repasar el cuaderno.',
    );
  }
  await expect(cartel(page)).toBeHidden();
});

test('si el sistema cierra el cartel (gesto "Atrás" en Android), vuelve a abrirse', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: PENDIENTE });
  await expect(cartel(page)).toBeVisible();
  await page.locator('#alarma').evaluate((d) => d.close());
  await expect(cartel(page)).toBeVisible();
});
