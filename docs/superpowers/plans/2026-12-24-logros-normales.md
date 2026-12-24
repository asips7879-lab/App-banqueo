# Los 17 logros normales: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** sumar los 17 logros normales (Investigador en 5 rangos) con su avance a la vista.

**Architecture:** los logros van en `LOG` (`js/reglas.js`). Un logro sin `f` se gana cuando su `progreso()` llega a la meta.
Los contadores nuevos viven en `S`, se registran en `js/logica.js` y se fusionan en `js/fusion.js`.

**Tech Stack:** HTML, CSS y JavaScript puros; pruebas con Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-logros-normales-design.md`

## Global Constraints

- Nombres, condiciones y monedas: las tablas del encargo (sección 1) y de Investigador (diseño, sección 3), tal cual.
- Los 15 logros de hoy, precios, XP, monedas y etapas no cambian. Las preguntas externas solo cuentan para Investigador.
- Una partida vieja carga y sincroniza. Notas con `notaExacta`: 13,95 no llega a 14.
- Sin dependencias; `index.html` con doble clic; Prettier solo en `css js tests`.

## Review Focus

1. Partida vieja con mucho avance al actualizar: gana lo que ya cumple una vez, sin tapar la pantalla de avisos.
2. Premio ganado sin dibujo: no se puede poner ni rompe la tienda; al llegar el dibujo se destapa.
3. Banco sin especialidades de 20 reales: Interconsulta y Rotación no se ganan solas (0 de 0).
4. Dos dispositivos sin conexión: los contadores suman o se unen y las monedas se pagan una vez.
5. Racha del cofre cortada: la barra vuelve a 0 y al reclamar empieza en 1.

### Task 1: contadores y logros

**Files:** `js/estado.js`, `js/fusion.js`, `js/reglas.js`, `js/logica.js`, `js/cuaderno.js`, `js/vistas/inicio.js`,
`js/catalogo.js`; pruebas `tests/logros.spec.js` (nuevo), `tests/ayudantes.js`, `tests/cuentas.spec.js`.

**Produces:**
- `S.cofreRacha {ultimo, dias}`, `S.ultimaNota20` (null), `S.marcas []`, `S.examenes17 0`, `S.rotacionCursos []`,
  `S.dominadas 0`, `S.pendientesRecord 0`, `S.rachaSeguro 0`.
- `cumplido(l): boolean`, `cursosDelBanco(): string[]`, `externasCompletas(): number`, `vigilarPendientes(): boolean`,
  `anotarExamen(q, nota)`, `sumarCofre()`.
- Fusión: `cofreRacha` el de `ultimo` más reciente (igual fecha, más días); `marcas` y `rotacionCursos` unión;
  `examenes17` y `dominadas` suma; el resto, local.

- [ ] Pruebas que fallan: el borde de cada logro (uno antes y justo), los reinicios (`rce`, `ojoClinico`, cofre), sin banco
  real, partida vieja, fusión de cada campo.
- [ ] Código mínimo hasta que pasen; commit.

### Task 2: tienda y Progreso

**Files:** `js/logica.js` (`bloqueo`, avisos), `js/vistas/tienda.js`, `js/vistas/progreso.js`, `css/estilos.css`; pruebas
`tests/logros.spec.js`, `tests/etapas-tienda.spec.js`, `tests/reglas.spec.js`.

**Produces:** `bloqueo(a)` da `{ motivo: 'taller', fase: 0, logro?, tuyo? }` para un premio sin dibujo.

- [ ] Pruebas que fallan: premio en el taller antes y después de ganarlo; 32 tarjetas (17 nuevas); barra con «62 / 100
  preguntas»; Investigador en una tarjeta; aviso único con más de 3 logros.
- [ ] Código mínimo; mirar Progreso y la tienda a 390 y 1280 px, claro y oscuro; commit.

### Task 3: cierre

- [ ] `SPEC.md` 3.2, 3.9 y 3.10; `npm run validar`; Prettier; suite completa; revisión de código; PR en borrador.
