// Medalla de platino, Cara de mewing y video del logro «Banco de sangre» (dibujos recortados de Jorge).
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, dia, HOY, LOGROS } = require('./ayudantes');

const RAIZ = path.join(__dirname, '..');
const CARAS = ['normal', 'guino', 'cansado', 'agotado', 'triste', 'enojado', 'dormido'];
const SALUDES = ['normal', 'hierro', 'palido', 'blanco'];
const IMAGENES = [
  'img/logros/medalla-platino.webp',
  'img/logros/banco-sangre.webp',
  ...CARAS.flatMap((c) => SALUDES.map((s) => `img/caras/mewing-${c}-${s}.webp`)),
];
const VIDEO = 'video/banco-sangre.mp4';

test('los archivos de la medalla, las caras y el video existen y pesan poco', () => {
  for (const f of IMAGENES) expect(fs.statSync(path.join(RAIZ, f)).size, f).toBeLessThan(60 * 1024);
  expect(fs.statSync(path.join(RAIZ, VIDEO)).size).toBeLessThanOrEqual(1258291);
});

test('el servidor manda el video como video/mp4', async ({ page }) => {
  test.skip(test.info().project.name !== 'http', 'solo por http');
  const r = await page.request.get(VIDEO);
  expect(r.headers()['content-type']).toBe('video/mp4');
});

// ---------- Dibujo: medalla y cara de mewing ----------
const { OJOS_PUNTOS, MOCHILA, accesorioEn, fotos, enPixeles, tapadosPx } = require('./pixeles');

const CON_CARA = {
  sonriente: 'normal',
  feliz: 'normal',
  saltando: 'normal',
  euforico: 'normal',
  celebrando: 'normal',
  serio: 'normal',
  pensando: 'normal',
  cansado: 'cansado',
  agotado: 'agotado',
  triste: 'triste',
  muy_triste: 'triste',
  enojado: 'enojado',
  dormido: 'dormido',
};
const SIN_CARA = ['obnubilado'];
// Indignado: quien está cansado, triste o enojado conserva su cara; los demás ponen la de enojo
const INDIGNADO = { cansado: 'cansado', agotado: 'agotado', triste: 'triste', muy_triste: 'triste' };
const HONDO = {
  normal: [0xd4, 0x21, 0x19],
  hierro: [0xa2, 0x12, 0x1a],
  palido: [0xe5, 0x9f, 0x99],
  blanco: [0xee, 0xe6, 0xda],
};
// Borde de la cara donde no hay líneas del dibujo (sienes, mejillas y frente): por cada punto se recorre la normal de
// 3 unidades fuera a 2,5 dentro (hacia 118,105), de media en media unidad. Una costura sería un salto entre vecinos;
// el sombreado del dibujo de Jorge junto a la cara es un degradado y no salta.
const BORDE = [
  [77, 81],
  [75.9, 94.5],
  [76.25, 90],
  [75.5, 99],
  [143, 61.5],
  [150, 65],
  [161.1, 89.5],
  [162, 94],
  [161.9, 98],
  [161.75, 102.5],
  [159.75, 120],
  [154.5, 137.5],
];

test('la medalla de platino es la imagen recortada y no tapa cara, mochila ni burbujas', async ({
  app,
  page,
}) => {
  await app.abrir();
  const [sin, con, cara, ambas] = await page.evaluate(() => [
    hemi({ animo: 'sonriente' }),
    hemi({ animo: 'sonriente', equip: ['medallaPlatino'] }),
    hemi({ animo: 'sonriente', equip: ['caraMewing'] }),
    hemi({ animo: 'sonriente', equip: ['caraMewing', 'medallaPlatino'] }),
  ]);
  expect(con).toMatch(/<g data-accesorio="medallaPlatino"><image href="img\/logros\/medalla-platino\.webp"/);
  expect(await tapadosPx(page, con, sin)).toEqual([]);
  expect(await tapadosPx(page, ambas, cara)).toEqual([]);
  expect(await accesorioEn(page, con, [[118, 185]])).toEqual(['medallaPlatino']);
});

test('caraVisible decide qué cara se ve', async ({ app, page }) => {
  await app.abrir();
  const t = await page.evaluate(() =>
    Object.keys(ANIMOS).map((a) => [a, caraVisible(a, false), caraVisible(a, true)]),
  );
  expect(t.length).toBe(Object.keys(CON_CARA).length + SIN_CARA.length);
  for (const [a, cara, indignado] of t) {
    expect(cara, a).toBe(CON_CARA[a] || null);
    expect(indignado, a + ' indignado').toBe(SIN_CARA.includes(a) ? null : INDIGNADO[a] || 'enojado');
  }
});

test('con la cara puesta se ve la imagen y no los ojos ni la boca de Hemi', async ({ app, page }) => {
  await app.abrir();
  const svgs = await page.evaluate(
    ([con, sin, saludes]) => ({
      con: con.flatMap((animo) =>
        saludes.map((salud) => [animo, salud, hemi({ etapa: 3, animo, salud, equip: ['caraMewing'] })]),
      ),
      sin: sin.map((animo) => [animo, hemi({ animo, equip: ['caraMewing'] })]),
      indignado: hemi({ animo: 'sonriente', indignado: true, equip: ['caraMewing'] }),
    }),
    [Object.keys(CON_CARA), SIN_CARA, SALUDES],
  );
  for (const [animo, salud, svg] of svgs.con) {
    const c = CON_CARA[animo];
    expect(svg, `${animo} ${salud}`).toContain(
      `<g data-accesorio="caraMewing" class="hemi-ojos"><image href="img/caras/mewing-${c}-${salud}.webp"`,
    );
    expect(svg).not.toContain('hemi-boca');
    expect(svg).not.toContain('hemi-pupilas');
    expect(svg).not.toContain('hemi-cejas');
    expect(svg, 'sin ojeras del residente').not.toContain('M82 108 Q94 113 106 108');
    if (['cansado', 'agotado', 'enojado', 'dormido'].includes(c))
      expect(svg.indexOf('hemi-efecto'), 'sudor, vapor o zzz encima').toBeGreaterThan(
        svg.indexOf('img/caras'),
      );
  }
  expect(svgs.indignado).toContain('img/caras/mewing-enojado-normal.webp');
  expect(svgs.indignado).not.toContain('hemi-cejas');
  for (const [animo, svg] of svgs.sin) {
    expect(svg, animo).not.toContain('img/caras');
    expect(svg, animo).toContain('hemi-boca');
  }
});

test('la cara toma el color de Hemi sin costura', async ({ app, page }) => {
  await app.abrir();
  const casos = SALUDES.flatMap((salud) =>
    ['sonriente', 'cansado', 'agotado', 'triste', 'enojado', 'dormido'].map((animo) => [salud, animo]),
  );
  const svgs = await page.evaluate(
    (casos) => casos.map(([salud, animo]) => hemi({ animo, salud, equip: ['caraMewing'] })),
    casos,
  );
  const r = await enPixeles(
    page,
    await fotos(page, svgs),
    (datos, borde) => {
      const px = (a, [x, y]) => {
        const e = a.width / 240,
          i = (Math.round(y * e) * a.width + Math.round(x * e)) * 4;
        return [a.data[i], a.data[i + 1], a.data[i + 2]];
      };
      return datos.map((a) => {
        const saltos = borde.map(([x, y]) => {
          const d = Math.hypot(118 - x, 105 - y),
            u = [(118 - x) / d, (105 - y) / d];
          let m = 0,
            antes = null;
          for (let t = -3; t <= 2.5; t += 0.5) {
            const q = px(a, [x + t * u[0], y + t * u[1]]);
            if (antes) m = Math.max(m, ...[0, 1, 2].map((k) => Math.abs(q[k] - antes[k])));
            antes = q;
          }
          return m;
        });
        const centro = [0, 0, 0];
        let n = 0;
        for (let x = 128; x <= 134; x++)
          for (let y = 100; y <= 106; y++, n++) px(a, [x, y]).forEach((v, k) => (centro[k] += v));
        return { saltos, centro: centro.map((v) => v / n) };
      });
    },
    BORDE,
  );
  casos.forEach(([salud, animo], i) => {
    r[i].saltos.forEach((d, j) => expect(d, `${salud} ${animo} borde ${BORDE[j]}`).toBeLessThan(24));
    HONDO[salud].forEach((v, k) =>
      expect(Math.abs(r[i].centro[k] - v), `${salud} ${animo} centro`).toBeLessThan(45),
    );
  });
});

test('los lentes caen sobre los ojos de la cara y el pelo no la tapa', async ({ app, page }) => {
  await app.abrir();
  const [lentes, cara, ...pelos] = await page.evaluate(() => [
    hemi({ animo: 'sonriente', equip: ['lentesRatonBiblioteca', 'caraMewing'] }),
    hemi({ animo: 'sonriente', equip: ['caraMewing'] }),
    ...['copeteJefeGuardia', 'melenaAlViento', 'rulosEsponjosos', 'afroBolsillos']
      .filter((id) => DIBUJO_ACC[id])
      .map((id) => hemi({ animo: 'sonriente', equip: [id, 'caraMewing'] })),
  ]);
  expect(
    await accesorioEn(page, lentes, [
      [94, 90],
      [142, 90],
    ]),
  ).toEqual(['lentesRatonBiblioteca', 'lentesRatonBiblioteca']);
  expect(pelos.length).toBe(4);
  for (const svg of pelos) expect(await tapadosPx(page, svg, cara)).toEqual([]);
});

test('dos Hemis con la cara en la misma página no repiten ids', async ({ app, page }) => {
  await app.abrir();
  const ids = await page.evaluate(() => {
    const d = document.createElement('div');
    const pose = { ojosFin: 'guino' };
    d.innerHTML =
      hemi({ animo: 'sonriente', equip: ['caraMewing', 'medallaPlatino'], pose }) +
      hemi({ animo: 'cansado', salud: 'palido', equip: ['caraMewing', 'medallaPlatino'], pose });
    return [...d.querySelectorAll('[id]')].map((e) => e.id);
  });
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});

// ---------- El logro da y pone los dos objetos ----------
test('la cara de mewing está en la tienda como exclusiva', async ({ app, page }) => {
  await app.abrir();
  const c = await page.evaluate(() => CATALOGO.find((x) => x.id === 'caraMewing'));
  expect(c).toMatchObject({
    n: 'Cara de mewing',
    espacio: 'cara',
    rareza: 'Exclusivo',
    c: null,
    obtiene: 'Logro «Banco de sangre»',
  });
});

test('Banco de sangre da 300 monedas, la medalla y la cara, y se las pone', async ({ app, page }) => {
  const puestos = ['bigoteDoctorCabecera', 'medallaPlata'];
  await app.abrir({
    estado: {
      logros: LOGROS.filter((l) => l !== 'bancoSangre'),
      total: 18000,
      coins: 0,
      owned: puestos,
      equip: puestos,
    },
  });
  let s = await app.estado();
  expect(s.owned).toEqual(expect.arrayContaining(['medallaPlatino', 'caraMewing']));
  expect(s.equip).toEqual(expect.arrayContaining(['medallaPlatino', 'caraMewing']));
  expect(s.equip).not.toContain('bigoteDoctorCabecera');
  expect(s.equip).not.toContain('medallaPlata');
  expect(s.coins).toBe(300);
  await page.reload();
  s = await app.estado();
  expect(s.coins).toBe(300);
  expect(s.owned.filter((id) => id === 'caraMewing')).toHaveLength(1);
});

test('un logro sin ventana propia no pone su accesorio', async ({ app }) => {
  await app.abrir({
    estado: {
      logros: LOGROS.filter((l) => l !== 'celulaMadre'),
      streak: 300,
      lastDay: dia(-1),
      owned: [],
      equip: [],
    },
  });
  const s = await app.estado();
  expect(s.owned).toContain('haloCelulaMadre');
  expect(s.equip).not.toContain('haloCelulaMadre');
});

test('partida vieja con el logro recibe la cara sin ponérsela', async ({ app }) => {
  await app.abrir({
    estado: {
      logros: [...LOGROS],
      total: 18000,
      coins: 50,
      owned: ['medallaPlatino'],
      equip: ['medallaPlatino'],
    },
  });
  const s = await app.estado();
  expect(s.owned).toEqual(expect.arrayContaining(['medallaPlatino', 'caraMewing']));
  expect(s.equip).toEqual(['medallaPlatino']);
  expect(s.coins).toBe(50);
});

test('Progreso nombra los dos premios', async ({ app, page }) => {
  await app.abrir({ estado: { logros: LOGROS.filter((l) => l !== 'bancoSangre') } });
  await app.ir('progreso');
  await expect(page.locator('.logro', { hasText: 'Banco de sangre' })).toContainText(
    '+300 monedas y Medalla de platino (exclusivo) y Cara de mewing (exclusivo)',
  );
});

// ---------- La ventana con el video del logro ----------
const SIN_BANCO = LOGROS.filter((l) => l !== 'bancoSangre');
const PREMIO = '+300 monedas · Medalla de platino · Cara de mewing';
const celebra = (page) => page.locator('#celebra');
const ganar = (page) =>
  page.evaluate(() => {
    S.total = 18000;
    checkLog();
    save();
  });
const arriba = (page) =>
  page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('dialog')?.id);

test('al ganar Banco de sangre sale el video al instante, sin toast (también con doble clic)', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { logros: SIN_BANCO, total: 17999 } });
  await app.empezar();
  await app.responder();
  const v = celebra(page).locator('video');
  await expect(celebra(page)).toBeVisible();
  await expect(v).toHaveAttribute('src', 'video/banco-sangre.mp4');
  expect(await v.evaluate((x) => x.playsInline)).toBe(true);
  await expect.poll(() => v.evaluate((x) => x.currentTime)).toBeGreaterThan(0);
  await expect(celebra(page).getByRole('button', { name: 'Saltar' })).toBeVisible();
  await expect(app.toasts()).not.toContainText('Banco de sangre');
});

for (const forma of ['Saltar', 'Escape'])
  test(`${forma === 'Saltar' ? 'Saltar' : 'Esc'} lleva al cierre; Continuar cierra`, async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: { logros: SIN_BANCO, total: 18000 } });
    const c = celebra(page);
    await expect(c.locator('video')).toBeVisible();
    if (forma === 'Saltar') await c.getByRole('button', { name: 'Saltar' }).click();
    else await page.keyboard.press('Escape');
    await expect(c.getByRole('heading', { name: '¡Logro: Banco de sangre!' })).toBeVisible();
    await expect(c).toContainText(PREMIO);
    await expect(c).toContainText('Hemi ya los lleva puestos.');
    await expect(c.locator('video')).toHaveCount(0);
    await expect(c.locator('img[src="img/logros/banco-sangre.webp"]')).toBeVisible();
    await expect(c.getByRole('button', { name: 'Continuar' })).toBeFocused();
    if (forma === 'Saltar') await c.getByRole('button', { name: 'Continuar' }).click();
    else await page.keyboard.press('Escape');
    await expect(c).toHaveCount(0);
  });

test('el lector de pantalla oye el premio al llegar a Continuar', async ({ app, page }) => {
  await app.abrir({ estado: { logros: SIN_BANCO, total: 18000 } });
  await celebra(page).getByRole('button', { name: 'Saltar' }).click();
  await expect(celebra(page).getByRole('button', { name: 'Continuar' })).toHaveAccessibleDescription(
    PREMIO + ' Hemi ya los lleva puestos.',
  );
});

test('al cerrar, el foco vuelve a donde estaba', async ({ app, page }) => {
  await app.abrir({ estado: { logros: SIN_BANCO, total: 17999 } });
  await page.locator('#nav a[href="#tienda"]').focus();
  await ganar(page);
  await celebra(page).getByRole('button', { name: 'Saltar' }).click();
  await celebra(page).getByRole('button', { name: 'Continuar' }).click();
  await expect(page.locator('#nav a[href="#tienda"]')).toBeFocused();
});

test('si el navegador no deja sonido, pasa sin sonido con «Activar sonido»', async ({ app, page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.muted) return Promise.reject(new DOMException('sin gesto', 'NotAllowedError'));
      return play.call(this);
    };
  });
  await app.abrir({ estado: { logros: SIN_BANCO, total: 18000 } });
  const v = celebra(page).locator('video');
  await expect.poll(() => v.evaluate((x) => x.muted && !x.paused)).toBe(true);
  const sonido = celebra(page).getByRole('button', { name: 'Activar sonido' });
  await sonido.click();
  expect(await v.evaluate((x) => x.muted)).toBe(false);
  await expect(sonido).toBeHidden();
});

test('con reducir movimiento se ve la foto fija y el texto, sin video', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: { logros: SIN_BANCO, total: 18000 } });
  await expect(celebra(page).locator('img[src="img/logros/banco-sangre.webp"]')).toBeVisible();
  await expect(celebra(page)).toContainText(PREMIO);
  await expect(celebra(page).locator('video')).toHaveCount(0);
  await expect(celebra(page).getByRole('button', { name: 'Continuar' })).toBeFocused();
});

test('si el video no carga, se ve la foto fija y el texto', async ({ app, page }) => {
  test.skip(test.info().project.name !== 'http', 'el fallo del video se simula por http');
  await page.route('**/video/**', (r) =>
    r.fulfill({ status: 200, contentType: 'video/mp4', body: 'no es un video' }),
  );
  await app.abrir({ estado: { logros: SIN_BANCO, total: 18000 } });
  await expect(celebra(page).locator('img[src="img/logros/banco-sangre.webp"]')).toBeVisible();
  await expect(celebra(page)).toContainText(PREMIO);
});

test('el reloj del simulacro se detiene mientras el video está abierto', async ({ app, page }) => {
  await app.abrir({ reloj: true, estado: { logros: SIN_BANCO, total: 17999 } });
  await app.empezar({ modo: 'simulacro' });
  const queda = () => page.evaluate(() => Q.end - Date.now());
  const antes = await queda();
  await app.responder();
  await expect(celebra(page)).toBeVisible();
  await page.clock.fastForward(antes + 60000); // más de lo que quedaba: el examen no se cierra detrás
  await expect(page.locator('#timer')).toBeAttached();
  await celebra(page).getByRole('button', { name: 'Saltar' }).click();
  await celebra(page).getByRole('button', { name: 'Continuar' }).click();
  await expect(celebra(page)).toHaveCount(0);
  expect(antes - (await queda())).toBeLessThan(2000);
  await expect(page.locator('#timer')).toBeAttached();
});

test('el teclado del banqueo no responde detrás del video y Enter no lo salta sin querer', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { logros: SIN_BANCO, total: 17000 } });
  await app.empezar();
  await app.responder();
  await app.siguiente();
  const antes = await page.evaluate(() => [Q.i, Q.sel]);
  await ganar(page);
  await expect(celebra(page).locator('.celebra-marco')).toBeFocused();
  await page.keyboard.press('b');
  await page.keyboard.press('Enter'); // la costumbre de «Siguiente»: el video sigue
  await expect(celebra(page).locator('video')).toBeVisible();
  expect(await page.evaluate(() => [Q.i, Q.sel])).toEqual(antes);
  await page.keyboard.press('Tab');
  await expect(celebra(page).getByRole('button', { name: 'Saltar' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(celebra(page).getByRole('button', { name: 'Continuar' })).toBeVisible();
});

test('con la alarma abierta, el video queda encima y la alarma sigue al cerrarlo', async ({ app, page }) => {
  await app.abrir({
    estado: { logros: SIN_BANCO, total: 17999, srs: { f01: { box: 0, due: HOY, danger: false } } },
  });
  const alarma = page.locator('#alarma');
  await expect(alarma).toBeVisible();
  await ganar(page);
  await expect(celebra(page)).toBeVisible();
  expect(await arriba(page)).toBe('celebra');
  await celebra(page).getByRole('button', { name: 'Saltar' }).click();
  await celebra(page).getByRole('button', { name: 'Continuar' }).click();
  await expect(alarma).toBeVisible();
  expect(await arriba(page)).toBe('alarma');
});

test('si el logro sale al abrir con repaso pendiente, la alarma espera a que se cierre el video', async ({
  app,
  page,
}) => {
  await app.abrir({
    estado: { logros: SIN_BANCO, total: 18000, srs: { f01: { box: 0, due: HOY, danger: false } } },
  });
  await expect(celebra(page)).toBeVisible();
  await expect(page.locator('#alarma')).toBeHidden();
  await celebra(page).getByRole('button', { name: 'Saltar' }).click();
  await celebra(page).getByRole('button', { name: 'Continuar' }).click();
  await expect(page.locator('#alarma')).toBeVisible();
});

test('los avisos del mismo momento esperan al video y salen al cerrarlo', async ({ app, page }) => {
  await app.abrir({ estado: { logros: SIN_BANCO.filter((l) => l !== 'medula'), total: 900 } });
  await ganar(page);
  await expect(celebra(page)).toBeVisible();
  await page.evaluate(() => toast('¡Meta cumplida!')); // un aviso que llega con el video abierto
  // Detrás del cartel no se verían ni se leerían: esperan
  expect(await app.toasts().textContent()).toBe('');
  await celebra(page).getByRole('button', { name: 'Saltar' }).click();
  await celebra(page).getByRole('button', { name: 'Continuar' }).click();
  await expect(app.toasts().getByText('Logro: Médula activa (+100 monedas)')).toBeVisible();
  await expect(app.toasts().getByText('¡Meta cumplida!')).toBeVisible();
  await expect(app.toasts()).not.toContainText('Banco de sangre');
});

test('el video y la foto no se piden hasta ganar el logro', async ({ app, page }) => {
  const pedidos = [];
  page.on('request', (r) => pedidos.push(r.url()));
  await app.abrir({ estado: { logros: SIN_BANCO, total: 100 } });
  await app.ir('tienda');
  await app.ir('progreso');
  expect(pedidos.filter((u) => /video\/|banco-sangre/.test(u))).toEqual([]);
});

// ---------- Hemi imita el video (tienda e Inicio) ----------
// Pinta a Hemi animado en #view, congela sus animaciones en cada momento (ms) y dice qué fases y caras se ven.
const momentos = (page, opciones, ms) =>
  page.evaluate(
    ([o, ms]) => {
      document.querySelector('#view').innerHTML =
        `<div style="width:240px">${hemi({ ...o, pose: POSE_TIENDA[o.pose], cls: 'tienda vivo' })}</div>`;
      const s = document.querySelector('#view svg'),
        anims = s.getAnimations({ subtree: true }),
        op = (e) => +getComputedStyle(e).opacity;
      return ms.map((t) => {
        anims.forEach((a) => {
          a.pause();
          a.currentTime = t;
        });
        const fases = [...new Set([...s.querySelectorAll('.hemi-fase')].map((g) => g.getAttribute('class')))];
        return {
          fases: fases
            .filter((c) => [...s.getElementsByClassName(c)].every((g) => op(g) >= 0.5))
            .map((c) => +c.match(/hemi-fase-(\d)/)[1]),
          ojos: op(s.querySelector('.hemi-ojos')) >= 0.5,
          fin: op(s.querySelector('.hemi-ojos-fin')) >= 0.5,
        };
      });
    },
    [opciones, ms],
  );

test('la tarjeta de la cara hace shh, señala la mandíbula y se despide guiñando', async ({ app, page }) => {
  await app.abrir();
  const pose = await page.evaluate(() => POSE_TIENDA.caraMewing);
  expect(pose.fases.map((f) => f.brazos)).toEqual(['shh', 'mandibula', 'saludo']);
  expect(pose.fases.map((f) => f.extra || '')).toEqual(['', 'brilloMandibula', 'byeBye']);
  expect(pose.ojosFin).toBe('guino');
  const r = await momentos(
    page,
    { animo: 'sonriente', equip: ['caraMewing'], pose: 'caraMewing' },
    [200, 2200, 4200, 6200],
  );
  expect(r.map((m) => m.fases)).toEqual([[0], [1], [2], [0]]);
  expect(r.map((m) => m.fin)).toEqual([false, false, true, false]);
  await expect(page.locator('#view .hemi-ojos-fin image')).toHaveAttribute('href', /mewing-guino-normal/);
});

test('el globo ¡Bye bye! y el brillo no tapan mochila ni burbujas', async ({ app, page }) => {
  await app.abrir();
  for (const extra of ['byeBye', 'brilloMandibula']) {
    const [con, sin] = await page.evaluate(
      (extra) => [hemi({ animo: 'sonriente', pose: { extra } }), hemi({ animo: 'sonriente' })],
      extra,
    );
    expect(await tapadosPx(page, con, sin), extra).toEqual([]);
  }
});

test('el dedo del shh queda en la boca de la cara', async ({ app, page }) => {
  await app.abrir();
  const d = await page.evaluate(() => {
    document.querySelector('#view').innerHTML = hemi({
      animo: 'sonriente',
      equip: ['caraMewing'],
      pose: { brazos: 'shh' },
    });
    const s = document.querySelector('#view svg'),
      g = s.querySelector('.hemi-brazo-i > g:last-child'),
      m = s.getScreenCTM().inverse().multiply(g.getScreenCTM()),
      p = new DOMPoint(-6, -33).matrixTransform(m); // punta del índice del guante
    return Math.hypot(p.x - BOCA_MEWING[0], p.y - BOCA_MEWING[1]);
  });
  expect(d).toBeLessThanOrEqual(4);
});

test('la tarjeta de la medalla celebra: puño arriba y luego brazos arriba con lágrimas de alegría', async ({
  app,
  page,
}) => {
  await app.abrir();
  const pose = await page.evaluate(() => POSE_TIENDA.medallaPlatino);
  expect(pose).toMatchObject({ ojos: 'brillantes', ojosFin: 'emocionado', anim: 'anim-medalla' });
  // «festejo» y no «arriba»: ese brazo derecho tapa la burbuja grande de O₂
  expect(pose.fases.map((f) => f.brazos)).toEqual(['punoArriba', 'festejo']);
  const r = await momentos(
    page,
    { animo: 'euforico', equip: ['medallaPlatino'], pose: 'medallaPlatino' },
    [200, 2200, 4200],
  );
  expect(r).toEqual([
    { fases: [0], ojos: true, fin: false },
    { fases: [1], ojos: false, fin: true },
    { fases: [0], ojos: true, fin: false },
  ]);
  await expect(page.locator('#view .hemi-ojos-fin .hemi-lagrima')).toHaveCount(2);
  await expect(page.locator('#view image[href*="img/caras"]')).toHaveCount(0);
});

test('en Inicio imita el video solo con la cara puesta y Hemi sonriente o feliz', async ({ app, page }) => {
  await app.abrir({ estado: { logros: [...LOGROS], owned: ['caraMewing'], equip: ['caraMewing'] } });
  const r = await page.evaluate(() =>
    Object.keys(ANIMOS).map((a) => [
      a,
      poseInicio(a, ['caraMewing']) === POSE_TIENDA.caraMewing,
      poseInicio(a, ['melenaAlViento', 'caraMewing']) === POSE_TIENDA.caraMewing,
    ]),
  );
  for (const [a, sola, conMelena] of r) {
    expect(sola, a).toBe(a === 'sonriente' || a === 'feliz');
    expect(conMelena, a).toBe(a === 'sonriente' || a === 'feliz');
  }
  const svg = page.locator('#view svg.mascot').first();
  const animo = await svg.getAttribute('data-animo');
  expect(['sonriente', 'feliz']).toContain(animo);
  await expect(svg).toHaveClass(/anim-mewing/);
});

test('con reducir movimiento queda quieto en la fase de la mandíbula', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const r = await momentos(page, { animo: 'sonriente', equip: ['caraMewing'], pose: 'caraMewing' }, [0]);
  expect(r).toEqual([{ fases: [1], ojos: true, fin: false }]);
  expect(
    await page.evaluate(() => document.querySelector('#view svg').getAnimations({ subtree: true }).length),
  ).toBe(0);
});

test('las poses en fases no repiten ids', async ({ app, page }) => {
  await app.abrir();
  const ids = await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML =
      hemi({ animo: 'sonriente', equip: ['caraMewing'], pose: POSE_TIENDA.caraMewing }) +
      hemi({ animo: 'euforico', equip: ['medallaPlatino'], pose: POSE_TIENDA.medallaPlatino });
    return [...d.querySelectorAll('[id]')].map((e) => e.id);
  });
  expect(new Set(ids).size).toBe(ids.length);
});
