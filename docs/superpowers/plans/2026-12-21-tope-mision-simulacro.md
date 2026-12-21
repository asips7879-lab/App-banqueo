# Tope de la misión de simulacro — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un simulacro solo cuenta para la misión «Saca 15 o más en un simulacro de 40+ preguntas» si su tiempo es de 70 s por pregunta o menos, y Pruébate avisa antes de empezar cuando no va a contar.

**Architecture:** Una función de regla en `js/logica.js` decide si un simulacro cuenta; la usan el registro de `notaSim40` al terminar el examen y el aviso de la línea de tiempo en Pruébate (`js/vistas/banquear.js`). El texto de la misión cambia en `misionesDelDia`.

**Tech Stack:** HTML, CSS y JavaScript puros (scripts clásicos), pruebas con Playwright.

**Spec:** `docs/superpowers/specs/2026-12-21-tope-mision-simulacro-design.md`

## Global Constraints

- Tope: `SIM_SEGUNDOS` (70) × preguntas del examen sin externas. 40 preguntas → 2800 s (46 min 40 s).
- Cuenta si no se eligió tiempo (`Q.segundos` nulo) o si `Q.segundos ≤ n × SIM_SEGUNDOS`.
- Las casillas siguen aceptando de 0 a 9 h 59 min; el tope solo decide si cuenta.
- Texto de la misión: «Saca 15 o más en un simulacro de 40+ preguntas (máx. 70 s por pregunta)».
- Aviso: «No cuenta para la misión de simulacro: elige 46 min o menos» (el tope de esa cantidad en minutos enteros, con `duracion()`), revisado con design:ux-copy.
- No cambian: la misión de nota en Práctica (`nota30`), bonus, logros, XP, monedas. Nada pasa al servidor.
- Sin dependencias nuevas; Prettier en `css js tests`, nunca en `index.html` ni en `scripts/`.

## Review Focus

1. «Repetir banco» de un simulacro de 40 con tiempo guardado sobre el tope: no debe contar (el reloj usa `banco.segundos`).
2. Justo en el borde: 46 min con 40 preguntas cuenta; 47 min no (las casillas van por minutos, 46 min 40 s no se puede escribir).
3. Más preguntas pedidas que las que hay: el aviso y la regla usan las preguntas reales del examen, no las pedidas.
4. Etapas sin la misión de simulacro (Residente y antes): no hay aviso aunque el tiempo sea largo.
5. Un simulacro largo sigue contando para `nota30` (examen de 30+ preguntas), que no tiene tope.

---

### Task 1: Regla y misión

**Files:**
- Modify: `js/logica.js` (registro de `notaSim40` al terminar, `misionesDelDia`)
- Modify: `tests/ayudantes.js` (`empezar` acepta `horas` y `minutos`)
- Modify: `SPEC.md` (tabla de misiones de Especialista y regla)
- Test: `tests/misiones.spec.js`

**Interfaces:**
- Produces: `cuentaParaMisionSim(n: number, segundos: number|null) → boolean` en `js/logica.js`: `true` si `!segundos || segundos <= n * SIM_SEGUNDOS`.
- Produces: `app.empezar({ ..., horas, minutos })` llena `#f-h` y `#f-min` después de elegir el modo.

- [ ] **Step 1: Pruebas que fallan** en `tests/misiones.spec.js`, con `banco: bancoGrande(40)` y `estado: neutro()`:
  - `un simulacro de 40 con más de 70 s por pregunta no cuenta para la misión de simulacro`: `empezar({ cantidad: 40, modo: 'simulacro', minutos: 47 })`, 40 respuestas correctas → `daily` incluye `{ nota30: 20, notaSim40: 0 }`.
  - `con 46 min para 40 preguntas (menos de 70 s cada una) sí cuenta`: `minutos: 46` → `{ notaSim40: 20 }`.
  - `repetir un simulacro de 40 guardado con 1 h no cuenta para la misión`: estado con un banco `{ modo: 'simulacro', segundos: 3600, ids: 40 ids de bancoGrande(40), total: 40, ts: hace 6 días }`, «Repetir banco», 40 respuestas → `notaSim40: 0`.
  - `Especialista: la misión de simulacro dice el tope`: `xp: xpDelNivel(36)` → `mision(page, 'nota')` contiene «Saca 15 o más en un simulacro de 40+ preguntas (máx. 70 s por pregunta)».
- [ ] **Step 2:** `npx playwright test tests/misiones.spec.js --project=http` → fallan las 4 (las 3 primeras porque `notaSim40` es 20 o no existe el texto).
- [ ] **Step 3:** Agregar `cuentaParaMisionSim` y usarla en la condición de `notaSim40` (`Q.segundos`, mismo `n` sin externas). En `misionesDelDia`, para `x.sim` agregar « (máx. 70 s por pregunta)» con `SIM_SEGUNDOS`. Actualizar la tabla de Especialista y la regla en SPEC.md.
- [ ] **Step 4:** `npx playwright test tests/misiones.spec.js` → todo pasa (http y file).
- [ ] **Step 5:** Commit `js/logica.js tests/ayudantes.js tests/misiones.spec.js SPEC.md`.

### Task 2: Aviso en Pruébate

**Files:**
- Modify: `js/vistas/banquear.js` (`tiempo()` dentro de `vBanquear`)
- Modify: `SPEC.md` (párrafo «Tiempo a gusto»)
- Test: `tests/banqueo.spec.js`

**Interfaces:**
- Consumes: `cuentaParaMisionSim(n, segundos)` (Task 1); `MISIONES[S.daily.etapa ?? stageOf(levelInfo(S.xp).l)].nota` con `sim` y `min`.

- [ ] **Step 1: Pruebas que fallan** en `tests/banqueo.spec.js`, en Pruébate con Simulacro y `banco: bancoGrande(40)`:
  - `Especialista: con más de 70 s por pregunta, la línea de tiempo avisa que no cuenta para la misión`: `xp: xpDelNivel(36)`, cantidad 40, Horas 1 → `#f-tiempo` contiene «No cuenta para la misión de simulacro: elige 46 min o menos».
  - Mismo estado con Minutos 46 → `#f-tiempo` no contiene «No cuenta».
  - Mismo estado con cantidad 39 y Horas 1 → no contiene «No cuenta» (la misión pide 40+).
  - `Residente: no hay aviso de misión de simulacro`: `xp: xpDelNivel(28)`, cantidad 40, Horas 1 → no contiene «No cuenta».
  - Pedir 60 con solo 40 en el banco y Horas 1 → el aviso dice «elige 46 min o menos» (cuenta las que van).
- [ ] **Step 2:** `npx playwright test tests/banqueo.spec.js -g "misión de simulacro" --project=http` → fallan las que esperan el aviso.
- [ ] **Step 3:** En `tiempo()`, si la misión de hoy tiene `sim`, `n >= x.min` y `!cuentaParaMisionSim(n, seg)`, agregar a la línea de tiempo `<br>No cuenta para la misión de simulacro: elige ${duracion(Math.floor((n * SIM_SEGUNDOS) / 60) * 60)} o menos` (texto final según ux-copy). Actualizar SPEC.md.
- [ ] **Step 4:** `npx playwright test tests/banqueo.spec.js tests/misiones.spec.js` → todo pasa.
- [ ] **Step 5:** Commit `js/vistas/banquear.js tests/banqueo.spec.js SPEC.md`.

### Cierre

- `npm test` (todas pasan), `npx prettier --check css js tests`, `npm run validar` («Todo bien.»), `npm run capturas`.
- design:design-critique y design:accessibility-review de Pruébate con el aviso (390 y 1280 px, claro y oscuro).
- /ponytail-review del rango; push de `tope-mision-simulacro`.
