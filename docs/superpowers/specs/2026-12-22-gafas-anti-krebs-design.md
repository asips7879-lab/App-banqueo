# Gafas anti-Krebs: ilustración de Jorge

**Qué y por qué.** Noveno accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/gafas-anti-krebs/`), del 22 de diciembre de 2026.

## Qué se ve

- **Puestas:** la montura azul con vidrios transparentes, sobre los ojos en todas las caras.
- **Pregunta de más de un minuto:** las gafas de la Hemi de arriba se empañan, con vapor y gotas. Salir y volver no
  reinicia el minuto; la pregunta siguiente sí.
- **Al responderla:** la Hemi que reacciona sale con las gafas empañadas y se limpian una vez, como en la secuencia (vapor,
  brillo, chispas y vidrios limpios), acierte o no. En simulacro no hay reacción: solo se empañan. En «Modo intenso»
  nunca se empañan: da 30 segundos por pregunta.
- **Tienda:** desde el nivel 8 por 213 monedas (precio de siempre), con la secuencia sin parar.
- **Movimiento reducido:** se empañan igual (es un cambio de estado, no un movimiento) y al responder ya están limpias.
- **Textos:** los de siempre; ya decían lo que hace.

## Decisiones de quien construye

- El vidrio limpio se redibuja en SVG casi transparente: el de la ilustración es celeste opaco y taparía los ojos.
- El minuto es `VAHO_SEGUNDOS` (`js/reglas.js`). Lo cuenta el CSS con un retraso, sin temporizador nuevo.
- Con Hemi enojado, la montura cruza las puntas de las cejas, como cualquier lente.

## Plan (prueba primero, `tests/gafas-anti-krebs.spec.js`)

- [x] Recorte (`docs/hemi/recorte/gafas.py`), dibujo (`js/mascota.js`), animación (`css/estilos.css`), aviso desde la
  pregunta (`js/vistas/banquear.js`), SPEC, README y todas las pruebas.
