# Fondo vivo de Residente: plan

**Diseño:** `docs/superpowers/specs/2026-12-26-fondo-residente-design.md`. Se ejecuta en la misma sesión (executing-plans).

1. **Piezas.** `docs/hemi/recorte/piso.py` + referencias. `laboratorio.py` solo separa lo que se reutiliza y `hospital.py` deja
   ponerle zapato a la pierna delgada; sus salidas no cambian (se comprueba). Listo cuando se ven limpias sobre fucsia y sobre
   el piso.
2. **Pruebas primero** (`tests/fondos.spec.js`): las comunes pasan a correr también con Residente (imágenes, peso, porcentajes,
   nadie de espaldas, pies que no resbalan, alguien a la vista, Hemi sobre el piso, redibujar, quieto) y además:
   - el ascensor está abierto siempre que alguien entra o sale, y cerrado el resto del turno;
   - quienes trabajan en su sitio se mueven y no se salen de él (la prueba de Externo);
   - nadie se cruza en el pasillo angosto.
3. **Código.** `js/fondos.js`: `abre`, sendero cerrado sin desvanecerse. CSS: `.residente`, `.respira`, `.latido`, `.zeta`, piso.
4. **Mirar** a 390, 1000 y 1366 px y en video; crítica de diseño y accesibilidad.
5. **Cerrar:** SPEC, README del recorte, Prettier, suite completa, PR y video.

**Lo que puede fallar:** la gente encima de la esquina del mostrador al salir del ascensor; la silla de ruedas sobre la que está
estacionada; el del teléfono asomando detrás del monitor al mecerse; restos de fondo entre los rayos y los brazos.
