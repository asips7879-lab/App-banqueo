// Vistas, navegación, encabezado, mascota y diseño responsive.
'use strict';

const { test, expect, HOY, dia, neutro } = require('./ayudantes');

const VISTAS = [
  ['inicio', 'Hemi'],
  ['banquear', 'Pruébate'],
  ['repaso', 'Repaso espaciado'],
  ['tienda', 'Tienda'],
  ['progreso', 'Progreso'],
  ['ajustes', 'Ajustes'],
];

test('las seis vistas cargan desde la navegación', async ({ app, page }) => {
  await app.abrir();
  for (const [vista, titulo] of VISTAS) {
    await app.ir(vista);
    await expect(page.locator('#view h1').first()).toHaveText(titulo);
    await expect(page).toHaveURL(new RegExp(`#${vista}$`));
  }
});

test('una dirección desconocida muestra Inicio', async ({ app, page }) => {
  await app.abrir({ vista: 'no-existe' });
  await expect(page.locator('.hero h1')).toHaveText('Hemi');
  await expect(page.locator('#nav a.on')).toHaveText('Inicio');
});

test('el encabezado muestra el nivel y las monedas', async ({ app, page }) => {
  await app.abrir({ estado: { xp: 700, coins: 42 } });
  await expect(page.locator('#h-lvl')).toHaveText('Nv 3');
  await expect(page.locator('#h-coins')).toHaveText('42');
});

const PRENDAS = [
  '',
  'fotocheck libreta',
  'fotocheck libreta bataInterno',
  'libreta bataInterno estetoscopio',
  'libreta estetoscopio bataLarga birrete',
];
// Curva: 175 × L^1,5 XP por nivel, redondeado a 50. Etapas (Jorge, 18 de diciembre de 2026): Cachimbo 1,
// Externo 8, Interno 20, Residente 28, Especialista 36.
for (const [xp, nivel, etapa, i] of [
  [0, 1, 'Cachimbo', 0],
  [199, 1, 'Cachimbo', 0],
  [200, 2, 'Cachimbo', 0],
  [10749, 7, 'Cachimbo', 0],
  [10750, 8, 'Externo', 1],
  [117449, 19, 'Externo', 1],
  [117450, 20, 'Interno', 2],
  [277550, 28, 'Residente', 3],
  [525600, 36, 'Especialista', 4],
]) {
  test(`${xp} XP → nivel ${nivel}, etapa ${etapa}`, async ({ app, page }) => {
    await app.abrir({ estado: { xp } });
    await expect(page.locator('.hero .small').first()).toHaveText(`${etapa} · Nivel ${nivel}`);
    const hemi = page.locator('.cuarto svg.mascot');
    await expect(hemi).toHaveAttribute('data-etapa', String(i));
    // Las prendas de la etapa se ganan y se ponen solas (Cachimbo: solo la mochila)
    await expect(hemi).toHaveAttribute('data-equip', PRENDAS[i]);
  });
}

test('las etapas cambian la ropa, nunca el color: el color es la salud', async ({ app, page }) => {
  await app.abrir({ estado: { xp: 525600 } });
  await expect(page.locator('.cuarto svg.mascot')).toHaveAttribute('data-salud', 'normal');
});

test('en móvil la navegación va abajo y ninguna vista se desborda a lo ancho', async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.abrir();
  for (const [vista] of VISTAS) {
    await app.ir(vista);
    const caja = await page.locator('#nav').boundingBox();
    expect(caja.y + caja.height).toBeGreaterThan(800);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('en escritorio la navegación va arriba', async ({ app, page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await app.abrir();
  const caja = await page.locator('#nav').boundingBox();
  expect(caja.y).toBeLessThan(10);
});

for (const ancho of [1000, 1023]) {
  test(`a ${ancho} px (tablet) la navegación va abajo, con íconos`, async ({ app, page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await app.abrir();
    const caja = await page.locator('#nav').boundingBox();
    expect(caja.y).toBeGreaterThan(700);
    await expect(page.locator('#nav a svg').first()).toBeVisible();
  });
}

for (const ancho of [1024, 1100, 1280]) {
  test(`a ${ancho} px la navegación va arriba sin chocar con el nivel y las monedas`, async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await app.abrir({ estado: { xp: 3675, coins: 12345 } }); // píldoras anchas: "Nv 15" y 12345
    const espacio = await page.evaluate(() => {
      const pildoras = [...document.querySelectorAll('header .pill')].map(
        (e) => e.getBoundingClientRect().right,
      );
      return document.querySelector('#nav a').getBoundingClientRect().left - Math.max(...pildoras);
    });
    expect(espacio).toBeGreaterThanOrEqual(40);
    expect((await page.locator('#nav').boundingBox()).y).toBeLessThan(10);
  });
}

test('Hemi se mueve en Inicio; en la tienda, cada uno se mueve solo mientras se ve', async ({
  app,
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.abrir({ estado: { owned: ['aura'] } }); // el aura es de logro: si no es tuya, no tiene dibujo
  const hero = page.locator('.cuarto svg.mascot');
  await expect(hero).toHaveClass(/\bvivo\b/);
  const enMovimiento = await hero.evaluate((svg) => svg.getAnimations({ subtree: true }).length);
  expect(enMovimiento).toBeGreaterThan(0);
  await app.ir('tienda');
  const primero = page.locator('[data-item="pelitoSuerte"] svg.mascot');
  const ultimo = page.locator('[data-item="aura"] svg.mascot');
  await primero.scrollIntoViewIfNeeded();
  await expect(primero).toHaveClass(/\bvivo\b/);
  await expect(primero).toHaveClass(/\banim-senala\b/); // su animación propia
  await expect(ultimo).not.toHaveClass(/\bvivo\b/); // fuera de la pantalla, quieto
  await ultimo.scrollIntoViewIfNeeded();
  await expect(ultimo).toHaveClass(/\bvivo\b/);
});

test('cada accesorio de la tienda tiene su propia pose', async ({ app, page }) => {
  await app.abrir({
    vista: 'tienda',
    estado: {
      owned: [
        'capaSuperOxigenado',
        'afroBolsillos',
        'medallaPlatino',
        'caraMewing',
        'escudoFerritina',
        'haloCelulaMadre',
      ],
    },
  });
  const poses = await page.evaluate(() =>
    CATALOGO.filter((a) => DIBUJO_ACC[a.id]).map((a) => [a.id, POSE_TIENDA[a.id]]),
  );
  for (const [id, pose] of poses) expect(pose, id).toBeTruthy();
  await expect(page.locator('[data-item="cafeGuardia"] svg')).toHaveClass(/anim-sorbo/);
  await expect(page.locator('[data-item="capaSuperOxigenado"] svg')).toHaveClass(/anim-vuela/);
  await expect(page.locator('[data-item="afroBolsillos"] svg')).toHaveClass(/anim-afro/);
  await expect(page.locator('[data-item="afroBolsillos"] svg .saca-1')).toHaveCount(1);
  await expect(page.locator('[data-item="medallaPlatino"] svg')).toHaveClass(/anim-medalla/);
  await expect(page.locator('[data-item="caraMewing"] svg')).toHaveClass(/anim-mewing/);
  await expect(page.locator('[data-item="escudoFerritina"] svg')).toHaveClass(/anim-escudo/);
  await expect(page.locator('[data-item="haloCelulaMadre"] svg')).toHaveClass(/anim-halo/);
});

test('la guía (botón ?) explica la app y se cierra', async ({ app, page }) => {
  await app.abrir();
  await page.getByRole('button', { name: '¿Cómo funciona la app?' }).click();
  const guia = page.locator('#ayuda');
  await expect(guia).toBeVisible();
  await expect(guia).toContainText('¿Cómo funciona Banqueo JorG?');
  await expect(guia).toContainText('Muy difícil +35 XP');
  await expect(guia).toContainText('si no lo eliges, el cronómetro te da 70 segundos por cada pregunta');
  await expect(guia).toContainText('17 a 20');
  await expect(guia).toContainText('Repaso → Cuaderno de errores');
  await expect(guia.locator('.gu-colores svg')).toHaveCount(4);
  await expect(guia.locator('.gu-etapas svg')).toHaveCount(5);
  await page.getByRole('button', { name: '¡Entendido, a banquear!' }).click();
  await expect(guia).toBeHidden();
  await expect(page.locator('#view')).not.toContainText('Cómo ganas');
});

test('con "reducir movimiento" Hemi no se anima', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const hero = page.locator('.cuarto svg.mascot');
  await expect(hero).toHaveClass(/\bvivo\b/);
  expect(await hero.evaluate((svg) => svg.getAnimations({ subtree: true }).length)).toBe(0);
});

test('en el Inicio, Hemi sigue el cursor con la mirada y se inclina hacia él', async ({ app, page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await app.abrir();
  const hero = page.locator('.cuarto svg.mascot');
  await hero.scrollIntoViewIfNeeded();
  const caja = await hero.boundingBox();
  await page.mouse.move(caja.x - 300, caja.y + caja.height / 2); // a la izquierda de Hemi
  await expect(hero).toHaveClass(/\bsiguiendo\b/);
  const mirar = await hero.locator('.hemi-mirar').evaluate((g) => g.style.transform);
  expect(mirar).toMatch(/^translate\(-[\d.]+px/); // las pupilas miran a la izquierda
  const inclina = await hero.locator('.hemi-inclina').evaluate((g) => g.style.transform);
  expect(inclina).toMatch(/^rotate\(-[\d.]+deg\)$/);
});

// Holgura (px) entre lo más alto de lo que lleva en la cabeza y el borde de arriba de su tarjeta, en el peor momento:
// cada instante de las animaciones de 0,85 s (salto, rebote del gorro) con el hop de entrada en su punto alto (30 %).
const holguraArriba = (page, svgSel, cajaSel, id = 'sombreroMagoNota') =>
  page.evaluate(
    ([svgSel, cajaSel, id]) => {
      const svg = document.querySelector(svgSel),
        caja = svg.closest(cajaSel).getBoundingClientRect().top,
        gorro = svg.querySelector(`[data-accesorio="${id}"]`),
        anims = document.getAnimations();
      let min = Infinity;
      for (let t = 0; t <= 850; t += 10) {
        anims.forEach((a) => {
          a.pause();
          a.currentTime = a.animationName === 'hop' ? 180 : t;
        });
        min = Math.min(min, gorro.getBoundingClientRect().top - caja);
      }
      return min;
    },
    [svgSel, cajaSel, id],
  );

// El sombrero de mago y la corona de hemoglobina son lo más alto que puede llevar Hemi. Hemi no se achica.
for (const [ancho, id] of [390, 800, 1280].flatMap((a) =>
  ['sombreroMagoNota', 'coronaHemoglobina'].map((id) => [a, id]),
))
  test(`al saltar, lo que lleva en la cabeza no se sale de la tarjeta (${ancho} px, ${id})`, async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await app.abrir({ estado: neutro({ owned: [id], equip: [id] }) });
    await page.addStyleTag({ content: '*{animation-play-state:paused!important}' });
    // Inicio: eufórico (salta)
    await page.evaluate((id) => {
      document.querySelector('.cuarto .mascot').outerHTML = hemi({
        animo: 'euforico',
        equip: [id],
        cls: 'vivo',
      });
    }, id);
    expect(await holguraArriba(page, '.cuarto .mascot', '.cuarto', id), 'Inicio').toBeGreaterThanOrEqual(4);
    // Al responder bien: Hemi chico con hop
    await app.empezar({ cantidad: 1 });
    await app.responder();
    expect((await page.locator('.fb-hemi svg').boundingBox()).width).toBeCloseTo(64, 0);
    expect(await holguraArriba(page, '.fb-hemi svg', '.fb', id), 'respuesta').toBeGreaterThanOrEqual(4);
    // Resultados con 20/20: celebrando (salta) y hop
    await app.siguiente();
    await expect(page.locator('.nota')).toBeVisible();
    const res = '#view .card .row svg.mascot';
    expect((await page.locator(res).boundingBox()).width).toBeCloseTo(150, 0);
    expect(await holguraArriba(page, res, '.card', id), 'resultados').toBeGreaterThanOrEqual(4);
  });

test('el halo de célula madre se dibuja encima del afro, el birrete y el sombrero de mago', async ({
  app,
  page,
}) => {
  await app.abrir();
  const tapado = await page.evaluate(() =>
    ['afroBolsillos', 'birrete', 'sombreroMagoNota'].filter((id) => {
      const d = document.createElement('div');
      d.innerHTML = hemi({ animo: 'euforico', equip: [id, 'haloCelulaMadre'] });
      const [halo, otro] = ['haloCelulaMadre', id].map((x) => d.querySelector(`[data-accesorio="${x}"]`));
      return !(otro.compareDocumentPosition(halo) & Node.DOCUMENT_POSITION_FOLLOWING);
    }),
  );
  expect(tapado).toEqual([]);
});

test('el halo de célula madre no sube más que el sombrero de mago', async ({ app, page }) => {
  await app.abrir();
  // En movimiento: recorre la órbita completa del halo (9 s) y compara con el sombrero en el mismo
  // instante del salto
  const topes = (id) =>
    page.evaluate((id) => {
      document.querySelector('.cuarto .mascot').outerHTML = hemi({
        animo: 'euforico',
        equip: [id],
        cls: 'vivo',
      });
      const svg = document.querySelector('.cuarto .mascot');
      const anims = svg.getAnimations({ subtree: true });
      anims.forEach((a) => a.pause());
      const tops = [];
      for (let t = 0; t <= 9000; t += 250) {
        anims.forEach((a) => (a.currentTime = t));
        tops.push(svg.querySelector(`[data-accesorio="${id}"]`).getBoundingClientRect().top);
      }
      return tops;
    }, id);
  const halo = await topes('haloCelulaMadre');
  const sombrero = await topes('sombreroMagoNota');
  expect(Math.min(...halo.map((y, i) => y - sombrero[i]))).toBeGreaterThanOrEqual(0);
});

test('poseInicio: con la melena, solo sonriente y feliz se arreglan el pelo', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() =>
    Object.keys(ANIMOS).map((a) => [
      a,
      !!poseInicio(a, ['melenaAlViento', 'capa']),
      !!poseInicio(a, ['capa']),
    ]),
  );
  for (const [a, con, sin] of r) {
    expect(con, a).toBe(a === 'sonriente' || a === 'feliz');
    expect(sin, a).toBe(false);
  }
});

const MELENA = neutro({ owned: ['melenaAlViento'], equip: ['melenaAlViento'] });

test('en el Inicio, con la melena puesta Hemi se arregla el pelo con la mano en la cadera', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: MELENA });
  const hero = page.locator('.cuarto svg.mascot');
  await expect(hero).toHaveAttribute('data-animo', 'sonriente');
  await expect(hero).toHaveClass(/\banim-melena\b/);
  await hero.scrollIntoViewIfNeeded();
  // la mano izquierda baja por el pelo; la derecha sigue en la cadera (js/movimiento.js)
  const [izq, der] = await hero.evaluate(async (svg) => {
    const manos = ['i', 'd'].map((l) => svg.querySelector(`.hemi-brazo-${l} .hemi-mano`)),
      pasos = [[], []],
      k = 240 / svg.getBoundingClientRect().width;
    for (const fin = performance.now() + 2700; performance.now() < fin; ) {
      await new Promise(requestAnimationFrame);
      manos.forEach((m, i) => {
        const r = m.getBoundingClientRect();
        pasos[i].push([r.left * k, r.top * k]);
      });
    }
    return pasos.map((l) => Math.max(...l.map(([x, y]) => Math.hypot(x - l[0][0], y - l[0][1]))));
  });
  expect(izq).toBeGreaterThan(15);
  expect(der).toBeLessThan(10);
});

test('en el Inicio, con la melena las piernas y la sombra no hacen el saltito que el cuerpo ya no hace', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: MELENA });
  const hero = page.locator('.cuarto svg.mascot');
  await expect(hero).toHaveClass(/\banim-melena\b/);
  for (const parte of ['.hemi-piernas', '.hemi-sombra'])
    expect(
      await hero
        .locator(parte)
        .first()
        .evaluate((g) => g.getAnimations().length),
      parte,
    ).toBe(0);
});

test('en el Inicio, sin la melena Hemi saluda como siempre', async ({ app, page }) => {
  await app.abrir();
  await expect(page.locator('.cuarto svg.mascot')).not.toHaveClass(/\banim-melena\b/);
});

test('con la melena, las pupilas de las dos caras siguen al cursor', async ({ app, page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await app.abrir({ estado: MELENA });
  const hero = page.locator('.cuarto svg.mascot');
  await hero.scrollIntoViewIfNeeded();
  const caja = await hero.boundingBox();
  await page.mouse.move(caja.x - 300, caja.y + caja.height / 2);
  await expect(hero).toHaveClass(/\bsiguiendo\b/);
  const mirar = await hero.locator('.hemi-mirar').evaluateAll((gs) => gs.map((g) => g.style.transform));
  expect(mirar).toHaveLength(2);
  for (const t of mirar) expect(t).toMatch(/^translate\(-[\d.]+px/);
});

// Tema claro (el de siempre) y oscuro, con el botón junto al "?" del Inicio.
test('el botón de tema cambia entre claro y oscuro, y se recuerda', async ({ app, page }) => {
  await page.emulateMedia({ colorScheme: 'dark' }); // aunque el equipo esté en oscuro, la app empieza en claro
  await app.abrir();
  const colores = () =>
    page.evaluate(() =>
      ['.hero', 'body'].map((s) => getComputedStyle(document.querySelector(s)).backgroundColor),
    );
  const claro = ['rgb(156, 198, 224)', 'rgb(241, 243, 244)'], // #9CC6E0 y #F1F3F4
    oscuro = ['rgb(201, 182, 255)', 'rgb(10, 9, 16)']; // #C9B6FF y #0A0910
  expect(await colores()).toEqual(claro);

  await page.getByRole('button', { name: 'Cambiar a tema oscuro' }).click();
  expect(await colores()).toEqual(oscuro);
  await page.reload();
  expect(await colores()).toEqual(oscuro);

  await page.getByRole('button', { name: 'Cambiar a tema claro' }).click();
  expect(await colores()).toEqual(claro);
  await expect(page.getByRole('button', { name: 'Cambiar a tema oscuro' })).toBeFocused();
});

for (const ancho of [320, 390, 768, 1280])
  test(`los botones de tema y de ayuda no se pisan entre sí ni con la nube de Hemi (${ancho} px)`, async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 844 });
    await app.abrir();
    await page.evaluate(() => {
      document.querySelector('.cuarto .mascot').outerHTML =
        `<div class="hemi-zona"><p class="nube-hemi">Ey ¿Por qué no estás repasando???</p>${hemi({ indignado: true })}</div>`;
    });
    const caja = (s) => page.locator(s).boundingBox();
    const [tema, ayuda, nube] = [await caja('#tema-btn'), await caja('#ayuda-btn'), await caja('.nube-hemi')];
    const separados = (a, b) =>
      a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
    expect(tema.width).toBeGreaterThanOrEqual(44);
    expect(tema.height).toBeGreaterThanOrEqual(44);
    expect(tema.y).toBe(ayuda.y); // al costado
    expect(separados(tema, ayuda)).toBe(true);
    expect(separados(tema, nube)).toBe(true);
    expect(separados(ayuda, nube)).toBe(true);
  });

// Contraste WCAG del chip "Salud: …" del Inicio (su fondo es semitransparente sobre el recuadro de Hemi).
for (const tema of ['light', 'dark'])
  test(`el chip de salud del Inicio se lee en modo ${tema === 'dark' ? 'oscuro' : 'claro'}`, async ({
    app,
    page,
  }) => {
    await app.abrir();
    await app.tema(tema);
    const ratio = await page.locator('.hero .salud').evaluate((el) => {
      const rgba = (c) => c.match(/[\d.]+/g).map(Number);
      const [r, g, b, a = 1] = rgba(getComputedStyle(el).backgroundColor),
        [R, G, B] = rgba(getComputedStyle(el.closest('.hero')).backgroundColor),
        fondo = [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)];
      const lum = (c) =>
        c
          .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      const [l1, l2] = [lum(rgba(getComputedStyle(el).color).slice(0, 3)), lum(fondo)].sort((x, y) => y - x);
      return (l1 + 0.05) / (l2 + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

// Contraste WCAG (≥ 4.5) del texto sobre los rellenos de color: encabezado, botones, chips y letras de las alternativas.
// El fondo es el del propio elemento o, si es transparente, el del primero de sus ancestros (o de `fondo`) que tenga color.
async function contraste(loc, fondo) {
  return loc.first().evaluate((el, fondo) => {
    const rgba = (c) => c.match(/[\d.]+/g).map(Number);
    const mezcla = ([r, g, b], a, f) => [
      r * a + f[0] * (1 - a),
      g * a + f[1] * (1 - a),
      b * a + f[2] * (1 - a),
    ];
    // Fondo visible: las capas semitransparentes se mezclan con la de abajo.
    const relleno = (e) => {
      if (!e) return [255, 255, 255];
      const [r, g, b, a = 1] = rgba(getComputedStyle(e).backgroundColor);
      return a === 1 ? [r, g, b] : mezcla([r, g, b], a, relleno(e.parentElement));
    };
    const s = getComputedStyle(el),
      [r, g, b, a = 1] = rgba(s.color),
      f = relleno(fondo ? document.querySelector(fondo) : el),
      tinta = mezcla([r, g, b], a * s.opacity, f);
    const lum = (c) =>
      c
        .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [l1, l2] = [lum(tinta), lum(f)].sort((x, y) => y - x);
    return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
  }, fondo);
}
for (const tema of ['light', 'dark'])
  test(`texto sobre rellenos de color se lee en modo ${tema === 'dark' ? 'oscuro' : 'claro'}`, async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await app.abrir();
    await app.tema(tema);
    const medidas = {
      logo: await contraste(page.locator('header .logo')),
      nivel: await contraste(page.locator('#h-lvl')),
      'pestaña sin marcar': await contraste(page.locator('nav a:not(.on)'), 'header'),
      ayuda: await contraste(page.locator('#ayuda-btn')),
      'etapa y nivel': await contraste(page.locator('.hero .small')),
      'nombre de Hemi': await contraste(page.locator('.hero h1')),
      'mensaje de Hemi': await contraste(page.locator('#mensaje')),
      'botón Repaso': await contraste(page.locator('.hero .btn.alt')),
      'texto secundario': await contraste(page.locator('#meta .mute')),
    };
    await page.click('#ayuda-btn');
    medidas['título de la guía'] = await contraste(page.locator('#ayuda-titulo'));
    medidas['número de la guía'] = await contraste(page.locator('.gu-num'));
    for (const d of ['F', 'M', 'D', 'MD'])
      medidas['etiqueta ' + d] = await contraste(page.locator(`.gu-chips .tag.${d}`));
    await page.keyboard.press('Escape');
    await app.ir('tienda');
    medidas['chip marcado'] = await contraste(page.locator('.chip[aria-pressed="true"]'));
    await app.ir('banquear');
    medidas.empezar = await contraste(page.locator('#go'));
    await page.click('#go');
    const clave = await page.evaluate(() => Q.list[Q.i].correcta);
    await page.click(`#opts button:not([data-l="${clave}"])`);
    medidas['letra elegida'] = await contraste(page.locator('.opt.sel b'));
    medidas['seguro/dudo'] = await contraste(page.locator('.conf button.on'));
    await page.click('#ok');
    medidas['letra correcta'] = await contraste(page.locator('.opt.ok b'));
    medidas['letra incorrecta'] = await contraste(page.locator('.opt.bad b'));
    for (const [que, ratio] of Object.entries(medidas)) expect.soft(ratio, que).toBeGreaterThanOrEqual(4.5);
  });
