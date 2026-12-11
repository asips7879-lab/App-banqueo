# Melena vanidosa y espacio arriba — diseño corto

Fecha: 2026-12-11 · Rama: `logros-legendarios`

## Para qué

1. **Melena vanidosa.** Con la `melenaAlViento` puesta, Hemi se pone un poco vanidoso:
   se pasa la mano por la melena y posa con cara de modelo. La idea es que estrenar
   el peinado se sienta como un premio.
2. **Espacio arriba.** El afro (y cualquier sombrero alto) no debe salirse del
   recuadro cuando Hemi salta.

## Metas

- Tienda: la vitrina de `melenaAlViento` muestra el gesto animado.
- Inicio: si Hemi lleva la melena y su ánimo es `sonriente` o `feliz`, ese mismo gesto
  es su estado de reposo.
- Cara animada: ojos **entrecerrados** mientras se peina y un **guiño** al final de
  cada pasada. Boca `ladeada`.
- Nada que lleve en la cabeza se sale de la tarjeta en ningún momento del salto.

## Fuera de alcance

- Otros ánimos con melena (cansado, agotado, triste, muy triste, enojado, dormido,
  eufórico, indignado): siguen con su cara de siempre.
- Gestos nuevos para los otros peinados.
- No se cambia el tamaño de Hemi, ni la economía, ni los precios.

## Sería un fracaso si…

- La mano o la cara (ojos, cejas) quedan tapadas por el pelo.
- El gesto le gana al enojo o la tristeza: Hemi vanidoso cuando el estudiante abandonó
  la racha.
- El espacio extra deja a Hemi más chico o mueve el resto de la tarjeta de forma rara.
- Se rompe una partida guardada o una prueba de las que ya hay.

## Restricciones

- HTML, CSS y JS puros; sin dependencias. Hemi sigue en SVG.
- El pelo de imagen va pegado al cuerpo (no rebota aparte).
- Mochila y burbujas siempre visibles; nada cambia el color del cuerpo.
- Con `prefers-reduced-motion`: queda quieto en un cuadro con ojos entrecerrados y la
  mano sobre el pelo (sin guiño intermitente).

## Enfoques considerados

**Melena**

1. **Pose nueva con caras que ya existen (elegido).** Un brazo nuevo en `BRAZOS`
   (mano izquierda sobre la melena, derecha en la cadera), una clase de animación
   (`anim-melena`) y el cambio de ojos entrecerrados → guiño hecho en CSS, dibujando
   los dos juegos de ojos y alternándolos en sincronía con la mano. Reutiliza
   `POSE_TIENDA`, `entrecerrados`, `guino` y `ladeada`.
2. Dibujar una cara nueva "modelo". Más trabajo, más estilos que mantener, y las caras
   que hay ya cuentan la historia.

Cara: entre estática (A, B, mezcla D) y animada (E), el dueño eligió **E, animada**.

**Espacio arriba**

1. **Más aire arriba solo en las tarjetas donde salta (elegido).** Inicio (`.hero`) y
   Resultados (el Hemi de 150 px con `hop`); el Hemi chico de la respuesta
   (`.fb-hemi`) solo si una prueba muestra que se sale. Hemi conserva su tamaño.
2. Saltar menos o achicar a Hemi cuando lleva algo alto. Cambia el personaje y no
   arregla los demás sombreros.

## Decisiones tomadas

- `POSE_TIENDA.melenaAlViento = { animo: 'sonriente', ojos: 'entrecerrados', boca: 'ladeada', brazos: <pose nueva>, anim: 'anim-melena' }`.
- Inicio usa la misma pose cuando `S.equip` incluye `melenaAlViento` y `animo()` da
  `sonriente` o `feliz`, sin `indignado`.
- El guiño ocurre al final de cada pasada de la mano.
- La prueba del espacio usa el objeto de cabeza más alto (`sombreroMagoNota`, que
  llega a −5,3 en reposo) en el peor momento: cima del salto más el `hop` de entrada
  en Resultados. Así el arreglo vale para todos los sombreros, no solo el afro.
- Las pruebas que ya cuidan que el pelo no tape mano, ojos y cejas se extienden a
  la pose nueva.

## Lo que decide quien lo construya

- Recorrido exacto de la mano y puntos del brazo nuevo.
- Duración de la pasada y del guiño, y el vaivén leve del cuerpo.
- Cómo se alternan los ojos (dos grupos con keyframes, u otra forma equivalente).
- Cuántos píxeles de aire arriba en cada tarjeta, y si `.fb-hemi` lo necesita.
