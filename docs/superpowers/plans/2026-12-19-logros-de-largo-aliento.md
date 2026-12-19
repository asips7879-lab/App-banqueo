# Logros de largo aliento: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** sumar 3 logros (Banco de sangre, Ferritina (Hierro de reserva), Célula madre) con 3 accesorios exclusivos nuevos dibujados.

**Architecture:** los dibujos van en `DIBUJO_ACC` y `POSE_TIENDA` de `js/mascota.js` (con su animación en `css/estilos.css`);
los datos en `CATALOGO` (`js/catalogo.js`) y `LOG` (`js/reglas.js`). La tienda, Progreso y `checkLog()` ya leen esas
tablas: no hace falta lógica nueva.

**Tech Stack:** HTML, CSS y JavaScript puros (scripts clásicos); pruebas con Playwright.

**Spec:** `docs/superpowers/specs/2026-12-19-logros-de-largo-aliento-design.md`

## Global Constraints

- Sin dependencias nuevas; `index.html` se abre con doble clic. Prettier solo sobre `css js tests` (nunca index.html).
- Nombres exactos: "Banco de sangre", "Ferritina (Hierro de reserva)", "Célula madre"; "Medalla de platino",
  "Escudo de ferritina", "Halo de célula madre".
- Condiciones exactas: `S.total >= 18000`; `S.streak >= 240`; `S.streak >= 300`. Banco de sangre da además 300 monedas.
- Nada tapa ni cambia el color del cuerpo de Hemi; mochila, burbujas, ojos, cejas y mano a la vista.
- Los 12 logros actuales no cambian. Partidas viejas cargan.
- Push solo a `logros-legendarios`; nada a main.

## Review Focus

1. Halo con el sombrero de mago, el afro o el birrete mientras Hemi salta: no se sale de la tarjeta (lo más alto sigue siendo el sombrero).
2. Escudo de ferritina con todas las poses de brazos (también con guantes y en la tienda): no tapa la cara.
3. Partida vieja con `streak` ≥ 240 o `total` ≥ 18 000: gana el logro y su premio al cargar, una sola vez.
4. La racha se corta después de ganar Ferritina: el logro y el escudo se quedan.
5. Modo oscuro: los 3 dibujos se distinguen del fondo de la tarjeta.

---

### Task 1: Dibujo y pose de los 3 accesorios

**Files:**
- Modify: `js/mascota.js` (`DIBUJO_ACC`, `POSE_TIENDA`), `css/estilos.css` (animaciones de tienda)
- Test: `tests/peinados.spec.js`, `tests/navegacion.spec.js`

**Interfaces:**
- Produces: `DIBUJO_ACC.medallaPlatino` (capa `cuello`, con `medallaSVG`), `DIBUJO_ACC.escudoFerritina` (capa `mano`,
  con `enMano`), `DIBUJO_ACC.haloCelulaMadre` (capa `efecto`), y `POSE_TIENDA` para los tres.

- [ ] **Step 1: Write the failing tests**
  - En `VISIBLES` de `tests/peinados.spec.js` agregar `'medallaPlatino', 'escudoFerritina', 'haloCelulaMadre'`
    (la prueba existente exige `data-accesorio="<id>"` y que no tape ojos, cejas, mochila ni burbujas).
  - En `tests/navegacion.spec.js`, prueba nueva `el halo de célula madre no sube más que el sombrero de mago`:
    con `hemi({ animo: 'euforico', equip: [id] })` dibujado en la página, el `top` del `data-accesorio` del halo es ≥ al
    del sombrero (`sombreroMagoNota`).
- [ ] **Step 2: Run to verify they fail**
  Run: `npx playwright test tests/peinados.spec.js tests/navegacion.spec.js --project=http -g "medallaPlatino|escudoFerritina|haloCelulaMadre|halo de célula" --trace off`
  Expected: FAIL (no hay `data-accesorio` de los tres).
- [ ] **Step 3: Dibujar los tres** (estilo de los demás: `LINEA`, `conVolumen`, `brilloD`):
  - Medalla de platino: `medallaSVG` con metal platino y cinta morada; gota de sangre roja al centro.
  - Escudo de ferritina: escudo redondo en la mano: anillo segmentado (cáscara) y núcleo de hierro con gránulos.
  - Halo de célula madre: anillo sobre la cabeza con glóbulo rojo, glóbulo blanco y plaqueta que giran.
  - `POSE_TIENDA` y animación propia para cada uno; con "reducir movimiento", quietos.
- [ ] **Step 4: Run to verify they pass**, más las pruebas de visibilidad y de salto completas de esos archivos.
- [ ] **Step 5: Láminas para Jorge**: cada accesorio con 3 caras, la pose de tienda, claro y oscuro.
- [ ] **Step 6: Commit**

### Task 2: Los 3 logros en el catálogo y en la tienda

**Files:**
- Modify: `js/catalogo.js` (3 exclusivos), `js/reglas.js` (`LOG`)
- Test: `tests/reglas.spec.js`, `tests/tienda.spec.js`, `tests/etapas-tienda.spec.js`, `tests/navegacion.spec.js`

**Interfaces:**
- Consumes: los ids de la Tarea 1.
- Produces: `LOG` con `bancoSangre` (tras `diezMil`), `ferritina` y `celulaMadre` (tras `vidaMedia`), cada uno con
  `progreso` `[va, meta, unidad]` e `item`.

- [ ] **Step 1: Write the failing tests**
  - `Progreso: tarjetas, aciertos por curso y los 15 logros` → `.logro` cuenta 15.
  - Tienda de un cachimbo: 82 accesorios, 9 a la venta, 73 bloqueados; exclusivos bloqueados: 16.
  - `CASOS` de `bloqueo`: `['medallaPlatino', 1, { total: 9000 }, { motivo: 'logro', logro: 'bancoSangre', fase: 2, va: 9000, meta: 18000, unidad: 'preguntas' }]`
    y `['escudoFerritina', 1, { streak: 120 }, { motivo: 'logro', logro: 'ferritina', fase: 2, va: 120, meta: 240, unidad: 'días' }]`.
  - Prueba nueva `logros largos: con 18 000 preguntas y 300 días seguidos se ganan los tres, una sola vez`:
    abrir con `total: 18000, streak: 300` → `logros` contiene los 3 ids, `owned` contiene los 3 accesorios,
    monedas +300; recargar no los repite. Después `streak: 0` → siguen ganados.
  - En la prueba de poses: `owned` incluye los 3 y cada tarjeta tiene su clase `anim-*`.
- [ ] **Step 2: Run to verify they fail** (`--project=http`, archivos de arriba). Expected: FAIL por cuentas y ids.
- [ ] **Step 3: Implementar** las 3 entradas de `CATALOGO` (`rareza: 'Exclusivo'`, `c: null`, `dias: null`,
  `obtiene: 'Logro «…»'`, `texto`, `hace`; textos con design:ux-copy) y las 3 de `LOG` con los valores de Global Constraints.
- [ ] **Step 4: Run to verify they pass**; luego `npm test`.
- [ ] **Step 5: Commit**

### Task 3: Documentación, capturas y revisión

**Files:**
- Modify: `SPEC.md` (3.9: 15 logros; 3.10: 82 accesorios, 16 exclusivos; Progreso: "los 15"; decisiones; plan)
- Test: `tests/capturas.spec.js` (las láminas de accesorios ya recorren todos los dibujados)

- [ ] **Step 1:** design:design-critique y design:accessibility-review de las tarjetas nuevas (claro y oscuro).
- [ ] **Step 2:** Actualizar SPEC.md.
- [ ] **Step 3:** `npm test`, `npm run capturas`, `npx prettier --check css js tests`, `node scripts/validar.js`.
  Expected: todo pasa; "Todo bien."
- [ ] **Step 4: Commit y push** a `logros-legendarios`.
