// Misiones diarias por etapa (tablas de Jorge, 9 de diciembre de 2026).
'use strict';

const { test, expect, HOY, AHORA, dia, neutro, bancoGrande } = require('./ayudantes');

const xpDelNivel = (n) => {
  let t = 0;
  for (let l = 1; l < n; l++) t += Math.floor((175 * l ** 1.5) / 50 + 0.5) * 50;
  return t;
};
const CINCO = ['Pediatría', 'Cardiología', 'Salud Pública', 'Cirugía', 'Ginecología'];
const bancoCinco = () => bancoGrande(15, 'Difícil').map((q, i) => ({ ...q, curso: CINCO[i % 5] }));
const diaCompleto = (etapa, extra = {}) => ({
  date: HOY,
  etapa,
  n: 200,
  ok: 200,
  run: 20,
  runHoy: 0,
  courses: CINCO,
  rev: 12,
  revOk: 12,
  hardOk: 12,
  nota30: 20,
  notaSim40: 20,
  debil: null,
  claimed: [],
  ...extra,
});
const SIN_REPASO = { fecha: HOY, ids: [], hechas: [], atrasado: false };
const mision = (page, id) => page.locator('.mission', { has: page.locator(`[data-claim="${id}"]`) });

const ETAPAS = [
  {
    n: 'Cachimbo',
    nivel: 1,
    xp: { meta: 40, aciertos: 30, racha: 30, esp: 20, repaso: 30 },
    cofre: 60,
    total: 210,
  },
  {
    n: 'Externo',
    nivel: 8,
    xp: { meta: 45, aciertos: 35, racha: 35, esp: 25, repaso: 35 },
    cofre: 70,
    total: 245,
  },
  {
    n: 'Interno',
    nivel: 20,
    xp: { meta: 50, aciertos: 40, racha: 40, esp: 30, repaso: 40, dificiles: 40 },
    cofre: 80,
    total: 320,
  },
  {
    n: 'Residente',
    nivel: 28,
    xp: { meta: 55, nota: 45, racha: 45, esp: 35, repaso: 45, dificiles: 45 },
    cofre: 90,
    total: 360,
  },
  {
    n: 'Especialista',
    nivel: 36,
    xp: { meta: 60, nota: 50, racha: 50, esp: 40, repaso: 50, dificiles: 50 },
    cofre: 100,
    total: 400,
  },
];

for (const [i, e] of ETAPAS.entries())
  test(`${e.n}: sus misiones y el cofre dan ${e.total} XP en el día (y ninguna moneda)`, async ({
    app,
    page,
  }) => {
    const xp0 = xpDelNivel(e.nivel);
    await app.abrir({
      banco: bancoCinco(),
      estado: neutro({ xp: xp0, daily: diaCompleto(i), repasoHoy: SIN_REPASO }),
    });
    const ids = Object.keys(e.xp);
    expect(await page.locator('[data-claim]').evaluateAll((b) => b.map((x) => x.dataset.claim))).toEqual([
      ...ids,
      'all',
    ]);
    for (const id of ids) {
      await expect(mision(page, id)).toContainText(`+${e.xp[id]} XP`);
      await page.locator(`[data-claim="${id}"]`).click();
      await expect(page.locator(`[data-claim="${id}"]`)).toHaveText('Hecho');
    }
    await expect(mision(page, 'all')).toContainText(`+${e.cofre} XP`);
    await page.locator('[data-claim="all"]').click();
    await expect(page.locator('[data-claim="all"]')).toHaveText('Abierto');
    const s = await app.estado();
    expect(s.xp - xp0).toBe(e.total);
    expect(s.coins).toBe(0);
  });

test('repaso con pocas pendientes: Externo pide 5 y acertar 3; con 3 pendientes, 3 y acertar 2', async ({
  app,
  page,
}) => {
  const hoy = { box: 0, due: HOY, danger: false };
  await app.abrir({
    estado: neutro({
      xp: xpDelNivel(8),
      daily: diaCompleto(1, { rev: 0, revOk: 0 }),
      srs: { f01: hoy, f02: hoy, f03: hoy },
      repasoHoy: { fecha: HOY, ids: ['f01', 'f02', 'f03'], hechas: [], atrasado: false },
    }),
  });
  await expect(mision(page, 'repaso')).toContainText('Repasa 3 pendientes y acierta 2');
  await expect(mision(page, 'repaso')).toContainText('0/3 · 0/2 aciertos · +35 XP');
});

test('con una sola pendiente, el título de repaso va en singular', async ({ app, page }) => {
  await app.abrir({
    estado: neutro({
      daily: diaCompleto(0, { rev: 0, revOk: 0 }),
      srs: { f01: { box: 0, due: HOY, danger: false } },
      repasoHoy: { fecha: HOY, ids: ['f01'], hechas: [], atrasado: false },
    }),
  });
  await expect(mision(page, 'repaso')).toContainText('Repasa 1 pregunta pendiente');
});

test('con una pendiente, una especialidad y una difícil en el banco, todo va en singular', async ({
  app,
  page,
}) => {
  await app.abrir({
    banco: bancoGrande(3).map((q, i) => ({ ...q, curso: 'Pediatría', dificultad: i ? 'Fácil' : 'Difícil' })),
    estado: neutro({
      xp: xpDelNivel(20),
      daily: diaCompleto(2, { courses: [], hardOk: 0, rev: 0, revOk: 0 }),
      srs: { g02: { box: 0, due: HOY, danger: false } },
      repasoHoy: { fecha: HOY, ids: ['g02'], hechas: [], atrasado: false },
    }),
  });
  await expect(mision(page, 'repaso')).toContainText('Repasa 1 pendiente y acierta 1');
  await expect(mision(page, 'esp')).toContainText('Banquea 1 especialidad');
  await expect(mision(page, 'esp')).not.toContainText('especialidades');
  await expect(mision(page, 'dificiles')).toContainText('Acierta 1 pregunta difícil o muy difícil');
});

test('sin pendientes de repaso, la misión de repaso se da por cumplida', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ daily: diaCompleto(0, { rev: 0, revOk: 0 }), repasoHoy: SIN_REPASO }) });
  await expect(mision(page, 'repaso')).toContainText('Repasa tus pendientes (hoy no tienes)');
  await expect(page.locator('[data-claim="repaso"]')).toBeEnabled();
});

test('si el banco tiene menos especialidades o difíciles que la meta, la meta baja', async ({
  app,
  page,
}) => {
  await app.abrir({
    estado: neutro({
      xp: xpDelNivel(20),
      daily: diaCompleto(2, { courses: [], hardOk: 0 }),
      repasoHoy: SIN_REPASO,
    }),
  });
  await expect(mision(page, 'esp')).toContainText('Banquea 3 especialidades distintas');
  await expect(mision(page, 'esp')).toContainText('0/3');
  await expect(mision(page, 'dificiles')).toContainText('Acierta 4 preguntas difíciles o muy difíciles');
});

test('Especialista: incluye tu especialidad más débil (menor % entre las de 20+ respondidas)', async ({
  app,
  page,
}) => {
  await app.abrir({
    estado: neutro({
      xp: xpDelNivel(36),
      course: {
        Pediatría: { n: 30, ok: 25 },
        Cardiología: { n: 25, ok: 10 },
        'Salud Pública': { n: 10, ok: 1 },
      },
    }),
  });
  expect((await app.estado()).daily.debil).toBe('Cardiología');
  await expect(mision(page, 'esp')).toContainText('Banquea 3 especialidades distintas, incluida Cardiología');
  await expect(mision(page, 'esp')).toContainText('0/3 · Cardiología: falta');
});

test('sin especialidades con 20+ respondidas, no pide la más débil', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(36), course: { Pediatría: { n: 19, ok: 1 } } }) });
  expect((await app.estado()).daily.debil).toBeNull();
  await expect(mision(page, 'esp').locator('b')).toHaveText('Banquea 3 especialidades distintas');
});

test('la especialidad más débil se fija al empezar el día', async ({ app, page }) => {
  await app.abrir({
    estado: neutro({
      xp: xpDelNivel(36),
      daily: diaCompleto(4, { courses: [], debil: 'Pediatría' }),
      repasoHoy: SIN_REPASO,
      course: { Pediatría: { n: 30, ok: 25 }, Cardiología: { n: 25, ok: 10 } },
    }),
  });
  await expect(mision(page, 'esp')).toContainText('incluida Pediatría');
});

test('si Hemi evoluciona a mitad del día, siguen las misiones de la etapa con la que empezó', async ({
  app,
  page,
}) => {
  await app.abrir({
    estado: neutro({ xp: xpDelNivel(8), daily: diaCompleto(0, { n: 0 }), repasoHoy: SIN_REPASO }),
  });
  await expect(mision(page, 'meta')).toContainText('Cumple tu meta: 20 preguntas');
  await expect(mision(page, 'meta')).toContainText('0/20 · +40 XP');
  await expect(page.locator('#meta .stat').nth(1)).toHaveText('40'); // la tarjeta ya muestra la meta nueva
});

test('la nota usa la nota exacta: 12,95 no llega a 13', async ({ app, page }) => {
  await app.abrir({
    estado: neutro({ xp: xpDelNivel(28), daily: diaCompleto(3, { nota30: 12.95 }), repasoHoy: SIN_REPASO }),
  });
  await expect(mision(page, 'nota')).toContainText('Saca 13 o más en un examen de 30+ preguntas');
  await expect(mision(page, 'nota')).toContainText('Mejor nota de hoy: 12.9');
  await expect(page.locator('[data-claim="nota"]')).toBeDisabled();
});

test('un examen de 30+ guarda la mejor nota del día; una práctica no cuenta como simulacro', async ({
  app,
}) => {
  await app.abrir({ banco: bancoGrande(30), estado: neutro() });
  await app.empezar({ cantidad: 30 });
  await app.responderVarias(30);
  expect((await app.estado()).daily).toMatchObject({ nota30: 20, notaSim40: 0 });
});

test('un simulacro de 40+ guarda la nota en notaSim40', async ({ app, page }) => {
  await app.abrir({ banco: bancoGrande(40), estado: neutro() });
  await app.empezar({ cantidad: 40, modo: 'simulacro' });
  for (let i = 0; i < 40; i++) await app.responder(); // en simulacro pasa sola a la siguiente
  await expect(page.locator('#again')).toBeVisible();
  expect((await app.estado()).daily).toMatchObject({ nota30: 20, notaSim40: 20 });
});

// Tope de la misión de simulacro (Jorge, 21 de diciembre de 2026): 70 s por pregunta o menos.
// 40 preguntas → hasta 46 min 40 s; las casillas van por minutos: 46 min cuenta, 47 min no.
const simulacro40 = async (app, minutos) => {
  await app.abrir({ banco: bancoGrande(40), estado: neutro() });
  await app.empezar({ cantidad: 40, modo: 'simulacro', minutos });
  for (let i = 0; i < 40; i++) await app.responder();
  await expect(app.page.locator('#again')).toBeVisible();
  return (await app.estado()).daily;
};
test('un simulacro de 40 con más de 70 s por pregunta no cuenta para la misión de simulacro', async ({
  app,
}) => {
  // sí cuenta como examen de 30+ (esa misión no tiene tope)
  expect(await simulacro40(app, 47)).toMatchObject({ nota30: 20, notaSim40: 0 });
});

test('con 46 min para 40 preguntas (menos de 70 s cada una) sí cuenta', async ({ app }) => {
  expect(await simulacro40(app, 46)).toMatchObject({ notaSim40: 20 });
});

test('repetir un simulacro de 40 guardado con 1 h no cuenta para la misión', async ({ app, page }) => {
  const banco = bancoGrande(40);
  await app.abrir({
    vista: 'banquear',
    banco,
    estado: neutro({
      bancos: [
        {
          id: 's1',
          ts: AHORA - 6 * 864e5,
          fecha: dia(-6),
          ids: banco.map((q) => q.id),
          modo: 'simulacro',
          segundos: 3600,
          nota: 10,
          total: 40,
          cursos: ['Pediatría', 'Cardiología'],
          veces: 1,
        },
      ],
    }),
  });
  await page.getByRole('button', { name: 'Repetir banco' }).click();
  for (let i = 0; i < 40; i++) await app.responder();
  await expect(page.locator('#again')).toBeVisible();
  expect((await app.estado()).daily).toMatchObject({ nota30: 20, notaSim40: 0 });
});

test('Especialista: la misión de simulacro dice el tope', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(36) }) });
  await expect(mision(page, 'nota')).toContainText(
    'Saca 15 o más en un simulacro de 40+ preguntas (máx. 70 s por pregunta)',
  );
});

// Aviso en Pruébate antes de empezar: con más de 70 s por pregunta el simulacro no cuenta para la misión.
// Las casillas van por minutos: el aviso pide minutos enteros (40 × 70 s = 46 min 40 s → 46 min).
const AVISO_SIM = 'No cuenta para la misión de simulacro: elige 46 min o menos';
const lineaDeTiempo = async (
  app,
  { nivel = 36, banco = 40, cantidad = 40, horas = '', minutos = '', daily },
) => {
  const { page } = app;
  await app.abrir({
    vista: 'banquear',
    banco: bancoGrande(banco),
    estado: neutro({ xp: xpDelNivel(nivel), ...(daily && { daily }) }),
  });
  await page.selectOption('#f-mo', 'simulacro');
  await page.fill('#f-n', String(cantidad));
  await page.fill('#f-h', String(horas));
  await page.fill('#f-min', String(minutos));
  return page.locator('#f-tiempo');
};
test('Especialista: con más de 70 s por pregunta, la línea de tiempo avisa que no cuenta para la misión de simulacro', async ({
  app,
}) => {
  await expect(await lineaDeTiempo(app, { horas: 1 })).toContainText(AVISO_SIM);
});

test('Especialista: con 45 preguntas el aviso de misión de simulacro pide 52 min (52 min 30 s no se puede escribir)', async ({
  app,
}) => {
  await expect(await lineaDeTiempo(app, { banco: 45, cantidad: 45, horas: 1 })).toContainText(
    'No cuenta para la misión de simulacro: elige 52 min o menos',
  );
});

// Las pruebas sin aviso miran la línea entera: si la línea no se dibuja, fallan.
test('Especialista: con 46 min para 40 no hay aviso de misión de simulacro', async ({ app }) => {
  await expect(await lineaDeTiempo(app, { minutos: 46 })).toHaveText(
    '⏱ 46 min para 40 preguntas ≈ 1 min 9 s por pregunta',
  );
});

test('Especialista: con 39 preguntas no hay aviso de misión de simulacro (pide 40+)', async ({ app }) => {
  await expect(await lineaDeTiempo(app, { cantidad: 39, horas: 1 })).toHaveText(
    '⏱ 1 h para 39 preguntas ≈ 1 min 32 s por pregunta',
  );
});

test('Residente: no hay aviso de misión de simulacro', async ({ app }) => {
  await expect(await lineaDeTiempo(app, { nivel: 28, horas: 1 })).toHaveText(
    '⏱ 1 h para 40 preguntas ≈ 1 min 30 s por pregunta',
  );
});

test('Especialista con la misión de simulacro ya cumplida hoy: no hay aviso', async ({ app }) => {
  await expect(
    await lineaDeTiempo(app, { horas: 1, daily: diaCompleto(4, { notaSim40: 16, claimed: ['nota'] }) }),
  ).toHaveText('⏱ 1 h para 40 preguntas ≈ 1 min 30 s por pregunta');
});

test('pedir 60 con 40 en el banco: el aviso de misión de simulacro usa las 40 que van', async ({ app }) => {
  await expect(await lineaDeTiempo(app, { cantidad: 60, horas: 1 })).toContainText(AVISO_SIM);
});

test('Rehacer las falladas con más de 70 s por pregunta: avisa al empezar que no cuenta para la misión', async ({
  app,
  page,
}) => {
  // 60 preguntas en 1 h sí cuentan (sin aviso); las 40 falladas en 1 h ya no.
  const banco = bancoGrande(60);
  await app.abrir({
    vista: 'banquear',
    banco,
    estado: neutro({
      xp: xpDelNivel(36),
      ans: Object.fromEntries(banco.slice(0, 40).map((q) => [q.id, { ok: 0, n: 1 }])),
    }),
  });
  await page.selectOption('#f-mo', 'simulacro');
  await page.fill('#f-n', '60');
  await page.fill('#f-h', '1');
  await expect(page.locator('#f-tiempo')).not.toContainText('No cuenta');
  await page.getByRole('button', { name: 'Rehacer las falladas' }).click();
  await expect(page.locator('.toast', { hasText: 'Este simulacro no cuenta para la misión' })).toHaveText(
    'Este simulacro no cuenta para la misión: pasa de 70 s por pregunta',
  );
});

test('Especialista: tras un simulacro largo, la misión dice que aún no hay uno que cuente', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(36), daily: diaCompleto(4, { notaSim40: 0 }) }) });
  await expect(mision(page, 'nota')).toContainText('Aún sin simulacro de 40+ que cuente');
});

test('acertar en el repaso suma revOk; acertar difíciles suma hardOk del día', async ({ app, page }) => {
  const hoy = { box: 0, due: HOY, danger: false };
  await app.abrir({ vista: 'repaso', estado: neutro({ srs: { f01: hoy, f03: hoy } }) }); // f03 es Difícil
  await page.locator('#rgo').click();
  await app.responderVarias(2);
  expect((await app.estado()).daily).toMatchObject({ rev: 2, revOk: 2, hardOk: 1 });
});

test('las misiones reclamadas hoy con la versión anterior se respetan', async ({ app, page }) => {
  await app.abrir({
    estado: neutro({
      daily: {
        date: HOY,
        n: 20,
        ok: 7,
        run: 5,
        courses: ['Pediatría', 'Cardiología'],
        rev: 3,
        claimed: ['m1', 'm3'],
      },
      repasoHoy: SIN_REPASO,
    }),
  });
  await expect(page.locator('[data-claim="meta"]')).toHaveText('Hecho');
  await expect(page.locator('[data-claim="racha"]')).toHaveText('Hecho');
  expect((await app.estado()).daily).toMatchObject({
    etapa: 0,
    claimed: ['meta', 'racha'],
    revOk: 0,
    debil: null,
  });
});
