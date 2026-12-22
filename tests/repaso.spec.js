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

// ---------- Modo intenso: 30 segundos por pregunta ----------
const dosPendientes = () =>
  neutro({
    srs: { f01: { box: 2, due: HOY, danger: false }, f05: { box: 2, due: HOY, danger: false } },
  });
const interruptor = (page) => page.getByRole('switch', { name: 'Modo intenso' });
const intenso = async (app, page, estado = dosPendientes()) => {
  await app.abrir({ reloj: true, vista: 'repaso', estado });
  await interruptor(page).check();
  await page.locator('#rgo').click();
  await expect(page.locator('#timer')).toHaveText('0:30');
};

test('modo intenso: empieza apagado y, sin activarlo, el repaso no tiene reloj', async ({ app, page }) => {
  await app.abrir({ vista: 'repaso', estado: dosPendientes() });
  await expect(interruptor(page)).not.toBeChecked();
  await page.locator('#rgo').click();
  await expect(page.locator('.q')).toBeVisible();
  await expect(page.locator('#timer')).toHaveCount(0);
});

test('modo intenso: se recuerda al cambiar de pantalla y no aparece sin pendientes', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'repaso', estado: dosPendientes() });
  await interruptor(page).check();
  await app.ir('ajustes');
  await app.ir('repaso');
  await expect(interruptor(page)).toBeChecked();
  await app.abrir({ vista: 'repaso', estado: neutro() });
  await page.reload();
  await expect(page.locator('#rgo')).toBeDisabled();
  await expect(interruptor(page)).toHaveCount(0);
});

test('modo intenso: sin responder en 30 s cuenta como mala, muestra la explicación y espera', async ({
  app,
  page,
}) => {
  await intenso(app, page);
  const q = await app.preguntaActual();
  await page.locator('.conf button[data-c="seguro"]').click(); // sin opción marcada, no es error peligroso
  await page.clock.runFor(29e3);
  await expect(page.locator('#timer')).toHaveText('0:01');
  await expect(page.locator('#fb')).toBeEmpty();
  await page.clock.runFor(1000);
  await expect(page.locator('#timer')).toHaveText('0:00');
  await expect(page.locator('#fb h3')).toHaveText(`Se acabó el tiempo · la respuesta es ${q.correcta}`);
  await expect(page.locator('#fb')).toContainText(q.explicacion);
  await expect(app.toasts()).toContainText('Se acabó el tiempo');
  await expect(page.locator(`.opt[data-l="${q.correcta}"]`)).toHaveClass(/ok/);
  const s = await app.estado();
  expect(s.srs[q.id]).toEqual({ box: 0, due: dia(1), danger: false });
  expect(s.daily).toMatchObject({ n: 1, ok: 0, rev: 1 });
  // El reloj espera a «Siguiente»: la otra pregunta no se gasta sola
  await page.clock.runFor(120e3);
  expect((await app.estado()).daily.n).toBe(1);
  await app.siguiente();
  await expect(page.getByText('Repaso · 2/2')).toBeVisible();
  await expect(page.locator('#timer')).toHaveText('0:30');
});

test('modo intenso: el reloj vuelve a 30 al pasar de pregunta y se pone rojo a los 10 s', async ({
  app,
  page,
}) => {
  await intenso(app, page);
  await page.clock.runFor(15e3);
  await expect(page.locator('#timer')).toHaveText('0:15');
  await expect(page.locator('#timer')).not.toHaveClass(/apura/);
  await page.clock.runFor(5e3);
  await expect(page.locator('#timer')).toHaveClass(/apura/);
  await app.responder();
  await app.siguiente();
  await expect(page.locator('#timer')).toHaveText('0:30');
  await expect(page.locator('#timer')).not.toHaveClass(/apura/);
});

test('modo intenso: si había una opción marcada sin confirmar, vale esa', async ({ app, page }) => {
  await intenso(app, page);
  const q = await app.preguntaActual();
  await page.locator(`.opt[data-l="${q.correcta}"]`).click();
  await page.clock.runFor(30e3);
  await expect(page.locator('#fb h3')).toHaveText('¡Correcto!');
  expect((await app.estado()).srs[q.id].box).toBe(3);
});

test('modo intenso: un toque a «Confirmar» justo al acabarse el tiempo no salta la explicación', async ({
  app,
  page,
}) => {
  await intenso(app, page);
  await page.clock.runFor(30e3);
  await page.locator('#ok').click();
  await expect(page.locator('#fb h3')).toContainText('Se acabó el tiempo');
  await page.clock.runFor(1000);
  await page.keyboard.press('Enter');
  await expect(page.getByText('Repaso · 2/2')).toBeVisible();
});

test('modo intenso: cambiar de pantalla no detiene ni reinicia el reloj', async ({ app, page }) => {
  await intenso(app, page);
  await page.clock.runFor(10e3);
  await app.ir('ajustes');
  await page.clock.runFor(5e3);
  await app.ir('banquear');
  await expect(page.locator('#timer')).toHaveText('0:15');
  await app.ir('ajustes');
  await page.clock.runFor(60e3);
  await app.ir('banquear');
  await expect(page.locator('#timer')).toHaveText('0:00');
  await page.clock.runFor(1000);
  await expect(page.locator('#fb h3')).toContainText('Se acabó el tiempo');
  expect((await app.estado()).daily.n).toBe(1);
});

test('modo intenso: en los resultados, la pregunta sin responder lo dice y se puede guardar', async ({
  app,
  page,
}) => {
  await intenso(app, page, neutro({ srs: { f01: { box: 2, due: HOY, danger: false } } }));
  await page.clock.runFor(31e3);
  await page.clock.runFor(1000);
  await app.siguiente();
  await expect(page.locator('#view h1')).toHaveText('0/1 correctas · 0%');
  await page.locator('.rev-item summary').click();
  await expect(page.locator('.rev-item')).toContainText('Tu respuesta: sin responder');
  await expect(page.locator('.rev-item')).not.toContainText('null');
  await page.getByRole('button', { name: '¿Agregar al cuaderno de errores?' }).click();
  expect((await app.estado()).cuaderno).toHaveLength(1);
});

test('modo intenso: cerrar un banqueo a medias también empieza con reloj', async ({ app, page }) => {
  await app.abrir({ reloj: true, estado: neutro() });
  await app.empezar({ curso: 'Pediatría' });
  await page.evaluate(() => {
    S.srs.f05 = { box: 0, due: today(), danger: false };
    armarRepasoHoy();
  });
  await app.ir('repaso');
  await interruptor(page).check();
  await page.locator('#rgo').click();
  await page.getByRole('button', { name: 'Cerrarlo y empezar' }).click();
  await expect(page.locator('#timer')).toHaveText('0:30');
});

test('responder, ir a otra pantalla y volver muestra la misma respuesta y no la registra dos veces', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'repaso', estado: dosPendientes() });
  await page.locator('#rgo').click();
  await app.responder();
  await app.ir('ajustes');
  await app.ir('banquear');
  await expect(page.locator('#fb h3')).toHaveText('¡Correcto!');
  await app.siguiente();
  await expect(page.getByText('Repaso · 2/2')).toBeVisible();
  expect((await app.estado()).daily.n).toBe(1);
});
