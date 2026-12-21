# Fase 0: peinados y mascarilla. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redibujar el copete, los rulos y la mascarilla de turno, y dibujar la melena y el afro, según las
referencias del dueño, sin tapar ojos, cejas, mochila ni burbujas, y combinables con todo lo demás.

**Architecture:** Todo vive en `DIBUJO_ACC` de `js/mascota.js`. Se agregan una paleta de pelo (`PELO`), dos
ayudantes de dibujo (`nube` para siluetas lobuladas, `rizo` para espirales) y una parte opcional `atras(c, v)` que
`hemi()` pinta detrás del cuerpo y de la mochila (la necesita la melena). Una prueba nueva dibuja a Hemi solo y mira
qué hay encima de cada punto de ojos, cejas, mochila y burbujas.

**Tech Stack:** SVG generado con JavaScript clásico (sin dependencias), Playwright (proyectos `http`, `file` y
`capturas`).

**Spec:** `docs/superpowers/specs/2026-12-10-logros-legendarios-design.md` (sección 4 y anti-objetivos de la 2).
Referencias: `docs/hemi/referencias/{copete,rulos,melena,afro,mascarilla}.webp`.

## Global Constraints

- Dibujos en SVG dentro de `DIBUJO_ACC` (`js/mascota.js`), al estilo de Hemi: contorno `LINEA` grueso, colores
  planos, sombra con `conVolumen`, brillos con `brilloD`, textura de mechones.
- Color de pelo (los cuatro peinados): `const PELO = { base: '#3D2C25', sombra: '#231812', claro: '#6A5042' }`
  («café muy oscuro con mechones algo más claros»).
- Ningún peinado tapa los ojos ni las cejas, en ningún ánimo ni con Hemi indignado.
- Nada tapa la mochila ni sus burbujas, ni cambia o tapa por completo el color del cuerpo.
- Un objeto por espacio; todos los espacios se combinan (por ejemplo rulos + mascarilla + lentes + estetoscopio +
  bata).
- `melenaAlViento` y `afroBolsillos` siguen con `fase: 'mas-adelante'`. El catálogo (precios, textos) no cambia. El
  moño y la mascarilla de burbujas no se tocan.
- Los ids de `clipPath` llevan `c.k` (varios Hemis en la misma página no deben repetir ids).
- Sin dependencias nuevas. `index.html` se sigue abriendo con doble clic.
- Formato: `npx prettier --write css js tests` (nunca sobre `index.html`).
- Commits en español, terminados con:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` y
  `Claude-Session: https://claude.ai/code/session_01BjybVFFRGbCJwGY1x1iK5Q`.

## Review Focus

1. **Hemi indignado y las cejas altas:** la ceja indignada sube hasta y ≈ 58 y las «altas» llegan a y ≈ 62. Un
   flequillo que baje más las tapa. Lo cubre la prueba de visibilidad con `indignado: true` (Tareas 1 a 4).
2. **Poses de la tienda:** el copete se peina (`brazos: 'cabeza'`, la mano va delante) y los rulos bailan. La prueba
   de visibilidad incluye `POSE_TIENDA[id]` cuando existe, y la lámina las muestra.
3. **Hemi chico** (cabecera de la pregunta, ~48 px): un peinado con mucho detalle se vuelve una mancha. La lámina
   incluye cada peinado a 48 px (Tarea 6).
4. **Modo oscuro:** pelo café oscuro sobre el recuadro oscuro (`--hero` = `#1f3a3d`). La lámina incluye un recuadro
   oscuro por peinado (Tarea 6).
5. **Varios Hemis en una página** (tienda): ids de `clipPath` repetidos rompen el dibujo. Prueba de ids únicos
   (Tarea 4).

---

### Task 1: Prueba de visibilidad y copete nuevo

**Files:**
- Create: `tests/peinados.spec.js`
- Modify: `js/mascota.js` (`PELO` junto a `LINEA`; `DIBUJO_ACC.copeteJefeGuardia`)

**Interfaces:**
- Produces (en `tests/peinados.spec.js`): `CARAS`, `OJOS_PUNTOS`, `MOCHILA`,
  `tapados(page, svg) → string[]` (puntos de ojos, cejas, mochila o burbujas con un `[data-accesorio]` encima),
  `accesorioEn(page, svg, puntos) → string[]` (id del accesorio encima de cada punto, o `''`), y el bloque
  `for (const id of VISIBLES)` que prueba cada objeto.
- Produces (en `js/mascota.js`): `PELO`.

- [ ] **Step 1: Escribir la prueba**

```js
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
const OJOS_PUNTOS = [[94, 90], [142, 90], [94, 79], [142, 79], [94, 101], [142, 101]];
// Burbujas (BURBUJAS en js/mascota.js), solapa y bolsillo de la mochila
const MOCHILA = [[201, 52], [179, 38], [224, 70], [221, 33], [195, 25], [215, 100], [207, 155]];

// Pone a Hemi solo en la página (sin estilos ni animaciones, 480 px de ancho).
async function pintar(page, svg) {
  await page.setContent(`<body style="margin:0"><div style="width:480px">${svg}</div></body>`);
}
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
async function tapados(page, svg) {
  await pintar(page, svg);
  return page.evaluate(({ ojos, mochila }) => {
    const s = document.querySelector('svg');
    const tapa = (el, x, y) => {
      const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
      return !!document.elementFromPoint(p.x, p.y)?.closest('[data-accesorio]');
    };
    const out = [];
    document.querySelectorAll('.hemi-cejas path').forEach((c) => {
      const L = c.getTotalLength();
      for (const t of [0.15, 0.5, 0.85]) {
        const q = c.getPointAtLength(L * t);
        if (tapa(c, q.x, q.y)) out.push(`ceja ${Math.round(q.x)},${Math.round(q.y)}`);
      }
    });
    for (const [x, y] of ojos) if (tapa(s, x, y)) out.push(`ojo ${x},${y}`);
    for (const [x, y] of mochila) if (tapa(s, x, y)) out.push(`mochila ${x},${y}`);
    return out;
  }, { ojos: OJOS_PUNTOS, mochila: MOCHILA });
}

const VISIBLES = ['copeteJefeGuardia'];
for (const id of VISIBLES) {
  test(`${id}: se dibuja y deja ver ojos, cejas, mochila y burbujas`, async ({ app, page }) => {
    await app.abrir();
    const casos = await page.evaluate(
      ([id, caras]) =>
        [...caras, ...(POSE_TIENDA[id] ? [{ animo: POSE_TIENDA[id].animo, pose: POSE_TIENDA[id] }] : [])].map(
          (c) => [JSON.stringify(c), hemi({ ...c, equip: [id] })],
        ),
      [id, CARAS],
    );
    for (const [cara, svg] of casos) {
      expect(svg, cara).toContain(`data-accesorio="${id}"`);
      expect(await tapados(page, svg), cara).toEqual([]);
    }
  });
}

test('el copete deja caer un mechón cuando Hemi está cansado', async ({ app, page }) => {
  await app.abrir();
  const svg = await page.evaluate(() => hemi({ animo: 'cansado', equip: ['copeteJefeGuardia'] }));
  expect(svg).toContain('data-variante="mechon"');
});
```

- [ ] **Step 2: Correrla y verla fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http`
Expected: FAIL en `copeteJefeGuardia` con `["ceja 84,63"]` (Hemi indignado). La prueba del mechón ya pasa: es una
guarda de la variante que se conserva.

- [ ] **Step 3: Agregar `PELO` y redibujar `copeteJefeGuardia`**

Capa `cabeza`, colores de `PELO`. Forma (ver `copete.webp`):
- Gorro de pelo corto pegado a la parte de arriba del cuerpo, de `enCuerpo(-165)` a `enCuerpo(-28)`.
- Delante, un mechón alto que nace a la izquierda (raya al costado, x ≈ 86), sube hasta y ≈ 4–8, se curva hacia
  atrás y termina en una punta enroscada sobre la coronilla.
- Una patilla baja por el borde derecho del cuerpo, hacia la mochila.
- Mechones con trazos `PELO.claro` y brillos.

Límites, que la prueba vigila:
- El borde de abajo, entre x 76 y 162, no baja de y ≈ 54.
- Por la derecha no pisa la burbuja de (179, 38).

Variante `mechon` (cansado o agotado): un mechón caído en el hueco entre los ojos (x 112–124), hasta y ≈ 80, sin
tocar ojos ni cejas.

- [ ] **Step 4: Correr y verla pasar; mirar el dibujo**

Run: `npx playwright test tests/peinados.spec.js --project=http`
Expected: PASS (2 pruebas).
Mirar el resultado con un script de un solo uso en el scratchpad: una captura a escala 1 de `hemi()` con el copete en
`sonriente`, `cansado`, indignado y la pose de la tienda, al lado de `copete.webp`. Ajustar hasta que se lea como
copete y no como casco.

- [ ] **Step 5: Commit**

```bash
npx prettier --write js tests
git add js/mascota.js tests/peinados.spec.js
git commit -m "Copete nuevo: mechón alto que se curva hacia atrás, sin tapar cejas ni burbujas"
```

### Task 2: Rulos nuevos

**Files:**
- Modify: `js/mascota.js` (ayudantes `nube` y `rizo` junto a `mechon`; `DIBUJO_ACC.rulosEsponjosos`)
- Modify: `tests/peinados.spec.js` (`VISIBLES`)

**Interfaces:**
- Consumes: `PELO`, `tapados` y `VISIBLES` (Tarea 1).
- Produces:
  - `nube(pts: [x, y][], bulto: number) → string`: `d` de una silueta cerrada que pasa por `pts`. Cada tramo
    es un arco que se abomba hacia afuera `bulto` veces su largo, y así sale el borde lobulado.
  - `rizo(x, y, r, giro = 1) → string`: `d` de una espiral de ~1,5 vueltas (para `trazo`). `giro` es 1 o −1.
  - Las Tareas 3 y 4 las usan.

- [ ] **Step 1: Agregar `'rulosEsponjosos'` a `VISIBLES`**

- [ ] **Step 2: Correr y verla fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g rulos`
Expected: FAIL. Hay cejas tapadas (`ceja 142,65`, `ceja 88,66`…) y `mochila 179,38` en todas las caras.

- [ ] **Step 3: Implementar `nube`, `rizo` y redibujar `rulosEsponjosos`**

Capa `cabeza`. Forma (ver `rulos.webp`):
- Una masa de crespos sobre la parte de arriba, con silueta `nube` de borde irregular: lóbulos de distinto tamaño,
  no un collar de círculos iguales.
- Va de `enCuerpo(-172)` a la derecha, hasta x ≤ 170 por encima de y 46 (la burbuja de 179, 38 queda libre).
- Por los costados baja hasta y ≈ 70, por fuera de la cara.
- El borde de delante, entre x 76 y 162, queda arriba de y ≈ 54.

Dentro:
- 22 a 30 espirales `rizo` de 3 tamaños (r 3,5 a 8), en `PELO.claro` sobre `PELO.base`, con huecos en
  `PELO.sombra`.
- Las posiciones van en una lista fija (sin `Math.random`: el dibujo debe salir igual siempre).

- [ ] **Step 4: Correr y verla pasar; mirar el dibujo**

Run: `npx playwright test tests/peinados.spec.js --project=http`
Expected: PASS (3 pruebas).
Mirar una captura a escala 1 (sonriente, indignado y la pose de baile) al lado de `rulos.webp`. Tienen que leerse
como crespos y no como galletas.

- [ ] **Step 5: Commit**

```bash
npx prettier --write js tests
git add js/mascota.js tests/peinados.spec.js
git commit -m "Rulos nuevos: masa de crespos con espirales de distinto tamaño"
```

### Task 3: Parte de atrás y melena

**Files:**
- Modify: `js/mascota.js`
  - `hemi()`: la mochila queda envuelta en `<g class="hemi-mochila">` y las partes `atras` se pintan después de
    `capa('capa')` y antes de la mochila.
  - Nuevo `DIBUJO_ACC.melenaAlViento`.
- Modify: `tests/peinados.spec.js`

**Interfaces:**
- Consumes: `PELO`, `nube` (Tarea 2); `VISIBLES` (Tarea 1).
- Produces:
  - Campo opcional `atras(c, v) → string` en una entrada de `DIBUJO_ACC`. `hemi()` lo envuelve en
    `<g data-accesorio="${id}" data-parte="atras"${v ? ` data-variante="${v}"` : ''}>`.
  - La parte de delante sigue siendo `svg(c, v)` en su capa, sin `data-parte`.
  - `.hemi-mochila` envuelve la mochila y sus burbujas.

- [ ] **Step 1: Escribir las pruebas**

Agregar `'melenaAlViento'` a `VISIBLES`, y:

```js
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
```

- [ ] **Step 2: Correr y verlas fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g melena`
Expected: FAIL. La melena no tiene dibujo: «se dibuja» falla y todo el objeto de la segunda prueba sale `false`.

- [ ] **Step 3: Implementar `atras` en `hemi()` y dibujar `melenaAlViento`**

Ver `melena.webp`.

`atras`:
- Pelo largo ondulado que cae detrás del cuerpo a los dos lados.
- Sale de arriba de la cabeza (y ≈ 30), se abre hasta x ≈ 34 y x ≈ 206 a media altura y baja hasta y ≈ 180.
- El borde de abajo y los costados terminan en 5 a 7 puntas onduladas por lado.
- Mechones interiores en `PELO.claro`.
- Solo se ve el borde por fuera del cuerpo, y pasa detrás de la mochila.

`svg` (capa `cabeza`):
- Flequillo sobre la parte de arriba, de `enCuerpo(-170)` a `enCuerpo(-15)`, con el borde de delante arriba de
  y ≈ 54 entre x 76 y 162.
- Dos mechones bajan por los bordes del cuerpo, por fuera de la cara (x < 62 a la izquierda, x > 172 a la
  derecha), hasta y ≤ 100, por encima de donde nacen los brazos.

- [ ] **Step 4: Correr y verlas pasar; mirar el dibujo**

Run: `npx playwright test tests/peinados.spec.js --project=http`
Expected: PASS (5 pruebas).
Mirar una captura a escala 1 (sonriente, indignado, con la capa y con la bata larga) al lado de `melena.webp`.

- [ ] **Step 5: Commit**

```bash
npx prettier --write js tests
git add js/mascota.js tests/peinados.spec.js
git commit -m "Melena al viento dibujada: cae detrás del cuerpo y de la mochila, flequillo delante"
```

### Task 4: Afro

**Files:**
- Modify: `js/mascota.js` (`DIBUJO_ACC.afroBolsillos`)
- Modify: `tests/peinados.spec.js`

**Interfaces:**
- Consumes: `PELO`, `nube`, `rizo` (Tarea 2); `VISIBLES` (Tarea 1).

- [ ] **Step 1: Escribir las pruebas**

Agregar `'afroBolsillos'` a `VISIBLES`, y:

```js
test('varios Hemis con peinado o mascarilla en la misma página no repiten ids', async ({ app, page }) => {
  await app.abrir();
  const ids = await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = ['copeteJefeGuardia', 'rulosEsponjosos', 'melenaAlViento', 'afroBolsillos', 'mascarillaTurno']
      .flatMap((id) => [hemi({ equip: [id] }), hemi({ equip: [id] })])
      .join('');
    return [...d.querySelectorAll('[id]')].map((e) => e.id);
  });
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});
```

- [ ] **Step 2: Correr y verla fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g "afro|ids"`
Expected: FAIL en `afroBolsillos` («se dibuja»). La de ids puede pasar ya: es una guarda (Review Focus 5).

- [ ] **Step 3: Dibujar `afroBolsillos`**

Capa `cabeza`. Forma (ver `afro.webp`):
- Una nube grande y esponjosa con silueta `nube` de muchos lóbulos.
- Arriba llega hasta y ≈ 6 (dentro del `viewBox`). A la izquierda se abre hasta x ≈ 34.
- Por los costados baja hasta la altura de los ojos (y ≈ 95), por fuera de la cara: x < 64 a la izquierda y
  x > 170 a la derecha.
- A la derecha deja libres las burbujas: por encima de y 66 no pasa de x 168, así que las burbujas quedan sobre el
  hombro del afro.
- El borde de delante, entre x 76 y 162, queda arriba de y ≈ 54, con lóbulos chicos como flequillo.

Dentro:
- 30 a 40 espirales `rizo` chicas en `PELO.claro`, de una lista fija.
- Lóbulos de sombra `PELO.sombra` en la parte de abajo.

- [ ] **Step 4: Correr y verlas pasar; mirar el dibujo**

Run: `npx playwright test tests/peinados.spec.js --project=http`
Expected: PASS (7 pruebas).
Mirar una captura a escala 1 (sonriente, indignado, enojado) al lado de `afro.webp`.

- [ ] **Step 5: Commit**

```bash
npx prettier --write js tests
git add js/mascota.js tests/peinados.spec.js
git commit -m "Afro de bolsillos dibujado: nube esponjosa que deja ver ojos, cejas y burbujas"
```

### Task 5: Mascarilla quirúrgica

**Files:**
- Modify: `js/mascota.js` (`DIBUJO_ACC.mascarillaTurno`)
- Modify: `tests/peinados.spec.js`

**Interfaces:**
- Consumes: `accesorioEn`, `VISIBLES` (Tarea 1).

- [ ] **Step 1: Escribir las pruebas**

Agregar `'mascarillaTurno'` a `VISIBLES`, y:

```js
test('la mascarilla de turno es ancha y tapa la boca', async ({ app, page }) => {
  await app.abrir();
  const svg = await page.evaluate(() => hemi({ equip: ['mascarillaTurno'] }));
  expect(svg).not.toContain('hemi-boca');
  expect(await accesorioEn(page, svg, [[72, 128], [118, 128], [164, 128], [118, 146]])).toEqual(
    Array(4).fill('mascarillaTurno'),
  );
});

// Lo que el usuario compra en espacios distintos se lleva junto; otro del mismo espacio reemplaza solo a ese.
test('se combinan: lo comprado en espacios distintos se lleva todo junto', async ({ app, page }) => {
  const juntos = [
    'rulosEsponjosos', 'lentesRatonBiblioteca', 'mascarillaTurno', 'estetoscopioArcoiris',
    'amboInterno', 'zapatillasPasarVisita', 'cafeGuardia',
  ];
  await app.abrir({ vista: 'tienda', estado: { owned: [...juntos, 'lupasCirujano'] } });
  for (const id of juntos) await page.locator(`[data-eq="${id}"]`).click();
  await page.locator('[data-eq="lupasCirujano"]').click(); // otro de ojos: cambia solo los lentes
  await app.ir('inicio');
  const puesto = (await page.locator('.hero svg.mascot').getAttribute('data-equip')).split(' ').sort();
  expect(puesto).toEqual(
    [...juntos.filter((id) => id !== 'lentesRatonBiblioteca'), 'lupasCirujano'].sort(),
  );
  await expect(page.locator('.hero svg.mascot .hemi-boca')).toHaveCount(0); // la mascarilla tapa la boca
});
```

- [ ] **Step 2: Correr y verla fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g mascarilla`
Expected: FAIL en «ancha»: los puntos (72, 128) y (164, 128) salen `''`. La de combinación es una guarda y ya
pasa: hoy la tienda ya permite llevar un objeto por espacio, todos a la vez (`alternarAccesorio`). La prueba
evita que se pierda.

- [ ] **Step 3: Redibujar `mascarillaTurno`**

Capa `cara`, con `tapaBoca: true` y `corrido: [0, 0]` (se dibuja en las coordenadas de la cara, sin el
`CORRIDO` de la capa). Ver `mascarilla.webp`.

- Rectángulo de esquinas redondeadas, de x ≈ 66 a 170 y de y ≈ 106 (justo debajo de los ojos, que terminan en
  105) a y ≈ 152. Los bordes de arriba y abajo van algo curvos.
- 3 pliegues horizontales: una línea `#7CC2EA` y una banda algo más oscura cada uno.
- Borde cosido: una línea punteada (`stroke-dasharray`) por dentro de todo el contorno.
- Tira de nariz: un trazo gris claro en el centro del borde de arriba.
- Dos tiras por lado (`cordel`, `#F8FAFC`), de las esquinas al borde del cuerpo, hacia los costados.
- Colores: `#B3E1F8` de base y `#7CC2EA` de sombra (los de ahora).

- [ ] **Step 4: Correr y verlas pasar; mirar el dibujo**

Run: `npx playwright test tests/peinados.spec.js --project=http`
Expected: PASS (10 pruebas).
Mirar una captura a escala 1 (sonriente, triste, indignado, la pose de cirujano de la tienda y con rulos) al lado de
`mascarilla.webp`.

- [ ] **Step 5: Commit**

```bash
npx prettier --write js tests
git add js/mascota.js tests/peinados.spec.js
git commit -m "Mascarilla de turno quirúrgica: ancha, con pliegues, borde cosido y tiras a los costados"
```

### Task 6: Lámina de combinaciones, documentación y verificación

**Files:**
- Modify: `tests/capturas.spec.js` (test nuevo `lámina de peinados y combinaciones`)
- Modify: `SPEC.md`, en «"Más adelante": 36»: decir que la melena y el afro ya están dibujados, aunque todavía no
  se venden.

- [ ] **Step 1: Escribir la lámina**

Mismo formato que `lámina del catálogo` (`page.setContent` con una cuadrícula de `<figure>`). Filas por peinado
(copete, rulos, melena, afro):
- solo (sonriente);
- con mascarilla, con `lentesRatonBiblioteca`, con `estetoscopio`, con `bataInterno` (etapa 2) y con `bataLarga`
  (etapa 4);
- con la `capa`;
- con un objeto en cada espacio a la vez: lentes, mascarilla, estetoscopio arcoíris, ambo, zapatillas y café;
- los 4 colores de salud (normal/feliz, hierro/euforico, palido/cansado, blanco/agotado);
- indignado;
- la pose de `POSE_TIENDA` si existe;
- a 48 px;
- sobre un recuadro `#1f3a3d` (modo oscuro).

Al final, una fila de la mascarilla sola con sonriente, triste, enojado, la pose de cirujano y salud pálida.

- [ ] **Step 2: Generar y revisar**

Run: `npx playwright test --project=capturas -g "peinados"`
Expected: PASS y `tests/capturas/peinados-lamina.png`.
Revisarla con design:design-critique. Corregir lo que se vea mal (choques con la bata, la capa o los brazos, pelo
que se pierde a 48 px o en oscuro) y volver a correr `tests/peinados.spec.js` después de cada ajuste.

- [ ] **Step 3: Verificación completa**

Run: `npm test > "$WS/npm-test.log" 2>&1; tail -5 "$WS/npm-test.log"`, con `$WS` igual a la carpeta del ledger.
Luego `npx prettier --check css js tests` y `node scripts/validar.js`.
Expected: todas las pruebas pasan (526 de antes + 10 nuevas × 2 proyectos = 546), prettier limpio y el validador
dice «Todo bien».

- [ ] **Step 4: Commit**

```bash
npx prettier --write tests
git add tests/capturas.spec.js SPEC.md
git commit -m "Lámina de peinados y combinaciones; la SPEC dice que melena y afro ya están dibujados"
```

- [ ] **Step 5: Mostrar al dueño y esperar su aprobación**

Enviar la lámina de peinados y la de la mascarilla, el resultado de `npm test` y la lista de decisiones tomadas.
No seguir con la Fase A hasta que apruebe.
