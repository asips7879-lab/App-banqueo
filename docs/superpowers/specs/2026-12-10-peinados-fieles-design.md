# Peinados fieles a la referencia y estetoscopio al ancho del cuello (diseño corto)

Revisión de la Fase 0 pedida por el dueño al ver la lámina y la comparación con `docs/hemi/referencias/`.

## Intención
El copete, la melena y los rulos de la Fase 0 no se parecen lo suficiente a las referencias: el copete parece gorra,
la melena tiene puntas en zigzag y los rulos parecen un gorro de bolitas. El dueño quiere que se parezcan a sus
dibujos. Además, el estetoscopio debe ocupar el ancho del "cuello" de Hemi, como uno real, y seguir encima de la
mascarilla.

## Objetivos
- **Copete** (`copete.webp`): tupé liso y brillante, con cresta alta que se curva hacia atrás sobre la frente y un
  mechón redondo atrás a la derecha. Mechones como líneas largas y suaves que siguen el peinado (sin zigzag). Se
  mantiene la variante `mechon` (cansado/agotado).
- **Melena** (`melena.webp`): ondas suaves, raya al costado, volumen arriba, cae detrás del cuerpo por los dos
  lados y termina en puntas que se curvan hacia afuera. Mechones como líneas largas onduladas.
- **Rulos** (`rulos.webp`): rizos sueltos dibujados con líneas en «c» y «s», borde irregular con puntas de rizo que
  salen; menos denso que ahora (también pesa menos).
- **Estetoscopio** (opción B elegida por el dueño): el dibujo actual (olivas arriba, U por delante, campana
  colgando) pero más ancho: las olivas llegan a los bordes del cuerpo y la U ocupa todo el ancho. Vale para
  `estetoscopio` y `estetoscopioArcoiris` (mismo `estetoscopioSVG`), con `corrido: [0, 0]`.

## Anti-objetivos (siguen las reglas de la Fase 0)
- El pelo no tapa ojos, cejas (ninguna cara, incluido indignado), burbujas ni la mano que saluda.
- Nada tapa la mochila ni cambia el color del cuerpo.
- El estetoscopio sigue encima de la mascarilla (capa `cuello`).

## Enfoques
- Estetoscopio: **A** colgado del cuello (puntas por los costados) se parecía a un tirante sin cuello visible;
  **B** (elegido) amplía el dibujo actual al ancho del cuerpo y se lee bien a 48 px.
- Peinados: no hay alternativa real; se redibujan sobre las mismas piezas (`conVolumen`, `curvaSuave`,
  `formaAhusada`, `PELO`) mirando la referencia, con las pruebas de visibilidad como guarda.

## Queda al constructor
Las formas exactas, mirando cada referencia al lado del dibujo. Los colores sueltos nuevos van en `PELO`.
