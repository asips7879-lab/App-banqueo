// Capturas de pantalla para revisar a ojo (no comparan píxeles).
//
//   npm run capturas   → guarda las imágenes en tests/capturas/ (la carpeta no se sube al repositorio)
'use strict';

const path = require('path');
const { test, expect, HOY, dia, neutro, entradaBanco, entradaExterna } = require('./ayudantes');
const { NubeFalsa } = require('./nube-falsa');

const DIR = path.join(__dirname, 'capturas');
const VISTAS = ['inicio', 'armario', 'banquear', 'repaso', 'tienda', 'progreso', 'ajustes'];

// Un progreso "de uso real" para que las vistas no salgan vacías.
const ESTADO = {
  xp: 12000,
  coins: 340,
  lastAct: HOY,
  streak: 4,
  lastDay: HOY,
  bestRun: 9,
  run: 3,
  total: 640,
  ok: 470,
  hardOk: 60,
  owned: ['lentesRatonBiblioteca', 'cafeGuardia'],
  equip: ['lentesRatonBiblioteca', 'cafeGuardia'],
  logros: ['primerLatido', 'aprobado'],
  examenes: 12,
  mejorNota20: 15.5,
  inicio: dia(-30),
  ultimaApertura: dia(-1),
  dias: { [dia(-1)]: 52, [HOY]: 30 },
  rachaSem: { dias: 10, semanas: 1, revisado: dia(-1), rota: '' },
  inventario: { guardia: 1, sulfato: 2 },
  daily: {
    date: HOY,
    n: 30,
    ok: 22,
    run: 5,
    runHoy: 2,
    courses: ['Pediatría', 'Cardiología'],
    rev: 1,
    claimed: ['m2'],
  },
  srs: {
    f03: { box: 0, due: dia(1), danger: true }, // sin repaso pendiente hoy: el cartel taparía las vistas
    f06: { box: 1, due: dia(1), danger: false },
    f09: { box: 2, due: dia(4), danger: false },
  },
  course: {
    Pediatría: { n: 300, ok: 250 },
    Cardiología: { n: 200, ok: 120 },
    'Salud Pública': { n: 140, ok: 100 },
  },
  ans: { f01: { n: 2, ok: 1 }, f02: { n: 1, ok: 1 }, f05: { n: 1, ok: 0 } },
  canjes: [{ nombre: 'Un episodio de mi serie', costo: 150, fecha: dia(-2) }],
};

// Antes de la foto, espera a que carguen las imágenes de los Hemis (los peinados de img/peinados/).
const foto = async (page, nombre) => {
  await page.evaluate(() =>
    Promise.all([...document.querySelectorAll('svg image')].map((im) => im.decode())),
  );
  return page.screenshot({ path: path.join(DIR, `${nombre}.png`), fullPage: true });
};

for (const [ancho, alto] of [
  [390, 844],
  [1280, 900],
]) {
  test(`vistas a ${ancho} px`, async ({ app, page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await app.abrir({ estado: ESTADO });
    await page.evaluate(() => document.fonts.ready);
    for (const v of VISTAS) {
      if (v === 'armario') {
        await page.evaluate(() => (location.hash = 'armario')); // no está en el menú
        await expect(page.locator('.armario-cabeza')).toBeVisible();
      } else await app.ir(v);
      await foto(page, `${ancho}-${v}`);
    }
    await app.empezar({ curso: 'Cardiología', dificultad: 'Fácil' }); // f07: con perla y fuente
    await foto(page, `${ancho}-pregunta`);
    await app.responder({ seguro: true });
    await foto(page, `${ancho}-explicacion`);
  });
}

// Tienda por etapas: un estudiante en nivel 10 (Interno), en celular. Sin movimiento, para que todo lo que ya le
// toca salga abierto y los "?" no estén a medio flotar.
for (const tema of ['light', 'dark']) {
  test(`tienda por etapas en nivel 10 (${tema})`, async ({ app, page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await app.abrir({ estado: { ...ESTADO, xp: 19450 }, vista: 'tienda' });
    await app.tema(tema);
    await page.evaluate(() => document.fonts.ready);
    // los discos de tejido son fondos CSS: espera a que carguen
    await page.evaluate(() =>
      Promise.all(
        [...document.querySelectorAll('.disco')].map(
          (d) =>
            new Promise((listo) => {
              const im = new Image();
              im.onload = im.onerror = listo;
              im.src = getComputedStyle(d).backgroundImage.slice(5, -2);
            }),
        ),
      ),
    );
    await expect(page.locator('.item.bloqueado').first()).toBeVisible();
    await foto(page, `390-tienda-nivel10-${tema}`);
  });
}

for (const ancho of [360, 1280]) {
  test(`alarma de repaso a ${ancho} px`, async ({ app, page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await app.abrir({
      estado: neutro({ srs: { f01: { box: 0, due: HOY, danger: false } } }),
      vista: 'tienda',
    });
    await page.evaluate(() => document.fonts.ready);
    const d = page.getByRole('alertdialog');
    await expect(d).toBeVisible();
    await d.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await page.screenshot({ path: path.join(DIR, `alarma-${ancho}.png`) });
  });
}

// Los 4 casos de Hemi indignado, antes de que salga el cartel (a los 2 s; con reloj: true está detenido).
for (const [caso, dias] of [
  ['ayer', 1],
  ['1-dia', 2],
  ['2-dias', 3],
  ['3-dias', 4],
]) {
  test(`Hemi indignado: ${caso}`, async ({ app, page }) => {
    const ultima = dia(-dias);
    await page.setViewportSize({ width: 390, height: 844 });
    await app.abrir({
      reloj: true,
      estado: neutro({
        inicio: dia(-10),
        ultimaApertura: ultima,
        dias: { [ultima]: 20 },
        srs: { f01: { box: 0, due: ultima, danger: false } },
        repasoHoy: { fecha: ultima, ids: ['f01'], hechas: [], atrasado: false },
      }),
    });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.nube-hemi')).toBeVisible();
    await foto(page, `indignado-${caso}`);
  });
}

test('modo oscuro', async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.abrir({ estado: ESTADO });
  await page.click('#tema-btn');
  await page.evaluate(() => document.fonts.ready);
  await foto(page, 'oscuro-inicio');
  await app.empezar({ curso: 'Cardiología', dificultad: 'Fácil' });
  await app.responder({ acertar: false, seguro: true });
  await foto(page, 'oscuro-explicacion');
});

test('lámina de Hemi: etapas, salud y ánimos', async ({ app, page }) => {
  await app.abrir();
  const dibujos = await page.evaluate(() => {
    const c = [];
    ['Cachimbo', 'Externo', 'Interno', 'Residente', 'Especialista'].forEach((n, i) =>
      c.push([n, { etapa: i }]),
    );
    c.push(['Evolución: birrete', { etapa: 4, animo: 'celebrando', extra: ['birrete'] }]);
    for (const [s, a] of [
      ['normal', 'feliz'],
      ['hierro', 'euforico'],
      ['palido', 'cansado'],
      ['blanco', 'agotado'],
    ])
      c.push(['Salud: ' + s, { salud: s, animo: a }]);
    for (const a of Object.keys(ANIMOS)) c.push(['Ánimo: ' + a.replace('_', ' '), { animo: a }]);
    return c.map(([t, o]) => [t, hemi(o)]);
  });
  await page.setViewportSize({ width: 1240, height: 800 });
  await page.setContent(`<body style="margin:0;font:700 14px system-ui;background:#f3f7f7;color:#10232a">
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;padding:16px">
    ${dibujos.map(([t, svg]) => `<figure style="margin:0;background:#fff;border-radius:14px;padding:8px;text-align:center"><div style="width:170px;margin:auto">${svg}</div><figcaption>${t}</figcaption></figure>`).join('')}
    </div></body>`);
  await foto(page, 'hemi-lamina');
});

for (const [ancho, alto] of [
  [390, 844],
  [1280, 900],
]) {
  test(`cuaderno de errores a ${ancho} px`, async ({ app, page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await app.abrir({
      estado: {
        ...ESTADO,
        cuaderno: [
          entradaBanco('f01', {
            nota: 'La clave es la secuencia: primero fiebre, luego el exantema.',
            miRespuesta: 'C',
            acerto: false,
          }),
          entradaExterna(),
        ],
      },
    });
    await page.evaluate(() => document.fonts.ready);
    // Resultados: agregar al cuaderno y editar la premisa extra
    await app.empezar({ curso: 'Cardiología', dificultad: 'Fácil' });
    await app.responder({ acertar: false });
    await app.siguiente();
    await page.locator('.cu-panel button').click();
    await page.locator('.rev-item details').evaluate((d) => (d.open = true));
    await foto(page, `${ancho}-cuaderno-agregar`);
    await page.getByRole('button', { name: 'Sí, editarla' }).click();
    await page
      .locator('.cu-panel textarea')
      .fill('Explicación de f07.\nMi premisa: revisar siempre la opción B.');
    await foto(page, `${ancho}-cuaderno-premisa`);
    await page.getByRole('button', { name: 'Guardar en mi cuaderno' }).click();
    // Repaso (con la tarjeta del cuaderno) y la vista del cuaderno
    await app.ir('repaso');
    await foto(page, `${ancho}-repaso-cuaderno`);
    await page.getByRole('link', { name: 'Abrir mi cuaderno' }).click();
    await page.locator('.entrada').nth(2).locator('summary').click();
    await foto(page, `${ancho}-cuaderno`);
  });
}

test('lámina del catálogo: cada accesorio dibujado', async ({ app, page }) => {
  await app.abrir();
  const dibujos = await page.evaluate(() =>
    CATALOGO.filter((a) => DIBUJO_ACC[a.id]).map((a) => [`${a.n} · ${a.rareza}`, hemi({ equip: [a.id] })]),
  );
  await page.setViewportSize({ width: 1240, height: 800 });
  await page.setContent(`<body style="margin:0;font:700 12px system-ui;background:#f3f7f7;color:#10232a">
    <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:8px;padding:12px">
    ${dibujos.map(([t, svg]) => `<figure style="margin:0;background:#fff;border-radius:10px;padding:4px;text-align:center"><div style="width:130px;margin:auto">${svg}</div><figcaption>${t}</figcaption></figure>`).join('')}
    </div></body>`);
  await foto(page, 'catalogo-lamina');
});

// Fase 0 de logros: cada peinado solo, con otros objetos y en todas las caras, para revisar choques.
test('lámina de peinados y combinaciones', async ({ app, page }) => {
  await app.abrir();
  const filas = await page.evaluate(() => {
    const todo = [
      'lentesRatonBiblioteca',
      'mascarillaTurno',
      'estetoscopioArcoiris',
      'amboInterno',
      'zapatillasPasarVisita',
      'cafeGuardia',
    ];
    const peinado = (id) => {
      const f = [
        ['solo', {}],
        ['mascarilla', { equip: ['mascarillaTurno'] }],
        ['lentes', { equip: ['lentesRatonBiblioteca'] }],
        ['estetoscopio', { equip: ['estetoscopio'] }],
        ['bata interno', { etapa: 2, equip: ['bataInterno'] }],
        ['bata larga', { etapa: 4, equip: ['bataLarga'] }],
        ['capa', { equip: ['capa'] }],
        ['todo junto', { equip: todo }],
        ['normal', { salud: 'normal', animo: 'feliz' }],
        ['hierro', { salud: 'hierro', animo: 'euforico' }],
        ['pálido', { salud: 'palido', animo: 'cansado' }],
        ['blanco', { salud: 'blanco', animo: 'agotado' }],
        ['indignado', { indignado: true }],
        ...(POSE_TIENDA[id]
          ? [['pose tienda', { animo: POSE_TIENDA[id].animo, pose: POSE_TIENDA[id] }]]
          : []),
        ['48 px', { px: 48 }],
        ['oscuro', { oscuro: true }],
      ];
      return f.map(([t, o]) => [
        t,
        hemi({ animo: 'sonriente', ...o, equip: [id, ...(o.equip || [])] }),
        o.px,
        o.oscuro,
      ]);
    };
    const m = { equip: ['mascarillaTurno'] };
    return [
      ...['copeteJefeGuardia', 'rulosEsponjosos', 'melenaAlViento', 'afroBolsillos'].map(peinado),
      [
        ['sonriente', { animo: 'sonriente' }],
        ['triste', { animo: 'triste' }],
        ['enojado', { animo: 'enojado' }],
        ['cirujano', { animo: 'sonriente', pose: POSE_TIENDA.mascarillaTurno }],
        ['pálido', { salud: 'palido', animo: 'cansado' }],
      ].map(([t, o]) => ['mascarilla ' + t, hemi({ ...o, ...m })]),
    ];
  });
  const celda = ([t, svg, px, oscuro]) =>
    `<figure style="margin:0;background:${oscuro ? '#1f3a3d;color:#fff' : '#fff'};border-radius:10px;padding:3px;text-align:center"><div style="width:${px || 104}px;margin:auto">${svg}</div><figcaption>${t}</figcaption></figure>`;
  await page.setViewportSize({ width: 1840, height: 800 });
  await page.setContent(`<body style="margin:0;font:700 11px system-ui;background:#f3f7f7;color:#10232a">
    <div style="display:grid;grid-template-columns:repeat(16,1fr);gap:6px;padding:10px;align-items:end">
    ${filas.map((f) => f.map(celda).join('') + '<div style="grid-column:1/-1;height:4px"></div>').join('')}
    </div></body>`);
  await foto(page, 'peinados-lamina');
});

// Fase 5: pantallas de cuenta (con el Supabase falso de las pruebas)
for (const [ancho, alto] of [
  [390, 844],
  [1280, 900],
]) {
  test(`cuentas a ${ancho} px`, async ({ app, page }) => {
    const nube = new NubeFalsa();
    await nube.conectar(page.context());
    nube.crearUsuario('ana@ejemplo.pe', 'clave-segura-1', { usuario: 'Ana', datos: ESTADO });
    await page.setViewportSize({ width: ancho, height: alto });
    await app.abrir({ nube: true });
    await page.evaluate(() => document.fonts.ready);
    await foto(page, `${ancho}-cuenta-entrar`);
    await page.fill('#cu-correo', 'ana@ejemplo.pe');
    await page.fill('#cu-clave', 'equivocada-9');
    await page.locator('#cu-ok').click();
    await expect(page.locator('#cu-error')).toBeVisible();
    await foto(page, `${ancho}-cuenta-error`);
    await page.getByRole('link', { name: 'Crea tu cuenta' }).click();
    await page.locator('.cu-privacidad summary').click();
    await foto(page, `${ancho}-cuenta-crear`);
    await page.getByRole('link', { name: 'Entra' }).click();
    await page.fill('#cu-correo', 'ana@ejemplo.pe');
    await page.fill('#cu-clave', 'clave-segura-1');
    await page.locator('#cu-ok').click();
    await expect(page.locator('#nav a').first()).toBeVisible();
    await app.ir('ajustes');
    await expect(page.locator('#nube-estado')).toContainText('Sincronizado');
    await foto(page, `${ancho}-cuenta-ajustes`);
  });
}
