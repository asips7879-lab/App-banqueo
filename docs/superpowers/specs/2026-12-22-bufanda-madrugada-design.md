# Bufanda de madrugada: ilustración de Jorge

**Qué y por qué.** Segundo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/bufanda-madrugada/`). Aprobado el 22 de diciembre de 2026.

## Qué se ve

- **Puesta:** rodea el cuerpo debajo de la boca, con el nudo de la luna a la izquierda. No tapa cara, mochila ni burbujas.
- **Siempre:** las puntas ondean suave.
- **De 0 a 5 a. m.:** se encienden la luna y las estrellas (la hora en que Hemi duerme).
- **Tienda:** desde el nivel 1 por 94 monedas (precio de siempre); Hemi camina con ella, con la luna encendida.
- **Movimiento reducido:** quieta; de madrugada la luna sigue encendida.
- **Texto:** «Qué hace» describe la bufanda azul noche en lugar de la de lana a rayas.

## Opciones

- **Banda, puntas y brillos por separado (elegida):** las puntas ondean suave y la bufanda se adapta al cuerpo.
- **Pasar los cuadros enteros:** pesa más y, sin adaptarla, tapa la boca y arrastra las puntas.

## Decisiones de quien construye

- Puntas más cortas que en el dibujo, y sin los remolinos ni las chispas de alrededor (caen sobre mochila y burbujas).
- Lo que cambia un accesorio en la tienda o en los resultados (`aprobo`, `hora`) va en `pose.ctx`.

## Plan (prueba primero, `tests/bufanda-madrugada.spec.js`)

- [x] Recorte (`docs/hemi/recorte/bufanda.py`), dibujo y pose (`js/mascota.js`), animación (`css/estilos.css`), texto
  (`js/catalogo.js`), SPEC, README y todas las pruebas.
