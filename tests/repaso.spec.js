// Repaso espaciado.
'use strict';

const { test, expect, HOY, dia, neutro, bancoGrande, entradaBanco, entradaExterna } = require('./ayudantes');

test('fallar en práctica manda la pregunta al repaso de mañana; con Seguro, como peligrosa', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro() });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // f03
  await app.responder({ acertar: false, seguro: true });
  expect((await app.estado()).srs.f03).toEqual({ box: 0, due: dia(1), danger: true });
  await app.ir('repaso');
  await expect(page.locator('#view .stat')).toHaveText(['0', '0', '1']); // para hoy, peligrosos, en seguimiento
  await app.cambiarFecha(dia(1));
  await page.reload();
  await expect(page.locator('#view .stat')).toHaveText(['1', '1', '1']);
  await expect(page.locator('#view .mission')).toContainText('Peligroso');
});

test('los errores peligrosos van primero', async ({ app, page }) => {
  await app.abrir({
    vista: 'repaso',
    estado: neutro({
      srs: { f01: { box: 0, due: HOY, danger: false }, f05: { box: 0, due: HOY, danger: true } },
    }),
  });
  await expect(page.locator('#view .mission').first()).toContainText('[f05]');
  await page.locator('#rgo').click();
  await expect(page.getByText('Repaso · 1/2')).toBeVisible();
  await expect(page.locator('.q')).toContainText('[f05]');
  await expect(page.locator('.tag.D', { hasText: 'Error peligroso' })).toBeVisible();
});

test('solo aparecen las que vencen hoy o antes', async ({ app, page }) => {
  await app.abrir({
    vista: 'repaso',
    estado: neutro({
      srs: { f01: { box: 1, due: dia(1), danger: false }, f02: { box: 0, due: dia(-2), danger: false } },
    }),
  });
  await expect(page.locator('#view .stat')).toHaveText(['1', '0', '2']);
  await expect(page.locator('#view .mission')).toHaveCount(1);
  await expect(page.locator('#view .mission')).toContainText('[f02]');
});

test('sin pendientes, el botón de repasar queda desactivado', async ({ app, page }) => {
  await app.abrir({
    vista: 'repaso',
    estado: neutro({ srs: { f01: { box: 1, due: dia(1), danger: false } } }),
  });
  await expect(page.locator('#rgo')).toBeDisabled();
  await expect(page.locator('#rgo')).toHaveText('Nada pendiente por hoy');
});

// Tras cada acierto en el repaso, la pregunta vuelve a los 1, 3, 7 y 15 días (REPASO_DIAS);
// al 5.º acierto seguido sale del repaso. (Corregido en la fase 3: antes eran 3, 7 y 15.)
for (const [caja, vuelve] of [
  [0, dia(1)],
  [1, dia(3)],
  [2, dia(7)],
  [3, dia(15)],
  [4, null],
]) {
  test(`repaso: acertar con caja ${caja} → ${vuelve ? `vuelve el ${vuelve}` : 'sale del repaso'}`, async ({
    app,
    page,
  }) => {
    await app.abrir({
      vista: 'repaso',
      estado: neutro({ srs: { f01: { box: caja, due: HOY, danger: true } } }),
    });
    await page.locator('#rgo').click();
    await expect(page.getByText('Repaso · 1/1')).toBeVisible();
    await app.responder();
    const s = await app.estado();
    if (vuelve) expect(s.srs.f01).toEqual({ box: caja + 1, due: vuelve, danger: false });
    else expect(s.srs.f01).toBeUndefined();
    expect(s.daily.rev).toBe(1); // cuenta para la misión "Repasa 3 preguntas"
  });
}

test('repaso: fallar devuelve la pregunta a la caja 0 para mañana y conserva el peligro', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'repaso', estado: neutro({ srs: { f01: { box: 2, due: HOY, danger: true } } }) });
  await page.locator('#rgo').click();
  await app.responder({ acertar: false });
  expect((await app.estado()).srs.f01).toEqual({ box: 0, due: dia(1), danger: true });
});

test('repaso: fallar marcando Seguro la vuelve peligrosa', async ({ app, page }) => {
  await app.abrir({ vista: 'repaso', estado: neutro({ srs: { f01: { box: 1, due: HOY, danger: false } } }) });
  await page.locator('#rgo').click();
  await app.responder({ acertar: false, seguro: true });
  expect((await app.estado()).srs.f01).toEqual({ box: 0, due: dia(1), danger: true });
});

test('acertar en práctica una pregunta que está en repaso no cambia su repaso', async ({ app }) => {
  const enRepaso = { box: 1, due: dia(5), danger: false };
  await app.abrir({ estado: neutro({ srs: { f03: enRepaso } }) });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // f03
  await app.responder();
  expect((await app.estado()).srs.f03).toEqual(enRepaso);
});

test('fallar en práctica una pregunta peligrosa no borra la marca (corregido en la fase 3)', async ({
  app,
}) => {
  await app.abrir({ estado: neutro({ srs: { f03: { box: 2, due: dia(5), danger: true } } }) });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // f03
  await app.responder({ acertar: false });
  expect((await app.estado()).srs.f03.danger).toBe(true);
});

test('la vista explica los intervalos reales del repaso', async ({ app, page }) => {
  await app.abrir({ vista: 'repaso' });
  await expect(page.locator('#view p').first()).toHaveText(
    'Las preguntas que fallas vuelven al día siguiente. Cada vez que las aciertas aquí, vuelven a los 1, 3, 7 y 15 días. Al acertarlas 5 veces seguidas, salen del repaso. Cada día repasas hasta 30, las más importantes primero.',
  );
});

test('fallar en práctica una pregunta del repaso la devuelve a mañana desde cero', async ({ app }) => {
  await app.abrir({ estado: neutro({ srs: { f03: { box: 3, due: dia(9), danger: false } } }) });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // f03
  await app.responder({ acertar: false });
  expect((await app.estado()).srs.f03).toEqual({ box: 0, due: dia(1), danger: false });
});

test('empezar el repaso con un banqueo a medias pide confirmación', async ({ app, page }) => {
  // El banqueo se empezó ayer, antes de que tocara el repaso (con repaso pendiente no se puede empezar otro).
  await app.abrir({ estado: neutro({ srs: { f01: { box: 0, due: dia(1), danger: false } } }) });
  await app.empezar({ cantidad: 10 });
  await app.responder();
  await app.siguiente();
  await app.cambiarFecha(dia(1));
  await app.ir('repaso');
  await page.locator('#rgo').click();
  await expect(page.locator('#r-aviso')).toContainText('Tienes un banqueo a medias (1 de 10 respondidas)');
  await page.getByRole('link', { name: 'Volver a mi banqueo' }).click();
  await expect(page.getByText('Práctica · 2/10')).toBeVisible();

  await app.ir('repaso');
  await page.locator('#rgo').click();
  await page.getByRole('button', { name: 'Cerrarlo y empezar' }).click();
  await expect(page.getByText('Repaso · 1/1')).toBeVisible();
});

test('sin un banqueo a medias, el repaso empieza directo', async ({ app, page }) => {
  await app.abrir({ vista: 'repaso', estado: neutro({ srs: { f01: { box: 0, due: HOY, danger: false } } }) });
  await page.locator('#rgo').click();
  await expect(page.getByText('Repaso · 1/1')).toBeVisible();
  await expect(page.locator('.aviso')).toHaveCount(0);
});

// ---------- Lista de repaso del día ----------

test('la lista del día tiene hasta 30; las demás pasan a mañana sin contar como atrasadas', async ({
  app,
  page,
}) => {
  const banco = bancoGrande(35);
  const srs = Object.fromEntries(banco.map((q) => [q.id, { box: 0, due: HOY, danger: false }]));
  await app.abrir({ banco, vista: 'repaso', estado: neutro({ srs }) });
  await expect(page.locator('#view .stat').first()).toHaveText('30');
  const s = await app.estado();
  expect(s.repasoHoy).toMatchObject({ fecha: HOY, hechas: [], atrasado: false });
  expect(s.repasoHoy.ids).toHaveLength(30);
  const fuera = banco.map((q) => q.id).filter((id) => !s.repasoHoy.ids.includes(id));
  expect(fuera.map((id) => s.srs[id].due)).toEqual(Array(5).fill(dia(1)));
});

// Misma especialidad; cada tema distinto salvo Z (a3 tiene 4 parecidas falladas: z1…z4).
const pregunta = (id, tema, dificultad) => ({
  id,
  examen: ['ENAM'],
  curso: 'Pediatría',
  tema,
  dificultad,
  enunciado: `[${id}] Pregunta de prioridad ${id}, con texto suficiente para la revisión de resultados del repaso.`,
  opciones: { A: 'a', B: 'b', C: 'c', D: 'd' },
  correcta: 'B',
  explicacion: 'x',
});
test('prioridad: peligrosas primero; luego 2 × falladas + parecidas falladas + dificultad; desempate por atraso e id', async ({
  app,
}) => {
  const banco = [
    pregunta('a1', 'X', 'Fácil'),
    pregunta('a2', 'Y', 'Fácil'),
    pregunta('a3', 'Z', 'Media'),
    pregunta('a4', 'W', 'Muy difícil'),
    pregunta('a5', 'V', 'Fácil'),
    pregunta('a6', 'U', 'Fácil'),
    pregunta('a7', 'T', 'Fácil'),
    pregunta('z1', 'Z', 'Fácil'),
    pregunta('z2', 'Z', 'Fácil'),
    pregunta('z3', 'Z', 'Fácil'),
    pregunta('z4', 'Z', 'Fácil'),
  ];
  const falla = (n) => ({ n, ok: 0 });
  const vence = (due, danger = false) => ({ box: 0, due, danger });
  await app.abrir({
    banco,
    vista: 'repaso',
    estado: neutro({
      ans: {
        a1: falla(1),
        a2: falla(3),
        a3: falla(1),
        a4: falla(1),
        a5: falla(1),
        a6: falla(1),
        a7: falla(1),
        z1: falla(1),
        z2: falla(1),
        z3: falla(1),
        z4: falla(1),
      },
      srs: {
        a1: vence(HOY, true),
        a2: vence(HOY),
        a3: vence(HOY),
        a4: vence(HOY),
        a5: vence(dia(-3)),
        a6: vence(dia(-1)),
        a7: vence(dia(-1)),
      },
    }),
  });
  // a3: 2 + 4 + 1 = 7 · a2: 6 · a4: 2 + 3 = 5 · a5, a6, a7: 2 (a5 es la más atrasada; a6 y a7, por id)
  expect((await app.estado()).repasoHoy.ids).toEqual(['a1', 'a3', 'a2', 'a4', 'a5', 'a6', 'a7']);
});

test('lo que fallas hoy no entra a la lista de hoy', async ({ app, page }) => {
  await app.abrir({
    estado: neutro({
      srs: { f01: { box: 1, due: dia(1), danger: false } },
      repasoHoy: { fecha: HOY, ids: ['f01'], hechas: ['f01'], atrasado: false },
    }),
  });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // f03
  await app.responder({ acertar: false });
  const s = await app.estado();
  expect(s.srs.f03.due).toBe(dia(1));
  expect(s.repasoHoy.ids).toEqual(['f01']);
  await app.ir('repaso');
  await expect(page.locator('#rgo')).toBeDisabled();
});

test('responder en el repaso saca la pregunta de la lista del día, aunque la falles', async ({
  app,
  page,
}) => {
  await app.abrir({
    vista: 'repaso',
    estado: neutro({
      srs: { f01: { box: 0, due: HOY, danger: false }, f02: { box: 0, due: HOY, danger: false } },
    }),
  });
  await page.locator('#rgo').click();
  await app.responder({ acertar: false });
  expect((await app.estado()).repasoHoy.hechas).toHaveLength(1);
  await app.siguiente();
  await app.responder();
  await app.siguiente();
  await app.ir('repaso');
  await expect(page.locator('#rgo')).toHaveText('Nada pendiente por hoy');
});

test('atrasado: la lista de hoy trae preguntas vencidas antes de hoy', async ({ app }) => {
  await app.abrir({
    vista: 'repaso',
    estado: neutro({
      srs: { f01: { box: 0, due: dia(-1), danger: false } },
      repasoHoy: { fecha: dia(-1), ids: ['f01'], hechas: [], atrasado: false },
    }),
  });
  expect((await app.estado()).repasoHoy).toEqual({ fecha: HOY, ids: ['f01'], hechas: [], atrasado: true });
});

test('día de gracia: el primer día con esta versión no hay atraso', async ({ app }) => {
  await app.abrir({
    vista: 'repaso',
    estado: neutro({ srs: { f01: { box: 0, due: dia(-1), danger: false } } }),
  });
  expect((await app.estado()).repasoHoy).toEqual({ fecha: HOY, ids: ['f01'], hechas: [], atrasado: false });
});

test('una pregunta que ya no está en el banco no entra a la lista', async ({ app, page }) => {
  await app.abrir({
    vista: 'repaso',
    estado: neutro({
      srs: { x99: { box: 0, due: dia(-2), danger: false } },
      repasoHoy: { fecha: dia(-1), ids: [], hechas: [], atrasado: false },
    }),
  });
  expect((await app.estado()).repasoHoy).toMatchObject({ fecha: HOY, ids: [], atrasado: false });
  await expect(page.locator('#view .stat').first()).toHaveText('0');
});

test('el Cuaderno de errores está en Repaso, debajo del repaso del día', async ({ app, page }) => {
  await app.abrir({
    vista: 'repaso',
    estado: { cuaderno: [entradaBanco('f01'), entradaExterna()] },
  });
  const tarjetas = page.locator('#view > .card');
  await expect(tarjetas.nth(0).locator('h1')).toHaveText('Repaso espaciado');
  await expect(tarjetas.nth(1)).toHaveId('cu-card');
  await expect(page.locator('#cu-card')).toContainText('2 preguntas guardadas (1 del banco · 1 externa)');
  await page.getByRole('link', { name: 'Abrir mi cuaderno' }).click();
  await expect(page).toHaveURL(/#cuaderno$/);
  await expect(page.locator('#nav a.on')).toHaveText('Repaso');
  await page.getByRole('link', { name: '← Repaso' }).click();
  await expect(page).toHaveURL(/#repaso$/);
});
