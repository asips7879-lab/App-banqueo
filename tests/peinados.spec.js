// Peinados y mascarilla (Fase 0): se dibujan, no tapan ojos, cejas, mochila ni burbujas y se combinan.
'use strict';

const { test, expect } = require('./ayudantes');
const { OJOS_PUNTOS, MOCHILA, pintar, accesorioEn, fotos, enPixeles, tapadosPx } = require('./pixeles');

// Caras que cambian cejas u ojos: altas, enojo, pena, arriba, cansado (copete caído) e indignada.
const CARAS = [
  { animo: 'sonriente' },
  { animo: 'saltando' },
  { animo: 'enojado' },
  { animo: 'triste' },
  { animo: 'pensando' },
  { animo: 'cansado' },
  { animo: 'agotado' },
  { animo: 'sonriente', indignado: true },
];
// Columnas x (64…170) donde hay pelo 4 unidades encima del contorno del cuerpo y algún píxel blanco entre ahí y el
// borde de arriba de la línea del contorno (contorno − 1,5): el pelo se ve despegado de la cabeza.
async function huecosBajoElPelo(page, svg) {
  const d = await page.evaluate(() => CUERPO_D);
  const [png] = await fotos(page, [svg]);
  const borde = await page.evaluate((d) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    document.querySelector('.f svg').append(p);
    const b = {};
    for (let t = 0, L = p.getTotalLength(); t <= L; t += 0.05) {
      const q = p.getPointAtLength(t),
        x = Math.round(q.x);
      if (q.y < 106) b[x] = Math.min(b[x] ?? 999, q.y);
    }
    p.remove();
    return b;
  }, d);
  return enPixeles(
    page,
    [png],
    ([a], borde) => {
      const esc = a.width / 240; // píxeles por unidad de Hemi
      const blanco = (x, y) => {
        const i = (Math.round(y * esc) * a.width + Math.round(x * esc)) * 4;
        return a.data[i] > 235 && a.data[i + 1] > 235 && a.data[i + 2] > 235;
      };
      const malas = [];
      for (let x = 64; x <= 170; x++) {
        const y0 = borde[x] - 4;
        if (blanco(x, y0)) continue; // no hay pelo encima de la cabeza
        for (let y = y0; y <= borde[x] - 1.5; y += 1 / esc)
          if (blanco(x, y)) {
            malas.push(x);
            break;
          }
      }
      return malas;
    },
    borde,
  );
}

test('el detector de píxeles ve pelo encima de una ceja (dibujo o imagen)', async ({ app, page }) => {
  await app.abrir();
  const sin = await page.evaluate(() => hemi({ animo: 'sonriente' }));
  const tapa = (pieza) => sin.replace('</svg>', `<g data-accesorio="prueba">${pieza}</g></svg>`);
  expect(await tapadosPx(page, sin, sin)).toEqual([]);
  for (const pieza of [
    '<rect x="78" y="52" width="32" height="18" fill="#47362F"/>',
    '<image href="img/hemi-pixel.png" x="78" y="52" width="32" height="18" preserveAspectRatio="none"/>',
  ])
    expect(
      (await tapadosPx(page, tapa(pieza), sin)).some((t) => t.startsWith('ceja')),
      pieza,
    ).toBe(true);
});

test('el detector de huecos ve blanco entre el pelo y la cabeza', async ({ app, page }) => {
  await app.abrir();
  const svg = await page.evaluate(() =>
    // pelo que flota: llega hasta y 37,5 y la cabeza empieza en ~40 (x 90–130)
    hemi({ animo: 'sonriente' }).replace(
      '</svg>',
      '<rect x="90" y="30" width="40" height="7.5" fill="#47362F"/></svg>',
    ),
  );
  const x = await huecosBajoElPelo(page, svg);
  expect(x).toContain(110);
  expect(x).not.toContain(70);
});

const VISIBLES = [
  'gorroAprobe',
  'bufandaMadrugada',
  'poloYoHemoglobina',
  'bataManchadaCafe',
  'linternaPupilas',
  'termometroRacha',
  'martilloReflejos',
  'historiaClinicaTuRacha',
  'botasJebe',
  'mascarillaBurbujas',
  'sombreroSerums',
  'sombreroChalan',
  'gorraModoMaraton',
  'monoConcentracion',
  'linternaGuardiaNocturna',
  'portaSueroCompanero',
  'corbatinPediatra',
  'copeteJefeGuardia',
  'rulosEsponjosos',
  'melenaAlViento',
  'afroBolsillos',
  'mascarillaTurno',
  'medallaPlatino',
  'escudoFerritina',
  'haloCelulaMadre',
];
for (const id of VISIBLES) {
  test(`${id}: se dibuja y deja ver ojos, cejas, mochila y burbujas`, async ({ app, page }) => {
    await app.abrir();
    const casos = await page.evaluate(
      ([id, caras]) =>
        [...caras, ...(POSE_TIENDA[id] ? [{ animo: POSE_TIENDA[id].animo, pose: POSE_TIENDA[id] }] : [])].map(
          (c) => [JSON.stringify(c), hemi({ ...c, equip: [id] }), hemi(c)],
        ),
      [id, CARAS],
    );
    for (const [cara, svg, sin] of casos) {
      expect(svg, cara).toContain(`data-accesorio="${id}"`);
      expect(await tapadosPx(page, svg, sin), cara).toEqual([]);
    }
  });
}

// Las cejas de enojo bajan hasta los ojos: ahí la montura cruza sus puntas, como en cualquier lente
test('gafasAntiKrebs: dejan ver ojos, mochila y burbujas, y las cejas salvo al enojarse o en la pena', async ({
  app,
  page,
}) => {
  await app.abrir();
  const casos = await page.evaluate(
    (caras) => caras.map((c) => [JSON.stringify(c), hemi({ ...c, equip: ['gafasAntiKrebs'] }), hemi(c)]),
    CARAS,
  );
  for (const [cara, svg, sin] of casos) {
    const tapado = await tapadosPx(page, svg, sin, 48);
    const enojo = /enojado|indignado|triste/.test(cara); // cejas bajas, sobre los ojos: se ven por el cristal
    expect.soft(enojo ? tapado.filter((t) => !t.startsWith('ceja')) : tapado, cara).toEqual([]);
  }
});

// En la tienda levanta las manos con otros guantes: solo cambian los puntos que la mano ya tapaba en esa pose
test('amboSalaOperaciones: deja ver ojos, cejas, mochila y burbujas', async ({ app, page }) => {
  await app.abrir();
  const [casos, [tienda, blancos, quieto]] = await page.evaluate((caras) => {
    const equip = ['amboSalaOperaciones'],
      pose = POSE_TIENDA.amboSalaOperaciones,
      brazos = { brazos: pose.brazos };
    return [
      caras.map((c) => [JSON.stringify(c), hemi({ ...c, equip }), hemi(c)]),
      [
        hemi({ animo: 'sonriente', equip, pose }),
        hemi({ animo: 'sonriente', pose: brazos }),
        hemi({ animo: 'sonriente' }),
      ],
    ];
  }, CARAS);
  for (const [cara, svg, sin] of casos) expect.soft(await tapadosPx(page, svg, sin), cara).toEqual([]);
  const deLaMano = await tapadosPx(page, blancos, quieto);
  const tapado = await tapadosPx(page, tienda, blancos);
  expect(tapado.filter((t) => !deLaMano.includes(t))).toEqual([]);
});

// Al quitársela, el brazo izquierdo cambia de sitio: se compara con el mismo brazo y sin la N95
test('n95Batalla: deja ver ojos, cejas, mochila y burbujas, puesta y en la mano', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate((caras) => {
    const equip = ['n95Batalla'];
    BRAZOS.pruebaN95 = { ...BRAZOS.saludo, ...N95_CUELGA };
    return [
      ...caras.map((c) => [JSON.stringify(c), hemi({ ...c, equip }), hemi(c)]),
      [
        'en la mano',
        hemi({ animo: 'sonriente', equip, pose: { ctx: { suelta: true } } }),
        hemi({ animo: 'sonriente', pose: { brazos: 'pruebaN95' } }),
      ],
    ];
  }, CARAS);
  for (const [cara, svg, sin] of casos) expect.soft(await tapadosPx(page, svg, sin), cara).toEqual([]);
});

// La manga larga viste el brazo que sujeta la correa: ese punto de la mochila ya lo tapaba el brazo, solo cambia de color
test('ternoSustentacion: deja ver ojos, cejas, mochila y burbujas', async ({ app, page }) => {
  await app.abrir();
  const [casos, alBrazo] = await page.evaluate((caras) => {
    const equip = ['ternoSustentacion'],
      pose = POSE_TIENDA.ternoSustentacion;
    return [
      [...caras, { animo: pose.animo, pose }].map((c) => [JSON.stringify(c), hemi({ ...c, equip }), hemi(c)]),
      Math.min(...muestrearCurva(BRAZOS.saludo.d).map(([x, y]) => Math.hypot(x - 203, y - 148))),
    ];
  }, CARAS);
  expect(alBrazo).toBeLessThan(3.2); // la mitad del ancho del brazo
  for (const [cara, svg, sin] of casos)
    expect
      .soft(
        (await tapadosPx(page, svg, sin)).filter((t) => t !== 'mochila 203,148'),
        cara,
      )
      .toEqual([]);
});

test('aura2020: deja ver ojos, cejas, mochila y burbujas', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate((caras) => {
    const equip = ['aura2020'],
      pose = POSE_TIENDA.aura2020;
    return [...caras, { animo: pose.animo, pose }].map((c) => [
      JSON.stringify(c),
      hemi({ ...c, equip }),
      hemi(c),
    ]);
  }, CARAS);
  for (const [cara, svg, sin] of casos) expect.soft(await tapadosPx(page, svg, sin), cara).toEqual([]);
});

test('estetoscopioDorado: deja ver ojos, cejas, mochila y burbujas', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate((caras) => {
    const equip = ['estetoscopioDorado'],
      pose = POSE_TIENDA.estetoscopioDorado;
    return [...caras, { animo: pose.animo, pose }].map((c) => [
      JSON.stringify(c),
      hemi({ ...c, equip }),
      hemi(c),
    ]);
  }, CARAS);
  for (const [cara, svg, sin] of casos) expect.soft(await tapadosPx(page, svg, sin), cara).toEqual([]);
});

test('amboCirculacion: deja ver ojos, cejas, mochila y burbujas', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate((caras) => {
    const equip = ['amboCirculacion'],
      pose = POSE_TIENDA.amboCirculacion;
    return [...caras, { animo: pose.animo, pose }].map((c) => [
      JSON.stringify(c),
      hemi({ ...c, equip }),
      hemi(c),
    ]);
  }, CARAS);
  for (const [cara, svg, sin] of casos) expect.soft(await tapadosPx(page, svg, sin), cara).toEqual([]);
});

// Al celebrar zapatea con las manos en alto: se compara con esa misma postura sin los zapatos
test('zapatosGraduacion: dejan ver ojos, cejas, mochila y burbujas', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate((caras) => {
    const equip = ['zapatosGraduacion'],
      pose = POSE_TIENDA.zapatosGraduacion;
    return [...caras, { animo: pose.animo, pose }].map((c) => [
      JSON.stringify(c),
      hemi({ ...c, equip }),
      hemi(c.animo === 'celebrando' ? { ...c, pose: { ...c.pose, brazos: 'arriba', piernas: 'quieto' } } : c),
    ]);
  }, CARAS);
  for (const [cara, svg, sin] of casos) expect.soft(await tapadosPx(page, svg, sin), cara).toEqual([]);
});

// Con los ojos a medio cerrar los lentes bajan, y el marco cruza el borde de abajo del ojo (como en el dibujo de Jorge)
test('lentesProfesorAnatomia: dejan ver ojos, cejas, mochila y burbujas', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate((caras) => {
    const pose = POSE_TIENDA.lentesProfesorAnatomia;
    return [...caras, { animo: pose.animo, pose }].map((c) => [
      JSON.stringify(c),
      hemi({ ...c, equip: ['lentesProfesorAnatomia'] }),
      hemi(c),
    ]);
  }, CARAS);
  for (const [cara, svg, sin] of casos) {
    // con párpados bajos (o la mirada de sospecha) solo se pierde el borde de abajo del ojo; las cejas, nunca
    const parpados = /cansado|agotado|indignado|enojado|serio/.test(cara)
      ? ['ojo 89,101', 'ojo 137,101']
      : [];
    const tapado = await tapadosPx(page, svg, sin, 48);
    expect
      .soft(
        tapado.filter((t) => !parpados.includes(t)),
        cara,
      )
      .toEqual([]);
  }
});

// La mano que saluda (sonriente, feliz, saltando) queda a la izquierda, a la altura del pelo; se mira quieta y
// en los extremos del saludo (hemi-saluda en css/estilos.css gira el brazo de -7° a 13°).
test('los peinados dejan ver la mano que saluda', async ({ app, page }) => {
  await app.abrir();
  const manoVisible = async (equip, giro) => {
    const svg = await page.evaluate((e) => hemi({ animo: 'sonriente', equip: e }), equip);
    await pintar(page, svg);
    return page.evaluate((giro) => {
      const brazo = document.querySelector('.hemi-brazo-i');
      brazo.style.transformOrigin = '55px 123px';
      brazo.style.transform = `rotate(${giro}deg)`;
      const g = brazo.querySelector('.hemi-mano > g:last-child'); // el guante
      const r = g.getBoundingClientRect();
      let n = 0;
      for (let x = r.left; x < r.right; x += 2)
        for (let y = r.top; y < r.bottom; y += 2) if (g.contains(document.elementFromPoint(x, y))) n++;
      return n;
    }, giro);
  };
  for (const giro of [0, -7, 13]) {
    const sinNada = await manoVisible([], giro);
    // el escudo, la linterna, el termómetro, el martillo, la historia clínica y el porta-suero no entran: esa mano los sostiene, cerrada
    for (const id of VISIBLES.filter(
      (v) =>
        ![
          'escudoFerritina',
          'linternaPupilas',
          'termometroRacha',
          'martilloReflejos',
          'historiaClinicaTuRacha',
          'portaSueroCompanero',
        ].includes(v),
    ))
      expect(await manoVisible([id], giro), `${id} ${giro}°`).toBeGreaterThanOrEqual(sinNada * 0.9);
  }
});

// Puntos del Hemi sin peinado (`sin`, 2.º cuadro) que cambian de color con el peinado (`con`): el interior de
// cada elemento de `sel` (sin sus bordes, que se mezclan con lo de atrás). Devuelve [cambian, total].
async function cambianDentro(page, con, sin, sel) {
  const pngs = await fotos(page, [con, sin]);
  const puntos = await page.evaluate((sel) => {
    const f = document.querySelectorAll('.f')[1],
      caja = f.getBoundingClientRect(),
      out = [];
    f.querySelectorAll(sel).forEach((el) => {
      const r = el.getBoundingClientRect(),
        es = (x, y) => el.contains(document.elementFromPoint(x, y));
      for (let x = r.left + 1; x < r.right; x += 2)
        for (let y = r.top + 1; y < r.bottom; y += 2)
          if (es(x, y) && es(x - 2, y) && es(x + 2, y) && es(x, y - 2) && es(x, y + 2))
            out.push([Math.round(x - caja.left), Math.round(y - caja.top)]);
    });
    return out;
  }, sel);
  const cambian = await enPixeles(
    page,
    pngs,
    ([a, b], ps) =>
      ps.filter(([x, y]) => {
        const i = (y * a.width + x) * 4;
        return Math.max(...[0, 1, 2].map((k) => Math.abs(a.data[i + k] - b.data[i + k]))) > 48;
      }).length,
    puntos,
  );
  return [cambian, puntos.length];
}

// Los estados de la animación de las burbujas (css/estilos.css, @keyframes hemi-burbuja): se mueven y crecen.
const MOVIMIENTOS_BURBUJA = [
  ...require('fs')
    .readFileSync(require('path').join(__dirname, '..', 'css', 'estilos.css'), 'utf8')
    .match(/@keyframes hemi-burbuja \{[\s\S]*?\n\}/)[0]
    .matchAll(/transform: ([^;]+);/g),
].map((m) => m[1]);

// Solo el peinado `id`, sin el resto de Hemi ni las burbujas, sobre `fondo`.
const soloPelo = (id, fondo) =>
  `<style>body{background:${fondo}!important}svg *{visibility:hidden}svg [data-accesorio],svg [data-accesorio] *{visibility:visible}</style>` +
  hemi({ animo: 'sonriente', equip: [id] }).replace(/<g class="hemi-burbuja"[^>]*>[\s\S]*?<\/g>/g, '');

// Al moverse, una burbuja deja ver lo que tapaba: si está metida en el pelo (la mitad o más del anillo de 2 a 5
// unidades por fuera es pelo), debajo tiene que haber pelo, no un agujero. En el borde del pelo no se exige: ahí las
// referencias dibujan el contorno alrededor de la burbuja (rulos, melena).
test('el pelo sigue debajo de las burbujas (no les deja agujeros)', async ({ app, page }) => {
  await app.abrir();
  for (const [id] of DE_IMAGEN) {
    const svg = await page.evaluate(`(${soloPelo})(${JSON.stringify(id)}, '#fff')`);
    const pngs = await fotos(page, [svg]);
    const burbujas = await page.evaluate(() => BURBUJAS);
    // por burbuja: [parte con pelo dentro de ella, parte con pelo en el anillo]
    const partes = await enPixeles(
      page,
      pngs,
      ([a], burbujas) =>
        burbujas.map(([bx, by, r]) => {
          const n = [0, 0, 0, 0];
          for (let x = bx - r - 5; x <= bx + r + 5; x += 0.5)
            for (let y = by - r - 5; y <= by + r + 5; y += 0.5) {
              const d = Math.hypot(x - bx, y - by),
                k = d <= r - 0.5 ? 0 : d >= r + 2 && d <= r + 5 ? 2 : -1;
              if (k < 0) continue;
              const i = (Math.round(y * 2) * a.width + Math.round(x * 2)) * 4;
              n[k + 1]++;
              if (Math.min(a.data[i], a.data[i + 1], a.data[i + 2]) < 207) n[k]++;
            }
          return [n[0] / n[1], n[2] / n[3]];
        }),
      burbujas,
    );
    partes.forEach(([dentro, fuera], i) => {
      if (fuera >= 0.5)
        expect.soft(dentro, `${id} burbuja ${i} (anillo ${fuera.toFixed(2)})`).toBeGreaterThan(fuera - 0.15);
    });
  }
});

test('el pelo no tiene un halo claro sobre el fondo oscuro', async ({ app, page }) => {
  await app.abrir();
  for (const [id] of DE_IMAGEN) {
    const svg = await page.evaluate(`(${soloPelo})(${JSON.stringify(id)}, '#13201f')`);
    const pngs = await fotos(page, [svg]);
    // píxeles del borde del pelo (con un vecino de fondo) más claros que el café claro del pelo; alguno suelto
    // puede ser la punta clara de un mechón, el halo era una fila entera (35 en la melena)
    const claros = await enPixeles(page, pngs, ([a]) => {
      const W = a.width,
        H = a.height,
        d = a.data,
        fondo = (i) => Math.abs(d[i] - 0x13) + Math.abs(d[i + 1] - 0x20) + Math.abs(d[i + 2] - 0x1f) < 12;
      let n = 0;
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < W - 1; x++) {
          const i = (y * W + x) * 4;
          if (fondo(i) || ![i - 4, i + 4, i - W * 4, i + W * 4].some(fondo)) continue;
          if ((d[i] + d[i + 1] + d[i + 2]) / 3 > 110) n++;
        }
      return n;
    });
    expect.soft(claros, id).toBeLessThan(5);
  }
});

test('el pelo no tapa las burbujas en ningún momento de su animación', async ({ app, page }) => {
  await app.abrir();
  expect(MOVIMIENTOS_BURBUJA.length).toBeGreaterThanOrEqual(3);
  for (const [id] of DE_IMAGEN)
    for (const t of MOVIMIENTOS_BURBUJA) {
      const [con, sin] = await page.evaluate(
        ([id, t]) =>
          [[id], []].map((e) =>
            hemi({ animo: 'sonriente', equip: e }).replace(
              /class="hemi-burbuja" style="/g,
              `$&transform:${t};`,
            ),
          ),
        [id, t],
      );
      const [cambian, total] = await cambianDentro(page, con, sin, '.hemi-burbuja');
      expect(total, `${id} ${t}`).toBeGreaterThan(300);
      expect(cambian, `${id} ${t}`).toBe(0);
    }
});

test('el pelo no tapa las manos levantadas (celebrando, eufórico)', async ({ app, page }) => {
  await app.abrir();
  for (const [id] of DE_IMAGEN)
    for (const animo of ['celebrando', 'euforico']) {
      const [con, sin] = await page.evaluate(
        ([id, animo]) => [[id], []].map((e) => hemi({ animo, equip: e })),
        [id, animo],
      );
      const [cambian, total] = await cambianDentro(
        page,
        con,
        sin,
        '.hemi-brazo-i .hemi-mano > g:last-child, .hemi-brazo-d .hemi-mano > g:last-child',
      );
      expect(total, `${id} ${animo}`).toBeGreaterThan(100);
      expect(cambian, `${id} ${animo}`).toBe(0);
    }
});

// Peinados que usan el dibujo de su referencia: imágenes que deben estar y cargar.
const DE_IMAGEN = [
  ['copeteJefeGuardia', ['copete']],
  ['melenaAlViento', ['melena', 'melena-atras']],
  ['rulosEsponjosos', ['rulos']],
  ['afroBolsillos', ['afro']],
  ['monoConcentracion', []], // sus imágenes están en img/accesorios (tests/mono-concentracion.spec.js)
];

// La melena va en dos imágenes: delante (sobre la cabeza) y atrás. A lo largo del borde de arriba de la de delante,
// donde hay pelo opaco encima y debajo, no se puede ver el fondo: el pelo pintado sobre blanco y sobre oscuro tiene
// que dar el mismo color (si no, hay una raya por donde asoma el fondo).
test('la melena no tiene una costura entre sus dos imágenes', async ({ app, page }) => {
  await app.abrir();
  const svgs = await page.evaluate((soloPelo) => {
    const f = new Function('return ' + soloPelo)();
    return [
      f('melenaAlViento', '#fff'),
      f('melenaAlViento', '#13201f'),
      f('melenaAlViento', '#fff').replace(
        'svg [data-accesorio],svg [data-accesorio] *',
        'svg [data-accesorio]:not([data-parte]),svg [data-accesorio]:not([data-parte]) *',
      ),
    ];
  }, soloPelo.toString());
  // una captura por vez: el <style> de cada SVG vale para toda la página
  const pngs = [];
  for (const s of svgs) pngs.push(...(await fotos(page, [s])));
  const rayas = await enPixeles(page, pngs, ([claro, oscuro, delante]) => {
    const W = claro.width,
      dif = (x, y) => {
        const i = (y * W + x) * 4;
        return Math.max(...[0, 1, 2].map((k) => Math.abs(claro.data[i + k] - oscuro.data[i + k])));
      },
      blanco = (x, y) => delante.data[(y * W + x) * 4 + 1] > 225,
      malas = [];
    for (let x = 2 * 74; x <= 2 * 172; x++) {
      let y = 2 * 30;
      while (y < 2 * 90 && blanco(x, y)) y++; // primera fila de la imagen de delante
      if (y >= 2 * 90 || dif(x, y - 4) > 24 || dif(x, y + 4) > 24) continue; // sin pelo opaco encima o debajo
      if (Math.max(dif(x, y - 1), dif(x, y), dif(x, y + 1)) > 40) malas.push(x / 2);
    }
    return malas;
  });
  expect(rayas).toEqual([]);
});

// En la referencia de la melena, arriba a la izquierda, un mechón suelto hace un arco con fondo blanco adentro. Ese
// fondo no se rellena de pelo (quedaba un bulto café con el borde gris punteado): se ve el fondo, claro u oscuro.
test('el mechón suelto de la melena tiene el fondo adentro, como en la referencia', async ({ app, page }) => {
  await app.abrir();
  const svgs = await page.evaluate(
    (soloPelo) => ['#fff', '#13201f'].map((f) => new Function('return ' + soloPelo)()('melenaAlViento', f)),
    soloPelo.toString(),
  );
  const pngs = [];
  for (const s of svgs) pngs.push(...(await fotos(page, [s])));
  const [claro, oscuro] = await enPixeles(page, pngs, (datos) =>
    datos.map((d) => {
      const i = (2 * 29 * d.width + 2 * 88) * 4;
      return [d.data[i], d.data[i + 1], d.data[i + 2]];
    }),
  );
  expect(Math.min(...claro), 'sobre blanco').toBeGreaterThan(200);
  expect(Math.max(...oscuro), 'sobre oscuro').toBeLessThan(60);
});

test('el servidor de desarrollo manda las imágenes de los peinados como image/webp', async ({ page }) => {
  test.skip(test.info().project.name !== 'http', 'solo por http');
  for (const archivo of DE_IMAGEN.flatMap(([, a]) => a)) {
    const r = await page.request.get(`img/peinados/${archivo}.webp`);
    expect(r.headers()['content-type'], archivo).toBe('image/webp');
  }
});

test('los peinados usan el dibujo de su referencia y la imagen carga', async ({ app, page }) => {
  await app.abrir();
  for (const [id, archivos] of DE_IMAGEN) {
    if (!archivos.length) continue;
    const r = await page.evaluate(async (id) => {
      const d = document.createElement('div');
      d.innerHTML = hemi({ equip: [id] });
      const imgs = [...d.querySelectorAll(`[data-accesorio="${id}"] image`)];
      const carga = async (href) => {
        const i = new Image();
        i.src = new URL(href, document.baseURI).href;
        await i.decode();
        return i.naturalWidth > 0;
      };
      return Promise.all(
        imgs.map(async (im) => ({
          href: im.getAttribute('href'),
          medida: !!(im.getAttribute('width') && im.getAttribute('height')),
          carga: await carga(im.getAttribute('href')),
        })),
      );
    }, id);
    expect(r.map((i) => i.href).sort(), id).toEqual(archivos.map((a) => `img/peinados/${a}.webp`).sort());
    expect(
      r.every((i) => i.medida && i.carga),
      id,
    ).toBe(true);
  }
});

test('el pelo está pegado a la cabeza: sin blanco entre pelo y cabeza', async ({ app, page }) => {
  test.slow(); // mira cada peinado en 3 ánimos: ~28 s, al borde del límite de 30 s con la máquina ocupada
  await app.abrir();
  for (const [id] of DE_IMAGEN)
    for (const animo of ['sonriente', 'cansado', 'saltando'])
      expect(
        await huecosBajoElPelo(page, await page.evaluate((o) => hemi(o), { animo, equip: [id] })),
        `${id} ${animo}`,
      ).toEqual([]);
});

test('el pelo no rebota aparte de la cabeza (los gorros sí)', async ({ app, page }) => {
  await app.abrir();
  const anim = (equip) =>
    page.evaluate((equip) => {
      const d = document.createElement('div');
      d.innerHTML = hemi({ animo: 'saltando', equip, cls: 'vivo' });
      document.body.append(d);
      const a = getComputedStyle(d.querySelector('.hemi-cabeza')).animationName;
      d.remove();
      return a;
    }, equip);
  for (const [id] of DE_IMAGEN) expect(await anim([id]), id).toBe('none');
  expect(await anim(['gorraTurnoManana'])).not.toBe('none');
});

test('el copete deja caer un mechón cuando Hemi está cansado', async ({ app, page }) => {
  await app.abrir();
  const svg = await page.evaluate(() => hemi({ animo: 'cansado', equip: ['copeteJefeGuardia'] }));
  expect(svg).toContain('data-variante="mechon"');
});

test('la melena cae detrás del cuerpo y de la mochila, con el flequillo delante', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = hemi({ equip: ['melenaAlViento', 'capa'] });
    const atras = d.querySelector('[data-accesorio="melenaAlViento"][data-parte="atras"]');
    const sigue = (a, b) => !!(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return {
      detrasDeLaMochila: sigue(atras, d.querySelector('.hemi-mochila')),
      delanteDeLaCapa: sigue(d.querySelector('[data-accesorio="capa"]'), atras),
      flequillo: !!d.querySelector('.hemi-cabeza [data-accesorio="melenaAlViento"]:not([data-parte])'),
    };
  });
  expect(r).toEqual({ detrasDeLaMochila: true, delanteDeLaCapa: true, flequillo: true });
});

test('varios Hemis con peinado o mascarilla en la misma página no repiten ids', async ({ app, page }) => {
  await app.abrir();
  const ids = await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = [
      'copeteJefeGuardia',
      'rulosEsponjosos',
      'melenaAlViento',
      'afroBolsillos',
      'mascarillaTurno',
    ]
      .flatMap((id) => [hemi({ equip: [id] }), hemi({ equip: [id] })])
      .join('');
    return [...d.querySelectorAll('[id]')].map((e) => e.id);
  });
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});

test('la mascarilla de turno es ancha y tapa la boca', async ({ app, page }) => {
  await app.abrir();
  const svg = await page.evaluate(() => hemi({ equip: ['mascarillaTurno'] }));
  expect(svg).not.toContain('hemi-boca');
  expect(
    await accesorioEn(page, svg, [
      [67, 128],
      [113, 128],
      [159, 128],
      [113, 146],
    ]),
  ).toEqual(Array(4).fill('mascarillaTurno'));
});

// Lo que el usuario compra en espacios distintos se lleva junto; otro del mismo espacio reemplaza solo a ese.
test('se combinan: lo comprado en espacios distintos se lleva todo junto', async ({ app, page }) => {
  const juntos = [
    'rulosEsponjosos',
    'lentesRatonBiblioteca',
    'mascarillaTurno',
    'estetoscopioArcoiris',
    'amboInterno',
    'zapatillasPasarVisita',
    'cafeGuardia',
  ];
  await app.abrir({ vista: 'tienda', estado: { owned: [...juntos, 'lupasCirujano'] } });
  for (const id of juntos) await page.locator(`[data-eq="${id}"]`).click();
  await page.locator('[data-eq="lupasCirujano"]').click(); // otro de ojos: cambia solo los lentes
  await app.ir('inicio');
  const puesto = (await page.locator('.cuarto svg.mascot').getAttribute('data-equip')).split(' ').sort();
  expect(puesto).toEqual([...juntos.filter((id) => id !== 'lentesRatonBiblioteca'), 'lupasCirujano'].sort());
  await expect(page.locator('.cuarto svg.mascot .hemi-boca')).toHaveCount(0); // la mascarilla tapa la boca
});

// Como uno real colgado del cuello: de borde a borde del cuerpo, y encima de la mascarilla.
test('el estetoscopio ocupa el ancho del cuerpo, encima de la mascarilla', async ({ app, page }) => {
  await app.abrir();
  for (const id of ['estetoscopio', 'estetoscopioArcoiris']) {
    const svg = await page.evaluate((id) => hemi({ animo: 'triste', equip: [id, 'mascarillaTurno'] }), id);
    expect(
      await accesorioEn(page, svg, [
        [62, 140],
        [174, 140],
      ]),
      id,
    ).toEqual([id, id]);
    expect(svg.indexOf(`data-accesorio="${id}"`), id).toBeGreaterThan(
      svg.indexOf('data-accesorio="mascarillaTurno"'),
    );
  }
});

// Los rulos eran crespos apretados (más del doble de SVG que Hemi solo); los nuevos son rizos sueltos.
test('los rulos no pesan más que antes', async ({ app, page }) => {
  await app.abrir();
  const largo = await page.evaluate(() => hemi({ equip: ['rulosEsponjosos'] }).length);
  expect(largo).toBeLessThan(45000);
});

// El estetoscopio no tapa ninguna letra del nombre bordado de las batas (premios de las etapas 3 y 5). Con
// «serio» los brazos cruzados tapan el nombre: eso es la pose, no el estetoscopio.
test('el estetoscopio no tapa el nombre bordado de las batas', async ({ app, page }) => {
  await app.abrir();
  for (const bata of ['bataInterno', 'bataLarga'])
    for (const esteto of ['estetoscopio', 'estetoscopioArcoiris', 'estetoscopioDorado'])
      for (const animo of ['sonriente', 'serio']) {
        await pintar(page, await page.evaluate((o) => hemi(o), { animo, equip: [bata, esteto] }));
        const tapadas = await page.evaluate(
          ([bata, esteto]) => {
            const t = document.querySelector(`[data-accesorio="${bata}"] text`);
            const M = t.getScreenCTM();
            return [...Array(t.getNumberOfChars()).keys()].filter((i) => {
              const r = t.getExtentOfChar(i);
              const p = new DOMPoint(r.x + r.width / 2, r.y + r.height / 2).matrixTransform(M);
              return (
                document.elementFromPoint(p.x, p.y)?.closest('[data-accesorio]')?.dataset.accesorio === esteto
              );
            });
          },
          [bata, esteto],
        );
        expect(tapadas, `${bata} + ${esteto} (${animo})`).toEqual([]);
      }
});

const POSE_MELENA = {
  animo: 'sonriente',
  ojos: 'entrecerrados',
  ojosFin: 'guino',
  boca: 'ladeada',
  brazos: 'melena',
  anim: 'anim-melena',
};

test('la melena tiene pose propia: ojos entrecerrados, guiño escondido y sin ids repetidos', async ({
  app,
  page,
}) => {
  await app.abrir();
  expect(await page.evaluate(() => POSE_TIENDA.melenaAlViento)).toEqual(POSE_MELENA);
  const r = await page.evaluate(() => {
    const d = document.createElement('div');
    const una = () =>
      hemi({ animo: 'sonriente', equip: ['melenaAlViento'], pose: POSE_TIENDA.melenaAlViento });
    d.innerHTML = una() + una();
    const ids = [...d.querySelectorAll('[id]')].map((e) => e.id);
    const s = d.querySelector('svg');
    return {
      repetidos: ids.length - new Set(ids).size,
      ojos: s.querySelectorAll(':scope .hemi-ojos').length,
      fin: s.querySelector('.hemi-ojos-fin')?.getAttribute('opacity'),
      clase: s.getAttribute('class'),
      sinPose: hemi({ animo: 'sonriente' }).includes('hemi-ojos'),
    };
  });
  expect(r).toEqual({
    repetidos: 0,
    ojos: 1,
    fin: '0',
    clase: expect.stringContaining('anim-melena'),
    sinPose: false,
  });
});

// Con los estilos de la app: la mano baja por el pelo y, al llegar abajo, guiña. Nunca se ven dos caras a la vez.
test('la melena guiña al final de cada pasada de la mano', async ({ app, page }) => {
  await app.abrir();
  const filas = await page.evaluate(() => {
    document.querySelector('#view').innerHTML = `<div style="width:240px">${hemi({
      animo: 'sonriente',
      equip: ['melenaAlViento'],
      pose: POSE_TIENDA.melenaAlViento,
      cls: 'tienda vivo',
    })}</div>`;
    const svg = document.querySelector('#view svg'),
      brazo = svg.querySelector('.hemi-brazo-i'),
      guante = brazo.querySelector('.hemi-mano > g:last-child'),
      h = armarHemi(svg),
      dur = POSES_FLUIDAS.melena.dur * 1000,
      anims = svg.getAnimations({ subtree: true }),
      op = (sel) => +getComputedStyle(svg.querySelector(sel)).opacity;
    const out = [];
    for (let i = 0; i < 100; i++) {
      anims.forEach((a) => {
        a.pause();
        a.currentTime = (dur * i) / 100;
      });
      moverHemi(h, (dur * i) / 100000);
      const g = guante.getBoundingClientRect();
      out.push({ y: g.top + g.height / 2, abiertos: op('.hemi-ojos'), guino: op('.hemi-ojos-fin') });
    }
    return out;
  });
  const ys = filas.map((f) => f.y);
  expect(Math.max(...ys) - Math.min(...ys), 'la mano baja por el pelo').toBeGreaterThanOrEqual(12);
  expect(
    filas.every((f) => f.abiertos >= 0.5 !== f.guino >= 0.5),
    'una sola cara a la vez',
  ).toBe(true);
  const guinos = filas.filter((f) => f.guino >= 0.5),
    abiertos = filas.filter((f) => f.guino < 0.5),
    media = (l) => l.reduce((s, f) => s + f.y, 0) / l.length;
  expect(guinos.length, 'el guiño es corto').toBeGreaterThanOrEqual(5);
  expect(guinos.length, 'el guiño es corto').toBeLessThanOrEqual(35);
  expect(media(guinos), 'guiña con la mano abajo').toBeGreaterThan(media(abiertos) + 4);
});

// En toda la pasada (js/movimiento.js, POSES_FLUIDAS.melena) el pelo no tapa la mano
test('el pelo no tapa la mano que se arregla la melena', async ({ app, page }) => {
  await app.abrir();
  for (const t of [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4]) {
    const [con, sin] = await page.evaluate(
      (t) =>
        [['melenaAlViento'], []].map((equip) => {
          const pose = POSE_TIENDA.melenaAlViento,
            caja = document.createElement('div');
          caja.innerHTML = hemi({ animo: 'sonriente', equip, pose, cls: `fluido ${pose.anim}` });
          moverHemi(armarHemi(caja.firstChild), t);
          return caja.innerHTML;
        }),
      t,
    );
    const [cambian, total] = await cambianDentro(page, con, sin, '.hemi-brazo-i .hemi-mano > g:last-child');
    expect(total, `${t} s`).toBeGreaterThan(100);
    // con el cuerpo inclinado, algún píxel del borde del guante mezcla su color con el del pelo
    expect(cambian, `${t} s de ${total}`).toBeLessThanOrEqual(total * 0.01);
  }
});

test('con "reducir movimiento", la melena queda quieta: entrecerrado y sin guiño', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const r = await page.evaluate(() => {
    document.querySelector('#view').innerHTML = hemi({
      animo: 'sonriente',
      equip: ['melenaAlViento'],
      pose: POSE_TIENDA.melenaAlViento,
      cls: 'tienda vivo',
    });
    const s = document.querySelector('#view svg'),
      op = (sel) => getComputedStyle(s.querySelector(sel)).opacity;
    return [s.getAnimations({ subtree: true }).length, op('.hemi-ojos'), op('.hemi-ojos-fin')];
  });
  expect(r).toEqual([0, '1', '0']);
});

// Pose del afro (tienda): el puño entra al afro y sale con un objeto; uno distinto en cada vuelta de 2 s.
const hemiAfro = () => {
  document.querySelector('#view').innerHTML = hemi({
    animo: 'sonriente',
    equip: ['afroBolsillos'],
    pose: POSE_TIENDA.afroBolsillos,
    cls: 'tienda vivo',
  });
  return document.querySelector('#view svg');
};

test('el afro saca un objeto por vuelta y lo lleva en la mano', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate((f) => {
    const s = eval(f)(),
      h = armarHemi(s),
      transforma = (sel) => s.querySelector(sel).getAttribute('transform'),
      anims = s.getAnimations({ subtree: true });
    anims.forEach((a) => a.pause());
    const visibles = [500, 2500, 4500].map((ms) => {
      anims.forEach((a) => (a.currentTime = ms));
      return [1, 2, 3].filter((n) => getComputedStyle(s.querySelector('.saca-' + n)).opacity === '1');
    });
    // lo que saca va con el puño durante toda la vuelta
    const juntos = [0, 0.4, 0.9, 1.4, 1.8].every((t) => {
      moverHemi(h, t);
      return transforma('.hemi-efecto') === transforma('.hemi-brazo-i .hemi-mano');
    });
    return [juntos, visibles];
  }, `(${hemiAfro})`);
  expect(r).toEqual([true, [[1], [2], [3]]]);
});

test('con "reducir movimiento", el afro queda quieto: mano abajo mostrando el lapicero', async ({
  app,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const r = await page.evaluate((f) => {
    const s = eval(f)(),
      css = (sel) => getComputedStyle(s.querySelector(sel));
    return [
      s.getAnimations({ subtree: true }).length,
      [1, 2, 3].map((n) => css('.saca-' + n).opacity),
      css('.hemi-brazo-i').transform !== 'none',
      css('.hemi-brazo-i').transform === css('.hemi-efecto').transform,
    ];
  }, `(${hemiAfro})`);
  expect(r).toEqual([0, ['1', '0', '0'], true, true]);
});
