# Plan: Hemi reacciona al tocarlo

**Diseño:** `docs/superpowers/specs/2026-12-25-reacciones-hemi-design.md` y `2026-12-24-inicio-armario-design.md`.

**Archivos:** `js/reglas.js` (`TOQUES`), `js/mascota.js` (brazos nuevos, ojos con uno cerrado, brazos sueltos de una pose),
`js/movimiento.js` (`TOQUES_FLUIDOS`, `aRitmo`, `svg.partitura`), `js/reacciones.js` (nuevo: parte tocada, pose, enojo),
`js/vistas/inicio.js` (enlace, nube, botón), `js/nube.js` y `js/vistas/ajustes.js` (borrar el enojo), `css/estilos.css`,
`index.html`, `SPEC.md`, `js/vistas/ayuda.js`. **Pruebas:** `tests/reacciones.spec.js`.

1. **Parte tocada.** Clic real en cada parte → `parteTocada` da mano, correa, ojoI, ojoD, mejillaI, mejillaD, boca, barriga,
   cabeza, pieI, pieD, mochila. A 390 y 1280 px; con gorro, la cabeza.
2. **Reacción por color.** En los 4 colores, triste y dormido, las 12 partes cambian de cara o de pose y vuelven a su ánimo;
   el ritmo va de Hierro a blanco. Nada del estado guardado cambia.
3. **Clics seguidos.** Otro clic reemplaza al anterior sin salto; no camina mientras reacciona y después sí; el toque largo
   y el clic derecho no hacen reaccionar; a medio gesto de apertura o caminando, tampoco se descoloca.
4. **Enojo.** Clic 8, no; clic 9, brazos cruzados, nube y guardado; 10 s sin tocar, cero. 1 pregunta: baja los brazos; 5: la
   frase de contento una vez; otro día: nada. Cerrar sesión o reiniciar lo borra. Con repasos atrasados sigue su nube.
5. **Manos ocupadas y todo accesorio.** Con cada accesorio, ninguna reacción lo quita ni lo cambia de mano, ni da error.
6. **Accesible.** Enter en el botón = barriga; `role="status"` con la nube; con movimiento reducido cambia la pose y vuelve.
7. **Fluidez.** Ninguna reacción da saltos de un cuadro al siguiente (los límites de `tests/hemi.spec.js`).
8. Láminas de todas las reacciones por color, crítica de diseño y accesibilidad, SPEC, guía «?», Prettier y suite completa.
