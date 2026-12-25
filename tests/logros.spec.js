// Los 17 logros normales del 24 de diciembre de 2026 (Investigador en 5 rangos): cada uno se gana justo al cumplir su
// condición y no antes. Tablas en docs/superpowers/specs/2026-12-10-logros-legendarios-encargo.md.
'use strict';

const { test, expect, HOY, dia, neutro, bancoGrande, LOGROS } = require('./ayudantes');

const NUEVOS = LOGROS.slice(15);
// Banco con dos especialidades de 20 reales, una de 19 y una de 20 de ejemplo (estas dos no cuentan)
const curso = (nombre, n, extra) =>
  bancoGrande(n).map((q) => ({ ...q, id: nombre[0].toLowerCase() + q.id.slice(1), curso: nombre, ...extra }));
const BANCO_REAL = [
  ...curso('Cardiología', 20),
  ...curso('Pediatría', 20),
  ...curso('Salud Pública', 19),
  ...curso('Infectología', 20, { ejemplo: true }),
];
// ¿Se cumple el logro `id` con este progreso?
const cumple = (page, id, estado) =>
  page.evaluate(
    ([id, estado]) => {
      S = Object.assign(def(), { logros: [] }, estado);
      return cumplido(LOG.find((l) => l.id === id));
    },
    [id, estado],
  );
// Cierra exámenes, uno tras otro, y devuelve cuáles de los logros nuevos se ganaron tras cada uno
const examenes = (page, lista) =>
  page.evaluate((lista) => {
    const viejos = [...S.logros];
    return lista.map(
      ({ n = 20, aciertos, cursos = ['Cardiología'], dif = ['Media'], modo = 'practica', segundos }) => {
        const list = Array.from({ length: n }, (_, i) => ({
          id: 'x' + i,
          curso: cursos[i % cursos.length],
          dificultad: dif[i % dif.length],
          correcta: 'A',
        }));
        Q = {
          list,
          mode: modo,
          segundos: segundos || null,
          res: list.map((q, i) => ({ q, ok: i < aciertos, sel: 'A' })),
        };
        cerrarExamen();
        const nuevos = S.logros.filter((id) => !viejos.includes(id));
        viejos.push(...nuevos);
        return nuevos;
      },
    );
  }, lista);

test('los premios son los del encargo', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(
    (ids) =>
      ids.map((id) => LOG.find((l) => l.id === id)).map((l) => [l.id, l.n, l.monedas || 0, ...itemsDe(l)]),
    NUEVOS,
  );
  expect(r).toEqual([
    ['ritmoSinusal', 'Ritmo sinusal', 50],
    ['cicloCircadiano', 'Ciclo circadiano', 70],
    ['primeraGuardia', 'Primera guardia', 60],
    ['policitemia', 'Policitemia vera', 400, 'pulserasHierro'],
    ['rce', 'RCE', 50],
    ['saturacion', 'Saturación sostenida', 150],
    ['manoCirujano', 'Mano de cirujano', 0, 'bisturiDorado'],
    ['simulacroFuego', 'Simulacro de fuego', 200, 'diplomaEnrollado'],
    ['interconsulta', 'Interconsulta', 100],
    ['rotacion', 'Rotación completa', 250],
    ['hemograma', 'Hemograma normal', 100],
    ['memoria', 'Memoria inmunológica', 80],
    ['hemostasia', 'Hemostasia', 60],
    ['ojoClinico', 'Ojo clínico', 80],
    ['pasarela', 'Pasarela del hospital', 80],
    ['maduracion', 'Maduración completa', 300],
    ['investigador1', 'Investigador I', 50],
    ['investigador2', 'Investigador II', 75],
    ['investigador3', 'Investigador III', 100],
    ['investigador4', 'Investigador IV', 125],
    ['investigador5', 'Investigador V', 150],
  ]);
  expect(
    await page.evaluate(() =>
      LOG.filter((l) => !l.secreto)
        .map((l) => l.id)
        .sort(),
    ),
  ).toEqual([...LOGROS].sort());
});

test('los que se leen del progreso: uno antes no, justo sí', async ({ app, page }) => {
  await app.abrir({ banco: BANCO_REAL });
  const ropa = [
    'gorroQuirofanoPrimerDia',
    'lentesRatonBiblioteca',
    'mascarillaTurno',
    'fotocheck',
    'bataInterno',
    'botasJebe',
    'libreta',
  ];
  const cursos = (...pares) => ({
    course: Object.fromEntries(pares.map(([n, ok], i) => ['c' + i, { n, ok }])),
  });
  const externas = (n, cambio) => ({
    cuaderno: Array.from({ length: n }, (_, i) => ({
      id: 'e' + i,
      origen: 'externa',
      nota: 'Porque sí',
      archivada: i % 2 === 0, // las archivadas también cuentan
      pregunta: { enunciado: 'P', opciones: { A: '1', B: '2', C: '3', D: '4' }, correcta: 'A' },
      ...(i === 0 ? cambio : {}),
    })),
  });
  const xp = (n) => page.evaluate((n) => xpDelNivel(n), n);
  for (const [id, no, si] of [
    ['ritmoSinusal', { streak: 6 }, { streak: 7 }],
    ['cicloCircadiano', { cofreRacha: { ultimo: HOY, dias: 6 } }, { cofreRacha: { ultimo: HOY, dias: 7 } }],
    ['primeraGuardia', { dias: { [dia(-9)]: 99, [HOY]: 60 } }, { dias: { [dia(-9)]: 100, [HOY]: 3 } }],
    ['policitemia', { total: 24999 }, { total: 25000 }],
    ['saturacion', { examenes17: 9 }, { examenes17: 10 }],
    // solo Cardiología y Pediatría tienen 20 preguntas reales
    [
      'interconsulta',
      { course: { Cardiología: { n: 20, ok: 1 }, Pediatría: { n: 19, ok: 19 } } },
      { course: { Cardiología: { n: 20, ok: 1 }, Pediatría: { n: 20, ok: 1 } } },
    ],
    [
      'rotacion',
      { rotacionCursos: ['Cardiología', 'Salud Pública'] },
      { rotacionCursos: ['Cardiología', 'Pediatría'] },
    ],
    [
      'hemograma',
      cursos([50, 30], [50, 30], [50, 30], [49, 49]),
      cursos([50, 30], [50, 30], [50, 30], [50, 30]),
    ],
    [
      'hemograma', // una quinta con 50+ y menos de 60 % lo impide; con 49 aún no pesa
      cursos([50, 30], [50, 30], [50, 30], [50, 30], [50, 29]),
      cursos([50, 30], [50, 30], [50, 30], [50, 30], [49, 0]),
    ],
    ['memoria', { dominadas: 49 }, { dominadas: 50 }],
    ['ojoClinico', { rachaSeguro: 24 }, { rachaSeguro: 25 }],
    ['pasarela', { equip: [...ropa.slice(1), 'aura'] }, { equip: ropa }],
    ['maduracion', { xp: (await xp(36)) - 1 }, { xp: await xp(36) }],
    ['investigador1', externas(24), externas(25)],
    ['investigador1', externas(25, { nota: ' ' }), externas(25)], // sin explicación propia no está completa
    ['investigador1', externas(25, { origen: 'banco' }), externas(25)],
    [
      'investigador1',
      externas(25, { pregunta: { enunciado: 'P', opciones: { A: '1', B: '2', C: '3' }, correcta: 'A' } }),
      externas(25),
    ],
    ['investigador5', externas(144), externas(145)],
  ]) {
    expect(await cumple(page, id, no), `${id}: todavía no`).toBe(false);
    expect(await cumple(page, id, si), `${id}: ya`).toBe(true);
  }
});

test('sin especialidades de 20 preguntas reales, Interconsulta y Rotación no se ganan', async ({
  app,
  page,
}) => {
  await app.abrir(); // banco de prueba: pocas por especialidad
  for (const id of ['interconsulta', 'rotacion'])
    expect(
      await cumple(page, id, { course: { Pediatría: { n: 900, ok: 900 } }, rotacionCursos: ['Pediatría'] }),
    ).toBe(false);
  await page.evaluate(() => {
    S = def();
    location.hash = '#progreso';
  });
  await expect(page.locator('.logro', { hasText: 'Interconsulta' })).toContainText(
    'Se podrá ganar cuando el banco tenga especialidades con 20 preguntas o más.',
  );
});

test('RCE: 14 o más justo después de un examen de 20+ con menos de 10', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ logros: LOGROS.slice(0, 15) }) });
  const r = await examenes(page, [
    { aciertos: 14 }, // sin uno anterior
    { aciertos: 10 }, // 10 no es menos de 10
    { aciertos: 14 },
    { aciertos: 9 },
    { aciertos: 13 }, // el siguiente no llegó: se corta
    { aciertos: 14 },
    { aciertos: 9 },
    { n: 19, aciertos: 0 }, // los de menos de 20 y el repaso no cuentan
    { aciertos: 0, modo: 'repaso' },
    { aciertos: 14 },
  ]);
  expect(r.map((x) => x.includes('rce'))).toEqual([...Array(9).fill(false), true]);
});

test('Saturación, Mano de cirujano, Simulacro de fuego y Rotación al cerrar el examen', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro({ logros: LOGROS.slice(0, 15) }), banco: BANCO_REAL });
  const dificiles = ['Difícil', 'Muy difícil'];
  const r = await examenes(page, [
    { n: 30, aciertos: 25, cursos: ['Cardiología', 'Pediatría'] }, // 16,7 y dos especialidades
    { aciertos: 16, dif: ['Difícil', 'Media'], cursos: ['Cardiología', 'Pediatría'] },
    { aciertos: 15, dif: dificiles, cursos: ['Cardiología', 'Pediatría'] },
    { aciertos: 16, dif: dificiles, cursos: ['Cardiología', 'Pediatría'] },
    { n: 100, aciertos: 69, modo: 'simulacro', cursos: ['Cardiología', 'Pediatría'] }, // 13,8
    { n: 99, aciertos: 80, modo: 'simulacro', cursos: ['Cardiología', 'Pediatría'] },
    { n: 100, aciertos: 80, cursos: ['Cardiología', 'Pediatría'] }, // práctica
    { n: 100, aciertos: 80, modo: 'simulacro', segundos: 7001, cursos: ['Cardiología', 'Pediatría'] },
    { n: 100, aciertos: 70, modo: 'simulacro', segundos: 7000, cursos: ['Cardiología', 'Pediatría'] },
    { aciertos: 14, cursos: ['Cardiología'] },
    { aciertos: 13, cursos: ['Pediatría'] },
    { aciertos: 14, cursos: ['Pediatría'] },
  ]);
  expect(r.map((x) => x.filter((id) => id !== 'rce'))).toEqual([
    [],
    [],
    [],
    ['manoCirujano'],
    [],
    [],
    [],
    [],
    ['simulacroFuego'],
    [],
    [],
    ['rotacion'],
  ]);
  expect(await page.evaluate(() => S.examenes17)).toBe(0); // 16,7 no llega a 17
  const s = await examenes(page, Array(10).fill({ aciertos: 17, cursos: ['Cardiología', 'Pediatría'] }));
  expect(s.map((x) => x.includes('saturacion'))).toEqual([...Array(9).fill(false), true]);
});

test('Ojo clínico: 25 «Seguro» y correctas seguidas; un «Dudo» acertado la corta', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ logros: LOGROS.slice(0, 15) }) });
  const r = await page.evaluate(() => {
    const q = allQ()[0],
      mala = LET.find((l) => l !== q.correcta),
      van = [];
    const veces = (n, sel, conf) => {
      for (let i = 0; i < n; i++) record(q, sel, conf, 'practica');
      van.push([S.rachaSeguro, S.logros.includes('ojoClinico')]);
    };
    veces(24, q.correcta, 'seguro');
    veces(1, q.correcta, 'dudo');
    veces(24, q.correcta, 'seguro');
    veces(1, mala, 'seguro');
    veces(24, q.correcta, 'seguro');
    veces(1, q.correcta, 'seguro');
    return van;
  });
  expect(r).toEqual([
    [24, false],
    [0, false],
    [24, false],
    [0, false],
    [24, false],
    [25, true],
  ]);
});

test('Memoria y Hemostasia salen del repaso', async ({ app, page }) => {
  const banco = bancoGrande(24);
  // 20 pendientes de hoy en su último repaso
  const srs = (n) =>
    Object.fromEntries(banco.slice(0, n).map((q) => [q.id, { box: 4, due: HOY, danger: false }]));
  const estado = (n) => neutro({ logros: LOGROS.slice(0, 15), srs: srs(n), dominadas: 30 });
  const repasar = () =>
    page.evaluate(() => {
      const faltan = dueList();
      faltan.forEach((q, i) => {
        if (i === faltan.length - 1) window.antes = [...S.logros];
        record(q, q.correcta, 'dudo', 'repaso');
      });
      const gano = (id) => [window.antes.includes(id), S.logros.includes(id)];
      return { dominadas: S.dominadas, memoria: gano('memoria'), hemostasia: gano('hemostasia') };
    });
  await app.abrir({ banco, estado: estado(20) });
  expect(await repasar()).toEqual({ dominadas: 50, memoria: [false, true], hemostasia: [false, true] });
  await app.abrir({ banco, estado: estado(19) });
  expect(await repasar()).toEqual({ dominadas: 49, memoria: [false, false], hemostasia: [false, false] });
  expect(await page.evaluate(() => S.pendientesRecord)).toBe(0); // al llegar a cero, vuelve a empezar
});

test('Ciclo circadiano: abrir el cofre 7 días seguidos; un día sin abrirlo la corta', async ({
  app,
  page,
}) => {
  const conMisiones = (ultimo, dias) =>
    neutro({
      logros: LOGROS.slice(0, 15),
      cofreRacha: { ultimo, dias },
      daily: {
        date: HOY,
        etapa: 0,
        n: 500,
        ok: 500,
        run: 500,
        runHoy: 0,
        courses: ['a', 'b', 'c', 'd', 'e', 'f'],
        rev: 500,
        revOk: 500,
        hardOk: 500,
        nota30: 20,
        notaSim40: 20,
        debil: null,
        claimed: ['meta', 'aciertos', 'racha', 'esp', 'repaso', 'dificiles', 'nota'],
      },
    });
  for (const [ultimo, dias, quedan, gana] of [
    [dia(-1), 6, 7, true],
    [dia(-2), 6, 1, false],
  ]) {
    await app.abrir({ estado: conMisiones(ultimo, dias) });
    await page.locator('[data-claim="all"]').click();
    const s = await app.estado();
    expect(s.cofreRacha).toEqual({ ultimo: HOY, dias: quedan });
    expect(s.logros.includes('cicloCircadiano')).toBe(gana);
  }
});

test('Investigador se gana al anotar la pregunta; borrar no quita el rango', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ logros: LOGROS.slice(0, 15) }), vista: 'cuaderno' });
  const r = await page.evaluate(() => {
    const p = { enunciado: 'P', opciones: { A: '1', B: '2', C: '3', D: '4' }, correcta: 'A' };
    for (let i = 0; i < 24; i++) agregarExterna(p, 'n');
    const e = agregarExterna(p, '');
    const van = [S.logros.includes('investigador1')];
    guardarNota(e, 'Mi explicación');
    van.push(S.logros.includes('investigador1'));
    quitarEntrada(e);
    checkLog();
    return [...van, S.logros.includes('investigador1'), S.coins];
  });
  expect(r).toEqual([false, true, true, 50]);
});

test('Pasarela se gana al ponerse la séptima prenda', async ({ app, page }) => {
  const ropa = [
    'gorroQuirofanoPrimerDia',
    'lentesRatonBiblioteca',
    'mascarillaTurno',
    'fotocheck',
    'bataInterno',
    'libreta',
  ];
  await app.abrir({
    vista: 'tienda',
    estado: neutro({ logros: LOGROS.slice(0, 15), owned: [...ropa, 'botasJebe'], equip: ropa }),
  });
  await page.locator('[data-eq="botasJebe"]').click();
  await expect(app.toasts()).toContainText('Logro: Pasarela del hospital (+80 monedas)');
});

test('una partida vieja gana una sola vez lo que ya cumple, con un solo aviso', async ({ app, page }) => {
  const estado = {
    logros: LOGROS.slice(0, 15),
    total: 26000,
    streak: 40,
    lastDay: dia(-1),
    dias: { [dia(-1)]: 120 },
    course: Object.fromEntries(['a', 'b', 'c', 'd'].map((c) => [c, { n: 60, ok: 50 }])),
    regaloBienvenida: true,
  };
  await app.abrir({ estado });
  await expect(app.toasts().locator('.toast', { hasText: 'logro' })).toHaveText([
    /^Ganaste 4 logros: Ritmo sinusal, Primera guardia, Policitemia vera, Hemograma normal \(\+610 monedas y Pulseras de hierro\)$/,
  ]);
  const uno = await app.estado();
  expect(uno.coins).toBe(610);
  await page.reload();
  expect((await app.estado()).coins).toBe(610);
});

test('una entrada dañada del cuaderno no impide abrir la app', async ({ app, page }) => {
  await app.abrir({ estado: { cuaderno: [null, { id: 'x', origen: 'externa', nota: 'n' }] } });
  await expect(page.locator('.hero')).toBeVisible();
  expect(await page.evaluate(() => externasCompletas())).toBe(0);
});

test('Hemostasia no se gana si las pendientes desaparecen sin repasarlas', async ({ app, page }) => {
  const srs = Object.fromEntries(bancoGrande(24).map((q) => [q.id, { box: 0, due: HOY, danger: false }]));
  await app.abrir({ estado: neutro({ logros: LOGROS.slice(0, 15), srs, pendientesRecord: 24 }) }); // no están en el banco
  expect(await page.evaluate(() => [S.marcas, S.pendientesRecord])).toEqual([[], 24]);
});

// ---------- Premios sin dibujo ----------
test('un premio sin dibujo está en el taller; ganado ya es tuyo y se destapa cuando llega', async ({
  app,
  page,
}) => {
  // hoy todos tienen dibujo: se le quita a uno para ver cómo saldría el próximo premio
  await app.abrir({ vista: 'tienda', estado: neutro() });
  const t = page.locator('[data-item="diplomaEnrollado"]');
  await page.evaluate(() => {
    window.dibujo = DIBUJO_ACC.diplomaEnrollado;
    delete DIBUJO_ACC.diplomaEnrollado;
    route();
  });
  await expect(t.locator('.cuando')).toHaveText('Todavía en el taller');
  await expect(t.locator('.meta')).toHaveText('Premio del logro «Simulacro de fuego»');
  await page.evaluate(() => {
    S.owned.push('diplomaEnrollado');
    route();
  });
  await expect(t.locator('.cuando')).toHaveText('Todavía en el taller');
  await expect(t.locator('.meta')).toHaveText('Ya es tuyo: llega pronto');
  await expect(t.locator('button')).toHaveCount(0);
  await page.evaluate(() => {
    DIBUJO_ACC.diplomaEnrollado = dibujo;
    route();
  });
  await expect(t).toHaveClass(/por-abrir/);
});

// ---------- Progreso ----------
test('Progreso muestra cuánto falta; Investigador va en una sola tarjeta', async ({ app, page }) => {
  await app.abrir({
    vista: 'progreso',
    estado: { total: 12340, dias: { [dia(-3)]: 62 }, inicio: dia(-3), logros: LOGROS.slice(0, 15) },
  });
  const t = (n) => page.locator('.logro', { hasText: n });
  await expect(page.locator('.logro:not(.secreto)')).toHaveCount(32);
  await expect(t('Primera guardia')).toContainText('62 / 100 preguntas');
  await expect(t('Primera guardia').locator('.bar i')).toHaveAttribute('style', 'width:62%');
  await expect(t('Policitemia vera')).toContainText('12 340 / 25 000 preguntas');
  await expect(t('Médula activa').locator('.bar')).toHaveCount(0); // ya ganado
  await expect(t('Policitemia vera')).toContainText('+400 monedas y Pulseras de hierro (exclusivo)');
  await expect(t('RCE').locator('.bar')).toHaveCount(0); // sin número
  await expect(t('Investigador')).toHaveCount(1);
  await expect(t('Investigador')).toContainText('0 / 25 preguntas');
  await expect(t('Investigador')).toContainText('+50 monedas');

  await page.evaluate(() => {
    const pregunta = { enunciado: 'P', opciones: { A: '1', B: '2', C: '3', D: '4' }, correcta: 'A' };
    S.cuaderno = Array.from({ length: 90 }, (_, i) => ({
      id: 'e' + i,
      origen: 'externa',
      nota: 'n',
      pregunta,
    }));
    route();
  });
  await expect(t('Investigador')).toHaveClass(/got/);
  await expect(t('Investigador').locator('b')).toHaveText('Investigador III');
  await expect(t('Investigador')).toContainText('90 / 115 preguntas para Investigador IV · +125 monedas');
  await page.evaluate(() => {
    S.cuaderno = [];
    S.logros.push('investigador4', 'investigador5');
    route();
  });
  await expect(t('Investigador').locator('b')).toHaveText('Investigador V');
  await expect(t('Investigador').locator('.bar i')).toHaveAttribute('style', 'width:100%');
});
