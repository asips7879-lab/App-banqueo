# Logros secretos: plan

> Se ejecuta con superpowers:executing-plans, prueba primero. Los pasos usan casillas.

**Goal:** 5 logros secretos que se revelan al completar los normales, con sus premios, la 6.ª etapa y el Modo Leyenda.
**Spec:** `docs/superpowers/specs/2026-12-25-logros-secretos-design.md`
**Architecture:** entradas nuevas en `LOG`; la revelación y lo cumplido antes de tiempo van en `S.marcas`.

## Global Constraints
- Premios, pistas y condiciones exactos de la tabla del diseño. Ningún otro precio, XP, etapa ni meta cambia.
- Sin dependencias; scripts clásicos; AA en claro y oscuro; quieto con `prefers-reduced-motion`.

## Review Focus
- Racha de 365 cortada antes de revelar: el logro se gana igual.
- Partida vieja que cumple todo de golpe al abrir: revela, paga una sola vez cada premio.
- Dos dispositivos con la mitad de los normales cada uno: al unir, revela y no paga doble.
- Nivel 40 sin el logro: sigue Especialista en todos los textos, metas y misiones.
- Ganar «Jefe de servicio» con la bata larga puesta y sin dibujo de la nueva: no la pierde.

### Task 1: reglas y lógica
**Files:** `js/reglas.js`, `js/catalogo.js`, `js/logica.js`, `js/estado.js`, `tests/logros-secretos.spec.js`, `tests/ayudantes.js`
**Produces:** `LOGROS_NORMALES`, `secretosRevelados()`, `modoLeyenda()`, `ETAPA_JEFE = 5`, `MEDULA_ORO_PCT = 10`,
`resultadoExamen().medulaXp`, `S.leyendaActiva`
- [ ] Pruebas: premios exactos; bordes (18,9/19, 99/100 preguntas, 364/365, 39/40, 49 999/50 000); nada se gana antes de
  revelar; los 5 casos de Review Focus; Investigador II no hace falta; XP con y sin Médula de oro (monedas iguales); Pasarela
  sigue en 7.
- [ ] Verlas fallar, programar, verlas pasar, commit.

### Task 2: pantallas
**Files:** `js/vistas/{progreso,tienda,inicio,ajustes,ayuda,banquear}.js`, `js/mascota.js`, `css/estilos.css`, la misma prueba
- [ ] Pruebas: antes de revelar, Progreso dice «???», pista y cuántos van, y ni la tienda, ni Inicio en nivel 38, ni la guía
  nombran nada secreto; después, condición, premio y barra; evolución en resultados; interruptor y título de Leyenda; Hemi de la
  tienda sin contorno.
- [ ] Verlas fallar, programar, verlas pasar, capturas en claro y oscuro (360 y 1280 px), commit.

### Task 3: cierre
- [ ] `SPEC.md` (3.9, 3.10, sección 7), revisión de diseño y accesibilidad, Prettier, validador, suite completa, revisión de
  código, PR en borrador.
