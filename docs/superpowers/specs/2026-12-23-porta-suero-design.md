# Porta-suero compañero: ilustración de Jorge

**Qué y por qué.** Decimosexto accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/porta-suero/`), del 23 de diciembre de 2026.

## Qué se ve

- **Inicio:** Hemi lo lleva en la mano izquierda, camina con él de izquierda a derecha y de vuelta, paso a paso
  (12 s; así lo pidió Jorge al ver la primera versión). El soporte se inclina, la bolsa se mece y el suero gotea lento.
- **Dormido o agotado:** no camina.
- **De perfil:** camina mirando hacia donde va (pedido de Jorge, con sus hojas `perfil-*`). Gira angostándose, y el
  dibujo de perfil (`perfilHemi`) se voltea para la vuelta: a la derecha jala el soporte, a la izquierda lo empuja. Es
  código y no foto para que siga cambiando de color con la salud. Lleva las batas, el estetoscopio, la libreta, el
  birrete y la mochila; con otro accesorio camina de frente, con los ojos hacia donde va.
- **Preguntas:** quieto y con goteo rápido.
- **Hemi feliz** (meta cumplida, buena nota): la bolsa sonríe, con corazones y estrellas.
- **Tienda:** desde el nivel 28 por 595 monedas (precio de siempre); se turnan goteo lento, rápido y carita.
- **Movimiento reducido:** quieto, con una gota a la vista.
- **Textos:** los de siempre.

## Decisiones de quien construye

- Va más cerca de Hemi que en la referencia, para que no se corte en el celular (probado desde 320 px).
- Pasea dentro de su recuadro, sin pasar sobre textos ni botones (se le propuso a Jorge así).
- El agarre es el del termómetro: palma detrás del tubo, dedos y pulgar por delante, y el brazo estirado.

## Plan (prueba primero, `tests/porta-suero.spec.js`)

- [x] Recorte (`docs/hemi/recorte/suero.py`), dibujo (`js/mascota.js`), animación (`css/estilos.css`), SPEC, README y
  todas las pruebas.
