# Misiones por etapa, alarma de repaso y Mis bancos sin límite — Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Misiones y cofre distintos por etapa, una lista diaria de repaso (hasta 30) que bloquea la app con el cartel "Hora de repasar", Hemi indignado en Inicio cuando hay repasos atrasados, y Mis bancos sin límite con "Ver más".

**Architecture:** Todo en el navegador, como hoy. La lista del día (`S.repasoHoy`) se arma una vez en `ensureDaily()`; `dueList()` pasa a leerla. `route()` decide si la vista está libre y, si no, abre un `<dialog>` modal (archivo nuevo `js/vistas/alarma.js`). "Indignado" es una capa sobre el ánimo que `hemi()` aplica cuando Inicio se lo pide. Las misiones salen de una tabla por etapa en `js/reglas.js` y de `misionesDelDia()`.

**Tech Stack:** HTML, CSS y JavaScript puros (scripts clásicos), Playwright 1.63 (proyectos `http` y `file`), Prettier 3.8.

**Spec:** `docs/superpowers/specs/2026-12-09-misiones-repaso-bancos-design.md`

## Global Constraints

- Sin frameworks ni dependencias nuevas; scripts clásicos; `index.html` sigue abriéndose con doble clic (`file://`).
- Nunca pasar Prettier por `index.html`. Formato: `npx prettier --write css js tests`.
- Prueba primero (TDD). Cada prueba pasa en `http` y en `file`: `npm test`. Hoy son 415.
- `REPASO_DIAS = [1, 3, 7, 15]` no cambia. XP y monedas siguen calculándose en el navegador.
- Ajustes siempre accesible. Lo fallado hoy no entra a la lista de hoy. Lo que no entra por el tope de 30 no cuenta como atrasado.
- Todo campo guardado nuevo tiene regla de fusión en `js/fusion.js` (sincronización entre dispositivos).
- Accesibilidad: todo con teclado, botones de 44 px o más, contraste AA, y sin animaciones con `prefers-reduced-motion: reduce`.
- Textos del dueño, sin cambios: título "Hora de repasar", texto `Click en "A repasar" para continuar.`, botón "A repasar", nube "Ey ¿Por qué no estás repasando???".
- Commits en español, terminados en:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01BjybVFFRGbCJwGY1x1iK5Q
  ```
  Sin identificadores de modelo en commits ni en el PR. No fusionar el PR sin permiso explícito.

## Review Focus

1. **La nube vuelve a dibujar con el cartel abierto** (`cambioDesdeNube` llama a `route()`): no debe salir un error en consola ni un segundo cartel. Prueba en la Tarea 2.
2. **Una pregunta de la lista ya no está en el banco** (el moderador la borró): no debe bloquear la app ni contar como atrasada. Pruebas en las Tareas 1 y 2.
3. **Un examen empezado antes de medianoche y terminado después:** se termina y se ven los resultados sin cartel; el cartel sale al salir de ahí. Prueba en la Tarea 2.
4. **Celular de 360 px:** el cartel cabe con 16 px de margen y el botón mide 44 px o más. Prueba en la Tarea 2.
5. **Reducir movimiento:** ni el cartel ni los golpecitos con el pie se animan. Prueba en la Tarea 3.

---

### Task 1: Lista de repaso del día (tope 30, prioridad, falladas a mañana)

**Files:**
- Modify: `js/reglas.js:76-79` (comentario del repaso y `REPASO_TOPE`)
- Modify: `js/estado.js` (`def()`: `repasoHoy: null`)
- Modify: `js/logica.js` (`ensureDaily`, `dueList`, `record`; funciones nuevas)
- Modify: `js/fusion.js` (`FUSIONES.repasoHoy`)
- Modify: `js/vistas/repaso.js` (texto de la explicación)
- Modify: `js/vistas/ayuda.js` (sección 7 "Repaso y errores peligrosos")
- Modify: `SPEC.md` (3.2 estado guardado, 3.7 repaso)
- Test: `tests/repaso.spec.js`, `tests/cuentas.spec.js`

**Interfaces:**
- Produces:
  - `REPASO_TOPE = 30` (reglas.js).
  - `S.repasoHoy: { fecha: 'YYYY-MM-DD', ids: string[], hechas: string[], atrasado: boolean } | null`.
  - `armarRepasoHoy(): void` (logica.js), que `ensureDaily()` llama cuando `!S.repasoHoy || S.repasoHoy.fecha !== today()`.
  - `dueList(): Pregunta[]`: las de `repasoHoy.ids` que no están en `hechas`, que tienen `S.srs[id]` y siguen en el banco, en el orden de `ids`.
  - `FUSIONES.repasoHoy(b, l, r)`.

- [ ] **Step 1: Actualizar las pruebas que cambian de comportamiento y escribir las nuevas en `tests/repaso.spec.js`**

Cambios en pruebas existentes:
- `'fallar en práctica manda la pregunta al repaso de hoy…'` pasa a ser:

```js
test('fallar en práctica manda la pregunta al repaso de mañana; con Seguro, como peligrosa', async ({ app, page }) => {
  await app.abrir({ estado: neutro() });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // f03
  await app.responder({ acertar: false, seguro: true });
  expect((await app.estado()).srs.f03).toEqual({ box: 0, due: dia(1), danger: true });
  await app.ir('repaso');
  await expect(page.locator('#view .stat')).toHaveText(['0', '0', '1']);
  await app.cambiarFecha(dia(1));
  await page.reload();
  await expect(page.locator('#view .stat')).toHaveText(['1', '1', '1']);
  await expect(page.locator('#view .mission')).toContainText('Peligroso');
});
```

- `'fallar en práctica una pregunta del repaso la devuelve a hoy desde cero'` pasa a llamarse `'… a mañana desde cero'` y espera `{ box: 0, due: dia(1), danger: false }`.
- `'la vista explica los intervalos reales del repaso'` espera este texto exacto: `'Las preguntas que fallas vuelven al día siguiente. Cada vez que las aciertas aquí, vuelven a los 1, 3, 7 y 15 días. Al acertarlas 5 veces seguidas, salen del repaso. Cada día repasas hasta 30, las más importantes primero.'`

Pruebas nuevas (agrega `bancoGrande` al `require`):

```js
test('la lista del día tiene hasta 30; las demás pasan a mañana sin contar como atrasadas', async ({ app, page }) => {
  const banco = bancoGrande(35);
  const srs = Object.fromEntries(banco.map((q) => [q.id, { box: 0, due: HOY, danger: false }]));
  await app.abrir({ banco, vista: 'repaso', estado: neutro({ srs }) });
  await expect(page.locator('#view .stat').first()).toHaveText('30');
  const s = await app.estado();
  expect(s.repasoHoy).toMatchObject({ fecha: HOY, hechas: [], atrasado: false });
  expect(s.repasoHoy.ids).toHaveLength(30);
  const fuera = banco.map((q) => q.id).filter((id) => !s.repasoHoy.ids.includes(id));
  expect(fuera.map((id) => s.srs[id].due)).toEqual(Array(5).fill(dia(1)));
});

// Misma especialidad; cada tema distinto salvo Z (a3 tiene 4 parecidas falladas: z1…z4).
const pregunta = (id, tema, dificultad) => ({
  id, examen: ['ENAM'], curso: 'Pediatría', tema, dificultad,
  enunciado: `[${id}] Pregunta de prioridad ${id}, con texto suficiente para la revisión de resultados del repaso.`,
  opciones: { A: 'a', B: 'b', C: 'c', D: 'd' }, correcta: 'B', explicacion: 'x',
});
test('prioridad: peligrosas primero; luego 2 × falladas + parecidas falladas + dificultad; desempate por atraso e id', async ({ app }) => {
  const banco = [
    pregunta('a1', 'X', 'Fácil'), pregunta('a2', 'Y', 'Fácil'), pregunta('a3', 'Z', 'Media'),
    pregunta('a4', 'W', 'Muy difícil'), pregunta('a5', 'V', 'Fácil'), pregunta('a6', 'U', 'Fácil'),
    pregunta('a7', 'T', 'Fácil'), pregunta('z1', 'Z', 'Fácil'), pregunta('z2', 'Z', 'Fácil'),
    pregunta('z3', 'Z', 'Fácil'), pregunta('z4', 'Z', 'Fácil'),
  ];
  const falla = (n) => ({ n, ok: 0 });
  const vence = (due, danger = false) => ({ box: 0, due, danger });
  await app.abrir({ banco, vista: 'repaso', estado: neutro({
    ans: { a1: falla(1), a2: falla(3), a3: falla(1), a4: falla(1), a5: falla(1), a6: falla(1), a7: falla(1),
           z1: falla(1), z2: falla(1), z3: falla(1), z4: falla(1) },
    srs: { a1: vence(HOY, true), a2: vence(HOY), a3: vence(HOY), a4: vence(HOY),
           a5: vence(dia(-3)), a6: vence(dia(-1)), a7: vence(dia(-1)) },
  }) });
  // a3: 2 + 4 + 1 = 7 · a2: 6 · a4: 2 + 3 = 5 · a5, a6, a7: 2 (a5 es la más atrasada; a6 y a7, por id)
  expect((await app.estado()).repasoHoy.ids).toEqual(['a1', 'a3', 'a2', 'a4', 'a5', 'a6', 'a7']);
});

test('lo que fallas hoy no entra a la lista de hoy', async ({ app, page }) => {
  await app.abrir({ estado: neutro({
    srs: { f01: { box: 1, due: dia(1), danger: false } },
    repasoHoy: { fecha: HOY, ids: ['f01'], hechas: ['f01'], atrasado: false },
  }) });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // f03
  await app.responder({ acertar: false });
  const s = await app.estado();
  expect(s.srs.f03.due).toBe(dia(1));
  expect(s.repasoHoy.ids).toEqual(['f01']);
  await app.ir('repaso');
  await expect(page.locator('#rgo')).toBeDisabled();
});

test('responder en el repaso saca la pregunta de la lista del día, aunque la falles', async ({ app, page }) => {
  await app.abrir({ vista: 'repaso', estado: neutro({
    srs: { f01: { box: 0, due: HOY, danger: false }, f02: { box: 0, due: HOY, danger: false } },
  }) });
  await page.locator('#rgo').click();
  await app.responder({ acertar: false });
  expect((await app.estado()).repasoHoy.hechas).toHaveLength(1);
  await app.siguiente();
  await app.responder();
  await app.siguiente();
  await app.ir('repaso');
  await expect(page.locator('#rgo')).toHaveText('Nada pendiente por hoy');
});

test('atrasado: la lista de hoy trae preguntas vencidas antes de hoy', async ({ app }) => {
  await app.abrir({ vista: 'repaso', estado: neutro({
    srs: { f01: { box: 0, due: dia(-1), danger: false } },
    repasoHoy: { fecha: dia(-1), ids: ['f01'], hechas: [], atrasado: false },
  }) });
  expect((await app.estado()).repasoHoy).toEqual({ fecha: HOY, ids: ['f01'], hechas: [], atrasado: true });
});

test('día de gracia: el primer día con esta versión no hay atraso', async ({ app }) => {
  await app.abrir({ vista: 'repaso', estado: neutro({ srs: { f01: { box: 0, due: dia(-1), danger: false } } }) });
  expect((await app.estado()).repasoHoy).toEqual({ fecha: HOY, ids: ['f01'], hechas: [], atrasado: false });
});

test('una pregunta que ya no está en el banco no entra a la lista', async ({ app, page }) => {
  await app.abrir({ vista: 'repaso', estado: neutro({
    srs: { x99: { box: 0, due: dia(-2), danger: false } },
    repasoHoy: { fecha: dia(-1), ids: [], hechas: [], atrasado: false },
  }) });
  expect((await app.estado()).repasoHoy).toMatchObject({ ids: [], atrasado: false });
  await expect(page.locator('#view .stat').first()).toHaveText('0');
});
```

En `tests/cuentas.spec.js`, dentro de `'fusión de progreso entre dispositivos'` (importa `dia` si falta):

```js
test('repaso del día: con la misma fecha se unen las hechas; con otra, gana la más reciente', async ({ app, page }) => {
  await app.abrir();
  const lista = (fecha, hechas, ids = ['f01', 'f02', 'f03']) => ({ repasoHoy: { fecha, ids, hechas, atrasado: false } });
  const misma = await fusionar(page, lista(HOY, []), lista(HOY, ['f01']), lista(HOY, ['f02'], ['f02', 'f01']));
  expect(misma.repasoHoy).toEqual({ fecha: HOY, ids: ['f01', 'f02', 'f03'], hechas: ['f01', 'f02'], atrasado: false });
  const otra = await fusionar(page, {}, lista(dia(-1), ['f01']), lista(HOY, []));
  expect(otra.repasoHoy).toEqual(lista(HOY, []).repasoHoy);
});
```

- [ ] **Step 2: Correr y ver que fallan**

Run: `npx playwright test tests/repaso.spec.js tests/cuentas.spec.js --project=http`
Expected: FAIL. Las nuevas fallan porque `repasoHoy` es `undefined`; la de práctica, porque `due` es `HOY`.

- [ ] **Step 3: Implementar**

- `js/reglas.js`:
  - Agrega `const REPASO_TOPE = 30;`.
  - Corrige el comentario: una fallada vuelve **al día siguiente**, y cada día se repasan hasta `REPASO_TOPE`, por prioridad.
- `js/estado.js`: `def()` gana `repasoHoy: null`, con un comentario de una línea.
- `js/logica.js`, en `record()`:
  - Una fallada fuera del repaso queda `{ box: 0, due: addDays(t, 1), danger }`.
  - En modo repaso, si `q.id` está en `S.repasoHoy.ids` y no en `hechas`, se agrega a `hechas`.
- `js/logica.js`: `armarRepasoHoy()`, llamada desde `ensureDaily()` (marca `cambio = true`):
  1. `primera = !S.repasoHoy`.
  2. Candidatas: los ids de `S.srs` con `due <= hoy` que siguen en `allQ()`.
  3. Se ordenan con el comparador de abajo. `ids` = las primeras `REPASO_TOPE`; las demás pasan a `due = addDays(hoy, 1)`.
  4. `S.repasoHoy = { fecha: hoy, ids, hechas: [], atrasado: !primera && ids.some((id) => S.srs[id].due < hoy) }`.
- Comparador de prioridad:
  - Primero `danger` (verdadero antes que falso).
  - Luego, puntaje de mayor a menor: `2 × falladas(id) + parecidas(q) + dificultad(q)`.
    - `falladas(id) = S.ans[id] ? S.ans[id].n - S.ans[id].ok : 0`.
    - `parecidas(q)`: cuántas otras preguntas del banco con el mismo `curso` y el mismo `tema` (no vacío) tienen `falladas > 0`. Cuéntalas una sola vez con un mapa `curso|tema → cantidad`; no recorras el banco por cada pregunta.
    - `dificultad(q) = DIFICULTADES.indexOf(q.dificultad)`: Fácil 0 … Muy difícil 3. Si no la encuentra, 1.
  - Luego, `due` ascendente.
  - Por último, `id` ascendente.
- `js/fusion.js`, `FUSIONES.repasoHoy`:
  - Misma `fecha`: `{ ...l, hechas: [...new Set([...l.hechas, ...r.hechas])] }`.
  - Si no, gana la de `fecha` mayor.
  - Si un lado es `null`, gana el otro.
- `js/vistas/repaso.js`: el primer párrafo pasa a ser el texto exacto del Step 1.
- `js/vistas/ayuda.js`, sección 7: las falladas vuelven al día siguiente, y cada día se repasan hasta 30, las más importantes primero.
- `SPEC.md`:
  - 3.2: campo `repasoHoy`.
  - 3.7: falladas a mañana, lista del día, tope, prioridad, atraso y día de gracia.

- [ ] **Step 4: Correr y ver que pasan**

Run: `npx playwright test tests/repaso.spec.js tests/cuentas.spec.js tests/banqueo.spec.js --project=http --project=file`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
npx prettier --write css js tests
git add js/reglas.js js/estado.js js/logica.js js/fusion.js js/vistas/repaso.js js/vistas/ayuda.js SPEC.md tests/repaso.spec.js tests/cuentas.spec.js
git commit   # "Repaso: lista del día con tope de 30 por prioridad; las falladas vuelven mañana" + atribución
```

---

### Task 2: Cartel "Hora de repasar" y bloqueo

**Files:**
- Create: `js/vistas/alarma.js`
- Create: `img/hemi-pixel.png`: copia de `/tmp/claude-0/-home-user-app-banqueo/3e8f020b-35fd-5491-97f4-6d96a6eaa3b0/scratchpad/maqueta/hemi-pixel.png` (256 px, fondo transparente). Si ya no existe, recórtala de nuevo con PIL desde `…/images/19.webp`: relleno desde las 4 esquinas y reducción a 256 px con NEAREST.
- Modify: `index.html`, a mano y sin Prettier:
  - Fuente: `family=Nunito:wght@400;600;800;900&family=Pixelify+Sans:wght@400;700&display=swap`.
  - `<script src="js/vistas/alarma.js"></script>` antes de `js/app.js`.
- Modify: `js/app.js` (`vistaActual()`, `route()`)
- Modify: `js/vistas/cuenta.js` (cerrar el cartel al mostrar la pantalla de cuenta)
- Modify: `css/estilos.css` (cartel)
- Modify: `SPEC.md`:
  - 3.7: bloqueo y vistas libres.
  - Fase 7: la notificación del repaso con la app cerrada, que necesita la app instalable y un envío desde Supabase.
- Test: `tests/alarma.spec.js` (nuevo), `tests/repaso.spec.js`, `tests/capturas.spec.js`

**Interfaces:**
- Consumes: `dueList()` (Tarea 1).
- Produces:
  - `vistaActual(): string` (app.js): la vista del hash, o `'inicio'` si no existe en `VIEWS`. `route()` la usa.
  - En `js/vistas/alarma.js`:
    - `vistaLibre(view: string): boolean` = `view === 'repaso' || view === 'ajustes' || (view === 'banquear' && !!Q)`.
    - `actualizarAlarma(view: string): void`: abre el cartel si la vista no está libre y `dueList().length > 0`; si no, lo cierra.
    - `cerrarAlarma(): void`.
  - El diálogo `#alarma`.

- [ ] **Step 1: Escribir `tests/alarma.spec.js`**

```js
// Alarma de repaso: cartel "Hora de repasar" y bloqueo.
'use strict';
const { test, expect, HOY, dia, neutro } = require('./ayudantes');

const PENDIENTE = neutro({ srs: { f01: { box: 0, due: HOY, danger: false } } });
const irA = (page, vista) => page.evaluate((v) => (location.hash = v), '#' + vista);
const cartel = (page) => page.getByRole('alertdialog', { name: 'Hora de repasar' });

test.describe('cartel "Hora de repasar"', () => {
  test('con repaso pendiente, bloquea Inicio, Banquear, Tienda, Progreso y Cuaderno', async ({ app, page }) => {
    await app.abrir({ estado: PENDIENTE });
    for (const v of ['inicio', 'banquear', 'tienda', 'progreso', 'cuaderno']) {
      await irA(page, v);
      await expect(cartel(page)).toBeVisible();
    }
  });

  test('Repaso y Ajustes quedan libres', async ({ app, page }) => {
    await app.abrir({ vista: 'repaso', estado: PENDIENTE });
    await expect(cartel(page)).toBeHidden();
    await app.ir('ajustes');
    await expect(cartel(page)).toBeHidden();
  });

  test('título, texto, imagen, un solo botón con el foco, y "A repasar" lleva al repaso', async ({ app, page }) => {
    await app.abrir({ estado: PENDIENTE });
    const c = cartel(page);
    await expect(c).toContainText('Click en "A repasar" para continuar.');
    await expect(c.getByRole('button')).toHaveCount(1);
    await expect(c.getByRole('button', { name: 'A repasar' })).toBeFocused();
    await expect.poll(() => c.locator('img').evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
    await c.getByRole('button', { name: 'A repasar' }).click();
    await expect(page).toHaveURL(/#repaso$/);
    await expect(c).toBeHidden();
  });

  test('Escape no lo cierra, ni dos veces seguidas', async ({ app, page }) => {
    await app.abrir({ estado: PENDIENTE });
    await expect(cartel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(cartel(page)).toBeVisible();
  });

  test('al terminar la lista del día, el cartel ya no aparece', async ({ app, page }) => {
    await app.abrir({ estado: PENDIENTE });
    await cartel(page).getByRole('button', { name: 'A repasar' }).click();
    await page.locator('#rgo').click();
    await app.responder();
    await app.siguiente();
    await app.ir('inicio');
    await expect(cartel(page)).toBeHidden();
  });

  test('un banqueo empezado antes de medianoche se termina y se ven los resultados', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ srs: { f01: { box: 0, due: dia(1), danger: false } } }) });
    await app.empezar({ cantidad: 2 });
    await app.responder();
    await app.siguiente();
    await app.cambiarFecha(dia(1));
    await app.responder();
    await app.siguiente();
    await expect(page.locator('#again')).toBeVisible(); // resultados
    await expect(cartel(page)).toBeHidden();
    await irA(page, 'inicio');
    await expect(cartel(page)).toBeVisible();
  });

  test('si la nube vuelve a dibujar con el cartel abierto, no se duplica ni da error', async ({ app, page }) => {
    await app.abrir({ estado: PENDIENTE });
    await expect(cartel(page)).toBeVisible();
    await page.evaluate(() => { route(); route(); });
    await expect(page.locator('dialog#alarma')).toHaveCount(1);
    await expect(cartel(page)).toBeVisible();
  });

  test('una pregunta de la lista que ya no está en el banco no bloquea', async ({ app, page }) => {
    await app.abrir({ estado: neutro({
      srs: { x99: { box: 0, due: HOY, danger: false } },
      repasoHoy: { fecha: HOY, ids: ['x99'], hechas: [], atrasado: true },
    }) });
    await expect(page.locator('#view h1')).toBeVisible();
    await expect(cartel(page)).toBeHidden();
  });

  test('en un celular de 360 px cabe con 16 px de margen y el botón mide 44 px o más', async ({ app, page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await app.abrir({ estado: PENDIENTE });
    const caja = await cartel(page).boundingBox();
    expect(caja.x).toBeGreaterThanOrEqual(15.5);
    expect(caja.x + caja.width).toBeLessThanOrEqual(344.5);
    const boton = await cartel(page).getByRole('button').boundingBox();
    expect(boton.height).toBeGreaterThanOrEqual(44);
    expect(boton.width).toBeGreaterThanOrEqual(44);
  });
});
```

Ajustes a pruebas existentes que ahora quedarían bloqueadas:

- `tests/repaso.spec.js`, `'empezar el repaso con un banqueo a medias pide confirmación'`:
  - Siembra `f01` con `due: dia(1)` y empieza la práctica hoy.
  - Antes de `app.ir('repaso')`, agrega `await app.cambiarFecha(dia(1));`.
  - El resto queda igual. Así prueba también que `#banquear` queda libre con una sesión en curso.
- `tests/capturas.spec.js`, `ESTADO.srs`: `f03` y `f06` pasan a `due: dia(1)`, para que las capturas de cada vista no salgan con el cartel. Las capturas del cartel se agregan en la Tarea 7.

- [ ] **Step 2: Correr y ver que fallan**

Run: `npx playwright test tests/alarma.spec.js --project=http`
Expected: FAIL. No existe ningún `alertdialog` llamado "Hora de repasar".

- [ ] **Step 3: Implementar**

- **`js/vistas/alarma.js`.** El diálogo se crea una sola vez, como `abrirAyuda()`:

```html
<dialog id="alarma" class="alarma" role="alertdialog" aria-labelledby="alarma-titulo" aria-describedby="alarma-texto">
  <div class="alarma-barra" id="alarma-titulo">Hora de repasar</div>
  <div class="alarma-cuerpo">
    <img src="img/hemi-pixel.png" alt="" width="96" height="96">
    <div><p id="alarma-texto">Click en "A repasar" para continuar.</p>
      <button type="button" class="alarma-btn">A repasar</button></div>
  </div>
</dialog>
```

  - El botón hace `location.hash = '#repaso'`; el `route()` que sigue lo cierra.
  - Nada cierra el diálogo con Escape: haz `preventDefault()` en `keydown` (tecla Escape) y en `cancel`.
    - Si Chromium igual lo cierra al segundo Escape, ábrelo de nuevo en el evento `close`, con dos condiciones: que la vista no esté libre y que `document.body.classList.contains('sin-sesion')` sea falso.
  - Para abrir: `if (!d.open) d.showModal();` y después foco en el botón.
  - Sin clic afuera para cerrar y sin X.
- **`js/app.js`:**
  - `route()` usa `vistaActual()`.
  - Después de `VIEWS[view]()`, llama a `actualizarAlarma(view)`.
  - `Q = null` se sigue anulando antes, como hoy.
- **`js/vistas/cuenta.js`:** `vCuenta()` llama a `cerrarAlarma()` al empezar.
- **`css/estilos.css`** (valores de la maqueta aprobada):
  - Marco: `3px solid #0831d9`.
  - Barra: `linear-gradient(180deg,#3d95ff 0%,#0a5ee8 12%,#0453dd 50%,#0a5ee8 88%,#0848c4 100%)`, texto blanco.
  - Cuerpo: `#ece9d8`.
  - Botón: borde `1px solid #003c74`, degradado `#fff→#d6d0c5`, `min-height: 44px`, foco visible.
  - Letra `'Pixelify Sans', monospace` en la barra, el texto y el botón; imagen con `image-rendering: pixelated`.
  - Fondo: `::backdrop` oscurecido. Ancho: `width: min(420px, calc(100% - 32px))`.
  - Entrada con animación corta (`@keyframes alarma-entra`), que se anula dentro de `@media (prefers-reduced-motion: reduce)`.
- **`SPEC.md`:** según la lista de Files.

- [ ] **Step 4: Correr y ver que pasan**

Run: `npx playwright test tests/alarma.spec.js tests/repaso.spec.js tests/navegacion.spec.js --project=http --project=file`
Expected: PASS. La prueba de la imagen pasa también en `file`.

- [ ] **Step 5: Commit**

```bash
npx prettier --write css js tests
git add js/vistas/alarma.js img/hemi-pixel.png index.html js/app.js js/vistas/cuenta.js css/estilos.css SPEC.md tests/alarma.spec.js tests/repaso.spec.js tests/capturas.spec.js
git commit   # "Alarma de repaso: cartel 'Hora de repasar' que bloquea hasta terminar la lista del día" + atribución
```

---

### Task 3: Hemi indignado (capa sobre su color y su ánimo)

**Files:**
- Modify: `js/logica.js` (`indignado()`)
- Modify: `js/mascota.js` (`caraIndignada()`, ceja indignada en `ojosHemi`, parámetro `indignado` en `hemi()`)
- Modify: `js/vistas/inicio.js` (nube, mensaje combinado, `hemiAhora({ indignado })`)
- Modify: `js/vistas/alarma.js` (espera de 2 s en Inicio)
- Modify: `css/estilos.css` (nube, `hemi-zapateo`)
- Modify: `SPEC.md` 3.3 (capa indignado y tabla de los 4 casos)
- Test: `tests/alarma.spec.js`

**Interfaces:**
- Consumes: `S.repasoHoy`, `dueList()` (Tarea 1); `actualizarAlarma(view)` (Tarea 2).
- Produces:
  - `indignado(): boolean` = `!!(S.repasoHoy && S.repasoHoy.atrasado && dueList().length)`.
  - `caraIndignada(animo: string): { ojos, boca, brazos, extra? }`:
    - Siempre `brazos: 'cruzados'`, y nunca `piernas`.
    - Con `cansado`, `agotado`, `triste`, `muy_triste` y `enojado`: los `ojos`, la `boca` y el `extra` de `ANIMOS[animo]`.
    - Con cualquier otro ánimo: `{ ojos: 'entrecerrados', boca: 'recta', brazos: 'cruzados' }`, sin `extra`.
  - `hemi({ …, indignado = false })`:
    - Aplica `caraIndignada(animo)` encima de `ANIMOS[animo]`; no se usa con `pose`.
    - Dibuja la ceja indignada.
    - Agrega la clase `indignado` y `data-indignado="1"` al `<svg>`.

- [ ] **Step 1: Escribir las pruebas (nuevo `test.describe('Hemi indignado')` en `tests/alarma.spec.js`)**

```js
// Ayer (o antes) quedó la lista sin terminar. `ultima`: último día que abrió la app y cumplió su meta.
const atrasado = (ultima) => neutro({
  inicio: dia(-10), ultimaApertura: ultima, dias: { [ultima]: 20 },
  srs: { f01: { box: 0, due: ultima, danger: false } },
  repasoHoy: { fecha: ultima, ids: ['f01'], hechas: [], atrasado: false },
});
const CASOS = [
  ['ayer no terminó el repaso', dia(-1), 'normal', 'sonriente', 'Tienes repasos atrasados. ¡Ponte al día!'],
  ['1 día sin entrar', dia(-2), 'palido', 'cansado', 'Me falta oxígeno… y tus repasos se acumularon.'],
  ['2 días sin entrar', dia(-3), 'palido', 'triste', 'Te extrañé estos días… y tus repasos se acumularon.'],
  ['3 o más días sin entrar', dia(-4), 'blanco', 'muy_triste', 'Pensé que no volverías… y tus repasos se acumularon.'],
];

test.describe('Hemi indignado', () => {
  for (const [caso, ultima, salud, animo, mensaje] of CASOS)
    test(`${caso}: ${salud}, ${animo} e indignado`, async ({ app, page }) => {
      await app.abrir({ estado: atrasado(ultima) });
      const hemi = page.locator('.hero svg.mascot');
      await expect(hemi).toHaveAttribute('data-salud', salud);
      await expect(hemi).toHaveAttribute('data-animo', animo);
      await expect(hemi).toHaveAttribute('data-indignado', '1');
      await expect(hemi.locator('.hemi-ceja-indignada')).toHaveCount(1);
      await expect(page.locator('#mensaje')).toHaveText(mensaje);
      await expect(page.locator('.nube-hemi')).toHaveText('Ey ¿Por qué no estás repasando???');
    });

  test('la cara: los ánimos alegres pasan a enojo; los de cansancio, tristeza y enojo se quedan', async ({ app, page }) => {
    await app.abrir();
    const caras = await page.evaluate(() =>
      Object.fromEntries(['sonriente', 'feliz', 'euforico', 'serio', 'dormido', 'cansado', 'agotado', 'triste', 'muy_triste', 'enojado']
        .map((a) => [a, caraIndignada(a)])));
    const enojo = { ojos: 'entrecerrados', boca: 'recta', brazos: 'cruzados' };
    expect(caras).toEqual({
      sonriente: enojo, feliz: enojo, euforico: enojo, serio: enojo, dormido: enojo,
      cansado: { ojos: 'cansados', boca: 'recta', brazos: 'cruzados', extra: 'sudor' },
      agotado: { ojos: 'cansados', boca: 'triste', brazos: 'cruzados', extra: 'sudor' },
      triste: { ojos: 'tristes', boca: 'triste', brazos: 'cruzados' },
      muy_triste: { ojos: 'llorosos', boca: 'llanto', brazos: 'cruzados' },
      enojado: { ojos: 'enojados', boca: 'grito', brazos: 'cruzados', extra: 'vapor' },
    });
  });

  for (const [ultima, animo, zapatea] of [[dia(-1), 'sonriente', true], [dia(-3), 'triste', false]])
    test(`golpecitos con el pie: ${animo} ${zapatea ? 'sí' : 'no (conserva su suspiro)'}`, async ({ app, page }) => {
      await app.abrir({ estado: atrasado(ultima) });
      const anim = await page.locator('.hero svg.mascot .hemi-piernas').evaluate((g) => getComputedStyle(g).animationName);
      expect(anim === 'hemi-zapateo').toBe(zapatea);
    });

  test('primero Hemi indignado y a los 2 segundos el cartel', async ({ app, page }) => {
    await app.abrir({ estado: atrasado(dia(-1)), reloj: true });
    await expect(page.locator('.nube-hemi')).toBeVisible();
    await expect(cartel(page)).toBeHidden();
    await page.clock.runFor(2100);
    await expect(cartel(page)).toBeVisible();
  });

  test('día de gracia: sin lista de ayer no se indigna, y el cartel sale directo', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ srs: { f01: { box: 0, due: dia(-3), danger: false } } }) });
    await expect(cartel(page)).toBeVisible();
    await expect(page.locator('.hero svg.mascot')).not.toHaveAttribute('data-indignado', '1');
    await expect(page.locator('.nube-hemi')).toHaveCount(0);
  });

  test('al terminar el repaso se le pasa', async ({ app, page }) => {
    await app.abrir({ estado: atrasado(dia(-1)) });
    await cartel(page).getByRole('button', { name: 'A repasar' }).click();
    await page.locator('#rgo').click();
    await app.responder();
    await app.siguiente();
    await app.ir('inicio');
    await expect(page.locator('.hero svg.mascot')).not.toHaveAttribute('data-indignado', '1');
    await expect(cartel(page)).toBeHidden();
  });

  test('con "reducir movimiento", ni el cartel ni el pie se animan', async ({ app, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await app.abrir({ estado: atrasado(dia(-1)) });
    expect(await page.locator('.hero svg.mascot .hemi-piernas').evaluate((g) => getComputedStyle(g).animationName)).toBe('none');
    await expect(cartel(page)).toBeVisible();
    expect(await page.locator('#alarma').evaluate((d) => getComputedStyle(d).animationName)).toBe('none');
  });
});
```

- [ ] **Step 2: Correr y ver que fallan**

Run: `npx playwright test tests/alarma.spec.js -g "indignado|cara|pie|segundos|gracia|se le pasa|reducir" --project=http`
Expected: FAIL. No existen `data-indignado` ni `caraIndignada`.

- [ ] **Step 3: Implementar**

- **`js/mascota.js`:**
  - `ojosHemi(tipo, p, k, cejas)`: el 4.º parámetro, si llega, reemplaza a `C.cejas`.
  - Con `'indignada'`, dibuja dentro de `<g class="hemi-ceja-indignada">` la ceja izquierda alta y arqueada y la derecha baja e inclinada hacia el centro, como en la imagen pixelada. Reutiliza el ayudante `ceja()`.
  - `hemi()` con `indignado`:
    - `a = { ...ANIMOS[animo], ...caraIndignada(animo) }`, con `piernas` quieto y `extra` solo si lo trae `caraIndignada`.
    - Las cejas van en `'indignada'`.
    - El `<svg>` lleva la clase `indignado` y `data-indignado="1"`.
- **`css/estilos.css`:**
  - `@keyframes hemi-zapateo` sobre `.hemi-piernas`, solo con `.mascot.vivo.indignado:not([data-animo='triste'], [data-animo='muy_triste'])`. Que gane a las reglas por ánimo que ya animan `.hemi-piernas`; la regla existente de reducir movimiento lo anula.
  - `.nube-hemi`: globo de diálogo con colita hacia Hemi, contraste AA y letra de 16 px o más.
- **`js/vistas/inicio.js`:**
  - `MENSAJES_REPASO = { cansado, agotado, triste, muy_triste }`, con los textos exactos del spec (agotado: `'Estoy en anemia severa… y tus repasos se acumularon.'`). Cualquier otro ánimo usa `'Tienes repasos atrasados. ¡Ponte al día!'`.
  - Si `indignado()`, `#mensaje` usa esos textos, se pinta `<p class="nube-hemi">Ey ¿Por qué no estás repasando???</p>` junto a Hemi, y se llama a `hemiAhora({ cls: 'vivo mira', indignado: true })`.
- **`js/vistas/alarma.js`, `actualizarAlarma(view)`:**
  - Si `view === 'inicio' && indignado()`, abre el cartel con `setTimeout(…, 2000)`.
  - Guarda el temporizador y bórralo en cada llamada y en `cerrarAlarma()`.
  - En las demás vistas, el cartel abre al instante.
- **`SPEC.md` 3.3:** capa indignado, tabla de los 4 casos y mensajes.

- [ ] **Step 4: Correr y ver que pasan**

Run: `npx playwright test tests/alarma.spec.js tests/reglas.spec.js tests/tienda.spec.js --project=http --project=file`
Expected: PASS. Tienda y reglas confirman que los ánimos y las poses de siempre no cambiaron.

- [ ] **Step 5: Commit**

```bash
npx prettier --write css js tests
git add js/logica.js js/mascota.js js/vistas/inicio.js js/vistas/alarma.js css/estilos.css SPEC.md tests/alarma.spec.js
git commit   # "Hemi indignado: brazos cruzados, ceja y nube sobre su color y su ánimo" + atribución
```

---

### Task 4: Misiones y cofre por etapa

**Files:**
- Modify: `js/reglas.js:145-155`: reemplaza `MIS` y `COFRE_XP` por `MISIONES`.
- Modify: `js/logica.js`:
  - `ensureDaily`, `record`, `cerrarExamen`.
  - Funciones nuevas: `especialidadDebil`, `misionesDelDia`.
- Modify: `js/estado.js` (`migrar()`: ids viejos y campos nuevos del día)
- Modify: `js/fusion.js` (`fusionDia`)
- Modify: `js/vistas/inicio.js` (tarjetas de misiones y reclamo)
- Modify: `js/vistas/ayuda.js` (sección 4)
- Modify: `SPEC.md`:
  - 3.2: campos del día.
  - 3.8: tabla de misiones por etapa.
- Test:
  - `tests/misiones.spec.js` (nuevo).
  - `tests/reglas.spec.js`: actualiza `'las misiones dan XP…'` y `'la misión de la meta…'`.
  - `tests/cuentas.spec.js`.

**Interfaces:**
- Consumes: `S.repasoHoy.ids` (Tarea 1).
- Produces:
  - `MISIONES`: arreglo por etapa. El orden de las claves es el orden en pantalla.
  - `S.daily`, con `{ date, etapa, n, ok, run, runHoy, courses, rev, revOk, hardOk, nota30, notaSim40, debil, claimed }`.
  - `especialidadDebil(): string | null`: la de menor `ok / n` entre las de `S.course` con `n >= 20` que siguen en el banco. Empate: primero por nombre (`localeCompare(…, 'es')`).
  - `misionesDelDia(): Array<{ id, t, txt, pct, hecho, r }>`: `t` es el título, `txt` el progreso y `pct` va de 0 a 100.

`MISIONES` exacto (valores de Jorge):

```js
// Misiones diarias por etapa (Jorge, 9 de diciembre de 2026). g: meta · r: XP · ok: aciertos que pide el
// repaso · min: preguntas mínimas del examen · sim: solo simulacro · debil: incluir tu especialidad más débil.
// La meta de "meta" es el mínimo diario de la etapa (META). Cada misión da 5 XP más que en la etapa anterior.
const MISIONES = [
  { meta: { r: 40 }, aciertos: { g: 7, r: 30 }, racha: { g: 5, r: 30 }, esp: { g: 2, r: 20 }, repaso: { g: 3, ok: 0, r: 30 }, cofre: 60 },
  { meta: { r: 45 }, aciertos: { g: 16, r: 35 }, racha: { g: 7, r: 35 }, esp: { g: 3, r: 25 }, repaso: { g: 5, ok: 3, r: 35 }, cofre: 70 },
  { meta: { r: 50 }, aciertos: { g: 27, r: 40 }, racha: { g: 10, r: 40 }, esp: { g: 4, r: 30 }, repaso: { g: 8, ok: 5, r: 40 }, dificiles: { g: 5, r: 40 }, cofre: 80 },
  { meta: { r: 55 }, nota: { g: 13, min: 30, r: 45 }, racha: { g: 12, r: 45 }, esp: { g: 5, r: 35 }, repaso: { g: 10, ok: 7, r: 45 }, dificiles: { g: 8, r: 45 }, cofre: 90 },
  { meta: { r: 60 }, nota: { g: 15, min: 40, sim: true, r: 50 }, racha: { g: 15, r: 50 }, esp: { g: 5, r: 40, debil: true }, repaso: { g: 12, ok: 10, r: 50 }, dificiles: { g: 12, r: 50 }, cofre: 100 },
];
```

Títulos y progreso de cada misión (`txt` se pinta como `${txt} · +${r} XP`):

| id | `t` | `txt` | hecho |
|---|---|---|---|
| meta | `Cumple tu meta: ${META[etapa].min} preguntas` | `${min(n,g)}/${g}` | `n >= g` |
| aciertos | `Acierta ${g} preguntas` | igual | `ok >= g` |
| nota | `Saca ${g} o más en un examen de ${min}+ preguntas`; con `sim`: `… en un simulacro de ${min}+ preguntas` | `Mejor nota de hoy: ${Math.floor(v*10)/10}`, o con v = 0, `Aún sin examen de ${min}+` (`Aún sin simulacro de ${min}+`) | `v >= g` (nota exacta; v = `notaSim40` con `sim`, si no `nota30`) |
| racha | `Encadena ${g} aciertos seguidos` | `${min(run,g)}/${g}` | `run >= g` |
| esp | `Banquea ${g'} especialidades distintas`, y si hay débil: `…, incluida ${debil}` | `${min(c,g')}/${g'}`, y si hay débil: ` · ${debil}: ${sí ? 'hecha' : 'falta'}` | `c >= g'` y (sin débil o `courses` la incluye) |
| repaso | N' = 0: `Repasa tus pendientes (hoy no tienes)`; M' = 0: `Repasa ${N'} preguntas pendientes`; si no: `Repasa ${N'} pendientes y acierta ${M'}` | `${min(rev,N')}/${N'}`, y si M' > 0: ` · ${min(revOk,M')}/${M'} aciertos` | `rev >= N'` y `revOk >= M'` |
| dificiles | `Acierta ${g'} preguntas difíciles o muy difíciles` | `${min(hardOk,g')}/${g'}` | `hardOk >= g'` |

Ajustes:
- `g'` de esp = `min(g, especialidades distintas en allQ())`.
- `g'` de difíciles = `min(g, preguntas Difícil o Muy difícil en allQ())`.
- N' = `min(g, S.repasoHoy.ids.length)` y M' = `Math.ceil(N' * ok / g)`.
- `debil` = `d.debil` solo si `esp.debil`.
- `pct` es el promedio de `min(v/g, 1)` de las partes; una parte con g = 0 cuenta 1.
- La etapa es `d.etapa ?? stageOf(levelInfo(S.xp).l)`.
- El cofre da `MISIONES[etapa].cofre` y su texto es `Completa todas las misiones · +${cofre} XP`.

- [ ] **Step 1: Escribir `tests/misiones.spec.js` y actualizar las pruebas viejas**

```js
// Misiones diarias por etapa (tablas de Jorge, 9 de diciembre de 2026).
'use strict';
const { test, expect, HOY, dia, neutro, bancoGrande } = require('./ayudantes');

const xpDelNivel = (n) => { let t = 0; for (let l = 1; l < n; l++) t += Math.floor((175 * l ** 1.5) / 50 + 0.5) * 50; return t; };
const CINCO = ['Pediatría', 'Cardiología', 'Salud Pública', 'Cirugía', 'Ginecología'];
const bancoCinco = () => bancoGrande(15, 'Difícil').map((q, i) => ({ ...q, curso: CINCO[i % 5] }));
const diaCompleto = (etapa, extra = {}) => ({
  date: HOY, etapa, n: 200, ok: 200, run: 20, runHoy: 0, courses: CINCO, rev: 12, revOk: 12,
  hardOk: 12, nota30: 20, notaSim40: 20, debil: null, claimed: [], ...extra,
});
const SIN_REPASO = { fecha: HOY, ids: [], hechas: [], atrasado: false };
const mision = (page, id) => page.locator('.mission', { has: page.locator(`[data-claim="${id}"]`) });

const ETAPAS = [
  { n: 'Cachimbo', nivel: 1, xp: { meta: 40, aciertos: 30, racha: 30, esp: 20, repaso: 30 }, cofre: 60, total: 210 },
  { n: 'Externo', nivel: 4, xp: { meta: 45, aciertos: 35, racha: 35, esp: 25, repaso: 35 }, cofre: 70, total: 245 },
  { n: 'Interno', nivel: 8, xp: { meta: 50, aciertos: 40, racha: 40, esp: 30, repaso: 40, dificiles: 40 }, cofre: 80, total: 320 },
  { n: 'Residente', nivel: 13, xp: { meta: 55, nota: 45, racha: 45, esp: 35, repaso: 45, dificiles: 45 }, cofre: 90, total: 360 },
  { n: 'Especialista', nivel: 20, xp: { meta: 60, nota: 50, racha: 50, esp: 40, repaso: 50, dificiles: 50 }, cofre: 100, total: 400 },
];

for (const [i, e] of ETAPAS.entries())
  test(`${e.n}: sus misiones y el cofre dan ${e.total} XP en el día`, async ({ app, page }) => {
    const xp0 = xpDelNivel(e.nivel);
    await app.abrir({ banco: bancoCinco(), estado: neutro({ xp: xp0, daily: diaCompleto(i), repasoHoy: SIN_REPASO }) });
    const ids = Object.keys(e.xp);
    expect(await page.locator('[data-claim]').evaluateAll((b) => b.map((x) => x.dataset.claim))).toEqual([...ids, 'all']);
    for (const id of ids) {
      await expect(mision(page, id)).toContainText(`+${e.xp[id]} XP`);
      await page.locator(`[data-claim="${id}"]`).click();
      await expect(page.locator(`[data-claim="${id}"]`)).toHaveText('Hecho');
    }
    await expect(mision(page, 'all')).toContainText(`+${e.cofre} XP`);
    await page.locator('[data-claim="all"]').click();
    await expect(page.locator('[data-claim="all"]')).toHaveText('Abierto');
    expect((await app.estado()).xp - xp0).toBe(e.total);
  });

test('repaso con pocas pendientes: Externo pide 5 y acertar 3; con 3 pendientes, 3 y acertar 2', async ({ app, page }) => {
  const hoy = { box: 0, due: HOY, danger: false };
  await app.abrir({ estado: neutro({
    xp: xpDelNivel(4), daily: diaCompleto(1, { rev: 0, revOk: 0 }), srs: { f01: hoy, f02: hoy, f03: hoy },
    repasoHoy: { fecha: HOY, ids: ['f01', 'f02', 'f03'], hechas: [], atrasado: false },
  }) });
  await expect(mision(page, 'repaso')).toContainText('Repasa 3 pendientes y acierta 2');
  await expect(mision(page, 'repaso')).toContainText('0/3 · 0/2 aciertos · +35 XP');
});

test('sin pendientes de repaso, la misión de repaso se da por cumplida', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ daily: diaCompleto(0, { rev: 0, revOk: 0 }), repasoHoy: SIN_REPASO }) });
  await expect(mision(page, 'repaso')).toContainText('Repasa tus pendientes (hoy no tienes)');
  await expect(page.locator('[data-claim="repaso"]')).toBeEnabled();
});

test('si el banco tiene menos especialidades o difíciles que la meta, la meta baja', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(8), daily: diaCompleto(2, { courses: [], hardOk: 0 }), repasoHoy: SIN_REPASO }) });
  await expect(mision(page, 'esp')).toContainText('Banquea 3 especialidades distintas');
  await expect(mision(page, 'esp')).toContainText('0/3');
  await expect(mision(page, 'dificiles')).toContainText('Acierta 4 preguntas difíciles o muy difíciles');
});

test('Especialista: incluye tu especialidad más débil (menor % entre las de 20+ respondidas)', async ({ app, page }) => {
  await app.abrir({ estado: neutro({
    xp: xpDelNivel(20),
    course: { Pediatría: { n: 30, ok: 25 }, Cardiología: { n: 25, ok: 10 }, 'Salud Pública': { n: 10, ok: 1 } },
  }) });
  expect((await app.estado()).daily.debil).toBe('Cardiología');
  await expect(mision(page, 'esp')).toContainText('Banquea 3 especialidades distintas, incluida Cardiología');
  await expect(mision(page, 'esp')).toContainText('0/3 · Cardiología: falta');
});

test('sin especialidades con 20+ respondidas, no pide la más débil', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(20), course: { Pediatría: { n: 19, ok: 1 } } }) });
  expect((await app.estado()).daily.debil).toBeNull();
  await expect(mision(page, 'esp').locator('b')).toHaveText('Banquea 3 especialidades distintas');
});

test('la especialidad más débil se fija al empezar el día', async ({ app, page }) => {
  await app.abrir({ estado: neutro({
    xp: xpDelNivel(20), daily: diaCompleto(4, { courses: [], debil: 'Pediatría' }), repasoHoy: SIN_REPASO,
    course: { Pediatría: { n: 30, ok: 25 }, Cardiología: { n: 25, ok: 10 } },
  }) });
  await expect(mision(page, 'esp')).toContainText('incluida Pediatría');
});

test('si Hemi evoluciona a mitad del día, siguen las misiones de la etapa con la que empezó', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(4), daily: diaCompleto(0, { n: 0 }), repasoHoy: SIN_REPASO }) });
  await expect(mision(page, 'meta')).toContainText('Cumple tu meta: 20 preguntas');
  await expect(mision(page, 'meta')).toContainText('0/20 · +40 XP');
  await expect(page.locator('#meta .stat').nth(1)).toHaveText('40'); // la tarjeta ya muestra la meta nueva
});

test('la nota usa la nota exacta: 12,95 no llega a 13', async ({ app, page }) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(13), daily: diaCompleto(3, { nota30: 12.95 }), repasoHoy: SIN_REPASO }) });
  await expect(mision(page, 'nota')).toContainText('Saca 13 o más en un examen de 30+ preguntas');
  await expect(mision(page, 'nota')).toContainText('Mejor nota de hoy: 12.9');
  await expect(page.locator('[data-claim="nota"]')).toBeDisabled();
});

test('un examen de 30+ guarda la mejor nota del día; una práctica no cuenta como simulacro', async ({ app }) => {
  await app.abrir({ banco: bancoGrande(30), estado: neutro() });
  await app.empezar({ cantidad: 30 });
  for (let i = 0; i < 30; i++) { await app.responder(); await app.siguiente(); }
  expect((await app.estado()).daily).toMatchObject({ nota30: 20, notaSim40: 0 });
});

test('un simulacro de 40+ guarda la nota en notaSim40', async ({ app, page }) => {
  await app.abrir({ banco: bancoGrande(40), estado: neutro() });
  await app.empezar({ cantidad: 40, modo: 'simulacro' });
  for (let i = 0; i < 40; i++) await app.responder(); // en simulacro pasa sola a la siguiente
  await expect(page.locator('#again')).toBeVisible();
  expect((await app.estado()).daily).toMatchObject({ nota30: 20, notaSim40: 20 });
});

test('acertar en el repaso suma revOk; acertar difíciles suma hardOk del día', async ({ app, page }) => {
  const hoy = { box: 0, due: HOY, danger: false };
  await app.abrir({ vista: 'repaso', estado: neutro({ srs: { f01: hoy, f03: hoy } }) }); // f03 es Difícil
  await page.locator('#rgo').click();
  await app.responderVarias(2);
  expect((await app.estado()).daily).toMatchObject({ rev: 2, revOk: 2, hardOk: 1 });
});

test('las misiones reclamadas hoy con la versión anterior se respetan', async ({ app, page }) => {
  await app.abrir({ estado: neutro({
    daily: { date: HOY, n: 20, ok: 7, run: 5, courses: ['Pediatría', 'Cardiología'], rev: 3, claimed: ['m1', 'm3'] },
    repasoHoy: SIN_REPASO,
  }) });
  await expect(page.locator('[data-claim="meta"]')).toHaveText('Hecho');
  await expect(page.locator('[data-claim="racha"]')).toHaveText('Hecho');
  expect((await app.estado()).daily).toMatchObject({ etapa: 0, claimed: ['meta', 'racha'], revOk: 0, debil: null });
});
```

En `tests/reglas.spec.js`:
- Borra `'las misiones dan XP (no monedas) y el cofre se abre al tenerlas todas'`: la cubre el recorrido por etapas. Pásale a la prueba de Cachimbo un `expect(... coins).toBe(0)` para no perder el "no monedas".
- En `'la misión de la meta usa el mínimo de tu etapa'`, espera `'0/40 · +45 XP'`.

En `tests/cuentas.spec.js`:

```js
test('el día de hoy: los contadores nuevos de las misiones', async ({ app, page }) => {
  await app.abrir();
  const d = (extra) => ({ date: HOY, n: 0, ok: 0, run: 0, runHoy: 0, courses: [], rev: 0, revOk: 1, hardOk: 1, nota30: 0, notaSim40: 0, claimed: [], ...extra });
  const r = await fusionar(page,
    { daily: d({}) },
    { daily: d({ revOk: 3, hardOk: 2, nota30: 14, etapa: 1, debil: 'Pediatría' }) },
    { daily: d({ revOk: 2, hardOk: 4, nota30: 16.5, notaSim40: 15, etapa: 2, debil: 'Cardiología' }) });
  expect(r.daily).toMatchObject({ revOk: 4, hardOk: 5, nota30: 16.5, notaSim40: 15, etapa: 1, debil: 'Pediatría' });
});
```

- [ ] **Step 2: Correr y ver que fallan**

Run: `npx playwright test tests/misiones.spec.js tests/reglas.spec.js tests/cuentas.spec.js --project=http`
Expected: FAIL. No existen los botones `data-claim="meta"` y los demás.

- [ ] **Step 3: Implementar**

- `js/reglas.js`: `MISIONES` exacto, como arriba. Quita `MIS` y `COFRE_XP`.
- `js/logica.js`, `ensureDaily()`: el día nuevo nace con todos los campos de "Produces", con `etapa: stageOf(levelInfo(S.xp).l)` y `debil: especialidadDebil()`.
- `js/logica.js`, `record()`:
  - En un acierto Difícil o Muy difícil, `d.hardOk++` (además del `S.hardOk++` de siempre).
  - En un acierto en el repaso, `d.revOk++`.
- `js/logica.js`, `cerrarExamen()`: con `Q.mode` práctica o simulacro y n = preguntas del banco (sin externas):
  - Si n >= 30: `d.nota30 = Math.max(d.nota30 || 0, r.notaExacta)`.
  - Si es simulacro y n >= 40: lo mismo en `notaSim40`.
- `js/logica.js`: `especialidadDebil()` y `misionesDelDia()`, según la tabla de arriba.
- `js/estado.js`, `migrar()`: si `S.daily.date` existe y no tiene `etapa`:
  - Mapea `claimed`: m1→meta, m2→aciertos, m3→racha, m4→esp, m5→repaso; deja `all`.
  - Completa `etapa: stageOf(levelInfo(S.xp).l)`, `revOk: 0`, `hardOk: 0`, `nota30: 0`, `notaSim40: 0`, `debil: null`.
  - Devuelve `cambio = true`.
- `js/fusion.js`, `fusionDia`:
  - `revOk` y `hardOk` con `suma3`.
  - `nota30` y `notaSim40` con `Math.max(num(l…), num(r…))`.
  - `etapa` y `debil` quedan los locales, que ya vienen en `...l`.
- `js/vistas/inicio.js`:
  - Pinta `misionesDelDia()` (barra con `pct`; `${txt} · +${r} XP`).
  - El cofre usa `MISIONES[etapa].cofre`.
  - El reclamo solo da XP si la misión existe y `hecho` (o si todas están reclamadas, para `all`).
- `js/vistas/ayuda.js`, sección 4: las misiones crecen con la etapa; el cofre da de +60 XP (Cachimbo) a +100 XP (Especialista).
- `SPEC.md`:
  - 3.2: campos del día.
  - 3.8: la tabla de Jorge, las reglas (todo suma en el día, la etapa fija al empezar, pocas pendientes, la más débil) y los totales 210/245/320/360/400.

- [ ] **Step 4: Correr y ver que pasan**

Run: `npx playwright test tests/misiones.spec.js tests/reglas.spec.js tests/cuentas.spec.js tests/repaso.spec.js --project=http --project=file`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
npx prettier --write css js tests
git add js/reglas.js js/logica.js js/estado.js js/fusion.js js/vistas/inicio.js js/vistas/ayuda.js SPEC.md tests/misiones.spec.js tests/reglas.spec.js tests/cuentas.spec.js
git commit   # "Misiones por etapa con los valores de Jorge (210 a 400 XP al día)" + atribución
```

---

### Task 5: Mis bancos sin límite y "Ver más"

**Files:**
- Modify: `js/reglas.js:74` (borra `BANCOS_GUARDADOS` y su uso)
- Modify: `js/logica.js` (`guardarBanco`: sin el `slice`)
- Modify: `js/vistas/banquear.js:94-129` (`misBancosHtml(cuantos)`, botón "Ver más", volver a enlazar "Repetir banco")
- Modify: `SPEC.md` 3.6
- Test: `tests/banqueo.spec.js`

**Interfaces:**
- Produces: `misBancosHtml(cuantos = 10): string`. El botón es `<button class="btn alt" id="bancos-mas">Ver más</button>` y solo aparece si quedan más.

- [ ] **Step 1: Escribir las pruebas (dentro del `describe` de Mis bancos en `tests/banqueo.spec.js`)**

```js
const guardado = (k, repetible = false) => ({
  id: `b${k}`, ts: AHORA - k * 1000 - (repetible ? 6 * 864e5 : 0), fecha: HOY, ids: ['f01'],
  modo: 'practica', nota: 20, total: 1, cursos: ['Pediatría'], veces: 1,
});

test('Mis bancos guarda todos los exámenes (ya no hay límite de 50)', async ({ app }) => {
  await app.abrir({ estado: neutro({ bancos: Array.from({ length: 60 }, (_, k) => guardado(k + 1)) }) });
  await app.empezar({ cantidad: 1 });
  await app.responder();
  await app.siguiente();
  expect((await app.estado()).bancos).toHaveLength(61);
});

test('Mis bancos muestra 10 y "Ver más" agrega 10 cada vez; "Repetir banco" sigue funcionando', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear', estado: neutro({ bancos: Array.from({ length: 25 }, (_, k) => guardado(k + 1, true)) }) });
  const bancos = page.locator('#bancos .banco');
  await expect(bancos).toHaveCount(10);
  await page.getByRole('button', { name: 'Ver más' }).click();
  await expect(bancos).toHaveCount(20);
  await page.getByRole('button', { name: 'Ver más' }).click();
  await expect(bancos).toHaveCount(25);
  await expect(page.getByRole('button', { name: 'Ver más' })).toHaveCount(0);
  await page.locator('[data-repetir="b25"]').click();
  await expect(page.locator('.q')).toBeVisible();
});
```

- [ ] **Step 2: Correr y ver que fallan**

Run: `npx playwright test tests/banqueo.spec.js -g "Mis bancos" --project=http`
Expected: FAIL: se guardan 50, y no existe "Ver más".

- [ ] **Step 3: Implementar**

- Borra `BANCOS_GUARDADOS` y el `slice` de `guardarBanco`.
- En `vBanquear`, una función local pinta `#bancos` con `misBancosHtml(n)`, enlaza `[data-repetir]` y `#bancos-mas` (que suma 10 a `n` y vuelve a pintar), y se llama con 10 al entrar.
- `SPEC.md` 3.6: sin límite; se ven 10 y "Ver más" muestra 10 más.

- [ ] **Step 4: Correr y ver que pasan**

Run: `npx playwright test tests/banqueo.spec.js --project=http --project=file`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
npx prettier --write css js tests
git add js/reglas.js js/logica.js js/vistas/banquear.js SPEC.md tests/banqueo.spec.js
git commit   # "Mis bancos: se guardan todos y 'Ver más' muestra de 10 en 10" + atribución
```

---

### Task 6: Validador: temas escritos de varias formas

**Files:**
- Modify: `scripts/validar.js`: un mapa `curso|tema` normalizado junto al de `cursos`, con su aviso junto al de cursos (cerca de la línea 161).
- Test: `tests/validar.spec.js`

- [ ] **Step 1: Escribir la prueba**

```js
test('aviso: el mismo tema escrito de varias formas dentro de una especialidad', () => {
  const { errores, avisos } = validar([
    buena({ tema: 'Asma' }),
    buena({ id: 'p2', enunciado: '¿Otra?', tema: 'asma' }),
    buena({ id: 'p3', enunciado: '¿Tercera?', curso: 'Cardiología', tema: 'ASMA' }),
  ]);
  expect(errores).toEqual([]);
  expect(avisos).toEqual([
    'En Pediatría, el mismo tema está escrito de varias formas: "Asma" (1), "asma" (1). Usa siempre la misma para que el repaso reconozca las preguntas parecidas.',
  ]);
});
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx playwright test tests/validar.spec.js --project=http`
Expected: FAIL (`avisos` vacío).

- [ ] **Step 3: Implementar**

- Agrupa por `normalizar(curso) + '|' + normalizar(tema)`, solo con `tema` de texto no vacío.
- El curso del mensaje es la primera forma escrita de ese curso.
- El formato de las formas es el mismo del aviso de cursos.

- [ ] **Step 4: Correr y ver que pasa; revisar el banco real**

Run: `npx playwright test tests/validar.spec.js tests/banco-real.spec.js --project=http && npm run validar`
Expected: PASS, y el banco real sin avisos nuevos de temas (hoy no los tiene).

- [ ] **Step 5: Commit**

```bash
npx prettier --write tests
git add scripts/validar.js tests/validar.spec.js
git commit   # "Validador: avisa cuando un tema está escrito de varias formas" + atribución
```

---

### Task 7: Revisión de diseño, capturas, verificación y PR

**Files:**
- Modify: `tests/capturas.spec.js`: prueba nueva con las capturas `alarma-360`, `alarma-1280` y `indignado-<caso>`, una por cada caso de la Tarea 3.
- Modify: lo que pidan las revisiones (textos, CSS) y sus pruebas.

- [ ] **Step 1: Capturas.** Agrega la prueba (los estados de `atrasado()` de la Tarea 3, con `page.setViewportSize`) y corre `npm run capturas`. Expected: PNG nuevos en `tests/capturas/`.
- [ ] **Step 2: Textos con `design:ux-copy`.**
  - Revisa los mensajes de Inicio, los títulos y el progreso de las misiones, la explicación de Repaso, "Ver más", la guía "?" y el aviso del validador.
  - No cambies los textos del dueño (Global Constraints).
  - Si cambia un texto, actualiza su prueba en el mismo commit.
- [ ] **Step 3: `design:design-critique` y `design:accessibility-review`.**
  - Úsalos sobre las capturas del cartel y de Inicio indignado: contraste, tamaño de la letra y de los botones, teclado, lector de pantalla.
  - Corrige lo importante con su prueba.
  - Si se repiten valores (colores del cartel o de la nube), pasa por `design:design-system` para llevarlos a variables.
- [ ] **Step 4: Verificación completa** (superpowers:verification-before-completion)

Run: `npm test && npx prettier --check css js tests && npm run validar`
Expected: todas las pruebas pasan (las 415 de antes más las nuevas, en `http` y `file`), Prettier sin cambios y el validador sin errores. Muestra el resumen al dueño.

- [ ] **Step 5: Revisión de código**
  - Primero superpowers:requesting-code-review sobre la rama completa.
  - Después `/ponytail-review`.
  - Corrige lo confirmado, vuelve a correr el Step 4 y haz commit.
- [ ] **Step 6: Push y PR en borrador**

```bash
git -c push.negotiate=true push -u origin misiones-repaso-bancos
```

Abre el PR en borrador con `gh api` (`-F draft=true`): título "Misiones por etapa, alarma de repaso y Mis bancos sin límite", cuerpo con el resumen, las pruebas y las capturas, y al final las líneas de atribución del PR. No lo fusiones.
