# Tiempo a gusto en el simulacro, «EsSalud» y el Cuaderno en Repaso: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** En Simulacro el estudiante elige el tiempo total (horas y minutos; si no, 70 s por pregunta), el
examen «Preinternado» pasa a llamarse «EsSalud» y el Cuaderno de errores se mueve de Ajustes a Repaso.

**Architecture:** Todo en los scripts clásicos que ya existen. El tiempo se lee en `js/vistas/banquear.js`
(`tiempoElegido`), viaja a `startQuiz(..., { segundos })` y queda en `Q.segundos` y en el banco guardado
(`b.segundos`). «EsSalud» es un cambio de nombre en datos, filtro y validador, más una migración en
`migrar()`. El cuaderno solo cambia de página: la tarjeta y su lógica pasan de `ajustes.js` a `repaso.js`.

**Tech Stack:** HTML, CSS y JavaScript puros; Playwright (proyectos `http` y `file`); Prettier.

**Spec:** `docs/superpowers/specs/2026-12-21-tiempo-essalud-cuaderno-design.md`

## Global Constraints

- Sin frameworks ni dependencias nuevas; `index.html` sigue abriéndose con doble clic (file://).
- Prettier solo sobre `css js tests` o archivos sueltos; **nunca** sobre `index.html`.
- Las partidas viejas deben cargar: `segundos` es opcional y los bancos sin él usan `SIM_SEGUNDOS` × preguntas.
- `SIM_SEGUNDOS` sigue en **70**. La Práctica no tiene reloj.
- Horas de **0 a 9**, minutos de **0 a 59**, enteros. Vacío o 0 y 0 = sin tiempo elegido.
- XP y monedas **no** dependen del tiempo elegido.
- El nombre es «EsSalud» (así, con S mayúscula en medio).
- Rama `logros-legendarios`; push solo ahí, sin PR ni merge.
- Pie de cada commit:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_01BjybVFFRGbCJwGY1x1iK5Q`

## Review Focus

1. Tiempo corto con muchas preguntas (1 min para 500): el «≈ por pregunta» nunca debe quedar vacío ni en 0 s
   (se usa `Math.max(1, …)`). Prueba en la Tarea 2.
2. Escribir un tiempo y volver a Práctica: no debe aparecer cronómetro. Prueba en la Tarea 2.
3. Repetir un simulacro viejo sin `segundos`: 70 s × las preguntas que quedan. Prueba en la Tarea 2.
4. El cronómetro en el límite de 1 hora: 3599 s → «59:59», 3600 s → «1:00:00». Prueba en la Tarea 2.
5. Restaurar una copia vieja con «Preinternado» en el cuaderno: también se renombra (pasa por `migrar()`).
   Prueba en la Tarea 1.

---

### Task 1: «Preinternado» pasa a «EsSalud»

**Files:**
- Modify: `scripts/validar.js` (`EXAMENES`), `js/vistas/banquear.js:14` (filtro), `js/estado.js` (`migrar()`),
  `tests/banco-prueba.js` (tabla del comentario y `FILAS`), `preguntas.js` (comentario de la plantilla y los
  ejemplos), `README.md:3` («Preinternado EsSalud» → «EsSalud»)
- Test: `tests/validar.spec.js`, `tests/banqueo.spec.js`, `tests/cuaderno.spec.js` (describe «migración desde
  la versión anterior»)

**Interfaces:**
- Produces: `EXAMENES = ['ENAM', 'RM', 'EsSalud']`. Las preguntas del banco de prueba que eran «Preinternado»
  (f01, f04, f07, f09, f11) dicen «EsSalud».

- [ ] **Step 1: Pruebas que fallan**

En `tests/validar.spec.js`:
```js
test('Preinternado ahora se llama EsSalud', () => {
  expect(validar([buena({ examen: ['Preinternado'] })]).errores).toEqual([
    expect.stringContaining('"Preinternado" no es válido'),
  ]);
  expect(validar([buena({ examen: ['Essalud'] })]).errores).toEqual([
    expect.stringContaining('¿quisiste decir "EsSalud"?'),
  ]);
  expect(validar([buena({ examen: ['EsSalud'] })]).errores).toEqual([]);
});
```
En `tests/banqueo.spec.js`:
```js
test('el filtro Examen ofrece EsSalud en lugar de Preinternado', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await expect(page.locator('#f-ex option')).toHaveText(['Todos', 'ENAM', 'RM', 'EsSalud']);
  await page.selectOption('#f-ex', 'EsSalud');
  await expect(page.locator('#f-count')).toHaveText('5 preguntas coinciden');
});
```
En `tests/cuaderno.spec.js`, dentro de «migración desde la versión anterior» (usa `entradaBanco` de
`tests/ayudantes.js`):
```js
test('las copias guardadas con Preinternado pasan a EsSalud', async ({ app }) => {
  const vieja = entradaBanco('f01');
  vieja.pregunta.examen = ['ENAM', 'Preinternado'];
  await app.abrir({ estado: { cuaderno: [vieja] } });
  expect((await app.estado()).cuaderno[0].pregunta.examen).toEqual(['ENAM', 'EsSalud']);
});
```

- [ ] **Step 2: Verlas fallar**

Run: `npx playwright test tests/validar.spec.js tests/banqueo.spec.js tests/cuaderno.spec.js -g "EsSalud" --trace off`
Expected: FAIL (el validador acepta «Preinternado», el filtro no tiene «EsSalud», la copia sigue igual).

- [ ] **Step 3: Implementar**

- `EXAMENES` y la opción del filtro: «Preinternado» → «EsSalud».
- `migrar()` en `js/estado.js`: cada entrada de `S.cuaderno` cuya `pregunta.examen` incluya «Preinternado» lo
  cambia por «EsSalud» y marca `cambio = true`.
- `tests/banco-prueba.js`, `preguntas.js` y `README.md`: el mismo cambio de nombre (texto y datos).

- [ ] **Step 4: Verlas pasar y correr lo vecino**

Run: `npx playwright test tests/validar.spec.js tests/banqueo.spec.js tests/cuaderno.spec.js tests/banco-real.spec.js --trace off`
y `npm run validar`
Expected: todo PASS; `npm run validar` → «Todo bien.»

- [ ] **Step 5: Commit**

```bash
npx prettier --write scripts/validar.js js/estado.js js/vistas/banquear.js tests/banco-prueba.js tests/validar.spec.js tests/banqueo.spec.js tests/cuaderno.spec.js
git add scripts/validar.js js/estado.js js/vistas/banquear.js tests/banco-prueba.js preguntas.js README.md tests/validar.spec.js tests/banqueo.spec.js tests/cuaderno.spec.js
git commit -m "EsSalud reemplaza a Preinternado en el filtro, las preguntas y el validador"
```

---

### Task 2: Tiempo a gusto en el simulacro

**Files:**
- Modify: `js/utilidades.js` (`clock`), `js/vistas/banquear.js` (formulario, `tiempo()`, `empezar()`,
  `startQuiz`, repetir banco, `misBancosHtml`), `js/logica.js` (`guardarBanco`), `js/vistas/ayuda.js:37`,
  `css/estilos.css` (solo si el fieldset lo necesita)
- Test: `tests/banqueo.spec.js`, `tests/navegacion.spec.js:173`

**Interfaces:**
- Produces: `tiempoElegido(h: string, min: string) -> { seg: number | null } | { error: string, campo: 'f-h' | 'f-min' }`
  (global en `js/vistas/banquear.js`).
- Produces: `startQuiz(list, mode, opciones = {})` acepta `opciones.segundos` (número o nada); guarda
  `Q.segundos` (solo en simulacro, si no `null`).
- Produces: el banco guardado lleva `segundos` solo si se eligió tiempo.
- Produces: `clock(ms)` muestra `h:mm:ss` desde 1 hora.

**Reglas de `tiempoElegido`:** texto vacío cuenta como 0. Cada casilla debe ser un entero ≥ 0 (con decimales
o negativo → error de su casilla). Horas > 9 → `{ error: 'Las horas van de 0 a 9', campo: 'f-h' }`.
Minutos > 59 → `{ error: 'Los minutos van de 0 a 59', campo: 'f-min' }`. Si hay error en las dos, gana el de
horas. Total 0 → `{ seg: null }`.

**Formulario:** justo después de la grilla de filtros, un
`<fieldset id="f-reloj" hidden>` con `<legend>Tiempo (opcional)</legend>` y dos campos con etiqueta visible
«Horas» (`#f-h`, `type="number" min="0" max="9" step="1" inputmode="numeric"`) y «Minutos» (`#f-min`, igual con
`max="59"`). Se ve solo en Simulacro. Campos de al menos 44 px de alto.

**Línea `#f-tiempo` (textos exactos):**
- Sin tiempo, con cantidad válida: `⏱ Si no eliges tiempo: 70 s por pregunta → 10 preguntas = 11 min 40 s`
- Sin tiempo, sin cantidad válida: `⏱ Si no eliges tiempo: 70 s por pregunta`
- Con tiempo válido y cantidad válida: `⏱ 3 h para 180 preguntas ≈ 1 min por pregunta`
  (por pregunta = `duracion(Math.max(1, Math.round(seg / n)))`; con 1: «para 1 pregunta»)
- Con tiempo válido, sin cantidad válida: `⏱ 3 h`
- Con tiempo no válido: la línea «Si no eliges tiempo…»; el aviso sale al pulsar Empezar.
- `n` es, como hoy, `Math.min(pedidas, pool().length)`.

**Mis bancos:** la línea del simulacro dice `Simulacro · ${duracion(b.segundos || b.total * SIM_SEGUNDOS)} · nota …`.
La práctica no cambia.

**Guía «?»:** `En el simulacro eliges cuánto tiempo tienes; si no lo eliges, el cronómetro te da <b>${SIM_SEGUNDOS} segundos por cada pregunta</b>: con 45 preguntas tienes ${duracion(45 * SIM_SEGUNDOS)}.`

- [ ] **Step 1: Pruebas que fallan** (en `tests/banqueo.spec.js`, salvo la última)

```js
test('el cronómetro muestra horas desde 1 hora', async ({ app, page }) => {
  await app.abrir();
  expect(await page.evaluate(() => [clock(3599e3), clock(3600e3), clock(10800e3)])).toEqual([
    '59:59', '1:00:00', '3:00:00',
  ]);
});

test('simulacro con tiempo elegido: 3 h para 180 preguntas', async ({ app, page }) => {
  await app.abrir({ reloj: true, vista: 'banquear', banco: bancoGrande(180) });
  await page.fill('#f-n', '180');
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Horas').fill('3');
  await expect(page.locator('#f-tiempo')).toHaveText('⏱ 3 h para 180 preguntas ≈ 1 min por pregunta');
  await page.locator('#go').click();
  await expect(page.locator('#timer')).toHaveText('3:00:00');
  await page.clock.runFor(1000);
  await expect(page.locator('#timer')).toHaveText('2:59:59');
});

test('el tiempo elegido termina el simulacro y no se reparte si hay menos preguntas', async ({ app, page }) => {
  await app.abrir({ reloj: true, vista: 'banquear' });
  await page.fill('#f-n', '500'); // hay 12
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Minutos').fill('1');
  await expect(page.locator('#f-tiempo')).toHaveText('⏱ 1 min para 12 preguntas ≈ 5 s por pregunta');
  await page.locator('#go').click();
  await expect(page.locator('#timer')).toHaveText('1:00');
  await app.responder(); // con una respondida, al acabarse el tiempo salen los resultados
  await page.clock.runFor(61e3);
  await expect(page.locator('#view h1')).toContainText('correctas');
});

test('1 minuto para 500 preguntas: el «por pregunta» nunca queda en 0', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear', banco: bancoGrande(500) });
  await page.fill('#f-n', '500');
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Minutos').fill('1');
  await expect(page.locator('#f-tiempo')).toHaveText('⏱ 1 min para 500 preguntas ≈ 1 s por pregunta');
});

test('tiempo no válido: avisa, pone el foco en la casilla y no empieza', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await page.selectOption('#f-mo', 'simulacro');
  for (const [campo, valor, aviso] of [
    ['Minutos', '75', 'Los minutos van de 0 a 59'],
    ['Minutos', '1.5', 'Los minutos van de 0 a 59'],
    ['Horas', '12', 'Las horas van de 0 a 9'],
    ['Horas', '-1', 'Las horas van de 0 a 9'],
  ]) {
    await page.getByLabel('Horas').fill('');
    await page.getByLabel('Minutos').fill('');
    await page.getByLabel(campo).fill(valor);
    await page.locator('#go').click();
    await expect(app.toasts()).toContainText(aviso);
    await expect(page.getByLabel(campo)).toBeFocused();
    await expect(page.locator('#view h1')).toHaveText('Pruébate');
  }
});

test('en Práctica no hay casillas de tiempo ni cronómetro, aunque se haya escrito un tiempo', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await expect(page.locator('#f-reloj')).toBeHidden();
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Horas').fill('1');
  await page.selectOption('#f-mo', 'practica');
  await expect(page.locator('#f-reloj')).toBeHidden();
  await page.locator('#go').click();
  await expect(page.getByText('Práctica · 1/10')).toBeVisible();
  await expect(page.locator('#timer')).toHaveCount(0);
});

test('XP y monedas no cambian con el tiempo elegido', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear', banco: bancoGrande(20), estado: neutro() });
  await page.fill('#f-n', '20');
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Horas').fill('9');
  await page.getByLabel('Minutos').fill('59');
  await page.locator('#go').click();
  for (let i = 0; i < 20; i++) await app.responder();
  await expect(page.locator('#desglose')).toHaveText(
    'Aciertos y errores: +400 XP · Bonus por nota: +200 XP y 15 monedas.',
  );
});
```
En el `describe('Mis bancos')` (usa su `banco()`):
```js
test('un simulacro con tiempo elegido guarda ese tiempo', async ({ app, page }) => {
  await app.abrir({ vista: 'banquear' });
  await page.fill('#f-n', '2');
  await page.selectOption('#f-mo', 'simulacro');
  await page.getByLabel('Minutos').fill('45');
  await page.locator('#go').click();
  await app.responder();
  await app.responder();
  expect((await app.estado()).bancos[0]).toMatchObject({ modo: 'simulacro', segundos: 2700 });
  await page.locator('#again').click();
  await expect(page.locator('#bancos .banco').first()).toContainText('Simulacro · 45 min · nota');
});

test('"Repetir banco" usa el tiempo guardado', async ({ app, page }) => {
  await app.abrir({
    vista: 'banquear',
    estado: { bancos: [banco('s1', AHORA - 6 * 864e5, { modo: 'simulacro', segundos: 2700 })] },
  });
  await expect(page.locator('[data-banco="s1"]')).toContainText('Simulacro · 45 min · nota 10');
  await page.getByRole('button', { name: 'Repetir banco' }).click();
  await expect(page.locator('#timer')).toHaveText('45:00');
});

test('un simulacro viejo sin tiempo guardado se repite con 70 s por pregunta', async ({ app, page }) => {
  await app.abrir({
    vista: 'banquear',
    estado: { bancos: [banco('v1', AHORA - 6 * 864e5, { modo: 'simulacro' })] },
  });
  await expect(page.locator('[data-banco="v1"]')).toContainText('Simulacro · 2 min 20 s · nota 10');
  await page.getByRole('button', { name: 'Repetir banco' }).click();
  await expect(page.locator('#timer')).toHaveText('2:20');
});
```
En `tests/navegacion.spec.js:173`: cambiar a
`await expect(guia).toContainText('si no lo eliges, el cronómetro te da 70 segundos por cada pregunta');`

Y actualizar la prueba existente «Pruébate: en simulacro se ve cuánto durará…» a los textos nuevos
(`⏱ Si no eliges tiempo: 70 s por pregunta → 10 preguntas = 11 min 40 s` y, con el campo vacío,
`⏱ Si no eliges tiempo: 70 s por pregunta`).

- [ ] **Step 2: Verlas fallar**

Run: `npx playwright test tests/banqueo.spec.js tests/navegacion.spec.js --trace off`
Expected: FAIL las nuevas (no existen `#f-reloj`, «Horas», ni `segundos`; `clock(3600e3)` da «60:00»).

- [ ] **Step 3: Implementar** según las interfaces y textos de arriba.

`empezar()` comprueba primero la cantidad (como hoy) y, si el modo es simulacro, `tiempoElegido`; con
error: `$('#' + campo).focus()` y `toast(error)`. `upd()` también se llama al escribir en `#f-h` y `#f-min`.

- [ ] **Step 4: Verlas pasar y correr lo vecino**

Run: `npx playwright test tests/banqueo.spec.js tests/navegacion.spec.js tests/misiones.spec.js tests/medalla-platino.spec.js tests/reglas.spec.js --trace off`
Expected: todo PASS.

- [ ] **Step 5: Commit**

```bash
npx prettier --write js/utilidades.js js/vistas/banquear.js js/logica.js js/vistas/ayuda.js css/estilos.css tests/banqueo.spec.js tests/navegacion.spec.js
git add js/utilidades.js js/vistas/banquear.js js/logica.js js/vistas/ayuda.js css/estilos.css tests/banqueo.spec.js tests/navegacion.spec.js
git commit -m "Simulacro: el estudiante elige el tiempo en horas y minutos (si no, 70 s por pregunta)"
```

---

### Task 3: El Cuaderno de errores va en Repaso

**Files:**
- Modify: `js/vistas/repaso.js` (recibe `tarjetaCuaderno()` y la lógica de «Repasar cuaderno»),
  `js/vistas/ajustes.js` (la pierde), `js/vistas/cuaderno.js:1` y `:59` («← Repaso», `href="#repaso"`),
  `js/app.js:62,65` (`PESTANA_DE = { cuaderno: 'repaso' }`), `js/vistas/ayuda.js:102`
  («En <b>Repaso → Cuaderno de errores</b>…»)
- Test: `tests/repaso.spec.js`, `tests/ajustes.spec.js:88-96`, `tests/cuaderno.spec.js` (líneas 123-133,
  294, 307, 356-360, 368), `tests/alarma.spec.js:317-321`, `tests/navegacion.spec.js` (guía),
  `tests/capturas.spec.js:223-225`

**Interfaces:**
- Consumes: `tarjetaCuaderno()` (hoy en `js/vistas/ajustes.js`), `listaRepasoCuaderno()`, `dueList()`,
  `empezarConAviso(lista, modo, aviso)`.
- Produces: en `#repaso`, la tarjeta `#cu-card` (con `#cu-repasar` y `#cu-aviso`) debajo de la tarjeta del
  repaso del día. Ajustes no tiene `#cu-card`.

- [ ] **Step 1: Pruebas que fallan**

En `tests/repaso.spec.js` (importar `entradaBanco` y `entradaExterna` de `./ayudantes`):
```js
test('el Cuaderno de errores está en Repaso, debajo del repaso del día', async ({ app, page }) => {
  await app.abrir({
    vista: 'repaso',
    estado: { cuaderno: [entradaBanco('f01'), entradaExterna()] },
  });
  const tarjetas = page.locator('#view > .card');
  await expect(tarjetas.nth(0).locator('h1')).toHaveText('Repaso espaciado');
  await expect(tarjetas.nth(1)).toHaveId('cu-card');
  await expect(page.locator('#cu-card')).toContainText('2 preguntas guardadas (1 del banco · 1 externa)');
  await page.getByRole('link', { name: 'Abrir mi cuaderno' }).click();
  await expect(page).toHaveURL(/#cuaderno$/);
  await expect(page.locator('#nav a.on')).toHaveText('Repaso');
  await page.getByRole('link', { name: '← Repaso' }).click();
  await expect(page).toHaveURL(/#repaso$/);
});
```
En `tests/ajustes.spec.js`, la última línea de «ya no existe "Agregar pregunta propia"…» pasa a:
```js
await expect(page.locator('#cu-card')).toHaveCount(0);
await expect(page.locator('#view')).not.toContainText('Cuaderno de errores');
```
En `tests/navegacion.spec.js` (prueba de la guía): `await expect(guia).toContainText('Repaso → Cuaderno de errores');`

Pruebas existentes que entraban por Ajustes: `vista: 'ajustes'` → `vista: 'repaso'` y `app.ir('ajustes')` →
`app.ir('repaso')`; en cuaderno.spec.js:134 `toHaveText('Ajustes')` → `toHaveText('Repaso')`; el describe
«vista del cuaderno (desde Ajustes)» → «(desde Repaso)» y su primera prueba «se abre desde Repaso…». En la de
restaurar (cuaderno.spec.js:356) se restaura en Ajustes y luego `await app.ir('repaso')` antes de mirar
`#cu-card`. En alarma.spec.js:317 la prueba pasa a «…"Repasar cuaderno" en Repaso…» con `vista: 'repaso'`.
En `tests/capturas.spec.js`: `app.ir('repaso')` y foto `${ancho}-repaso-cuaderno`; borrar
`tests/capturas/{390,1280}-ajustes-cuaderno.png` con `git rm`.

- [ ] **Step 2: Verlas fallar**

Run: `npx playwright test tests/repaso.spec.js tests/ajustes.spec.js tests/cuaderno.spec.js tests/alarma.spec.js tests/navegacion.spec.js --trace off`
Expected: FAIL (la tarjeta sigue en Ajustes; no hay «← Repaso»).

- [ ] **Step 3: Implementar**

Mover `tarjetaCuaderno()` y el bloque que enlaza `#cu-repasar` (desde `const repasoAjustes = …` hasta su
`onclick`) de `ajustes.js` a `repaso.js`, sin cambiar su comportamiento: con repaso pendiente el botón queda
desactivado y dice «Termina tu repaso de hoy para repasar el cuaderno.». La tarjeta va después del `</div>`
de la tarjeta del repaso del día. Actualizar comentarios que digan «desde Ajustes».

- [ ] **Step 4: Verlas pasar y correr lo vecino**

Run: `npx playwright test tests/repaso.spec.js tests/ajustes.spec.js tests/cuaderno.spec.js tests/alarma.spec.js tests/navegacion.spec.js tests/cuentas.spec.js --trace off` y `npm run capturas`
Expected: todo PASS; aparecen `tests/capturas/{390,1280}-repaso-cuaderno.png`.

- [ ] **Step 5: Commit**

```bash
npx prettier --write js/vistas/repaso.js js/vistas/ajustes.js js/vistas/cuaderno.js js/app.js js/vistas/ayuda.js tests
git rm tests/capturas/390-ajustes-cuaderno.png tests/capturas/1280-ajustes-cuaderno.png
git add js/vistas/repaso.js js/vistas/ajustes.js js/vistas/cuaderno.js js/app.js js/vistas/ayuda.js tests
git commit -m "El Cuaderno de errores pasa de Ajustes a Repaso"
```

---

### Task 4: Documentación, revisiones y cierre

**Files:**
- Modify: `SPEC.md`

- [ ] **Step 1: SPEC.md al día**
  - §3.1 y la plantilla: `examen: ["ENAM", "RM", "EsSalud"]`.
  - §3.2: `bancos` con `segundos?` (tiempo elegido del simulacro, en segundos).
  - §3.6: filtro «Examen: Todos, ENAM, RM o EsSalud»; el párrafo del modo simulacro con el tiempo a gusto
    (casillas, límites, avisos, 70 s si no se elige, no se reparte, cronómetro con horas, Mis bancos).
  - §3.12 Ajustes sin el cuaderno; §3.14 «(vista `#cuaderno`, desde Repaso)» y «"Repasar cuaderno" (en Repaso
    y en el cuaderno)».
  - §5: «Confirmado por Jorge (21 de diciembre de 2026)» suma las decisiones de este diseño; se quitan de
    «Decisiones abiertas» «Detalles del Cuaderno de errores» y «Duración real de los exámenes» (las 3 horas
    quedan anotadas; cada estudiante elige su tiempo).
  - §7: casilla `[x]` «Tiempo a gusto, EsSalud y Cuaderno en Repaso (21 de diciembre de 2026)».
  - `grep -n "Preinternado\|desde Ajustes\|Ajustes → Cuaderno" SPEC.md README.md js tests` no debe dejar
    nada vigente (la sección 6, histórica, se queda como está).

- [ ] **Step 2: Revisiones de diseño, accesibilidad y textos**

design:ux-copy sobre los textos nuevos; design:design-critique y design:accessibility-review de Pruébate en
Simulacro y de Repaso con la tarjeta, a 390 y 1280 px, claro y oscuro (contraste, casillas ≥ 44 px, etiquetas,
foco). Lo que se corrija lleva su prueba primero.

- [ ] **Step 3: Verificación completa**

Run: `npm test`, `npx prettier --check css js tests`, `npm run validar`, `npm run capturas`
Expected: 0 fallos; Prettier sin cambios; «Todo bien.»; capturas en verde.

- [ ] **Step 4: Commit y push**

```bash
git add SPEC.md tests/capturas
git commit -m "SPEC.md: tiempo a gusto en el simulacro, EsSalud y el Cuaderno en Repaso"
git push origin logros-legendarios
```
