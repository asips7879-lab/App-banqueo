# Peinados con el dibujo de las referencias — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Copete, rulos, afro y melena usan el pelo recortado de `docs/hemi/referencias/*.webp`, ajustado a la cabeza de Hemi como en la prueba aprobada del copete.

**Architecture:** Un programa de desarrollo (`docs/hemi/recorte/`) recorta y ajusta cada peinado y escribe un WebP en `img/peinados/`. `js/mascota.js` los pone con `<image href>` en la capa `cabeza` (y `atras` para la melena). Las pruebas de visibilidad pasan de `elementFromPoint` a comparar píxeles.

**Tech Stack:** HTML/CSS/JS clásicos (app); Playwright (pruebas y medidas); Python 3 + numpy + OpenCV solo en `docs/hemi/recorte/`.

**Spec:** `docs/superpowers/specs/2026-12-11-peinados-de-referencia-design.md`

## Global Constraints

- La app no gana dependencias ni frameworks; `index.html` sigue abriéndose con doble clic (proyecto `file`).
- Python + OpenCV solo en `docs/hemi/recorte/`; ni la app ni las pruebas lo usan.
- El pelo no tapa ojos ni cejas en ninguna cara (incluido indignado), ni burbujas, ni la mano que saluda. Nada tapa la mochila ni cambia el color del cuerpo.
- No cambian ids, precios ni partidas guardadas.
- Sobre las cejas (x 78–160) el borde de abajo del pelo no baja de y = 52,5; nunca a menos de 1,5 de una ceja.
- Prettier solo con `npx prettier --write css js tests` (nunca sobre `index.html`).
- Cada commit termina con:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01BjybVFFRGbCJwGY1x1iK5Q
  ```
- Rama `logros-legendarios`. No se une nada a `main` ni a otras ramas.

## Review Focus

1. **Animaciones de la cabeza** (`hemi-gorro`, `hemi-gorro-salto` sube hasta 4 px y gira 4°, `dormido`, `anim-rock`): hoy `.hemi-cabeza` rebota aparte del cuerpo y el pelo se despegaría (hasta ~8 unidades a la izquierda al saltar). Esperado: los peinados de imagen se mueven con el cuerpo → prueba en la Tarea 2.
2. **Cejas que suben** (`hemi-cejas`, −3 px): con el pelo en ≤ 52,5 y las cejas en ≥ 59,5 queda margen. Esperado: nunca se tocan. Lo cubre la medida de cejas de la Tarea 2 (margen 1,5 más el TOPE).
3. **Imagen que tarda o no carga** (tienda con muchos Hemis, abrir con doble clic): esperado, nada salta de lugar y la imagen carga en http y file → prueba en la Tarea 2 (ancho y alto fijos, carga en ambos proyectos).
4. **Salud pálida o grave**: el recorte deja una franja rojiza en el borde del pelo, que se notaría sobre un cuerpo pálido. Esperado: el borde es oscuro → paso de la Tarea 2 y revisión en la lámina (4 colores de salud).
5. **Mechón caído del copete** (cansado/agotado) encima de la imagen: esperado, que siga pegado al flequillo → revisión en la lámina de la Tarea 2.

---

### Task 1: Pruebas de visibilidad por píxeles

**Files:**
- Modify: `tests/peinados.spec.js` (reemplaza `tapados` en la prueba de `VISIBLES`)

**Interfaces:**
- Produces (locales del archivo de pruebas):
  - `tapadosPx(page, con: string, sin: string) -> Promise<string[]>`: pinta los dos SVG (480 px de ancho, sin CSS), espera a que carguen todas sus `<image>`, captura cada uno con Playwright, lee los píxeles en el navegador (canvas desde el PNG en base64) y devuelve las etiquetas de los puntos donde difieren (máx. diferencia por canal > 48): `ceja x,y` (puntos 0.15 / 0.5 / 0.85 de cada `.hemi-cejas path` de `sin`), `ojo x,y` (`OJOS_PUNTOS`), `mochila x,y` (`MOCHILA`).
  - `huecosBajoElPelo(page, svg: string) -> Promise<number[]>`: columnas x (64…170, de 1 en 1) donde hay pelo (no blanco) 4 unidades encima del contorno del cuerpo y algún píxel blanco (los 3 canales > 235) entre ahí y `contorno − 1,5`. El contorno se mide en la página con `CUERPO_D` y `getPointAtLength`. Hemi va sobre fondo blanco.

- [ ] **Step 1: Escribir las pruebas que fallan**

```js
test('el detector de píxeles ve pelo encima de una ceja (dibujo o imagen)', async ({ app, page }) => {
  await app.abrir();
  const sin = await page.evaluate(() => hemi({ animo: 'sonriente' }));
  const tapa = (pieza) => sin.replace('</svg>', `<g data-accesorio="prueba">${pieza}</g></svg>`);
  expect(await tapadosPx(page, sin, sin)).toEqual([]);
  for (const pieza of [
    '<rect x="78" y="52" width="32" height="18" fill="#47362F"/>',
    '<image href="img/hemi-pixel.png" x="78" y="52" width="32" height="18" preserveAspectRatio="none"/>',
  ])
    expect((await tapadosPx(page, tapa(pieza), sin)).some((t) => t.startsWith('ceja')), pieza).toBe(true);
});

test('el detector de huecos ve blanco entre el pelo y la cabeza', async ({ app, page }) => {
  await app.abrir();
  const svg = await page.evaluate(() =>
    // pelo que flota: llega hasta y 37,5 y la cabeza empieza en ~40 (x 90–130)
    hemi({ animo: 'sonriente' }).replace('</svg>', '<rect x="90" y="30" width="40" height="7.5" fill="#47362F"/></svg>'),
  );
  const x = await huecosBajoElPelo(page, svg);
  expect(x).toContain(110);
  expect(x).not.toContain(70);
});
```

- [ ] **Step 2: Correrlas y verlas fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g "detector"`
Expected: FAIL con `tapadosPx is not defined` y `huecosBajoElPelo is not defined`.

- [ ] **Step 3: Implementar `tapadosPx` y `huecosBajoElPelo`** en `tests/peinados.spec.js`, y cambiar la prueba de `VISIBLES` para comparar `hemi({...caso, equip: [id]})` contra `hemi(caso)` (la misma cara y pose, sin el accesorio) con `tapadosPx`. La prueba de la mano que saluda y `accesorioEn` quedan igual: el guante va delante (`delante: true`) y una `<image>` solo puede hacer más estricto `elementFromPoint`.

- [ ] **Step 4: Correr las pruebas de peinados**

Run: `npx playwright test tests/peinados.spec.js --project=http --project=file`
Expected: todo pasa (las 26 de antes, más 4 nuevas = 30). Si el dibujo con código actual da una diferencia legítima (p. ej., sombra de la mascarilla), se anota como Ruling con el punto y la causa.

- [ ] **Step 5: Commit**

```bash
npx prettier --write tests/peinados.spec.js
git add tests/peinados.spec.js
git commit -m "Pruebas de peinados: comparan píxeles (sirven también para imágenes)"
```

---

### Task 2: Programa de recorte y copete con el dibujo de la referencia

**Files:**
- Create: `docs/hemi/recorte/README.md`, `docs/hemi/recorte/requirements.txt`, `docs/hemi/recorte/medidas.js`, `docs/hemi/recorte/medidas.json`, `docs/hemi/recorte/recortar.py`, `img/peinados/copete.webp`
- Modify: `js/mascota.js` (`copeteJefeGuardia`, construcción de `.hemi-cabeza` ~línea 3129), `css/estilos.css` (regla `.hemi-pelo`), `tests/peinados.spec.js`, `tests/capturas.spec.js` (esperar imágenes antes de la foto)

**Interfaces:**
- Consumes: `tapadosPx`, `huecosBajoElPelo` (Tarea 1).
- Produces:
  - `docs/hemi/recorte/medidas.js` (Node + Playwright, abre `index.html`): escribe `medidas.json` = `{ borde: {x: y}, cejas: {x: y}, burbujas: [[x, y, r], …] }`. `borde`: lo más alto de `CUERPO_D` por columna. `cejas`: lo más alto de las cejas en todas las caras (`ANIMOS` × con y sin indignado). `burbujas`: de la mochila.
  - `docs/hemi/recorte/recortar.py <peinado>` (`copete` | `rulos` | `afro` | `melena`): escribe `img/peinados/<archivo>.webp` e imprime la fila `<archivo>: [x, y, ancho, alto],` para `PEINADOS_IMG`. Tiene una tabla de configuración por peinado: umbrales de color y elipse del cuerpo de la referencia (la del copete es (718.4, 312.3) rx 205,9, ry 220,3; las otras se miden igual y se verifican con un calco encima).
  - `js/mascota.js`:
    - `const PEINADOS_IMG = { copete: [x, y, w, h] }`;
    - `const peloImg = (archivo) => '<image href="img/peinados/ARCHIVO.webp" x y width height preserveAspectRatio="none"/>'`;
    - en `DIBUJO_ACC`, la marca `pelo: true`.
  - `hemi()` añade la clase `hemi-pelo` al grupo `.hemi-cabeza` cuando lo puesto en `cabeza` tiene `pelo: true`.
  - CSS: `.mascot.vivo .hemi-cabeza.hemi-pelo { animation: none; }`, que gana a las 4 reglas que animan `.hemi-cabeza`.

- [ ] **Step 1: Escribir las pruebas que fallan** (en `tests/peinados.spec.js`)

```js
// Peinados que usan el dibujo de su referencia: imágenes que deben estar y cargar. Las Tareas 3 y 4 agregan filas.
const DE_IMAGEN = [['copeteJefeGuardia', ['copete']]];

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
    expect(r.every((i) => i.medida && i.carga), id).toBe(true);
  }
});

test('el pelo está pegado a la cabeza: sin blanco entre pelo y cabeza', async ({ app, page }) => {
  await app.abrir();
  for (const [id] of DE_IMAGEN)
    for (const animo of ['sonriente', 'cansado', 'saltando'])
      expect(await huecosBajoElPelo(page, await page.evaluate((o) => hemi(o), { animo, equip: [id] })), `${id} ${animo}`).toEqual([]);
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
```

- [ ] **Step 2: Correrlas y verlas fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g "referencia|pegado|rebota"`
Expected: FAIL. `href` vacío para el copete (todavía es dibujo con código) y `animationName` `hemi-gorro-salto` en vez de `none`. La de huecos puede pasar con el dibujo actual (su detector ya se probó en la Tarea 1).

- [ ] **Step 3: Crear el programa de recorte** en `docs/hemi/recorte/`, a partir de la prueba aprobada:
  - `recorte.py`, `ajuste3.py` y `limites.js` están en el scratchpad de la sesión, en `f0/trazar/` y `f0/`.
  - Se juntan en `recortar.py` (recorte, ajuste por columnas y sello) y `medidas.js`.
  - Cambios respecto de la prueba:
    1. Alfa a 0 dentro de cada burbuja + 2 unidades.
    2. Píxeles rojizos (r − g > 60) a menos de 2 px del borde del alfa → color de la línea (#2A1A1A).
    3. WebP de calidad 90 a ~3 px por unidad.
  - `requirements.txt`: `numpy==2.5.5` y `opencv-python-headless==5.1.0.95`.
  - El README explica:
    - para qué sirve y que la app no lo usa;
    - cómo crear el entorno de Python fuera del repo y correr `node docs/hemi/recorte/medidas.js` y `python -I docs/hemi/recorte/recortar.py copete`;
    - cuándo rehacer `medidas.json`: si cambian el contorno, las cejas o las burbujas.

- [ ] **Step 4: Generar el copete y compararlo con la prueba aprobada**

Run: `node docs/hemi/recorte/medidas.js && <venv>/bin/python -I docs/hemi/recorte/recortar.py copete`
Expected: imprime `copete: [59.05, …],` con x, y y ancho a menos de 0,5 de `f0/trazar/copete-aj.json`. `img/peinados/copete.webp` pesa < 20 KB. Un acercamiento de los dos puntos que marcó el dueño (`VB="52 30 50 35"` y `VB="130 25 50 35"`) se ve como el "Ahora" de `antes-ahora.png`.

- [ ] **Step 5: Implementar en la app**
  - `PEINADOS_IMG`, `peloImg` y `pelo: true` en `copeteJefeGuardia`.
  - `svg: (c, v) => peloImg('copete') + (v === 'mechon' ? <el mechón actual> : '')`.
  - La clase `hemi-pelo` en `hemi()` y la regla CSS.
  - En `tests/capturas.spec.js` (lámina de peinados), esperar a que carguen las `<image>` antes de `foto`.

- [ ] **Step 6: Correr las pruebas**

Run: `npx playwright test tests/peinados.spec.js --project=http --project=file`, luego `npm test > $WS/t2.log; tail -5 $WS/t2.log`
Expected: todo pasa. 554 + 4 de la Tarea 1 + 6 de esta tarea = 564.

- [ ] **Step 7: Mirar la lámina**

Run: `npx playwright test tests/capturas.spec.js --project=capturas -g "peinados"`
Expected: 1 passed. En `tests/capturas/peinados-lamina.png`:
- el copete se ve como la prueba aprobada en las 4 saludes, a 48 px y en oscuro;
- sin franja roja en el borde;
- el mechón caído pegado al flequillo.

- [ ] **Step 8: Commit**

```bash
npx prettier --write js/mascota.js css/estilos.css tests/peinados.spec.js tests/capturas.spec.js
git add docs/hemi/recorte img/peinados/copete.webp js/mascota.js css/estilos.css tests/peinados.spec.js tests/capturas.spec.js
git commit -m "Copete con el dibujo de la referencia; programa de recorte en docs/hemi/recorte"
```

---

### Task 3: Melena (con revisión del dueño)

**Files:**
- Modify: `docs/hemi/recorte/recortar.py` (configuración `melena`), `js/mascota.js` (`melenaAlViento`), `tests/peinados.spec.js` (fila en `DE_IMAGEN`)
- Create: `img/peinados/melena.webp`, `img/peinados/melena-atras.webp`

**Interfaces:**
- Consumes: `recortar.py`, `PEINADOS_IMG`, `peloImg`, `pelo: true` (Tarea 2).
- Produces: filas `melena` y `melena-atras` en `PEINADOS_IMG`.

- [ ] **Step 1: Agregar la fila a la prueba** — `['melenaAlViento', ['melena', 'melena-atras']]` en `DE_IMAGEN`.

- [ ] **Step 2: Verla fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g "referencia|rebota"`
Expected: FAIL en `melenaAlViento` (sin imágenes, y su cabeza rebota).

- [ ] **Step 3: Recortar la melena** con `recortar.py melena`:
  - **División:** delante va solo el pelo que pisa la cara, dentro del contorno del cuerpo de Hemi y con y < 75; todo lo demás va a `melena-atras`.
  - **Huecos:** donde en la referencia el brazo, las piernas, la mochila o las burbujas tapan el pelo, se rellena el alfa (cierre morfológico solo dentro de esas zonas) y el color (`cv2.inpaint`).
  - **Ajuste:** la parte de delante usa el mismo ajuste de cejas; la de atrás no necesita ajuste a la cabeza.

- [ ] **Step 4: Implementar** — `melenaAlViento`:
  - `pelo: true`;
  - `atras: () => peloImg('melena-atras')`;
  - `svg: () => peloImg('melena')`.

- [ ] **Step 5: Correr las pruebas**

Run: `npx playwright test tests/peinados.spec.js --project=http --project=file`
Expected: todo pasa, incluida «la melena cae detrás del cuerpo y de la mochila, con el flequillo delante».

- [ ] **Step 6: Commit**

```bash
npx prettier --write js/mascota.js tests/peinados.spec.js
git add docs/hemi/recorte img/peinados js/mascota.js tests/peinados.spec.js
git commit -m "Melena con el dibujo de la referencia"
```

- [ ] **Step 7: PARADA — revisión del dueño.**
  - Correr la lámina (`-g "peinados"`).
  - Enviar al dueño la fila de la melena junto a `melena.webp` y preguntar si la aprueba.
  - Ajustar y repetir hasta su sí; cada ajuste es un commit.
  - No empezar la Tarea 4 sin su sí.

---

### Task 4: Rulos y afro

**Files:**
- Modify: `docs/hemi/recorte/recortar.py` (configuraciones `rulos` y `afro`), `js/mascota.js` (`rulosEsponjosos`, `afroBolsillos`), `tests/peinados.spec.js`
- Create: `img/peinados/rulos.webp`, `img/peinados/afro.webp`

**Interfaces:**
- Consumes: lo de la Tarea 2.
- Produces: filas `rulos` y `afro` en `PEINADOS_IMG`.

- [ ] **Step 1: Agregar las filas** `['rulosEsponjosos', ['rulos']]` y `['afroBolsillos', ['afro']]` a `DE_IMAGEN`.

- [ ] **Step 2: Verlas fallar**

Run: `npx playwright test tests/peinados.spec.js --project=http -g "referencia|rebota"`
Expected: FAIL en `rulosEsponjosos` y `afroBolsillos`.

- [ ] **Step 3: Recortar** con `recortar.py rulos` y `recortar.py afro`. El afro baja por los costados hasta los ojos, por fuera de la cara, como en la referencia. El alfa queda en 0 dentro de las burbujas.

- [ ] **Step 4: Implementar** — `pelo: true` y `svg: () => peloImg('rulos')` / `peloImg('afro')`.

- [ ] **Step 5: Correr las pruebas**

Run: `npx playwright test tests/peinados.spec.js --project=http --project=file`
Expected: todo pasa.

- [ ] **Step 6: Commit**

```bash
npx prettier --write js/mascota.js tests/peinados.spec.js
git add docs/hemi/recorte img/peinados js/mascota.js tests/peinados.spec.js
git commit -m "Rulos y afro con el dibujo de la referencia"
```

---

### Task 5: Limpieza, documentación y cierre

**Files:**
- Modify: `js/mascota.js` (borrar el dibujo con código de los 4 peinados y los ayudantes que queden sin uso), `README.md` (una línea sobre `img/peinados` y `docs/hemi/recorte`), `docs/superpowers/specs/2026-12-11-peinados-de-referencia-design.md` (solo si algo se decidió distinto)

- [ ] **Step 1: Borrar el código muerto.**
  - Se borra el cuerpo viejo de `svg`/`atras` de los 4 peinados, salvo el mechón del copete.
  - Después, para cada ayudante (`nubeRizada`, `zigzagPelo`, `rizo`, `arco`, `conVolumen`, `curvaSuave`, `formaAhusada` y las claves de `PELO`): `grep -c` en `js/`; se borra el que ya solo aparezca en su definición.
  - Se actualizan los comentarios de los 4 peinados: ahora son imágenes recortadas de `docs/hemi/referencias/`.

- [ ] **Step 2: Verificación completa**

Run: `npm test > $WS/t5.log; tail -5 $WS/t5.log`, luego `npx prettier --check css js tests`, `node scripts/validar.js` y `npx playwright test --project=capturas`
Expected:
- 564 passed;
- Prettier limpio;
- "Todo bien";
- capturas pasan;
- `peinados-lamina.png` muestra los 4 peinados como las referencias, sin tapar ojos, cejas, burbujas ni la mano.

- [ ] **Step 3: Commit y push**

```bash
npx prettier --write js/mascota.js
git add js/mascota.js README.md docs
git commit -m "Peinados: fuera el dibujo con código que ya no se usa"
git push -u origin logros-legendarios
```
