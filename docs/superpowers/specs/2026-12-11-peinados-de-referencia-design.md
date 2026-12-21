# Peinados con el dibujo de las referencias (diseño)

Pedido por el dueño después de aprobar la prueba del copete (opción A): el pelo recortado de su imagen, ajustado a
la cabeza de Hemi, se parece a su dibujo; el dibujado con código no.

## Intención
Que copete, rulos, afro y melena se vean como en `docs/hemi/referencias/{copete,rulos,afro,melena}.webp`. El
dueño dibuja (o encarga) a Hemi con un estilo que el código no logra imitar; usar su propio dibujo es la forma de que
se parezca.

## Objetivos
- Los 4 peinados usan el pelo recortado de su referencia, como en la prueba aprobada del copete
  (`antes-ahora.png`, `zoom-copete.png`): pegado al contorno de la cabeza, sin blanco entre pelo y cabeza.
- **Copete**: igual que la prueba aprobada. El mechón caído (variante `mechon`, cansado/agotado) sigue dibujado con
  código encima de la imagen.
- **Rulos y afro**: mismo método que el copete.
- **Melena**: dos imágenes. Atrás (todo el pelo que rodea al cuerpo) va detrás del cuerpo y de la mochila, como hoy
  `atras`; delante, solo el flequillo que pisa la frente. Los huecos donde en la referencia el brazo, las piernas,
  la mochila o las burbujas tapan el pelo se rellenan. La raya queda como en la referencia.
- **Checkpoint con el dueño**: la melena se le muestra (lámina) antes de hacer rulos y afro.
- Se borra el dibujo con código de los 4 peinados y los ayudantes que queden sin uso.

## Anti-objetivos (siguen las reglas de la Fase 0)
- El pelo no tapa ojos ni cejas en ninguna cara (incluido indignado), ni burbujas, ni la mano que saluda.
- Nada tapa la mochila ni cambia el color del cuerpo.
- No cambian ids, precios ni partidas guardadas.
- La app no gana dependencias ni frameworks; `index.html` sigue abriéndose con doble clic.

## Restricciones
- Las imágenes son archivos WebP en `img/peinados/` referenciados con `<image href>` (no van dentro de `js/`).
- Los programas de recorte van en `docs/hemi/recorte/` (Python + OpenCV, y un script Node con Playwright para
  medir a Hemi). El dueño aprobó esta excepción a "Node solo para desarrollo": la app y las pruebas no los usan.
- Pruebas: las 554 actuales siguen pasando (`npm test`), más las nuevas.

## Enfoques
- **A (elegido por el dueño)**: recortar el pelo de la referencia y ajustarlo por columnas a la cabeza de Hemi.
  Se parece a su dibujo; cuesta ~60 KB de imágenes y no se puede recolorear con código.
- **B**: seguir calcando con trazos SVG. Ya se intentó dos veces y no llega al estilo de la referencia.
- **C**: dibujar a Hemi entero desde la referencia (imagen). Rompería poses, ánimos y accesorios.

## Cómo (decidido)
- **Dónde va**: `copete.webp`, `rulos.webp`, `afro.webp` y `melena.webp` en la capa `cabeza`; `melena-atras.webp` en
  `atras`. Posición en unidades de Hemi (x, y, ancho, alto) en una tabla en `js/mascota.js`; `preserveAspectRatio="none"`.
  Por qué archivos: la tienda pinta muchos Hemis a la vez; con data URI cada uno cargaría ~15 KB más en el DOM.
- **Ajuste** (lo que hizo la prueba aprobada, en `docs/hemi/recorte/`):
  - medidas reales de Hemi sacadas de la app: el borde de arriba del contorno (`CUERPO_D`) y lo más alto de las
    cejas en todas las caras, columna por columna;
  - elipse del cuerpo de cada referencia → la de Hemi (118, 106, rx 70, ry 66);
  - sobre las cejas (x 78–160) el borde de abajo del pelo no baja de y = 52,5; en toda la cabeza (x 56–172) el pelo
    llega al contorno + 1; nunca a menos de 1,5 de una ceja; el estiramiento por columna se suaviza;
  - sello: los piquitos transparentes justo encima del contorno se pintan con la línea oscura;
  - ~~alfa a cero dentro de las burbujas~~: las burbujas se mueven y el pelo no, así que quedaban agujeros en el
    pelo y burbujas tapadas. Con un peinado de imagen, las burbujas y los brazos van encima del pelo (cambio tras
    la revisión final);
  - la franja rojiza que deja el recorte en el borde del pelo y el borde semitransparente o más claro que el pelo
    (halo en modo oscuro) se pintan con la línea;
  - la melena de atrás sigue debajo de la de delante hasta 1 dentro del contorno (cortadas en la misma línea
    quedaba una raya, porque delante se estira y atrás no); el mechón suelto en arco de la referencia queda con el
    fondo adentro, como en la referencia (cambios tras la revisión final);
  - el afro sube 10 unidades antes de ajustarse: si no, sobre las cejas se encogía a dos tercios y quedaba
    aplastado (decisión del constructor al recortarlo).
- **Pruebas de visibilidad**: hoy usan `elementFromPoint`, que en una `<image>` responde con su rectángulo entero.
  Pasan a comparar píxeles: Hemi con y sin el peinado, misma cara, en los mismos puntos (ojos, cejas, mochila y
  burbujas). Sin dependencias: captura de Playwright y lectura de píxeles en el navegador.
- **Carga**: una prueba comprueba que cada imagen referenciada carga en los dos proyectos (http y file).
- El mechón derecho del copete pisa el comienzo de la correa, como en la referencia (dicho al dueño).
- **Los peinados de imagen no rebotan aparte de la cabeza** (decisión del constructor, avisada al dueño con el
  plan): hoy `.hemi-cabeza` se anima por su cuenta (`hemi-gorro-salto` sube 4 px y gira 4°), y el pelo se
  despegaría de la cabeza hasta ~8 unidades al saltar, que es justo el blanco que el dueño pidió quitar. Los gorros
  siguen rebotando.

## Queda al constructor
- Los umbrales de color del recorte por referencia y cómo rellenar los huecos de la melena (p. ej. cierre
  morfológico del alfa + `cv2.inpaint`), mirando el resultado.
- La resolución y calidad WebP (meta: 3 px por unidad, ~10–20 KB por imagen).
- Cómo esperar la carga de las imágenes en pruebas y capturas.
