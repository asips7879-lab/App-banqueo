// Armar un banqueo, responder (práctica y simulacro), atajos de teclado y resultados.
'use strict';

const { test, expect, AHORA, dia, bancoGrande, neutro } = require('./ayudantes');

test('los filtros cuentan las coincidencias y desactivan Empezar si no hay', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  const cuenta = page.locator('#f-count');
  await expect(cuenta).toHaveText('12 preguntas coinciden');
  await expect(page.locator('#f-cu option')).toHaveText([
    'Todas',
    'Cardiología',
    'Pediatría',
    'Salud Pública',
  ]);
  await page.selectOption('#f-di', 'Fácil');
  await expect(cuenta).toHaveText('4 preguntas coinciden');
  await page.selectOption('#f-ex', 'ENAM');
  await expect(cuenta).toHaveText('2 preguntas coinciden');
  await page.selectOption('#f-cu', 'Pediatría');
  await expect(cuenta).toHaveText('1 preguntas coinciden');
  await expect(page.locator('#go')).toBeEnabled();
  await page.selectOption('#f-ex', 'RM');
  await expect(cuenta).toHaveText('0 preguntas coinciden');
  await expect(page.locator('#go')).toBeDisabled();
});

// El texto de cada opción entra entero en su casilla (se reservan 24 px para la flecha del menú).
for (const ancho of [390, 600, 768, 1280])
  test(`a ${ancho} px ninguna opción de los filtros queda cortada`, async ({ app, page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await app.abrir({ vista: 'banquear' });
    const cortadas = await page.evaluate(() => {
      const c = document.createElement('canvas').getContext('2d');
      return [...document.querySelectorAll('#view select')].flatMap((s) => {
        const st = getComputedStyle(s);
        c.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
        const cabe = s.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) - 24;
        return [...s.options].filter((o) => c.measureText(o.text).width > cabe).map((o) => o.text);
      });
    });
    expect(cortadas).toEqual([]);
  });

test('filtro de estado: ya respondidas (memoria) y falladas alguna vez', async ({ app, page }) => {
  await app.abrir({
    vista: 'banquear',
    estado: { ans: { f01: { n: 1, ok: 1, last: true }, f02: { n: 2, ok: 1, last: true } } },
  });
  await page.selectOption('#f-st', 'vistas');
  await expect(page.locator('#f-count')).toHaveText('2 preguntas coinciden');
  await page.selectOption('#f-st', 'bad');
  await expect(page.locator('#f-count')).toHaveText('1 preguntas coinciden');
});

test('"No repetir preguntas": el examen solo trae preguntas nunca respondidas', async ({ app, page }) => {
  const ans = Object.fromEntries(
    ['f01', 'f02', 'f03', 'f05', 'f06', 'f07', 'f08', 'f09', 'f10', 'f11'].map((id) => [
      id,
      { n: 1, ok: 1, last: true },
    ]),
  );
  await app.abrir({ vista: 'banquear', estado: { ans } });
  const boton = page.getByRole('button', { name: 'No repetir preguntas' });
  await expect(boton).toHaveAttribute('aria-pressed', 'false');
  await boton.click();
  await expect(boton).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#f-count')).toHaveText('2 preguntas nuevas coinciden'); // f04 y f12
  await expect(page.locator('#f-st')).toBeDisabled();
  await page.locator('#go').click();
  const vistas = [];
  for (let i = 0; i < 2; i++) {
    vistas.push((await app.responder()).id);
    await app.siguiente();
  }
  expect(vistas.sort()).toEqual(['f04', 'f12']);
  // Al volver, el botón sigue activo y ya no quedan preguntas nuevas
  await page.locator('#again').click();
  await expect(page.getByRole('button', { name: 'No repetir preguntas' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('#f-count')).toHaveText('0 preguntas nuevas coinciden');
  await expect(page.locator('#go')).toBeDisabled();
});

test('Memoria: cuenta lo respondido y permite rehacer las falladas o repasar todo', async ({ app, page }) => {
  await app.abrir({
    vista: 'banquear',
    estado: {
      ans: {
        f01: { n: 1, ok: 1, last: true },
        f02: { n: 2, ok: 1, last: false },
        f05: { n: 1, ok: 0, last: false },
      },
    },
  });
  const memoria = page.locator('#memoria');
  await expect(memoria.locator('.stat')).toHaveText(['3', '2', '9']);
  await page.selectOption('#f-cu', 'Pediatría'); // respeta los filtros
  await expect(memoria.locator('.stat')).toHaveText(['2', '1', '2']);
  await page.selectOption('#f-cu', '');
  await memoria.getByRole('button', { name: 'Rehacer las falladas' }).click();
  await expect(page.getByText('Práctica · 1/2')).toBeVisible();
  const ids = [(await app.responder()).id];
  await app.siguiente();
  ids.push((await app.responder()).id);
  expect(ids.sort()).toEqual(['f02', 'f05']);
});

test('Memoria: sin nada respondido, los botones están desactivados', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await expect(page.locator('#memoria .stat')).toHaveText(['0', '0', '12']);
  await expect(page.getByRole('button', { name: 'Rehacer las falladas' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Repasar las respondidas' })).toBeDisabled();
});

test('cada respuesta queda en la memoria con su fecha y hora', async ({ app }) => {
  await app.abrir();
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
  await app.responder();
  expect((await app.estado()).ans.f03).toMatchObject({ n: 1, ok: 1, last: true, ts: expect.any(Number) });
});

test('los resultados muestran la nota sobre 20', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ curso: 'Pediatría', dificultad: 'Fácil' }); // 2 preguntas
  await app.responder();
  await app.siguiente();
  await app.responder({ acertar: false });
  await app.siguiente();
  await expect(page.locator('.nota')).toHaveText('Nota: 10 / 20');
});

test('la cantidad limita el tamaño de la sesión', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ cantidad: 10 });
  await expect(page.getByText('Práctica · 1/10')).toBeVisible();
  await page.locator('#quit').click();
  await app.empezar({ cantidad: 'todas' });
  await expect(page.getByText('Práctica · 1/12')).toBeVisible();
});

test('práctica con teclado: elegir, marcar Seguro, confirmar y ver resultados', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // solo f03 (clave C)
  await expect(page.locator('#ok')).toHaveText('Confirmar');
  await expect(page.locator('#ok')).toBeDisabled();
  await expect(page.locator('.conf button.on')).toHaveText('Dudo');

  await page.keyboard.press('c');
  await expect(page.locator('.opt.sel')).toHaveAttribute('data-l', 'C');
  await expect(page.locator('#ok')).toBeEnabled();
  await page.keyboard.press('s');
  await expect(page.locator('.conf button.on')).toHaveText('Seguro');
  await page.keyboard.press('Enter');

  await expect(page.locator('.opt.ok')).toHaveAttribute('data-l', 'C');
  await expect(page.locator('#fb h3')).toHaveText('¡Correcto!');
  await expect(page.locator('#fb')).toContainText('Explicación de f03.');
  await expect(page.locator('#fb .perla')).toHaveText('Perla: Perla de f03.');
  await expect(page.locator('.conf')).toBeHidden();
  await expect(page.locator('#ok')).toHaveText('Ver resultados');

  await page.keyboard.press('Enter');
  await expect(page.locator('#view h1')).toHaveText('1/1 correctas · 100%');
});

test('práctica: una respuesta incorrecta marca la clave y la elegida', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ curso: 'Cardiología', dificultad: 'Fácil' }); // solo f07 (clave B)
  await app.responder({ acertar: false }); // elige A
  await expect(page.locator('.opt.bad')).toHaveAttribute('data-l', 'A');
  await expect(page.locator('.opt.ok')).toHaveAttribute('data-l', 'B');
  await expect(page.locator('#fb h3')).toHaveText('Incorrecto · la respuesta es B');
  await expect(page.locator('#fb')).toContainText('Fuente: Fuente de f07');
});

test('práctica: fallar estando Seguro avisa del error peligroso', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ curso: 'Cardiología', dificultad: 'Difícil' }); // solo f06
  await app.responder({ acertar: false, seguro: true });
  await expect(page.locator('#fb h3')).toHaveText(
    'Incorrecto · la respuesta es A · error peligroso, irá primero a tu repaso',
  );
});

test('atajos 1–5; si la pregunta no tiene opción E, la E no se puede elegir', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ curso: 'Pediatría', dificultad: 'Media' }); // solo f02 (sin E)
  await expect(page.locator('.opt')).toHaveCount(4);
  await page.keyboard.press('5');
  await page.keyboard.press('e');
  await expect(page.locator('#ok')).toBeDisabled();
  await page.keyboard.press('2');
  await expect(page.locator('.opt.sel')).toHaveAttribute('data-l', 'B');
});

test('el filtro Examen ofrece EsSalud en lugar de Preinternado', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await expect(page.locator('#f-ex option')).toHaveText(['Todos', 'ENAM', 'RM', 'EsSalud']);
  await page.selectOption('#f-ex', 'EsSalud');
  await expect(page.locator('#f-count')).toHaveText('5 preguntas coinciden');
});

test('Terminar sin responder vuelve a armar el banqueo', async ({ app, page }) => {
  await app.abrir();
  await app.empezar();
  await page.locator('#quit').click();
  await expect(page.locator('#view h1')).toHaveText('Pruébate');
});

test('Terminar a mitad muestra los resultados de lo respondido', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ cantidad: 10 });
  await app.responder({ acertar: false });
  await app.siguiente();
  await page.locator('#quit').click();
  await expect(page.locator('#view h1')).toHaveText('0/1 correctas · 0%');
  await expect(page.locator('#view')).toContainText('1 preguntas pasan a tu repaso');
  await expect(page.locator('details')).toHaveCount(1);
  await page.locator('#again').click();
  await expect(page.locator('#view h1')).toHaveText('Pruébate');
});

test('simulacro: sin explicación, con cronómetro, y termina solo al acabarse el tiempo', async ({
  app,
  page,
}) => {
  await app.abrir({ reloj: true });
  await app.empezar({ curso: 'Pediatría', modo: 'simulacro' }); // 4 preguntas × 70 s = 4:40
  await expect(page.getByText('Simulacro · 1/4')).toBeVisible();
  await expect(page.locator('#timer')).toHaveText('4:40');
  await expect(page.locator('#ok')).toHaveText('Responder');

  await app.responder({ acertar: false });
  await expect(page.getByText('Simulacro · 2/4')).toBeVisible();
  await expect(page.locator('#fb')).toBeEmpty();
  await app.responder();
  await expect(page.getByText('Simulacro · 3/4')).toBeVisible();

  await page.clock.fastForward('04:45');
  await expect(page.locator('#view h1')).toHaveText('1/2 correctas · 50%');
  // En simulacro, las falladas aparecen abiertas en la revisión.
  await expect(page.locator('details')).toHaveCount(2);
  await expect(page.locator('details[open]')).toHaveCount(1);
});

test('al salir de los resultados, Banquear vuelve a empezar de cero', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
  await app.responder();
  await app.siguiente();
  await expect(page.locator('#view h1')).toHaveText('1/1 correctas · 100%');
  await page.getByRole('link', { name: 'Ver misiones' }).click();
  await app.ir('banquear');
  await expect(page.locator('#view h1')).toHaveText('Pruébate');
});

test('Hemi reacciona al responder: salta al acertar y no aparece en la revisión', async ({ app, page }) => {
  await app.abrir();
  await app.empezar({ curso: 'Pediatría' });
  await app.responder();
  await expect(page.locator('#fb .fb-hemi svg.hop')).toHaveCount(1);
  await expect(page.locator('#fb .fb-hemi svg')).toHaveAttribute('data-animo', 'feliz');
  await app.siguiente();
  await app.responder({ acertar: false });
  await expect(page.locator('#fb .fb-hemi svg.hop')).toHaveCount(0);
  await expect(page.locator('#fb .fb-hemi svg')).toHaveAttribute('data-animo', 'serio');
  await app.siguiente();
  await page.locator('#quit').click();
  await expect(page.locator('.rev-fb .fb-hemi')).toHaveCount(0);
});

test('durante el examen, Hemi piensa', async ({ app, page }) => {
  await app.abrir();
  await app.empezar();
  await expect(page.locator('.mini-hemi svg')).toHaveAttribute('data-animo', 'pensando');
});

test.describe('Mis bancos', () => {
  const banco = (id, ts, extra = {}) => ({
    id,
    ts,
    fecha: dia(-5),
    ids: ['f01', 'f02'],
    modo: 'practica',
    nota: 10,
    total: 2,
    cursos: ['Pediatría'],
    veces: 1,
    ...extra,
  });

  test('al terminar un examen queda guardado y "Repetir banco" aún no aparece', async ({ app, page }) => {
    await app.abrir();
    await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
    await app.responder();
    await app.siguiente();
    await page.locator('#again').click();
    const fila = page.locator('#bancos .banco');
    await expect(fila).toHaveCount(1);
    await expect(fila).toContainText('1 pregunta · Pediatría');
    await expect(fila).toContainText('Podrás repetirlo el 2026-11-29 a las 10:00');
    await expect(fila.getByRole('button', { name: 'Repetir banco' })).toHaveCount(0);
    expect((await app.estado()).bancos[0]).toMatchObject({
      ids: ['f03'],
      total: 1,
      nota: 20,
      modo: 'practica',
      veces: 1,
    });
  });

  test('"Repetir banco" aparece exactamente 5 días después de resolverlo', async ({ app, page }) => {
    const cinco = 5 * 864e5;
    await app.abrir({
      vista: 'banquear',
      estado: { bancos: [banco('listo', AHORA - cinco), banco('casi', AHORA - cinco + 60e3)] },
    });
    await expect(
      page.locator('[data-banco="listo"]').getByRole('button', { name: 'Repetir banco' }),
    ).toBeVisible();
    await expect(page.locator('[data-banco="casi"]').getByRole('button')).toHaveCount(0);
    await expect(page.locator('[data-banco="casi"]')).toContainText(
      'Podrás repetirlo el 2026-11-24 a las 10:01',
    );
  });

  test('repetir un banco trae las mismas preguntas y vuelve a contar 5 días', async ({ app, page }) => {
    await app.abrir({ vista: 'banquear', estado: { bancos: [banco('b1', AHORA - 6 * 864e5)] } });
    await page.getByRole('button', { name: 'Repetir banco' }).click();
    await expect(page.getByText('Práctica · 1/2')).toBeVisible();
    const ids = [(await app.responder()).id];
    await app.siguiente();
    ids.push((await app.responder()).id);
    await app.siguiente();
    expect(ids.sort()).toEqual(['f01', 'f02']);
    const s = await app.estado();
    expect(s.bancos).toHaveLength(1);
    expect(s.bancos[0]).toMatchObject({ id: 'b1', ts: AHORA, veces: 2, nota: 20 });
  });

  test('un simulacro con tiempo elegido guarda ese tiempo', async ({ app, page }) => {
    await app.abrir({ vista: 'banquear' });
    await page.fill('#f-n', '2');
    await page.selectOption('#f-mo', 'simulacro');
    await page.getByLabel('Minutos').fill('45');
    await page.locator('#go').click();
    await app.responder();
    await app.responder();
    expect((await app.estado()).bancos[0]).toMatchObject({ modo: 'simulacro', segundos: 2700 });
    await page.locator('#again').click();
    await expect(page.locator('#bancos .banco').first()).toContainText('Simulacro · 45 min · nota');
  });

  test('"Repetir banco" usa el tiempo guardado', async ({ app, page }) => {
    await app.abrir({
      vista: 'banquear',
      // 'f99' ya no está en el banco: el tiempo elegido se usa tal cual, sin repartir
      estado: {
        bancos: [
          banco('s1', AHORA - 6 * 864e5, {
            modo: 'simulacro',
            segundos: 2700,
            ids: ['f01', 'f02', 'f99'],
            total: 3,
          }),
        ],
      },
    });
    await expect(page.locator('[data-banco="s1"]')).toContainText(
      '3 preguntas (1 ya no está en el banco) · Pediatría',
    );
    await expect(page.locator('[data-banco="s1"]')).toContainText('Simulacro · 45 min · nota 10');
    await page.getByRole('button', { name: 'Repetir banco' }).click();
    await expect(page.locator('#timer')).toHaveText('45:00');
  });

  test('un simulacro viejo sin tiempo guardado se repite con 70 s por cada pregunta que queda', async ({
    app,
    page,
  }) => {
    await app.abrir({
      vista: 'banquear',
      // 'f99' ya no está en el banco: se repiten 2 preguntas → 2:20
      estado: {
        bancos: [banco('v1', AHORA - 6 * 864e5, { modo: 'simulacro', ids: ['f01', 'f02', 'f99'], total: 3 })],
      },
    });
    // lo que dice Mis bancos coincide con el reloj al repetir
    await expect(page.locator('[data-banco="v1"]')).toContainText('Simulacro · 2 min 20 s · nota 10');
    await page.getByRole('button', { name: 'Repetir banco' }).click();
    await expect(page.locator('#timer')).toHaveText('2:20');
  });

  test('Mis bancos guarda todos los exámenes (ya no hay límite de 50)', async ({ app }) => {
    const bancos = Array.from({ length: 60 }, (_, k) => banco(`b${k + 1}`, AHORA - (k + 1) * 1000));
    await app.abrir({ estado: { bancos } });
    await app.empezar({ cantidad: 1 });
    await app.responder();
    await app.siguiente();
    expect((await app.estado()).bancos).toHaveLength(61);
  });

  test('Mis bancos muestra 10 y "Ver más" agrega 10 cada vez; "Repetir banco" sigue funcionando', async ({
    app,
    page,
  }) => {
    const bancos = Array.from({ length: 25 }, (_, k) =>
      banco(`b${k + 1}`, AHORA - 6 * 864e5 - (k + 1) * 1000),
    );
    await app.abrir({ vista: 'banquear', estado: { bancos } });
    const lista = page.locator('#bancos .banco');
    await expect(lista).toHaveCount(10);
    await page.getByRole('button', { name: 'Ver más' }).click();
    await expect(lista).toHaveCount(20);
    await page.getByRole('button', { name: 'Ver más' }).click();
    await expect(lista).toHaveCount(25);
    await expect(page.getByRole('button', { name: 'Ver más' })).toHaveCount(0);
    await page.locator('[data-repetir="b25"]').click();
    await expect(page.getByText('Práctica · 1/2')).toBeVisible();
  });

  test('los repasos y el cuaderno no se guardan como bancos', async ({ app, page }) => {
    await app.abrir({
      vista: 'repaso',
      estado: { srs: { f01: { box: 0, due: '2026-11-24', danger: false } } },
    });
    await page.locator('#rgo').click();
    await app.responder();
    await app.siguiente();
    expect((await app.estado()).bancos).toEqual([]);
  });
});

test('Pruébate: la cantidad se escribe; si pides más de las que hay, van todas', async ({ app, page }) => {
  await app.abrir();
  await expect(page.locator('#view h1')).toBeVisible();
  await app.ir('banquear');
  await expect(page.locator('label[for="f-cu"]')).toHaveText('Especialidad');
  await expect(page.locator('#f-di option')).toHaveText([
    'Todas',
    'Fácil',
    'Media',
    'Difícil',
    'Muy difícil',
  ]);
  await app.empezar({ cantidad: 3 });
  await expect(page.getByText('Práctica · 1/3')).toBeVisible();
  await page.locator('#quit').click();
  await app.empezar({ curso: 'Pediatría', cantidad: 50 });
  await expect(app.toasts()).toContainText('Hay 4 preguntas con esos filtros: van todas');
  await expect(page.getByText('Práctica · 1/4')).toBeVisible();
});

test('Pruébate: sin una cantidad válida no empieza', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await page.fill('#f-n', '0');
  await page.locator('#go').click();
  await expect(app.toasts()).toContainText('Escribe cuántas preguntas quieres');
  await expect(page.locator('#view h1')).toHaveText('Pruébate');
});

test('simulacro: 70 s por pregunta (45 preguntas = 52:30)', async ({ app, page }) => {
  await app.abrir({ reloj: true, banco: bancoGrande(45) });
  await app.empezar({ cantidad: 45, modo: 'simulacro' });
  await expect(page.locator('#timer')).toHaveText('52:30');
});

test('Pruébate: en simulacro se ve cuánto durará según la cantidad escrita', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear', banco: bancoGrande(60) });
  const tiempo = page.locator('#f-tiempo');
  await expect(tiempo).toBeHidden(); // en práctica no hay cronómetro
  await page.selectOption('#f-mo', 'simulacro');
  await expect(tiempo).toHaveText('⏱ Si no eliges tiempo: 70 s por pregunta → 10 preguntas = 11 min 40 s');
  await page.fill('#f-n', '45');
  await expect(tiempo).toContainText('45 preguntas = 52 min 30 s');
  await page.fill('#f-n', '1');
  await expect(tiempo).toContainText('1 pregunta = 1 min 10 s');
  await page.fill('#f-n', '500'); // hay 60: el cronómetro cuenta las que de verdad tendrá el examen
  await expect(tiempo).toContainText('60 preguntas = 1 h 10 min');
  await page.fill('#f-n', '');
  await expect(tiempo).toHaveText('⏱ Si no eliges tiempo: 70 s por pregunta');
  await page.selectOption('#f-mo', 'practica');
  await expect(tiempo).toBeHidden();
});

test('el cronómetro muestra horas desde 1 hora', async ({ app, page }) => {
  await app.abrir();
  expect(await page.evaluate(() => [clock(3599e3), clock(3600e3), clock(10800e3)])).toEqual([
    '59:59',
    '1:00:00',
    '3:00:00',
  ]);
});

test('simulacro con tiempo elegido: 3 h para 180 preguntas', async ({ app, page }) => {
  await app.abrir({ reloj: true, vista: 'banquear', banco: bancoGrande(180) });
  await page.fill('#f-n', '180');
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Horas').fill('3');
  await expect(page.locator('#f-tiempo')).toHaveText('⏱ 3 h para 180 preguntas ≈ 1 min por pregunta');
  await page.locator('#go').click();
  await expect(page.locator('#timer')).toHaveText('3:00:00');
  await page.clock.runFor(1000);
  await expect(page.locator('#timer')).toHaveText('2:59:59');
});

test('el tiempo elegido termina el simulacro y no se reparte si hay menos preguntas', async ({
  app,
  page,
}) => {
  await app.abrir({ reloj: true, vista: 'banquear' });
  await page.fill('#f-n', '500'); // hay 12
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Minutos').fill('1');
  await expect(page.locator('#f-tiempo')).toHaveText('⏱ 1 min para 12 preguntas ≈ 5 s por pregunta');
  await page.locator('#go').click();
  await expect(page.locator('#timer')).toHaveText('1:00');
  await app.responder(); // con una respondida, al acabarse el tiempo salen los resultados
  await page.clock.runFor(61e3);
  await expect(page.locator('#view h1')).toContainText('correctas');
});

test('1 minuto para 500 preguntas: el «por pregunta» nunca queda en 0', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear', banco: bancoGrande(500) });
  await page.fill('#f-n', '500');
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Minutos').fill('1');
  await expect(page.locator('#f-tiempo')).toHaveText('⏱ 1 min para 500 preguntas ≈ 1 s por pregunta');
});

test('tiempo no válido: avisa, pone el foco en la casilla y no empieza', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await page.selectOption('#f-mo', 'simulacro');
  for (const [campo, valor, aviso] of [
    ['Minutos', '75', 'Los minutos van de 0 a 59'],
    ['Minutos', '1.5', 'Los minutos van de 0 a 59'],
    ['Horas', '12', 'Las horas van de 0 a 9'],
    ['Horas', '-1', 'Las horas van de 0 a 9'],
  ]) {
    await page.getByLabel('Horas').fill('');
    await page.getByLabel('Minutos').fill('');
    await page.getByLabel(campo).fill(valor);
    await page.locator('#go').click();
    await expect(app.toasts()).toContainText(aviso);
    await expect(page.getByLabel(campo)).toBeFocused();
    await expect(page.locator('#view h1')).toHaveText('Pruébate');
  }
});

test('texto que no es un número en las casillas tampoco deja empezar', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await page.selectOption('#f-mo', 'simulacro');
  for (const [campo, texto, aviso] of [
    ['Horas', '2e', 'Las horas van de 0 a 9'],
    ['Minutos', '-', 'Los minutos van de 0 a 59'],
  ]) {
    await page.getByLabel('Horas').fill('');
    await page.getByLabel('Minutos').fill('');
    await page.getByLabel(campo).pressSequentially(texto); // el navegador lo deja escribir, pero no es un número
    await expect(page.locator('#f-tiempo')).toHaveText('⚠ ' + aviso);
    await page.locator('#go').click();
    await expect(app.toasts()).toContainText(aviso);
    await expect(page.getByLabel(campo)).toBeFocused();
    await expect(page.locator('#view h1')).toHaveText('Pruébate');
  }
});

test('tiempo no válido: la ayuda junto a las casillas lo dice mientras no se corrija', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'banquear' });
  await page.selectOption('#f-mo', 'simulacro');
  const minutos = page.getByLabel('Minutos'),
    horas = page.getByLabel('Horas'),
    ayuda = page.locator('#f-tiempo');
  await expect(page.locator('#f-reloj #f-tiempo')).toBeVisible(); // justo debajo de las casillas
  await expect(minutos).toHaveAttribute('aria-describedby', 'f-tiempo');
  await expect(horas).toHaveAttribute('aria-describedby', 'f-tiempo');
  await minutos.fill('75');
  await expect(ayuda).toHaveText('⚠ Los minutos van de 0 a 59');
  await expect(minutos).toHaveAttribute('aria-invalid', 'true');
  await expect(horas).not.toHaveAttribute('aria-invalid', 'true');
  await minutos.fill('30');
  await expect(ayuda).toHaveText('⏱ 30 min para 10 preguntas ≈ 3 min por pregunta');
  await expect(minutos).not.toHaveAttribute('aria-invalid', 'true');
});

// El error no se ve igual que la ayuda: borde rojo en la casilla mal escrita y caja de aviso en rojo.
for (const tema of ['light', 'dark'])
  test(`tiempo no válido se ve como error en modo ${tema === 'dark' ? 'oscuro' : 'claro'}`, async ({
    app,
    page,
  }) => {
    await page.emulateMedia({ colorScheme: tema });
    await app.abrir({ vista: 'banquear' });
    await page.selectOption('#f-mo', 'simulacro');
    const color = (sel, prop) => page.locator(sel).evaluate((el, p) => getComputedStyle(el)[p], prop);
    const rojo = await page.evaluate(() => {
      const d = document.body.appendChild(document.createElement('i'));
      d.style.cssText = 'color:var(--bad);background:var(--badbg)';
      const s = getComputedStyle(d);
      return { borde: s.color, fondo: s.backgroundColor };
    });
    await page.getByLabel('Minutos').fill('75');
    expect(await color('#f-min', 'borderTopColor')).toBe(rojo.borde);
    expect(await color('#f-h', 'borderTopColor')).not.toBe(rojo.borde);
    expect(await color('#f-tiempo', 'backgroundColor')).toBe(rojo.fondo);
    expect(await color('#f-tiempo', 'color')).toBe(rojo.borde);
    await page.getByLabel('Minutos').fill('30');
    expect(await color('#f-min', 'borderTopColor')).not.toBe(rojo.borde);
    expect(await color('#f-tiempo', 'backgroundColor')).not.toBe(rojo.fondo);
  });

test('en Práctica no hay casillas de tiempo ni cronómetro, aunque se haya escrito un tiempo', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'banquear' });
  await expect(page.locator('#f-reloj')).toBeHidden();
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Horas').fill('1');
  await page.selectOption('#f-mo', 'practica');
  await expect(page.locator('#f-reloj')).toBeHidden();
  await page.locator('#go').click();
  await expect(page.getByText('Práctica · 1/10')).toBeVisible();
  await expect(page.locator('#timer')).toHaveCount(0);
});

test('XP y monedas no cambian con el tiempo elegido', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear', banco: bancoGrande(20), estado: neutro() });
  await page.fill('#f-n', '20');
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Horas').fill('9');
  await page.getByLabel('Minutos').fill('59');
  await page.locator('#go').click();
  for (let i = 0; i < 20; i++) await app.responder();
  await expect(page.locator('#desglose')).toHaveText(
    'Aciertos y errores: +400 XP · Bonus por nota: +200 XP y 15 monedas.',
  );
});
