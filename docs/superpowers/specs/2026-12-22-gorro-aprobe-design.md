# Gorro de «¡Aprobé!»: ilustración de Jorge

**Qué y por qué.** Primer accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/gorro-aprobe/`). Aprobado el 22 de diciembre de 2026.

## Qué se ve

- **Puesto:** el gorro con la borla quieta, más chico que en la ilustración: a ese tamaño se corta arriba y tapa una
  burbuja de O₂.
- **Resultados con 11 o más:** una vez, la estrella brilla, la borla se balancea y sale confeti. Con menos, nada. Con
  movimiento reducido, quieto.
- **Tienda:** se compra desde el nivel 1 por 77 monedas (precio de siempre); Hemi festeja y la secuencia se repite.
- **Texto:** «Qué hace» describe el birrete azul en lugar del cono de cartón, y ya no promete la cornetita.

## Opciones

- **Capas sobre un gorro fijo (elegida):** la borla se balancea suave y, si una imagen tarda, el gorro no parpadea.
- **Pasar los cuadros enteros:** más simple, pero pesa el triple, va a saltos y el gorro desaparece mientras carga.

## Plan (prueba primero, `tests/gorro-aprobe.spec.js`)

- [x] Recorte en capas (`docs/hemi/recorte/gorro.py`).
- [x] `DIBUJO_ACC` y `POSE_TIENDA` (`js/mascota.js`), animación (`css/estilos.css`), aviso de aprobado desde los
  resultados (`js/vistas/banquear.js`) y texto (`js/catalogo.js`).
- [x] El birrete de la evolución a Especialista reemplaza al gorro puesto, no sale encima.
- [x] SPEC, README y todas las pruebas.

## Fuera de alcance

El sonido de cornetita y una ilustración nueva para el birrete de Especialista.
