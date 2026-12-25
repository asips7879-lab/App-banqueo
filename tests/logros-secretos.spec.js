// Los 5 logros secretos (25 de diciembre de 2026): se revelan al completar los normales. Tabla y reglas en
// docs/superpowers/specs/2026-12-25-logros-secretos-design.md.
'use strict';

const { test, expect, HOY, dia, LOGROS } = require('./ayudantes');

const SECRETOS = ['tetramero', 'megacariocito', 'jefeServicio', 'medulaOro', 'leyenda'];
const RANGOS_ALTOS = ['investigador2', 'investigador3', 'investigador4', 'investigador5'];
// A un paso: solo falta «Primera guardia» (100 preguntas en un día)
const CASI = LOGROS.filter((l) => l !== 'primeraGuardia');
const YA = { dias: { [dia(-3)]: 100 }, inicio: dia(-3) };
const ganados = (page) => page.evaluate((s) => S.logros.filter((l) => s.includes(l)), SECRETOS);
// Cierra un examen de n preguntas y devuelve su resultado
const examen = (page, { n = 100, aciertos, modo = 'simulacro' }) =>
  page.evaluate(
    ({ n, aciertos, modo }) => {
      const list = Array.from({ length: n }, (_, i) => ({
        id: 'x' + i,
        curso: i % 2 ? 'Cardiología' : 'Pediatría',
        dificultad: 'Media',
        correcta: 'A',
      }));
      Q = { list, mode: modo, segundos: null, res: list.map((q, i) => ({ q, ok: i < aciertos, sel: 'A' })) };
      return cerrarExamen();
    },
    { n, aciertos, modo },
  );

test('premios, pistas y orden: los del diseño', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() =>
    LOG.filter((l) => l.secreto).map((l) => [l.id, l.n, l.pista, l.monedas, ...itemsDe(l)]),
  );
  expect(r).toEqual([
    [
      'tetramero',
      'Tetrámero perfecto',
      'Cuatro cadenas, cuatro hierros, casi ningún error.',
      2000,
      'coronaHemoglobina',
    ],
    ['megacariocito', 'Megacariocito', 'Lo que vive un glóbulo rojo, por tres.', 3000, 'plaqui'],
    [
      'jefeServicio',
      'Jefe de servicio',
      'Después del especialista, todavía hay alguien que manda.',
      2000,
      'bataJefe',
      'credencialJefe',
    ],
    ['medulaOro', 'Médula de oro', 'La médula nunca deja de producir.', 2500],
    ['leyenda', 'Leyenda de la hemoglobina', 'Solo para quien lo tiene todo.', 5000],
  ]);
  // van al final, después de los normales, y sus accesorios existen y no se venden
  expect(await page.evaluate(() => LOG.slice(-5).every((l) => l.secreto))).toBe(true);
  expect(
    await page.evaluate(() =>
      LOG.filter((l) => l.secreto)
        .flatMap(itemsDe)
        .map(accesorio)
        .every((a) => a.rareza === 'Secreto' && a.c === null && a.espacio in ESPACIOS),
    ),
  ).toBe(true);
});

test('cada uno se cumple justo en su borde', async ({ app, page }) => {
  await app.abrir();
  const cumple = (id, estado) =>
    page.evaluate(
      ([id, estado]) => {
        S = Object.assign(def(), estado);
        return cumplido(LOG.find((l) => l.id === id));
      },
      [id, estado],
    );
  const xp40 = await page.evaluate(() => xpDelNivel(40));
  for (const [id, no, si] of [
    ['megacariocito', { streak: 364 }, { streak: 365 }],
    ['jefeServicio', { xp: xp40 - 1 }, { xp: xp40 }],
    ['medulaOro', { total: 49999 }, { total: 50000 }],
    ['leyenda', { logros: SECRETOS.slice(0, 3) }, { logros: SECRETOS.slice(0, 4) }],
  ]) {
    expect(await cumple(id, no), `${id}: todavía no`).toBe(false);
    expect(await cumple(id, si), `${id}: ya`).toBe(true);
  }
  // Tetrámero: 19 o más, simulacro y 100 preguntas o más
  for (const [e, gana] of [
    [{ aciertos: 94 }, false], // 18,8
    [{ n: 99, aciertos: 99 }, false],
    [{ aciertos: 100, modo: 'practica' }, false],
    [{ aciertos: 95 }, true],
  ]) {
    await page.evaluate(() => (S = def()));
    await examen(page, e);
    expect(await page.evaluate(() => S.marcas.includes('tetramero'))).toBe(gana);
  }
});

test('con un normal pendiente no se gana ninguno; al completarlos se revelan y se cobra lo cumplido', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { logros: CASI, total: 50000, coins: 0 } });
  expect(await ganados(page)).toEqual([]);
  expect(await page.evaluate(() => [secretosRevelados(), S.coins])).toEqual([false, 0]);

  await page.evaluate((d) => {
    S.dias[d] = 100;
    checkLog();
    save();
  }, HOY);
  await expect(app.toasts()).toContainText('¡Se revelaron 5 logros secretos! Míralos en Progreso.');
  await expect(app.toasts()).toContainText(
    'Logro: Médula de oro (+2\u00a0500 monedas y +10 % de XP en cada examen)',
  );
  expect(await ganados(page)).toEqual(['medulaOro']);
  expect(await page.evaluate(() => S.coins)).toBe(60 + 2500);

  // Solo una vez, también al volver a abrir
  await page.reload();
  await expect(page.locator('.hero')).toBeVisible();
  expect(await page.evaluate(() => [S.coins, secretosRevelados()])).toEqual([2560, true]);
  await expect(app.toasts()).toBeEmpty();
});

test('de Investigador solo cuenta el rango I', async ({ app, page }) => {
  const sin = (...ids) => ({ logros: LOGROS.filter((l) => !ids.includes(l)) });
  await app.abrir({ estado: sin(...RANGOS_ALTOS) });
  expect(await page.evaluate(() => [secretosRevelados(), LOGROS_NORMALES.length])).toEqual([true, 32]);
  await app.abrir({ estado: sin('investigador1') });
  expect(await page.evaluate(() => secretosRevelados())).toBe(false);
});

test('una racha de 365 cortada antes de revelarse cuenta igual', async ({ app, page }) => {
  await app.abrir({ estado: { logros: CASI, streak: 365, lastDay: dia(-1) } });
  await page.evaluate(() => {
    checkLog();
    S.streak = 1;
    checkLog();
  });
  expect(await ganados(page)).toEqual([]);
  await page.evaluate((d) => {
    S.dias[d] = 100;
    checkLog();
  }, HOY);
  expect(await ganados(page)).toEqual(['megacariocito']);
  expect(await page.evaluate(() => S.owned)).toContain('plaqui');
});

test('una partida que ya cumple todo lo gana de una vez, también Leyenda', async ({ app, page }) => {
  await app.abrir();
  const xp = await page.evaluate(() => xpDelNivel(40));
  await app.abrir({
    estado: { logros: CASI, ...YA, total: 50000, streak: 365, lastDay: dia(-1), xp, marcas: ['tetramero'] },
  });
  expect(await ganados(page)).toEqual(SECRETOS);
  expect(await page.evaluate(() => [S.coins, S.xp])).toEqual([60 + 14500, xp]);
  expect((await app.estado()).pagos).toMatchObject({
    'logro:leyenda': { monedas: 5000 },
    'logro:tetramero': { monedas: 2000 },
  });
});

test('si mañana hay otro logro normal, no se vuelven a esconder', async ({ app, page }) => {
  await app.abrir({ estado: { logros: CASI, marcas: ['secretos'] } });
  expect(await page.evaluate(() => secretosRevelados())).toBe(true);
});

test('dos dispositivos: al unir sus logros se revelan y cada premio se paga una vez', async ({
  app,
  page,
}) => {
  await app.abrir();
  const s = await page.evaluate((logros) => {
    const base = { coins: 0, logros: [], pagos: {}, marcas: [] },
      mitad = Math.floor(logros.length / 2),
      cel = { coins: 0, logros: logros.slice(0, mitad), pagos: {}, marcas: ['megacariocito'] },
      pc = { coins: 0, logros: logros.slice(mitad), pagos: {}, marcas: ['tetramero'] };
    S = Object.assign(def(), fusionar(base, cel, pc));
    checkLog();
    const uno = { coins: S.coins, logros: [...S.logros], pagos: S.pagos, marcas: S.marcas };
    // Los dos ya sincronizados con todo menos los secretos, y cada uno los cobra por su lado
    const antes = { coins: 0, logros, pagos: {}, marcas: ['megacariocito', 'tetramero'] };
    return { uno, doble: fusionar(antes, uno, JSON.parse(JSON.stringify(uno))).coins };
  }, LOGROS);
  expect(s.uno.coins).toBe(5000);
  expect(s.uno.logros).toEqual(expect.arrayContaining(['tetramero', 'megacariocito']));
  expect(s.doble).toBe(5000);
});

test('6.ª etapa: solo con el logro, y con la meta y las misiones de Especialista', async ({ app, page }) => {
  await app.abrir();
  const xp = await page.evaluate(() => xpDelNivel(40) + 5);
  await app.abrir({ estado: { logros: CASI, xp } }); // estrena la ropa de las 5 etapas
  const ropa = (await app.estado()).equip;
  expect(ropa).toContain('bataLarga');
  const como = () =>
    page.evaluate(() => [stageOf(levelInfo(S.xp).l), metaActual(), cofreDelDia(), misionesDelDia().length]);
  const antes = await como();
  expect(antes[0]).toBe(4);

  await page.evaluate((d) => {
    S.dias[d] = 100;
    checkLog();
    save();
  }, HOY);
  await expect(app.toasts()).toContainText('¡Hemi evolucionó a Jefe de servicio!');
  const despues = await como();
  expect(despues[0]).toBe(5);
  expect(despues.slice(1)).toEqual(antes.slice(1));
  // sus prendas ya son suyas, pero sin dibujo no le quitan la ropa
  const s = await app.estado();
  expect(s.owned).toEqual(expect.arrayContaining(['bataJefe', 'credencialJefe']));
  expect(s.equip).toEqual(ropa);
  // al día siguiente el día empieza con la etapa nueva
  await app.cambiarFecha(dia(1));
  await page.reload();
  expect((await como())[0]).toBe(5);
  // se guarda como Especialista: una pestaña con la versión de antes no conoce la 6.ª y no podría dibujar el Inicio
  expect((await app.estado()).daily.etapa).toBe(4);
});

test('con dibujo, las prendas de jefe se ponen solas', async ({ app, page }) => {
  await app.abrir({ estado: { logros: CASI, equip: ['bataLarga'], owned: ['bataLarga'] } });
  expect(
    await page.evaluate((d) => {
      DIBUJO_ACC.bataJefe = DIBUJO_ACC.bataLarga;
      S.xp = xpDelNivel(40);
      S.dias[d] = 100;
      checkLog();
      return S.equip;
    }, HOY),
  ).toEqual(['bataJefe']);
});

test('Médula de oro: +10 % de la XP del examen, hacia abajo, y nada más', async ({ app, page }) => {
  const abrir = (logros) => app.abrir({ estado: { logros: [...LOGROS, ...logros], marcas: ['secretos'] } });
  await abrir([]);
  const sin = await examen(page, { n: 21, aciertos: 17, modo: 'practica' });
  const ganoSin = await page.evaluate(() => [S.xp, S.coins]);
  await abrir(['medulaOro']);
  const con = await examen(page, { n: 21, aciertos: 17, modo: 'practica' });
  const ganoCon = await page.evaluate(() => [S.xp, S.coins]);

  expect(sin.medulaXp).toBe(0);
  expect(sin.xp).toBe(17 * 20 - 4 * 5 + 140);
  expect(con.medulaXp).toBe(Math.floor(sin.xp / 10));
  expect(con).toMatchObject({ xp: sin.xp + con.medulaXp, monedas: sin.monedas, xpBase: sin.xpBase });
  expect(ganoCon).toEqual([ganoSin[0] + con.medulaXp, ganoSin[1]]);
});

test('Pasarela del hospital sigue pidiendo 7 espacios, sin Acompañante', async ({ app, page }) => {
  await app.abrir();
  expect(await page.evaluate(() => LOG.find((l) => l.id === 'pasarela').progreso()[1])).toBe(7);
});

test('una partida vieja llega con el Modo Leyenda encendido, pero solo vale con el logro', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { xp: 10 } });
  expect(await page.evaluate(() => modoLeyenda())).toBe(false);
  expect(await page.evaluate(() => (S.logros.push('leyenda'), modoLeyenda()))).toBe(true);
  expect(await page.evaluate(() => ((S.leyendaActiva = false), modoLeyenda()))).toBe(false);
});

// ---------- Pantallas ----------
const REVELADO = { logros: LOGROS, marcas: ['secretos'] };
const LEYENDA = { logros: [...LOGROS, ...SECRETOS], marcas: ['secretos'] };

test('antes de revelarse: candado, «???» y pista; ni la condición ni el premio', async ({ app, page }) => {
  await app.abrir({ vista: 'progreso', estado: { logros: LOGROS.slice(0, 15) } });
  await expect(page.locator('#secretos')).toContainText(
    'Se revelan juntos al completar los demás logros. Llevas 15 de 32.',
  );
  const tarjetas = page.locator('.logro.secreto');
  await expect(tarjetas).toHaveCount(5);
  await expect(tarjetas.nth(1)).toHaveText(
    /^\s*Logro secreto\s*\?\?\?\s*«Lo que vive un glóbulo rojo, por tres.»\s*Premio: \?\?\?\s*$/,
  );
  const texto = await page.locator('#view').textContent();
  for (const x of ['Megacariocito', 'Tetrámero', 'Leyenda', 'Jefe de servicio', 'Médula de oro', 'Plaqui'])
    expect(texto).not.toContain(x);
});

test('al revelarse: condición, premio y cuánto falta', async ({ app, page }) => {
  await app.abrir({ vista: 'progreso', estado: { ...REVELADO, total: 26000 } });
  await expect(page.locator('.logro.secreto')).toHaveCount(0);
  await expect(page.locator('#secretos')).toHaveText('Logros secretos');
  await expect(page.locator('.logro')).toHaveCount(37);
  const medula = page.locator('.logro', { hasText: 'Médula de oro' });
  await expect(medula).toContainText(
    '50 000 preguntas respondidas · +2\u00a0500 monedas y +10 % de XP en cada examen',
  );
  await expect(medula).toContainText('26\u00a0000 / 50\u00a0000 preguntas');
  await expect(page.locator('.logro', { hasText: 'Megacariocito' })).toContainText(
    '+3\u00a0000 monedas y Plaqui (secreto, en el taller)',
  );
  await expect(page.locator('.logro', { hasText: 'Jefe de servicio' })).toContainText(
    'Bata de jefe de servicio (secreto, en el taller)',
  );
});

test('la tienda, el Inicio y la guía no cuentan nada antes de la revelación', async ({ app, page }) => {
  await app.abrir();
  const xp = await page.evaluate(() => xpDelNivel(38));
  await app.abrir({ estado: { logros: CASI, xp } });
  await expect(page.locator('.hero')).toContainText('Especialista · Nivel 38');
  await expect(page.locator('.hero')).not.toContainText('evoluciona');
  await page.locator('#ayuda-btn').click();
  await expect(page.locator('.gu-etapas .gu-hemi')).toHaveCount(5);
  await expect(page.locator('#ayuda')).not.toContainText('Jefe');
  await page.locator('#ayuda .gu-cerrar').click();
  await app.ir('tienda');
  await expect(page.locator('[data-espacio="acompanante"]')).toHaveCount(0);
  await expect(page.locator('[data-item="plaqui"], [data-item="bataJefe"]')).toHaveCount(0);
  await expect(page.locator('#view')).not.toContainText('Jefe');

  await app.abrir({ estado: { ...REVELADO, xp } });
  await expect(page.locator('.hero')).toContainText('evoluciona a Jefe de servicio en el nivel 40');
  await app.ir('tienda');
  await expect(page.locator('[data-espacio="acompanante"]')).toHaveText('Acompañante');
  await expect(page.locator('[data-item="plaqui"]')).toContainText('Premio del logro «Megacariocito»');
});

test('evolucionar a Jefe de servicio al cerrar un examen: lo dicen los resultados', async ({ app, page }) => {
  await app.abrir();
  const xp = await page.evaluate(() => xpDelNivel(40) - 1);
  await app.abrir({ estado: { ...REVELADO, xp } });
  const r = await examen(page, { n: 20, aciertos: 20, modo: 'practica' });
  expect(r).toMatchObject({ evoluciono: 5, monedasLogros: 2000 });
  await page.evaluate(() => {
    Q.list = Q.list.map((q) =>
      Object.assign(q, { opciones: { A: 'a', B: 'b' }, enunciado: 'P', explicacion: 'E' }),
    );
    renderResults();
  });
  await expect(page.locator('.res-hemi')).toHaveClass(/evoluciona/);
  await expect(page.locator('.evo')).toHaveText(
    '¡Hemi evolucionó a Jefe de servicio! Su bata y su credencial todavía están en el taller.',
  );
  await expect(page.locator('.res-hemi svg.mascot')).toHaveAttribute('data-animo', 'celebrando');
});

test('el desglose dice la XP de Médula de oro', async ({ app, page }) => {
  await app.abrir({ estado: { ...REVELADO, logros: [...LOGROS, 'medulaOro'] } });
  const r = await examen(page, { n: 20, aciertos: 20, modo: 'practica' });
  await page.evaluate(() => {
    Q.list.forEach((q) =>
      Object.assign(q, { opciones: { A: 'a', B: 'b' }, enunciado: 'P', explicacion: 'E' }),
    );
    renderResults();
  });
  await expect(page.locator('#desglose')).toContainText(`Médula de oro: +${r.medulaXp} XP.`);
  await expect(page.locator('#ganado')).toContainText(`+${r.xp} XP`);
});

test('Modo Leyenda: contorno y título; se apaga en Ajustes y no sale en la tienda', async ({ app, page }) => {
  await app.abrir({ estado: LEYENDA });
  await expect(page.locator('.cuarto .anda svg.mascot')).toHaveClass(/\bleyenda\b/);
  await expect(page.locator('.hero h1')).toHaveText('Hemi Leyenda');
  await page.evaluate(() => {
    S.owned.push('monoculoDiagnosticoDiferencial');
    save();
    location.hash = 'armario';
  });
  await expect(page.locator('.vestidor svg.mascot')).toHaveClass(/\bleyenda\b/);
  await expect(page.locator('.prenda svg.mascot').first()).toBeVisible();
  await expect(page.locator('.prenda svg.mascot.leyenda')).toHaveCount(0);
  await app.ir('tienda');
  await expect(page.locator('.item svg.mascot.leyenda')).toHaveCount(0);
  await app.ir('ajustes');
  const boton = page.getByRole('switch', { name: 'Modo Leyenda' });
  await expect(boton).toBeChecked();
  await boton.uncheck();
  expect((await app.estado()).leyendaActiva).toBe(false);
  await app.ir('inicio');
  await expect(page.locator('.hero h1')).toHaveText('Hemi');
  await expect(page.locator('.cuarto .anda svg.mascot')).not.toHaveClass(/\bleyenda\b/);
});

test('sin el logro no hay interruptor ni contorno', async ({ app, page }) => {
  await app.abrir({ estado: REVELADO });
  await expect(page.locator('.cuarto .anda svg.mascot')).not.toHaveClass(/\bleyenda\b/);
  await app.ir('ajustes');
  await expect(page.getByRole('switch', { name: 'Modo Leyenda' })).toHaveCount(0);
});

test('Leyenda no cambia el cuerpo: enfermo, el color y las burbujas son los de siempre', async ({
  app,
  page,
}) => {
  await app.abrir();
  for (const salud of ['normal', 'palido', 'blanco', 'hierro']) {
    const [a, b] = await page.evaluate((salud) => {
      const limpio = (leyenda) => {
        hemiSerie = 0;
        return hemi({ salud, leyenda });
      };
      return [limpio(false), limpio(true)];
    }, salud);
    expect(b.replace(' leyenda"', '"')).toBe(a);
  }
});

test('la barra de Megacariocito sigue la racha viva; con la racha cortada vuelve a cero', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'progreso', estado: { ...REVELADO, streak: 200, lastDay: dia(-10) } });
  await expect(page.locator('.logro', { hasText: 'Megacariocito' })).not.toContainText('200 / 365 días');
  await app.abrir({ vista: 'progreso', estado: { ...REVELADO, streak: 200, lastDay: dia(-1) } });
  await expect(page.locator('.logro', { hasText: 'Megacariocito' })).toContainText('200 / 365 días');
});

test('el aviso con varios premios en el taller se lee bien', async ({ app, page }) => {
  await app.abrir();
  const xp = await page.evaluate(() => xpDelNivel(40));
  await app.abrir({ estado: { ...REVELADO, xp } });
  await expect(app.toasts()).toContainText(
    'Logro: Jefe de servicio (+2\u00a0000 monedas, Bata de jefe de servicio aún en el taller, Credencial dorada de jefe aún en el taller y la etapa Jefe de servicio)',
  );
});

test('la copia de seguridad no delata el Modo Leyenda antes de tiempo', async ({ app, page }) => {
  await app.abrir({ vista: 'ajustes' });
  expect((await page.locator('#bk').inputValue()).toLowerCase()).not.toContain('leyenda');
});

test('cambiar el Modo Leyenda no borra lo escrito en Ajustes', async ({ app, page }) => {
  await app.abrir({ vista: 'ajustes', estado: LEYENDA });
  await page.fill('#mn', 'Hemoglobino');
  await page.getByRole('switch', { name: 'Modo Leyenda' }).uncheck();
  await expect(page.locator('#mn')).toHaveValue('Hemoglobino');
});
