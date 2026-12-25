# Fondo vivo de Externo: plan

**Diseño:** `docs/superpowers/specs/2026-12-25-fondo-externo-design.md`. Se ejecuta en la misma sesión (executing-plans).

1. **Piezas.** `docs/hemi/recorte/laboratorio.py` + referencias. `campus.py`: solo se protege su arranque y `pasos` acepta
   color de zapato; su salida no cambia (se comprueba). Listo cuando se ven limpias sobre fucsia y sobre el aula.
2. **Pruebas primero** (`tests/fondos.spec.js`), para Cachimbo y Externo:
   - las imágenes existen, no se rompen y pesan menos de 700 KB por etapa;
   - Externo ve el laboratorio; Interno en adelante, el provisional;
   - tapa todo el cuadro de 320 a 1920 px;
   - los trece se mueven, y lo que se mueve cada uno se nota (3 px de lámina o más);
   - nadie camina de espaldas, tampoco el profesor;
   - el de gafas nunca se ve dos veces ni desaparece;
   - con movimiento reducido están todos y quietos.
3. **Código.** `js/fondos.js`: `escena` única por etapa, `trabaja()` para los que no caminan, `queda` para el que va y vuelve.
   CSS: `.trabaja`, `.brazo` y sus animaciones, solo en porcentajes y grados.
4. **Mirar** a 390, 1000 y 1366 px y en video; crítica de diseño y accesibilidad; medir cuadros por segundo.
5. **Cerrar:** SPEC, README del recorte, Prettier, suite completa, PR y video.

**Lo que puede fallar:** huecos blancos al separarse una pieza; doble dibujo del de gafas al salir a caminar; el profesor
señalando fuera de la pizarra al voltearse; la mesa tapando mal al que pasa por detrás; el cuadro angosto de la computadora.
