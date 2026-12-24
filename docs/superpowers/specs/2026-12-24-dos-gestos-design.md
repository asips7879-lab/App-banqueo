# Dos gestos seguidos al abrir la app (24 de diciembre de 2026)

**Pedido de Jorge:** si el usuario lleva varios accesorios con gesto, que Hemi haga los de máximo dos, uno después del
otro, nunca a la vez.

## Cómo funciona (aprobado por Jorge)

- **Cuándo:** una vez, al abrir la app, en Inicio. Unos 10 segundos; luego, la pose de siempre.
- **Cuáles:** los de los dos últimos accesorios que se puso (`S.equip` guarda ese orden), en ese orden.
- **Iguales:** si dos comparten gesto, se hace una vez y el turno pasa al anterior.
- **Manos:** si el gesto necesita una mano que ya sostiene otra cosa, se salta.
- **Ánimo:** solo sonriente o feliz; nunca indignado. Con movimiento reducido, quieto.
- La tienda no cambia.

## Decisiones menores

- La cara de mewing y la melena ya tienen un gesto que se repite siempre en Inicio: cuenta como uno de los dos y va al
  final, así que antes va solo uno más.
- Los gestos cortos se repiten hasta durar unos 3 segundos y medio.
- El termómetro muestra la racha llena: su gesto sale solo con 7 días o más de racha.
- La tienda finge la hora (bufanda), la nota (gorro de «¡Aprobé!») y la racha; en Inicio valen las de verdad.
- Entre un gesto y otro los brazos pasan de una pose a la otra en medio segundo, sin salto.

## Alternativas descartadas

- **Partituras escritas para cada pareja:** más de mil combinaciones.
- **Encadenar en el CSS:** cada gesto tiene su duración y sus dibujos; un temporizador en `js/vistas/inicio.js` que cambia
  el dibujo al terminar reutiliza `POSE_TIENDA` y `POSES_FLUIDAS` tal cual.
