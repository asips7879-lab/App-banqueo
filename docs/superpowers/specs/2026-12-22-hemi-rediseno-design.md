# Rediseño del cuerpo de Hemi

**Pedido de Jorge (22 de diciembre de 2026):** que Hemi se vea en la app lo más exacto posible a sus láminas
(ángulos, estados, salud con poses y 4 colores). Vio un prototipo y pidió conservar los guantes blancos, pulirlo y
que todos los accesorios encajen.

## Enfoques

1. **Redibujar en SVG calcando las láminas (elegido).** Conserva animaciones, poses, los 4 colores y los accesorios.
   El trazo queda más limpio que el dibujo a mano.
2. Usar recortes de las láminas como imágenes. Trazo idéntico, pero solo existen las poses dibujadas, no se anima por
   partes y habría que rehacer los accesorios para cada pose.

## Decisiones

- **Mismas medidas:** el contorno del cuerpo (`CU`, `CUERPO_D`), la altura de los ojos y las manos no cambian, para que
  los accesorios sigan sirviendo. La vista 3/4 se logra corriendo la cara y lo que lleva en ella (`GIRO`).
- **Guantes blancos** (`MANOS`): abierta, suelta, puño, índice y pulgar. No están en las láminas; los pidió Jorge.
- **Mochila** pequeña, vino, con asa por delante; las burbujas van junto al hombro (`BURBUJAS`).
- **Piernas** 8 unidades más largas, con rodilla redondeada. Con botas de caña alta no se doblan.
- **Rojo intenso:** tono intermedio entre los dos de las láminas; en el más oscuro no se leían las caras.
- **Cara de mewing:** las 28 imágenes se rehicieron con los colores nuevos (`docs/hemi/recorte/medalla.py`) y el cuerpo va
  liso debajo.
- **Fuera de alcance:** las vistas de espalda, perfil, contrapicado y cenital; la app no las usa.

## Expresiones y movimiento (23 de diciembre de 2026)

Jorge pidió caras lo más exactas posible a sus láminas y un cuerpo menos rígido; mandó 9 láminas y 3 videos (sin usar
su audio).

- **Caras** (`MIRADAS`, `CEJAS`, `bocaHemi`): cada una con sus párpados, cejas, pupilas y boca. Las cejas bajas cortan el ojo.
- **Movimiento** (`js/movimiento.js`): se eligió calcular cada cuadro y no afinar el CSS, porque el CSS solo gira un brazo
  entero, sin doblarlo, y frena en cada pose. Una pista por parte (`PARTITURAS`), curvas sin frenado y retraso en muñeca,
  mano, mochila y gorro.
- **Poses de la tienda** (`POSES_FLUIDAS`): igual, con la mano llevando el objeto (la taza llega a la boca). Siguen con CSS
  las que imitan escenas de Jorge cambiando de dibujo: medalla de platino, mewing, escudo, halo y charco.
- **Porta-suero:** el perfil usa el cuerpo, las piernas y el piso nuevos; las piernas caminan cuadro a cuadro.

## Pruebas

`tests/hemi.spec.js` (guantes en todos los ánimos, posturas y colores; lentes y mascarilla dentro del cuerpo) más las de
cada accesorio (no tapan ojos, cejas, mochila ni burbujas).
