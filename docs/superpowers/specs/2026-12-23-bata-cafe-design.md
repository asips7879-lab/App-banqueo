# Bata manchada de café: ilustración de Jorge

**Qué y por qué.** Decimoctavo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/bata-cafe/`), aprobado con boceto el 23 de diciembre de 2026.

## Qué se ve

- **Puesta:** bata blanca de manga corta, con 5 lapiceros en el bolsillo, a la medida del cuerpo de Hemi.
- **La mancha:** según los exámenes terminados hoy: gotita (0), pequeña (1), mediana (2) o enorme (3 o más). Al día
  siguiente vuelve a la gotita.
- **Resultados:** al terminar un examen, la mancha crece con un rebote (del cuarto en adelante ya no cambia).
- **Sorpresa (pedido de Jorge al ver el video):** mientras la mancha crece, Hemi la mira sorprendido unos 3 segundos y
  luego vuelve a la cara de su nota. Cuanto mayor la mancha, más abre los ojos y la boca.
- **Tienda:** desde Interno por 298 monedas (precio de siempre); pasan las cuatro manchas sin parar, cada una
  con su cara de sorpresa.
- **Movimiento reducido:** la mancha cambia de tamaño sin rebote; en la tienda queda la enorme.
- **Textos:** los de siempre; ya decían lo que hace.

## Decisiones de quien construye

- Los exámenes de hoy salen de «Mis bancos» (`S.bancos`, por su fecha): no hay dato nuevo que guardar ni que unir con la
  nube. Por eso el repaso no cuenta.
- Con la cara de mewing no hay sorpresa: es una imagen y no tiene ese gesto.
- La tela se aplasta para caber bajo la boca; el bolsillo, los lapiceros y los botones conservan su proporción.

## Plan (prueba primero, `tests/bata-cafe.spec.js`)

- [x] Recorte (`docs/hemi/recorte/bata_cafe.py`), dibujo (`js/mascota.js`), cuenta del día (`js/logica.js`), animación
  (`css/estilos.css`), SPEC, README y todas las pruebas.
