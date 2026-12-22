# Corbatín de pediatra: ilustración de Jorge

**Qué y por qué.** Undécimo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/corbatin-pediatra/`), del 22 de diciembre de 2026.

## Qué se ve

- **Puesto:** en el cuello, bajo la boca, con el tamaño del dibujo de Jorge. Va encima de batas y polos.
- **Cuando Hemi celebra** (nota de 17 o más, o subir de nivel): toma impulso, gira como hélice con estela, corazones y
  destellos, frena y queda derecho. En los resultados lo hace dos veces.
- **Tienda:** desde el nivel 8 por 213 monedas (precio de siempre), girando sin parar.
- **Movimiento reducido:** queda quieto y derecho.
- **Textos:** los de siempre; ya decían lo que hace.

## Decisiones de quien construye

- El giro es el mismo dibujo rotado por CSS: no hacen falta los cuadros `giro-*`, que quedan de referencia.
- Las líneas de giro se redibujan en SVG, porque en las ilustraciones el corbatín las tapa.
- El Modo Hierro (eufórico) no cuenta como celebrar: en Inicio giraría todo el día.

## Plan (prueba primero, `tests/corbatin-pediatra.spec.js`)

- [x] Recorte (`docs/hemi/recorte/corbatin.py`), dibujo (`js/mascota.js`), animación (`css/estilos.css`), SPEC, README y
  todas las pruebas.
