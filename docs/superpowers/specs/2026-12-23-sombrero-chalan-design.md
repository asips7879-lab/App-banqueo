# Sombrero de chalán: ilustración de Jorge

**Qué y por qué.** Decimonoveno accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/sombrero-chalan/`), del 23 de diciembre de 2026.

## Qué se ve

- **Al abrir la app:** Hemi agarra el ala, levanta el sombrero con la boca bien abierta, hace la venia y se lo vuelve a
  poner. Una vez, en 5 s. Solo sonriente o feliz y con la mano izquierda libre.
- **El resto del tiempo y en las preguntas:** puesto y quieto.
- **Tienda:** desde el nivel 28 por 595 monedas (precio de siempre), con el saludo repitiéndose.
- **Con el porta-suero:** se ve también de perfil.
- **Movimiento reducido:** puesto y quieto.
- **Textos:** los de siempre; ya decían lo que hace.

## Decisiones

- La mano que agarra el ala y la sonrisa se rehicieron (pedido de Jorge): la boca `grande` que Hemi ya tiene y un guante
  nuevo, la `pinza`: tres dedos sobre el ala, el pulgar por debajo y la muñeca fuera del borde. La mano lleva el
  sombrero de un sitio al otro.
- Va al centro de la cabeza (pedido de Jorge) y baja hasta justo encima de las cejas, sin tapar ninguna.
- Si el Inicio se vuelve a dibujar a medio saludo (llegan los datos de la nube), el saludo sigue donde iba (`--saludo`).
- El saludo se mueve con la partitura `chalan` de `js/movimiento.js` (PR 43); en el CSS solo queda el cambio de dibujo. Al
  terminar se redibuja a Hemi con su pose normal.
- De 641 a 1023 px Hemi se corre 22 px a la derecha, para que el sombrero en alto no pise el texto.

## Plan (prueba primero, `tests/sombrero-chalan.spec.js`)

- [x] Recorte (`docs/hemi/recorte/chalan.py`), dibujo y pose (`js/mascota.js`), saludo (`js/vistas/inicio.js`),
  animación (`css/estilos.css`), SPEC, README y todas las pruebas.
