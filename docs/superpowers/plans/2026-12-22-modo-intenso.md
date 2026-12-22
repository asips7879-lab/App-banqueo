# Modo intenso Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Interruptor «Modo intenso» en Repaso: 30 s por pregunta; sin respuesta, cuenta como mala.

**Architecture:** Reutiliza el reloj del simulacro (`Q.end`, `Q.tick`, `#timer`) con `Q.intenso`. El plazo se fija en
`startQuiz()` y `next()`, no en `renderQuiz()`: así cambiar de pantalla no lo reinicia.

**Tech Stack:** JavaScript puro, Playwright.

**Spec:** docs/superpowers/specs/2026-12-22-modo-intenso-design.md

## Global Constraints

- `INTENSO_SEGUNDOS = 30` en `js/reglas.js`; la vista y la guía «?» lo leen de ahí.
- Sin campos nuevos en `S`. Sin dependencias. Botones de 44 px, contraste AA.

## Review Focus

- Responder, ir a otra pantalla y volver: se ve la misma explicación y no se registra dos veces.
- Tocar «Confirmar» justo al acabarse el tiempo: no debe saltarse la explicación.
- «Seguro» sin opción marcada: no es error peligroso.
- Volver a la pregunta con el tiempo vencido: el reloj no muestra números negativos.
- Ventana de un logro abierta: el reloj espera (ya lo cubre `Q.end += …` en celebracion.js).

### Task 1: Modo intenso

**Files:** `js/reglas.js`, `js/vistas/repaso.js`, `js/vistas/banquear.js`, `js/app.js` (Enter), `css/estilos.css`,
`js/vistas/ayuda.js`, `SPEC.md` 3.7. Test: `tests/repaso.spec.js`.

**Interfaces:** `empezarConAviso(lista, modo, aviso, opciones)` pasa `opciones` a `startQuiz`; `opciones.intenso` →
`Q.intenso`. `confirmar(agotado)` registra; `mostrarRespuesta()` pinta la de `Q.res[Q.i]`. Sin respuesta:
`{ sel: null, conf: null }`.

- [x] Pruebas en `tests/repaso.spec.js` (una por línea de la spec y del Review Focus); verlas fallar.
- [x] Código mínimo; verlas pasar (`npx playwright test tests/repaso.spec.js --project=http --reporter=dot`).
- [x] Guía «?», SPEC 3.7, Prettier, capturas y revisión de accesibilidad.
- [x] Suite completa (`--project=http --project=file`), commit y PR en borrador.
