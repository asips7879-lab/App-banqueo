# Fondo vivo de la etapa Cachimbo

**Pedido de Jorge (24 de diciembre de 2026):** el campus al atardecer, donde está Hemi en Inicio, con el fondo y los
personajes en movimiento, encajado en ese cuadro. Cinco láminas sin gente y cinco con gente
(`docs/hemi/referencias/fondo-cachimbo/`). Las otras cuatro etapas llegarán igual; mientras, llevan el fondo provisional.

## Cómo se ve

- La lámina del campus es más ancha que el cuadro: cuando Hemi camina, la «cámara» lo sigue y se va descubriendo el resto.
  Camino al casillero se queda quieta.
- Siete grupos caminan por los senderos moviendo las piernas, más pequeños cuanto más lejos, y pasan por detrás de los
  faroles y de la jardinera. La pareja de la banca y los dos rojos conversan en su sitio.
- El cielo se corre despacio detrás de la torre; cruzan aves y caen unas hojas.
- Con «reducir movimiento», todo quieto. Es decoración: el lector de pantalla no lo lee.

## Cómo se pensó hacer

| Camino | A favor | En contra |
|---|---|---|
| Un video en bucle | Una sola pieza | Pesa varios MB, no sigue a Hemi, se corta en el bucle |
| Las láminas alternadas | Sencillo | La gente salta de un sitio a otro, no camina |
| **Piezas recortadas y animadas por el navegador** (elegido) | 650 KB, sigue a Hemi, sirve en todo tamaño | Hay que recortar cada etapa |

## Piezas

- `docs/hemi/recorte/campus.py` separa el cielo, recorta a los personajes de sus láminas y les fabrica un paso de 12 cuadros
  con sus propias piernas. Sale `img/fondos/cachimbo/`.
- `js/fondos.js`: `FONDOS[etapa]` (senderos, personajes, lo que los tapa), `fondoHtml(etapa)` y `animarFondo(cuarto, etapa)`.
  Una etapa nueva es una entrada más en `FONDOS`.
- `js/paseo.js`: la cámara (`--camara`) va con los mismos tiempos que Hemi, y sus pasos cuentan lo que avanza el fondo, para
  que el pie no resbale.
- Todo se mide en píxeles de la lámina (2000 × 1125); `--u` es uno en pantalla. En las animaciones, solo porcentajes: Chrome
  no corrige lo que ya está pintando si cambia el tamaño del cuarto.

Lo vigila `tests/fondos.spec.js`.
