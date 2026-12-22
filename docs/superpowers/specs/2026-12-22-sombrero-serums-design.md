# Sombrero de SERUMS: ilustración de Jorge

**Qué y por qué.** Octavo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/sombrero-serums/`). Aprobado el 22 de diciembre de 2026.

## Qué se ve

- **Siempre:** el sombrero con su pin. Se ven los ojos, las cejas, la mochila y todas las burbujas.
- **Con racha de 7 días o más:** la mariposa sigue la secuencia de Jorge: llega por la izquierda, vuela por encima, se
  posa con chispas y hojitas y pliega las alas. Luego las mueve despacio y cada 12 s da otra vuelta. Sale en todos los
  ánimos. Si se corta la racha, se va.
- **Tienda:** desde el nivel 8 por 238 monedas (precio de siempre), con la secuencia completa aunque no haya racha.
- **Movimiento reducido:** la mariposa queda posada y quieta.
- **Textos:** los de siempre; ya decían lo que hace.

## Opciones

- **Que dé vueltas cada cierto rato (elegida):** se ve el vuelo sin tener que coincidir con un momento.
- **Que vuele una sola vez, al cumplir los 7 días:** casi nadie la vería volar.

## Decisiones de quien construye

- Más chico que en el dibujo y corrido a la izquierda: a su tamaño, el ala tapaba una burbuja, que indica la salud.
- Las alas abiertas y cerradas son dos dibujos que el CSS alterna sin fundido.

## Plan (prueba primero, `tests/sombrero-serums.spec.js`)

- [x] Recorte (`docs/hemi/recorte/sombrero.py`), dibujo (`js/mascota.js`), animación (`css/estilos.css`), SPEC, README y
  todas las pruebas.
