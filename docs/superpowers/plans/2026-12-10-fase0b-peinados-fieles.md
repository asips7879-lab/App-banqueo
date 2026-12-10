# Fase 0b: peinados fieles y estetoscopio ancho — Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Copete, melena y rulos parecidos a sus referencias; estetoscopio al ancho del cuerpo.

**Architecture:** Solo cambian dibujos en `js/mascota.js` (`DIBUJO_ACC` y `estetoscopioSVG`) y pruebas en
`tests/peinados.spec.js`. Las pruebas de visibilidad, mano, ids y combinación de la Fase 0 son la guarda.

**Tech Stack:** SVG en JavaScript clásico, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-peinados-fieles-design.md`

## Global Constraints
- Sin dependencias nuevas; `npx prettier --write css js tests` (nunca sobre index.html).
- El pelo no tapa ojos, cejas, burbujas ni la mano que saluda; nada tapa la mochila.
- Commits terminan con las líneas de atribución de la sesión.

## Review Focus
1. Cara indignada y enojada con cada peinado (cejas altas): lo cubre la prueba de visibilidad.
2. Estetoscopio con la mascarilla, el ambo y las batas (etapas 2 y 4): la lámina «todo junto» y las batas.
3. Estetoscopio en la pose de la tienda (`brazos: 'pecho'`): que la mano no quede rara sobre el tubo.
4. Peinados a 48 px y en oscuro: la lámina.
5. Rulos más livianos: que el SVG con rulos no crezca respecto de hoy.

---

### Task 1: Estetoscopio ancho
**Files:** `js/mascota.js` (`estetoscopioSVG`, `DIBUJO_ACC.estetoscopio`, `DIBUJO_ACC.estetoscopioArcoiris`),
`tests/peinados.spec.js`.

- [ ] Prueba `el estetoscopio ocupa el ancho del cuerpo, encima de la mascarilla`: para `estetoscopio` y
  `estetoscopioArcoiris` con `mascarillaTurno`, `accesorioEn` en (62, 140) y (174, 140) da el estetoscopio, y en
  (118, 150) también (va encima de la mascarilla).
- [ ] Correrla: FAIL (hoy el tubo va de x 81 a 153).
- [ ] Redibujar como la maqueta B: olivas en ≈ (58, 122) y (178, 122), tubos que bajan por los bordes y se juntan
  abajo al centro (≈ 120, 176), campana colgando a la derecha. `corrido: [0, 0]` en los dos.
- [ ] Correr `tests/peinados.spec.js` y `tests/tienda.spec.js -g estetoscopio` en http: PASS.
- [ ] Commit «Estetoscopio al ancho del cuerpo, como colgado del cuello».

### Task 2: Copete fiel
**Files:** `js/mascota.js` (`DIBUJO_ACC.copeteJefeGuardia`).
- [ ] Redibujar según el diseño (tupé liso con cresta y mechón atrás). Mantener la variante `mechon`.
- [ ] Correr `tests/peinados.spec.js` en http: PASS. Mirarlo al lado de `copete.webp` (sonriente, indignado, cansado,
  pose de tienda, 48 px).
- [ ] Commit «Copete redibujado: tupé liso con cresta, como la referencia».

### Task 3: Melena fiel
**Files:** `js/mascota.js` (`DIBUJO_ACC.melenaAlViento`).
- [ ] Redibujar `atras` y el frente según el diseño (ondas, raya al costado, puntas curvas hacia afuera). El mechón
  delantero derecho no pasa de x ≈ 184 (no tapa la correa).
- [ ] Correr `tests/peinados.spec.js` en http: PASS. Mirarla al lado de `melena.webp`.
- [ ] Commit «Melena redibujada: ondas suaves y puntas curvas, como la referencia».

### Task 4: Rulos fieles
**Files:** `js/mascota.js` (`DIBUJO_ACC.rulosEsponjosos`), `tests/peinados.spec.js`.
- [ ] Prueba guarda `los rulos no pesan más que antes`: el SVG de `hemi({ equip: ['rulosEsponjosos'] })` mide menos
  de 45 000 caracteres (hoy 58 407; Hemi sin nada 27 176).
- [ ] Correrla: FAIL (58 407).
- [ ] Redibujar según el diseño (rizos sueltos en «c» y «s», puntas que salen del borde, menos densos).
- [ ] Correr `tests/peinados.spec.js` en http: PASS. Mirarlos al lado de `rulos.webp`.
- [ ] Commit «Rulos redibujados: rizos sueltos en c y s, como la referencia».

### Task 5: Lámina, verificación y mostrar
- [ ] `npx playwright test --project=capturas -g peinados` y regenerar la comparación con las referencias.
- [ ] `npm test` completo, `npx prettier --check css js tests`, `node scripts/validar.js`: todo verde (548 + 2 nuevas × 2 proyectos = 552).
- [ ] Revisión final con un revisor nuevo; mostrar al dueño y esperar su aprobación de la Fase 0.
