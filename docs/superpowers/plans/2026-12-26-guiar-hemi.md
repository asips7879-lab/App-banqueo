# Guiar a Hemi: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** que el estudiante haga caminar a Hemi inclinando el celular o presionando los extremos de su cuarto.

**Architecture:** todo se apoya en `caminar()` y `detener()` de `js/paseo.js`: guiar es caminar hasta el borde a paso
constante, y soltar es detenerlo. Los extremos son dos botones detrás de Hemi; la inclinación, un solo oyente.

**Tech Stack:** HTML, CSS y JavaScript puros; pruebas con Playwright.

**Spec:** `docs/superpowers/specs/2026-12-26-guiar-hemi-design.md`

## Global Constraints

- Sin dependencias; `index.html` con doble clic; Prettier solo en `css js tests`. `S` no gana campos.
- Extremos: 20 % del ancho. Inclinación: empieza a 12°, para a 8°. Botón: «Mover a Hemi al inclinar» (con el nombre puesto).
- Con «reducir movimiento», dormido o agotado no se guía. Botones de 44 px, contraste AA, teclado.

## Review Focus

1. El Inicio se vuelve a dibujar con el celular inclinado: Hemi sigue caminando, no se queda trabado.
2. Bajar la página con el dedo desde un extremo: Hemi no se mueve.
3. Hemi hablando («Ya basta…») camina de punta a punta: el globo va con él y no se corta.
4. La ventana pierde el foco con la flecha presionada: Hemi no se queda caminando ni deja de pasear para siempre.
5. Celular echado (apaisado) o casi vertical: el lado es el de la pantalla y no hay saltos.

### Task 1: extremos y flechas

**Files:** `js/paseo.js`, `js/vistas/inicio.js`, `css/estilos.css`; pruebas `tests/guiar.spec.js` (nuevo).

**Produces:** `caminar(anda, hasta, velocidad, easing)`; `guiar(anda, lado, aMano)`, `soltar(anda)` (deja dar unos pasos),
`alto(anda)`, `enlazarLados(anda)`; `anda.lado` (-1, 0, 1) y `anda.aMano`; botones `.lado.izq` y `.lado.der`;
`--lugar` registrada con `@property`.

- [x] Pruebas que fallan: clic = unos pasos hacia ese lado; presionado llega al borde y el fondo avanza; soltar detiene; el
  centro no hace nada; 20 % cada uno; percha y cosquillas intactas; flechas sí, Alt+flecha no; molesto obedece y vuelve a
  cruzar los brazos con el globo dentro del cuarto; dormido, agotado y movimiento reducido no; deslizar no lo mueve; no se
  va solo mientras lo guían y vuelve a pasear después; perder el foco lo suelta.
- [x] Código mínimo; pruebas de `guiar`, `inicio`, `fondos`, `reacciones` y `armario`; commit.

### Task 2: inclinación y permiso del iPhone

**Files:** `js/paseo.js`, `js/vistas/inicio.js`, `css/estilos.css`, `js/vistas/ayuda.js`, `SPEC.md`; `tests/guiar.spec.js`.

**Consumes:** `guiar`, `alto`, `anda.lado`, `anda.aMano`.
**Produces:** `inclinacion({ beta, gamma }, angulo): grados` (positivo, a la derecha), `alInclinar(e)`, `pedirInclinar()`,
`faltaPermiso`, botón `#inclinar-btn`.

- [x] Pruebas que fallan: 20° a cada lado camina hacia allá, 0° se detiene, 10° mantiene lo que hacía; casi vertical y
  apaisado; sin sensor no pasa nada; espera el gesto; sigue al redibujar; el extremo presionado manda; iPhone: botón,
  permiso dado, negado y ya dado; en una computadora no hay botón. (Chrome en Android
  también pide el permiso y contesta «prompt»: se descubrió al ejecutar.)
- [x] Código mínimo; capturas; crítica de diseño y accesibilidad; SPEC, guía «?»; suite completa; commit.
