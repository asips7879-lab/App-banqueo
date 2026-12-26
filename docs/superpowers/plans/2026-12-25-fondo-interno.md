# Fondo vivo de Interno: plan

**Diseño:** `docs/superpowers/specs/2026-12-25-fondo-interno-design.md`. Se ejecuta en la misma sesión (executing-plans).

1. **Piezas.** `docs/hemi/recorte/hospital.py` + referencias. `campus.py` solo separa `zancada()` de `pasos()`; su salida no
   cambia (se comprueba). Listo cuando se ven limpias sobre fucsia y sobre el hospital.
2. **Pruebas primero** (`tests/fondos.spec.js`): las de Cachimbo y Externo pasan a correr también con Interno (imágenes, peso,
   porcentajes, nadie de espaldas, pies que no resbalan con su propio paso, Hemi sobre el piso, redibujar, quieto) y además:
   - la ambulancia sale, da la vuelta y vuelve a su sitio; nunca se ve dos veces ni desaparece;
   - cuando pasa, nadie está en la calle delante de ella;
   - las luces cambian menos de tres veces por segundo;
   - siempre hay alguien a la vista en el celular.
3. **Código.** `js/fondos.js`: `cada`, `ciclo` y `vuelta()` para lo que rueda. CSS: `.interno`, `.sirena`, piso de Hemi.
4. **Mirar** a 390, 1000 y 1366 px y en video; crítica de diseño y accesibilidad.
5. **Cerrar:** SPEC, README del recorte, Prettier, suite completa, PR y video.

**Lo que puede fallar:** la ambulancia doble al pasar de una copia a la otra; alguien atropellado si cambian los tiempos; la
camilla flotando sobre el muro; los que cruzan por delante de Hemi; el cuadro angosto de la computadora.
