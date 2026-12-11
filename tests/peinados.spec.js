// Peinados y mascarilla (Fase 0): se dibujan, no tapan ojos, cejas, mochila ni burbujas y se combinan.
'use strict';

const { test, expect } = require('./ayudantes');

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
const OJOS_PUNTOS = [
  [94, 90],
  [142, 90],
  [94, 79],
  [142, 79],
  [94, 101],
  [142, 101],
];
// Burbujas (BURBUJAS en js/mascota.js), solapa y bolsillo de la mochila
const MOCHILA = [
  [201, 52],
  [179, 38],
  [224, 70],
  [221, 33],
  [195, 25],
  [215, 100],
  [207, 155],
];

// Pone a Hemi solo en la página (sin estilos ni animaciones, 480 px de ancho).
async function pintar(page, svg) {
  await page.setContent(`<body style="margin:0"><div style="width:480px">${svg}</div></body>`);
}
// Id del accesorio que queda encima de cada punto (o '').
async function accesorioEn(page, svg, puntos) {
  await pintar(page, svg);
  return page.evaluate((ps) => {
    const s = document.querySelector('svg');
    return ps.map(([x, y]) => {
      const p = new DOMPoint(x, y).matrixTransform(s.getScreenCTM());
      return document.elementFromPoint(p.x, p.y)?.closest('[data-accesorio]')?.dataset.accesorio || '';
    });
  }, puntos);
}
// Pinta cada SVG en un cuadro de 480 px sobre blanco (sin estilos), espera a que carguen sus <image> y devuelve
// la captura de cada cuadro en base64. Se mira por píxeles porque elementFromPoint en una <image> responde con su
// rectángulo entero, aunque esa parte sea transparente.
async function fotos(page, svgs) {
  await page.setContent(
    `<body style="margin:0;background:#fff">${svgs.map((s) => `<div class="f" style="width:480px">${s}</div>`).join('')}</body>`,
  );
  await page.evaluate(() =>
    Promise.all([...document.querySelectorAll('svg image')].map((im) => im.decode())),
  );
  return Promise.all(
    svgs.map((_, i) =>
      page
        .locator('.f')
        .nth(i)
        .screenshot()
        .then((b) => b.toString('base64')),
    ),
  );
}
// Lee los píxeles de las capturas en el navegador: f(datos[], ancho) corre en la página con un ImageData por foto.
function enPixeles(page, pngs, f, arg) {
  return page.evaluate(
    async ({ pngs, f, arg }) => {
      const datos = await Promise.all(
        pngs.map(async (b) => {
          const i = new Image();
          i.src = 'data:image/png;base64,' + b;
          await i.decode();
          const c = document.createElement('canvas');
          [c.width, c.height] = [i.width, i.height];
          const x = c.getContext('2d');
          x.drawImage(i, 0, 0);
          return x.getImageData(0, 0, i.width, i.height);
        }),
      );
      return new Function('return ' + f)()(datos, arg);
    },
    { pngs, f: f.toString(), arg },
  );
}
// Puntos de ojos, cejas, mochila y burbujas de `sin` que cambian de color al poner el accesorio (`con`).
async function tapadosPx(page, con, sin) {
  const pngs = await fotos(page, [con, sin]);
  // puntos en píxeles del cuadro, medidos sobre el Hemi sin accesorio
  const puntos = await page.evaluate(
    ({ ojos, mochila }) => {
      const caja = document.querySelectorAll('.f')[1].getBoundingClientRect();
      const s = document.querySelectorAll('.f svg')[1];
      const px = (el, x, y, t) => {
        const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
        return [Math.round(p.x - caja.left), Math.round(p.y - caja.top), t];
      };
      const out = [];
      s.querySelectorAll('.hemi-cejas path').forEach((c) => {
        const L = c.getTotalLength();
        for (const t of [0.15, 0.5, 0.85]) {
          const q = c.getPointAtLength(L * t);
          out.push(px(c, q.x, q.y, `ceja ${Math.round(q.x)},${Math.round(q.y)}`));
        }
      });
      for (const [x, y] of ojos) out.push(px(s, x, y, `ojo ${x},${y}`));
      for (const [x, y] of mochila) out.push(px(s, x, y, `mochila ${x},${y}`));
      return out;
    },
    { ojos: OJOS_PUNTOS, mochila: MOCHILA },
  );
  return enPixeles(
    page,
    pngs,
    ([a, b], puntos) =>
      puntos
        .filter(([x, y]) => {
          const i = (y * a.width + x) * 4;
          return Math.max(...[0, 1, 2].map((k) => Math.abs(a.data[i + k] - b.data[i + k]))) > 48;
        })
        .map((p) => p[2]),
    puntos,
  );
}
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
  'copeteJefeGuardia',
  'rulosEsponjosos',
  'melenaAlViento',
  'afroBolsillos',
  'mascarillaTurno',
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
      const g = brazo.querySelector(':scope > g:last-child'); // el guante
      const r = g.getBoundingClientRect();
      let n = 0;
      for (let x = r.left; x < r.right; x += 2)
        for (let y = r.top; y < r.bottom; y += 2) if (g.contains(document.elementFromPoint(x, y))) n++;
      return n;
    }, giro);
  };
  for (const giro of [0, -7, 13]) {
    const sinNada = await manoVisible([], giro);
    for (const id of VISIBLES)
      expect(await manoVisible([id], giro), `${id} ${giro}°`).toBeGreaterThanOrEqual(sinNada * 0.9);
  }
});

// Peinados que usan el dibujo de su referencia: imágenes que deben estar y cargar. Las Tareas 3 y 4 agregan filas.
const DE_IMAGEN = [
  ['copeteJefeGuardia', ['copete']],
  ['melenaAlViento', ['melena', 'melena-atras']],
  ['rulosEsponjosos', ['rulos']],
  ['afroBolsillos', ['afro']],
];

test('los peinados usan el dibujo de su referencia y la imagen carga', async ({ app, page }) => {
  await app.abrir();
  for (const [id, archivos] of DE_IMAGEN) {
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
      [72, 128],
      [118, 128],
      [164, 128],
      [118, 146],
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
  const puesto = (await page.locator('.hero svg.mascot').getAttribute('data-equip')).split(' ').sort();
  expect(puesto).toEqual([...juntos.filter((id) => id !== 'lentesRatonBiblioteca'), 'lupasCirujano'].sort());
  await expect(page.locator('.hero svg.mascot .hemi-boca')).toHaveCount(0); // la mascarilla tapa la boca
});

// Como uno real colgado del cuello: de borde a borde del cuerpo, y encima de la mascarilla.
test('el estetoscopio ocupa el ancho del cuerpo, encima de la mascarilla', async ({ app, page }) => {
  await app.abrir();
  for (const id of ['estetoscopio', 'estetoscopioArcoiris']) {
    const svg = await page.evaluate((id) => hemi({ equip: [id, 'mascarillaTurno'] }), id);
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
    for (const esteto of ['estetoscopio', 'estetoscopioArcoiris'])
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
