# Medalla de platino, cara de mewing y video del logro «Banco de sangre» — diseño

Fecha: 20 de diciembre de 2026. Rama: `logros-legendarios`.

## Intención

El logro «Banco de sangre» (18 000 preguntas) es el premio más largo de la app. Jorge quiere que se sienta
grande y que lleve **su propio arte**, no un dibujo nuestro: su medalla en Hemi, una "cara de mewing" (el
meme de la mandíbula marcada) que transforma a Hemi y un video de celebración que pausa la app en el momento
en que se gana. Es lo mismo que se hizo con los peinados: recortar sus ilustraciones y ponerlas sobre el Hemi
de la app.

## Lo que decidió Jorge (20 de diciembre de 2026)

1. **Medalla:** plateada, cinta morada y gota de sangre roja al centro. Se usa su ilustración, recortada y
   puesta como los peinados.
2. **Cara de mewing, opción B:** con la cara puesta, Hemi la muestra cuando está de buen ánimo y vuelve a su
   cara cuando está triste, cansado, dormido o enojado, para no perder esos avisos.
3. **Transformación al ganar el logro:** Hemi queda con la medalla y la cara de mewing puestas. El estudiante
   puede quitarse la cara cuando quiera (y volver a ponérsela). Sin ella, Hemi es el de siempre con la
   medalla (imágenes 53 y 54 de Jorge).
4. **La cara es un accesorio aparte**, «Cara de mewing», con su tarjeta en la tienda (opción 1). Ocupa el
   espacio de la cara (no va con mascarilla, bigote ni barba) y se puede usar sin la medalla. Su tarjeta
   siempre muestra la animación.
5. **Video:** aparece al instante al ganar el logro, como una pausa de la app.
6. **Animación en el Inicio y en la tienda:** el Hemi de la app imita el video (opción A), en el Inicio solo
   si tiene la cara puesta.
7. **Pálido y blanco (cambio del 20 de diciembre):** con la cara puesta, Hemi pálido o blanco también lleva
   la cara de mewing, pero cansada (pálido) o agotada (blanco), en su color.

## Metas

- Que la medalla y la cara se vean como en las ilustraciones de Jorge, sobre el Hemi de la app.
- Que la cara se funda con el cuerpo: sin parche ni borde visible, en los cuatro colores de salud (rojo
  normal, Modo Hierro, pálido y blanco).
- Que el video celebre el logro en el momento exacto, en celular y computadora, con sonido cuando se pueda.
- Que poner y quitar la cara funcione como cualquier accesorio y se sincronice entre dispositivos.

## No metas

- No redibujar la medalla ni la cara en SVG.
- No cambiar el cuerpo de Hemi por el de las láminas (en forma de huevo, sin guantes): se queda el Hemi de la
  app, con sus guantes.
- No usar las vistas de lado de la medalla, la medalla de gota plateada ni los planos y ángulos (imágenes 40
  a 52): son referencia.
- No hay botón para volver a ver el video (opción C, no elegida) ni video dentro del Inicio o la tienda
  (opción B, no elegida).
- El escudo de ferritina y el halo de célula madre quedan para después, con sus propias ilustraciones.

## Anti-metas (sería un fracaso aunque funcione)

- Que se note dónde empieza la imagen de la cara (parche de otro rojo, borde duro).
- Que la medalla o la cara tapen la mochila o las burbujas, o cambien el color del cuerpo fuera de la cara.
- Que la cara de mewing esconda un aviso: Hemi triste, dormido, enojado, indignado (repaso atrasado) u
  obnubilado (nota muy baja) muestra su cara de siempre; cansado y agotado se notan en la cara de mewing
  cansada o agotada, en su color y con su sudor.
- Que el video corra el reloj del simulacro o deje al estudiante atrapado sin poder saltarlo.
- Que la app cargue más lento: el video solo se descarga cuando se gana el logro.

## Restricciones

- HTML, CSS y JavaScript puros, sin dependencias nuevas; `index.html` sigue abriendo con doble clic
  (`file://`): imágenes y video por ruta relativa.
- Python con OpenCV solo en `docs/hemi/recorte/` o en el scratchpad (el programa de recorte que ya existe).
- Las partidas viejas cargan.
- Pruebas primero, sobre todo en monedas; la suite completa, capturas, Prettier y el validador antes de dar
  por terminado.
- Celular (Android y iPhone) y computadora, tema claro y oscuro. Botones de al menos 44 px, contraste AA y
  `prefers-reduced-motion`.
- Nada tapa ni cambia el color del cuerpo de Hemi fuera de la cara; la mochila y las burbujas siempre se ven.

## Enfoques considerados

**Cómo poner el arte en la app**

- **Recortar las ilustraciones e insertarlas en el SVG de Hemi con `<image>`** (como `PEINADOS_IMG`).
  Elegido: lo pidió Jorge y ya funciona con los peinados.
- Redibujar en SVG: descartado, Jorge no quiere dibujos nuestros.
- Usar las láminas o cuadros del video en lugar de Hemi: descartado, el Hemi de las láminas es otro (forma
  de huevo, sin guantes) y perdería sus ánimos, colores de salud y accesorios.

**La animación en el Inicio y en la tienda**

- **A. El Hemi de la app imita el video** con sus brazos y la cara recortada. Elegida: se ve como el resto
  de la app, no pesa y no interrumpe.
- B. El video dentro del recuadro de Hemi: se vería pequeño, con el otro Hemi y fondo beige, y descargaría
  ~1 MB cada vez.
- C. Un botón «Ver animación»: no elegido.

**Poner y quitar la cara**

- **1. Accesorio aparte** «Cara de mewing». Elegido: usa los botones, el guardado y la sincronización que
  ya existen.
- 2. Interruptor dentro de la tarjeta de la medalla: un dato y un control nuevos, y casos raros con bigotes y
  mascarillas.

## Diseño

### Material de Jorge

| Imagen | Qué es | Para qué se usa |
|---|---|---|
| 35 | Hemi con mewing de pie, de frente | Fuente de la cara de frente |
| 36, 37, 38 | Poses «shh», señala la mandíbula, «¡Bye bye!» | Referencia de las poses |
| 39 | Medalla de frente con gota roja | Fuente de la medalla |
| 53, 54 | Hemi normal con la medalla, celebrando | Dónde va la cinta y pose de la tarjeta de la medalla |
| Video (último cuadro) | Hemi con mewing guiñando el ojo | Fuente de la cara con guiño |
| 56 | Hemi con mewing cansado (mano en la frente, resopla) | Fuente de la cara cansada (pálido); sin la mano ni la nube |
| 55 | Hemi con mewing agotado (sentado, lengua afuera) | Fuente de la cara agotada (blanco) |
| 40–52 | Otras vistas de la medalla, planos y ángulos | Solo referencia (no se guardan en el repositorio) |

Las imágenes usadas se guardan en `docs/hemi/referencias/medalla-platino/` en `.webp`.

### La medalla en Hemi

- Archivo `img/logros/medalla-platino.webp`, recortado de la imagen 39 con el programa de
  `docs/hemi/recorte/`. Reemplaza al dibujo SVG de `medallaPlatino`; las medallas de plata y oro no cambian.
- Va como en las imágenes 53 y 54: la cinta sale por los costados de la cara (el borde de la depresión),
  pasa por delante del cuerpo sin tocar los ojos, la boca ni la cara de mewing, y la medalla cuelga debajo del cuerpo, delante de
  las piernas. En el borde del cuerpo la cinta se corta, como si siguiera por detrás.
- Los brazos van por encima de la medalla, como hoy.

### La cara de mewing (accesorio `caraMewing`)

- **Catálogo:** espacio `cara`, rareza «Exclusivo», se obtiene con el logro «Banco de sangre», sin precio.
  Nombre «Cara de mewing». Los textos de la tarjeta («texto» y «Qué hace») se escriben con ux-copy; el «Qué
  hace» debe decir que vuelve a su cara cuando está triste, enojado o dormido (cansado y agotado tienen su
  propia cara de mewing, decisión 7).
- **Imágenes:** `img/caras/mewing.webp` (de frente, de la imagen 35), `img/caras/mewing-guino.webp` (con
  guiño, del último cuadro del video), `img/caras/mewing-cansado.webp` y `img/caras/mewing-agotado.webp` (de
  las imágenes 56 y 55).
- **Posición:** sobre la depresión de la cara, con los ojos de la imagen donde están los ojos de Hemi
  (`OJOS`), para que los lentes sigan quedando bien. La piel de la imagen se recolorea al rojo de Hemi
  (`PIEL.normal`) y el borde se difumina, para que no se note la unión.
- **Color:** la piel de la cara toma el color de la salud de Hemi (`PIEL.normal`, `PIEL.hierro`,
  `PIEL.palido` o `PIEL.blanco`), y las líneas oscuras siguen oscuras. Pueden ser archivos ya recoloreados o
  un filtro SVG; lo decide quien lo construya, pero lo comprueba una prueba de color en los cuatro.
- **Cuándo se ve (opción B, con el cambio de pálido y blanco):** con la cara puesta y sin estar indignado:
  - ánimo sonriente, feliz, saltando, eufórico, celebrando, serio o pensando: la cara de mewing de siempre;
  - ánimo cansado: la cara de mewing cansada; ánimo agotado: la agotada (con el sudor de siempre encima).
  En los demás casos (triste, muy triste, enojado, dormido, obnubilado, indignado) Hemi muestra su cara de
  siempre y la imagen no se dibuja. En la app, cansado va con pálido y agotado con blanco, así que en pálido y
  blanco casi siempre se ve la cara cansada o agotada.
- **Mientras se ve:** no se dibujan los ojos ni la boca de Hemi ni las ojeras del Residente. Lentes, gorros y
  peinados siguen encima. El parpadeo y la mirada que sigue al puntero no se aplican.

### El logro «Banco de sangre»

- Al llegar a 18 000 preguntas da **300 monedas, la medalla y la cara**, y **se pone las dos**: reemplazan lo
  que haya en los espacios de cuello y cara (por ejemplo, un bigote). Solo este logro pone sus premios
  automáticamente.
- Las tarjetas bloqueadas de los dos accesorios muestran el avance del logro (x / 18 000 preguntas).
- En Progreso, el logro nombra los dos premios.
- Una partida que ya tiene el logro pero no la cara la recibe al cargar, sin ponérsela.
- Las monedas se pagan una sola vez (libreta `S.pagos`, como los demás logros).

### El video del logro (la pausa)

- **Archivo:** `video/banco-sangre.mp4`, en vertical para celular (Jorge lo pidió así): 9:16, 720 × 1280,
  H.264 con sonido AAC, de 1,2 MB como máximo. Imagen fija `img/logros/banco-sangre.webp` (último cuadro).
  Se descargan solo al ganar el logro.
- **Encuadre:** una «cámara» sigue a Hemi cuadro por cuadro (siempre entero de ancho: mano que saluda,
  mochila y burbujas de O2), con el encuadre de un 4:5 abajo. Lo que sobra arriba es confeti cayendo, sacado
  de los costados del mismo video en otros momentos (sin espejo, con la luz pareja). El globo «¡BYE BYE!» se
  mueve arriba a la derecha de la cabeza de Hemi, con su misma animación, y donde estaba queda el fondo
  limpio. Así Hemi no se achica al final. Lo hace `docs/hemi/recorte/video.py`.
- **Cuándo:** en el momento en que se gana el logro, en cualquier pantalla. Es una ventana modal por encima de
  todo, con fondo oscuro; el video ocupa el ancho en celular, con «Saltar» encima del video (arriba, en el
  confeti) para que quepa, y en computadora se limita por el alto de la pantalla.
- **Sonido:** arranca solo y con sonido. Si el navegador no lo permite (por ejemplo, al abrir la app sin
  haber tocado nada), arranca sin sonido y aparece «Activar sonido».
- **Saltar:** botón «Saltar» y tecla Esc todo el tiempo.
- **Al terminar o saltar:** muestra «¡Logro: Banco de sangre!», el premio («+300 monedas · Medalla de platino
  · Cara de mewing») y «Continuar», que cierra la ventana y deja a Hemi transformado. Para este logro no sale
  el aviso chico de siempre.
- **Movimiento reducido o video que no carga:** no hay video; se ve la imagen fija con el mismo texto y
  «Continuar».
- **Simulacro:** si el logro se gana a mitad de un simulacro (el total sube con cada respuesta), el reloj se
  detiene mientras la ventana está abierta.
- **Otros dispositivos:** el video sale solo en el dispositivo donde se gana; la sincronización no lo repite.
- Si en la misma respuesta se ganan otros logros, esos salen con el aviso de siempre.
- El dato «este logro tiene video» va en el logro, para que el escudo y el halo puedan usarlo después.

### Hemi imita el video (Inicio y tienda)

- **Secuencia** en bucle con una pausa, como la melena:
  1. «Shh»: dedo índice sobre los labios.
  2. Señala la mandíbula con el índice, con un brillo que recorre la mandíbula.
  3. Saluda con la mano abierta, guiña un ojo (cambia a `mewing-guino`) y aparece un globo «¡Bye bye!».
- Se hace con los brazos SVG de Hemi (con guantes): dos posturas de brazos nuevas («shh» y «mandíbula») y el
  saludo que ya existe.
- **Inicio:** es la pose de reposo cuando tiene la cara puesta y Hemi está sonriente o feliz (como la
  melena). Cansado o agotado no la hace: se queda quieto con su cara de mewing cansada o agotada. Si además
  lleva la melena, gana la cara de mewing.
- **Tienda:** la tarjeta de «Cara de mewing» muestra siempre esta secuencia, solo con la cara. La tarjeta de
  la medalla muestra a Hemi con su cara normal celebrando como en las imágenes 53 y 54: primero el puño arriba
  con ojos brillantes, luego los dos brazos arriba con lágrimas de alegría.
- **Movimiento reducido:** sin animación, como las demás poses.

### Pruebas (se escriben primero)

- **Reglas:** a las 18 000 preguntas se dan 300 monedas, la medalla y la cara, y quedan puestas (reemplazan
  el bigote o la medalla que hubiera). Las monedas se pagan una vez.
- **Migración:** una partida con el logro y sin la cara la recibe sin ponérsela.
- **Mascota:** con la cara puesta y buen ánimo se dibuja la cara de mewing y no los ojos ni la boca; cansado
  y agotado dibujan la cara cansada o la agotada; con triste, muy triste, enojado, dormido, obnubilado o
  indignado se ven los ojos y la boca de siempre.
- **Píxeles:** la cara y la medalla no tapan la mochila ni las burbujas; la piel junto al borde de la cara
  tiene el color del cuerpo en los cuatro colores de salud; la medalla se ve entera y no tapa la cara.
- **Video:** al ganar el logro aparece la ventana con el video; «Saltar» y Esc llevan al premio; «Continuar»
  cierra; con movimiento reducido no hay video; el reloj del simulacro no avanza con la ventana abierta; los
  demás logros siguen con su aviso.
- **Tienda e Inicio:** la tarjeta de la cara tiene la secuencia; la de la medalla, a Hemi normal; ambas
  bloqueadas muestran el avance; en el Inicio la pose de mewing sale solo con la cara puesta y de buen ánimo.
- **Abrir con doble clic:** el video y las imágenes cargan también en el proyecto de pruebas `file`.

### Documentación

- `SPEC.md`: logro, accesorio nuevo, video y reglas de la cara. En «Decisiones abiertas», la medalla ya no es
  provisional (quedan el escudo y el halo).

## Lo que queda a quien lo construya

- Recorte exacto, escala y posición de la medalla y la cara (se aprueban con una lámina antes de subir).
- Archivos o filtro para los colores de salud.
- Nombres de archivos internos, funciones y clases.
- Tiempos exactos de la secuencia y forma de las manos en «shh» y «mandíbula».
- Textos finales con ux-copy (tarjeta, ventana del video y botones).

## Decisiones de Claude para que Jorge las revise

1. Ánimos con la cara de mewing de siempre: sonriente, feliz, saltando, eufórico, celebrando, serio y
   pensando. Obnubilado (nota muy baja) e indignado (repaso atrasado) vuelven a la cara de siempre, porque son
   avisos.
2. Pálido y blanco (pedido de Jorge): cara de mewing cansada o agotada, en su color. Si Hemi está pálido pero
   celebra una buena nota, lleva la cara de mewing de siempre en color pálido.
3. Al ganar el logro se ponen la medalla y la cara aunque eso quite un bigote, una mascarilla u otra medalla.
4. El video sale al instante aunque sea a mitad de un examen, y el reloj del simulacro se detiene mientras
   tanto.
5. Video vertical 9:16 (lo eligió Jorge entre 4:5 y 9:16, después de pedir que el 9:16 se viera como el
   4:5). «Saltar» va encima del video para que el cartel quepa en la pantalla de un celular.
6. Se guardan en el repositorio solo las imágenes que se usan (35–39, 53, 54, el cuadro del guiño y las dos
   caras cansada y agotada, 55 y 56).
7. El globo «¡Bye bye!» va en la animación del Inicio y la tienda, como en el video.
8. Con la cara y la melena puestas, la pose de reposo del Inicio es la de mewing.
9. Hemi conserva sus guantes blancos en todas las poses.
10. La imagen 56 es la cara cansada (pálido) y la 55 la agotada (blanco). Las gotas de sudor que vienen en
    la cara se quedan; el sudor de la app sigue encima.
