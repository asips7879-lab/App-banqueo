# Recorte de peinados

Fabrica las imágenes de `img/peinados/` a partir de los dibujos de `docs/hemi/referencias/`: recorta el pelo,
lo pasa a las medidas de Hemi y lo ajusta a su cabeza.

**La app y las pruebas no usan nada de esta carpeta.** Solo se usa para rehacer o retocar un peinado. Necesita
Python 3 con numpy y OpenCV (una excepción aprobada a "Node solo para desarrollo") y el Node del proyecto.

## Cómo se usa (desde la raíz del repo)

1. Crea un entorno de Python fuera del repo, una sola vez:
   `python3 -m venv ~/recorte-venv && ~/recorte-venv/bin/pip install -r docs/hemi/recorte/requirements.txt`
2. Si cambiaron el contorno del cuerpo o las cejas en `js/mascota.js`, mide de nuevo a Hemi:
   `node docs/hemi/recorte/medidas.js` (reescribe `medidas.json`).
3. Recorta un peinado: `~/recorte-venv/bin/python -I docs/hemi/recorte/recortar.py copete`.
   Escribe `img/peinados/copete.webp` e imprime su fila (`copete: [x, y, ancho, alto],`), que va en
   `PEINADOS_IMG` de `js/mascota.js`.
4. Corre las pruebas de peinados: `npx playwright test tests/peinados.spec.js --project=http --project=file`.

## Qué hace `recortar.py`

- **Recorte:** el pelo es lo café de la referencia, más su línea negra; fuera el cuerpo rojo y el fondo blanco.
- **Medidas:** la elipse del cuerpo de la referencia (`CONFIG`) se lleva a la de Hemi (118, 106, rx 70, ry 66).
- **Ajuste por columnas:** el pelo toca el contorno de la cabeza (+1) en x 56–172. Sobre las cejas (x 78–160) no
  baja de y = 52,5 y nunca queda a menos de 1,5 de una ceja de ninguna cara (`medidas.json`).
- **Sello:** los piquitos transparentes justo encima del contorno se pintan con la línea oscura, para que no se
  vea blanco entre pelo y cabeza.
- **Limpieza:** lo rojizo que queda del cuerpo de la referencia y el borde semitransparente o más claro que el pelo
  (la línea mezclada con el blanco de la referencia; en modo oscuro sería un halo) pasan al color de la línea. Las
  burbujas no se recortan: con estos peinados van encima del pelo (`js/mascota.js`).
- **Melena en dos piezas:** delante (lo que pisa la cabeza, se ajusta) y atrás (no se ajusta; va detrás del
  cuerpo). Atrás sigue debajo de delante hasta 1 dentro del contorno: si se cortaran en la misma línea quedaría
  una raya. Lo que la referencia tapaba (brazo, piernas, mochila) se rellena copiando la franja de pelo de al lado;
  el blanco encerrado por el pelo (dentro del mechón suelto en arco) es fondo y no se rellena.

## Pared de la tienda (`pared.py`)

Fabrica `img/grietas/`: el disco de tejido que tapa los accesorios que aún no se abren y su despegue.

- **Entra:** `docs/hemi/referencias/pared-1..4.webp` (las 4 fases de grieta que dibujó Jorge) y `despegue.webp`
  (su lámina de 6 cuadros, 3 × 2).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/pared.py` (mismo entorno que los peinados).
- **Sale:** `grieta-1..4.webp` (las fases), `grieta-0.webp` (la fase 1 sin la herida del centro, borrada con
  `inpaint`) y `despegue-1..6.webp`, todas de 383 × 383 px (vitrina de 168 px × 1,14 de margen, a 2x) con fondo
  transparente; en el despegue también el agujero.
- **Recorte:** el tejido es lo más claro que el fondo o rojizo (la sombra de abajo queda fuera); el disco se mide
  con el círculo mínimo de su núcleo. Al achicar se premultiplica el color por la transparencia, para que no quede
  un halo del fondo en modo oscuro.
- **Comprobar:** `npx playwright test tests/etapas-tienda.spec.js --project=http --project=file -g "imágenes de la pared"`
  (existen, miden 383 px y pesan menos de 60 KB cada una).

## Medalla de platino y cara de mewing (`medalla.py`)

Fabrica `img/logros/medalla-platino.webp` y las 28 caras `img/caras/mewing-<cara>-<salud>.webp` (cara normal,
guiño, cansado, agotado, triste, enojado y dormido, cada una en los 4 colores de `PIEL`) desde `docs/hemi/referencias/medalla-platino/`.

- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/medalla.py medalla` y `... medalla.py caras`. Imprimen
  `MEDALLA_IMG`, `CARA_IMG` y `BOCA_MEWING` para `js/mascota.js`.
- **Caras (35, guiño del video, 56, 55, triste, enojado, dormido):** se escalan como en el dibujo de Jorge (el ancho de su cuerpo pasa a los 140
  de Hemi) con los ojos a la altura de los de Hemi; la máscara sigue el contorno de la cara (frente a barbilla) y se
  desvanece en 3 unidades. El guiño es la cara 35 con el ojo y la ceja del último cuadro del video. En la 56 se
  borran la mano y la nube y se continúa la línea de la mandíbula. En la triste, la mejilla que tapaba la mano sale de la
  dormida (calzan al píxel) y se completa la lágrima que cruzaba el dedo.
- **Color:** cada píxel es piel·a + blanco·b + resto; la piel pasa al rojo de la depresión (`hondo`) y, en el borde,
  al color del cuerpo que queda debajo, así no se nota la unión. Ojos, líneas, sudor y el hueco de la boca no cambian.
- **Medalla (39):** disco y asa colgando bajo el cuerpo (y 168–201, 30 de diámetro) y las dos tiras de la cinta
  re-anguladas desde el borde del cuerpo, por fuera de la mandíbula; lo que sale del cuerpo se corta.

## Video del logro (`video.py`)

Pasa el video de Jorge (1920 × 1080) a vertical 9:16 para el cartel del logro «Banco de sangre».

- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/video.py <VIDEO_H.mp4> video/banco-sangre.mp4 9:16
  img/logros/banco-sangre.webp` (necesita ffmpeg; tarda ~1 min).
- **Encuadre:** una cámara sigue a Hemi (sin el globo) con el encuadre 4:5 abajo; arriba, un cielo de confeti hecho
  con los costados del video de otros momentos (sin espejo, con la luz pareja). El globo «¡BYE BYE!» se borra con el
  fondo de alrededor y se pega arriba a la derecha de Hemi.
- **Sale:** 720 × 1280, H.264 CRF 24 + AAC 96k, `+faststart` (~1 MB), y la foto fija (último cuadro, `.webp`).
- **Comprobar:** `npx playwright test tests/medalla-platino.spec.js --project=http --project=file`.

## Escudo de ferritina (`escudo.py`)

- **Entra:** `docs/hemi/referencias/escudo-ferritina/` (`tres-cuartos.webp` y `escena-1..4.webp`; las demás vistas son
  solo referencia).
- **Sale:** `img/accesorios/escudo-ferritina.webp` (e imprime `ESCUDO_IMG` para `js/mascota.js`) y las 4 escenas del
  logro en `img/logros/escudo-ferritina-1..4.webp`, a 720 × 1280.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/escudo.py`

## Halo de célula madre (`halo.py`)

- **Entra:** `docs/hemi/referencias/halo-celula-madre/` (`plano-americano.webp` para el aro, el único sin células encima;
  `halo-frente.webp` y `hemi-triste.webp` para las células; `escena-1..4.webp`; las demás vistas son solo referencia).
- **Sale:** `img/accesorios/halo-aro.webp`, `halo-{rojo,blanco,plaqueta}.webp` y sus `-triste`, y las 4 escenas del logro
  en `img/logros/celula-madre-1..4.webp`, a 720 × 1280.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/halo.py`
- **Medidas:** si cambian `ARO` o `CELULA`, ajustar `HALO_IMG` y `CELULA_IMG` (`js/mascota.js`) y `halo-orbita`
  (`css/estilos.css`).
- **Punta derecha del aro:** la hoja la corta, y el script completa esas 2 unidades con el mismo color.
- **Comprobar:** `npx playwright test tests/halo-celula-madre.spec.js --project=http --project=file`.

## Gorro de «¡Aprobé!» (`gorro.py`)

- **Entra:** `docs/hemi/referencias/gorro-aprobe/` (`gorro.webp` y `secuencia-3` y `-4.webp`, que calzan al píxel con él;
  las demás son solo referencia).
- **Sale:** `img/accesorios/gorro-aprobe.webp` (sin borla) y sus capas `-borla`, `-brillo-1`, `-brillo-2` y `-confeti`
  (piezas de la secuencia 3 reacomodadas para no tapar burbujas ni cara). Imprime `GORRO_IMG` y `BORLA_IMG` para
  `js/mascota.js` y el eje de la borla para `css/estilos.css`.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/gorro.py`
- **Comprobar:** `npx playwright test tests/gorro-aprobe.spec.js --project=http --project=file`.

## Bufanda de madrugada (`bufanda.py`)

- **Entra:** `docs/hemi/referencias/bufanda-madrugada/` (`bufanda.webp` y `secuencia-2` y `-3.webp`, que calzan al píxel
  con ella; las demás son solo referencia).
- **Sale:** `img/accesorios/bufanda.webp` (banda y nudo), `bufanda-puntas.webp` y los brillos de cada una (`-brillo`).
  La banda se aplana y se corta en el borde del cuerpo; debajo del nudo se rehace lisa, y las puntas se acortan.
- **Medidas:** si cambian `BUFANDA`, `PUNTAS` o `NUDO`, ajustar `BUFANDA_IMG` y `PUNTAS_IMG` (`js/mascota.js`) y el eje
  de `.bufanda-puntas` (`css/estilos.css`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/bufanda.py`
- **Comprobar:** `npx playwright test tests/bufanda-madrugada.spec.js --project=http --project=file`.

## Polo «Yo ♥ la hemoglobina» (`polo.py`)

- **Entra:** `docs/hemi/referencias/polo-hemoglobina/` (`polo.webp` y `secuencia-1` y `-3.webp`, que calzan al píxel con
  ella; las demás son solo referencia).
- **Sale:** `img/accesorios/polo-hemoglobina.webp` (sin corazón), `polo-corazon.webp` y `-rosado`, `polo-brillo-1` y
  `-2`, y `polo-manga.webp` (recta: la app la gira con cada brazo).
- **Medidas:** `BORDE` y `CUELLO` son la silueta a la medida de Hemi. Si cambian las cajas, ajustar `POLO_IMG`,
  `CORAZON_IMG` y `MANGA_IMG` (`js/mascota.js`) y el centro de `.polo-corazon` (`css/estilos.css`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/polo.py`
- **Comprobar:** `npx playwright test tests/polo-hemoglobina.spec.js --project=http --project=file`.

## Linterna de pupilas (`linterna.py`)

- **Entra:** `docs/hemi/referencias/linterna-pupilas/` (`linterna.webp` y `secuencia-3.webp`, que calza al píxel con
  ella; las demás son solo referencia).
- **Sale:** `img/accesorios/linterna.webp` (con el contorno reforzado), `linterna-haz.webp` y `linterna-destello.webp`.
- **Medidas:** si cambian `ESCALA`, `AGARRE`, `FOCO` o las cajas, ajustar `LINTERNA_IMG`, `HAZ_IMG`, `DESTELLO_IMG` y
  `FOCO` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/linterna.py`
- **Comprobar:** `npx playwright test tests/linterna-pupilas.spec.js --project=http --project=file`.

## Termómetro de racha (`termometro.py`)

- **Entra:** `docs/hemi/referencias/termometro-racha/` (`termometro.webp` y `secuencia-3.webp`, que calza al píxel con
  él; las demás son solo referencia).
- **Sale:** `img/accesorios/termometro.webp` (con el tubo vacío y las rayitas rehechas) y sus piezas `-liquido` (lleno),
  `-llama` y `-chispas`.
- **Medidas:** el script imprime las cajas; si cambian, ajustar `TERMO_*` (`js/mascota.js`) y el eje de `.termo-llama`
  (`css/estilos.css`). `TERMO_DIA` × 6 es también lo que baja el líquido en `termo-nivel` y `termo-contra`.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/termometro.py`
- **Comprobar:** `npx playwright test tests/termometro-racha.spec.js --project=http --project=file`.

## Martillo de reflejos (`martillo.py`)

- **Entra:** `docs/hemi/referencias/martillo-reflejos/` (`martillo.webp`; de `secuencia-3.webp` salen las chispas y de
  `secuencia-2.webp`, la estrella del golpe; las demás son solo referencia).
- **Sale:** `img/accesorios/martillo.webp` (con el contorno reforzado), `martillo-chispas.webp` y `martillo-estrella.webp`.
- **Medidas:** el script imprime las cajas; si cambian, ajustar `MARTILLO_*` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/martillo.py`
- **Comprobar:** `npx playwright test tests/martillo-reflejos.spec.js --project=http --project=file`.

## Botas de jebe (`botas.py`)

- **Entra:** `docs/hemi/referencias/botas-jebe/` (`botas.webp`, la bota derecha; las demás son solo referencia).
- **Sale:** `img/accesorios/bota-jebe.webp` (enderezada y con el contorno reforzado) y `bota-jebe-frente.webp`, que va
  delante de la pierna. La otra bota es su espejo.
- **Medidas:** el script imprime `BOTA_IMG` (`js/mascota.js`); si cambia la altura de la boca, ajustar `cana`.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/botas.py`
- **Comprobar:** `npx playwright test tests/botas-jebe.spec.js --project=http --project=file`.

## Sombrero de SERUMS (`sombrero.py`)

- **Entra:** `docs/hemi/referencias/sombrero-serums/` (`sombrero.webp`, `mariposa-abierta.webp`, `mariposa-cerrada.webp`
  y, para las chispas, `secuencia-2.webp` y `secuencia-3.webp`; las demás son solo referencia).
- **Sale:** `img/accesorios/sombrero-serums.webp` y las dos `mariposa-*.webp` (con el contorno reforzado), y
  `sombrero-chispas-1.webp` y `-2.webp`.
- **Medidas:** el script imprime las cajas; si cambian, ajustar `SERUMS_*` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/sombrero.py`
- **Comprobar:** `npx playwright test tests/sombrero-serums.spec.js --project=http --project=file`.

## Gafas anti-Krebs (`gafas.py`)

- **Entra:** `docs/hemi/referencias/gafas-anti-krebs/` (`gafas.webp`, `empanadas.webp` y `secuencia-1.webp` a `-3.webp`;
  las demás son solo referencia).
- **Sale:** `img/accesorios/krebs-*.webp`: montura (con el contorno reforzado), vidrios empañados (`vaho`) y al limpiarse
  (`brillo`), y lo que las rodea (`vapor`, `chispas`, `fiesta`).
- **Medidas:** el script imprime las cajas de `KREBS_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/gafas.py`
- **Comprobar:** `npx playwright test tests/gafas-anti-krebs.spec.js --project=http --project=file`.

## Mascarilla de burbujas (`mascarilla.py`)

- **Entra:** `docs/hemi/referencias/mascarilla-burbujas/` (`celeste.webp`, `gris.webp` y `secuencia-1.webp` a `-4.webp`;
  `hemi.webp` es solo referencia).
- **Sale:** `img/accesorios/mascarilla-celeste.webp` y `-gris.webp` (sin las asas: las tiras se dibujan en
  `js/mascota.js`) y `mascarilla-rafaga-1.webp` a `-4.webp`.
- **Medidas:** el script imprime las cajas; si cambian, ajustar `BURBUJAS_IMG` y `BURBUJAS_RAFAGA` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/mascarilla.py`
- **Comprobar:** `npx playwright test tests/mascarilla-burbujas.spec.js --project=http --project=file`.

## Corbatín de pediatra (`corbatin.py`)

- **Entra:** `docs/hemi/referencias/corbatin-pediatra/` (`corbatin.webp` y, para lo que salta alrededor,
  `secuencia-3.webp`; las demás son solo referencia).
- **Sale:** `img/accesorios/corbatin.webp` (con el contorno reforzado) y `corbatin-fiesta.webp`.
- **Medidas:** el script imprime las cajas de `CORBATIN_IMG` y `CORBATIN_FIESTA` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/corbatin.py`
- **Comprobar:** `npx playwright test tests/corbatin-pediatra.spec.js --project=http --project=file`.

## Gorra «Modo Maratón» (`gorra.py`)

- **Entra:** `docs/hemi/referencias/gorra-maraton/` (`adelante.webp`, `atras.webp` y `secuencia-1.webp` a `-4.webp`, con
  su propia transparencia; `hemi.webp` es solo referencia).
- **Sale:** `img/accesorios/gorra-{adelante,lado,casi,atras,clic,fiesta}.webp`.
- **Medidas:** el script imprime las cajas de `GORRA_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/gorra.py`
- **Comprobar:** `npx playwright test tests/gorra-maraton.spec.js --project=http --project=file`.

## Historia clínica (`historia.py`)

- **Entra:** `docs/hemi/referencias/historia-clinica/` (`tablero.webp`, `sello.webp`, `lapicero.webp` y `brillos.webp`;
  las demás son solo referencia).
- **Sale:** `img/accesorios/historia-tablero.webp`, `-sello.webp`, `-lapicero.webp` y `-brillos.webp`.
- **Medidas:** el script imprime las cajas de `HISTORIA_IMG` (`js/mascota.js`), en píxeles del dibujo.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/historia.py`
- **Comprobar:** `npx playwright test tests/historia-clinica.spec.js --project=http --project=file`.

## Moño de concentración (`mono.py`)

- **Entra:** `docs/hemi/referencias/mono-concentracion/` (`atado.webp`, `suelto-adelante.webp`, `suelto-atras.webp` y
  `secuencia-1.webp` a `-3.webp`, con su propia transparencia; `hemi-*.webp` son solo referencia).
- **Sale:** `img/accesorios/mono-{atado,afloja,cae,flequillo,melena,brillos}.webp`.
- **Medidas:** el script imprime las cajas de `MONO_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/mono.py`
- **Comprobar:** `npx playwright test tests/mono-concentracion.spec.js --project=http --project=file`.

## Linterna de guardia nocturna (`guardia.py`)

- **Entra:** `docs/hemi/referencias/linterna-guardia/` (`apagada.webp`, `encendida.webp`, `haz.webp` y
  `secuencia-1.webp` a `-3.webp`, con su propia transparencia; `hemi-*.webp` son solo referencia).
- **Sale:** `img/accesorios/guardia-{apagada,parpadeo,prende,encendida,haz,polilla,noche}.webp`.
- **Medidas:** el script imprime las cajas de `GUARDIA_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/guardia.py`
- **Comprobar:** `npx playwright test tests/linterna-guardia.spec.js --project=http --project=file`.

## Lentes de profesor de anatomía (`lentes_profesor.py`)

- **Entra:** `docs/hemi/referencias/lentes-profesor/lentes.webp`, con su propia transparencia (`hemi-*.webp` son solo
  referencia).
- **Sale:** `img/accesorios/lentes-profesor.webp`.
- **Medidas:** el script imprime la caja de `PROFESOR_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/lentes_profesor.py`
- **Comprobar:** `npx playwright test tests/lentes-profesor.spec.js --project=http --project=file`.

## Porta-suero compañero (`suero.py`)

- **Entra:** `docs/hemi/referencias/porta-suero/` (`completo.webp`, `bolsa.webp`, `soporte.webp` y `secuencia-1.webp` a
  `-3.webp`, con su propia transparencia; `hemi-*.webp` son solo referencia, y `perfil-*.webp` son la guía del perfil
  dibujado en `js/mascota.js`, `perfilHemi`).
- **Sale:** `img/accesorios/suero-{soporte,bolsa,feliz,gota,rapido,alegria}.webp`.
- **Medidas:** el script imprime las cajas de `SUERO_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/suero.py`
- **Comprobar:** `npx playwright test tests/porta-suero.spec.js --project=http --project=file`.

## Bata manchada de café (`bata_cafe.py`)

- **Entra:** `docs/hemi/referencias/bata-cafe/` (`bata.webp` y `mancha-1.webp` a `-4.webp`, con su propia transparencia;
  `hemi.webp` es solo referencia).
- **Sale:** `img/accesorios/bata-cafe.webp`, `bata-cafe-manga.webp` y `cafe-mancha-{1..4}.webp`.
- **Medidas:** el script imprime `BATA_CAFE_IMG` y `MANCHAS_IMG` (`js/mascota.js`); la manga usa `MANGA_IMG`.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/bata_cafe.py`
- **Comprobar:** `npx playwright test tests/bata-cafe.spec.js --project=http --project=file`.

## Sombrero de chalán (`chalan.py`)

- **Entra:** `docs/hemi/referencias/sombrero-chalan/` (`sombrero.webp`, `inclinado.webp` y `perfil.webp`, con su propia
  transparencia; `hemi-*.webp` son solo referencia).
- **Sale:** `img/accesorios/chalan-{puesto,alto,perfil}.webp`.
- **Medidas:** el script imprime las cajas de `CHALAN_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/chalan.py`
- **Comprobar:** `npx playwright test tests/sombrero-chalan.spec.js --project=http --project=file`.

## Ambo de sala de operaciones (`ambo.py`)

- **Entra:** `docs/hemi/referencias/ambo-operaciones/` (`ambo.webp`, `guante.webp`, `guante-estira.webp` y `plac.webp`, con
  su propia transparencia; `hemi.webp` es solo referencia).
- **Sale:** `img/accesorios/ambo.webp`, `ambo-manga.webp`, `guante.webp`, `guante-estira.webp` y `plac.webp`.
- **Medidas:** el script imprime las cajas de `LATEX` (`js/mascota.js`); el ambo usa `BATA_CAFE_IMG` y la manga, `MANGA_IMG`.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/ambo.py`
- **Comprobar:** `npx playwright test tests/ambo-operaciones.spec.js --project=http --project=file`.

## Pulseras de hierro (`pulseras.py`)

Fabrica `pulsera.webp` (dos bolas con sus barritas de plata), `pulsera-fe.webp` (la bola «Fe», aparte para que quede
derecha) y `molecula-hierro.webp` desde `docs/hemi/referencias/pulseras-hierro/pulsera.webp`.

- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/pulseras.py`. Imprime `PULSERA_IMG` para `js/mascota.js`.
- **Recorte:** el fondo es verde liso; la transparencia sale de cuánto verde sobra. Las bolas van más juntas que en la
  ilustración porque la muñeca es angosta (como en las láminas de Hemi con ellas puestas).

## N95 de batalla (`n95.py`)

- **Entra:** `docs/hemi/referencias/n95/` (`n95.webp`, `n95-mano.webp` y `n95-marca.webp`, con su propia transparencia;
  `hemi.webp` y `hemi-marca.webp` son solo referencia).
- **Sale:** `img/accesorios/n95.webp`, `n95-mano.webp` y `n95-marca.webp`.
- **Medidas:** el script imprime las cajas de `N95_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/n95.py`
- **Comprobar:** `npx playwright test tests/n95.spec.js --project=http --project=file`.

## Escudo anti-preguntas trampa (`visor.py`)

- **Entra:** `docs/hemi/referencias/visor/` (`visor.webp`, `equis.webp` y `choque.webp`, con su propia transparencia;
  `hemi.webp` y `hemi-rebote.webp` son solo referencia).
- **Sale:** `img/accesorios/visor.webp`, `visor-equis.webp` y `visor-choque.webp`.
- **Medidas:** el script imprime las cajas de `VISOR_IMG` (`js/mascota.js`). Baja la banda y aclara la lámina.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/visor.py`
- **Comprobar:** `npx playwright test tests/visor.spec.js --project=http --project=file`.

## Fondo de Cachimbo (`campus.py`)

- **Entra:** `docs/hemi/referencias/fondo-cachimbo/` (cinco láminas del campus sin gente y cinco con gente).
- **Sale:** `img/fondos/cachimbo/`: la escena sin cielo, el cielo, lo que tapa a la gente (`farol`, `jardinera`) y, por
  personaje, el cuerpo y su tira de 12 cuadros de piernas (`-pasos`). Las aves van en `img/fondos/`: sirven a todas las etapas.
- **Medidas:** el script imprime la `caja` de cada personaje para `FONDOS` (`js/fondos.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/campus.py [personajes | escenario | aves]`.
- **Comprobar:** `npx playwright test tests/fondos.spec.js --project=http --project=file`.

## Fondo de Externo (`laboratorio.py`)

- **Entra:** `docs/hemi/referencias/fondo-externo/` (cinco láminas del laboratorio vacío y cinco con gente; se recorta de las
  dos completas, `aula` y `gente`).
- **Sale:** `img/fondos/externo/`: la escena con los vidrios abiertos, el cielo, los muebles que tapan a la gente (`mesa-*`,
  `ocular-*`, `matraz-mesa`) y, por personaje, el cuerpo y lo que mueve aparte (`-brazo`, `-pies`). El de gafas lleva otra
  versión que camina (`gafas-anda`). Usa las funciones de `campus.py`.
- **Medidas:** el script imprime la caja de cada pieza para `FONDOS` (`js/fondos.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/laboratorio.py [personajes | escenario | cielo]`.
- **Comprobar:** `npx playwright test tests/fondos.spec.js --project=http --project=file`.

## Fondo de Interno (`hospital.py`)

- **Entra:** `docs/hemi/referencias/fondo-interno/`: la escena sale de `hospital` (vacía, horizontal); los personajes y la
  ambulancia, de las verticales, donde se ven casi el doble de grandes.
- **Sale:** `img/fondos/interno/`: la escena sin ambulancia (pinta lo que tapaba), el cielo, lo que tapa a la gente (`letrero`,
  `farol`, `banca`, `isla`, `muro`), los personajes y sus piernas (`-pasos`, con la rueda de la silla y las muletas) y la
  ambulancia. Todos miran a la derecha. Usa las funciones de `campus.py`.
- **Medidas:** el script imprime la caja de cada pieza para `FONDOS` (`js/fondos.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/hospital.py [personajes | sueltos | escenario | un personaje]`.
- **Comprobar:** `npx playwright test tests/fondos.spec.js --project=http --project=file`.

## Fondo de Residente (`piso.py`)

- **Entra:** `docs/hemi/referencias/fondo-residente/`: la escena sale de `piso` (vacía, horizontal) con la cama de `gente`; los
  personajes, de las verticales, donde se ven casi el doble de grandes.
- **Sale:** `img/fondos/residente/`: la escena con el ascensor abierto y los vidrios transparentes, el cielo, las dos hojas del
  ascensor, lo que tapa a la gente (`monitor`, `esquina`), los que caminan con sus piernas (`-pasos`) y los que trabajan en su
  sitio con sus partes. Usa las funciones de `campus.py`, `laboratorio.py` y `hospital.py`.
- **Medidas:** el script imprime la caja de cada pieza para `FONDOS` (`js/fondos.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/piso.py [caminan | trabajan | escenario | cielo]`.
- **Comprobar:** `npx playwright test tests/fondos.spec.js --project=http --project=file`.

## Zapatos de graduación (`zapatos.py`)

- **Entra:** `docs/hemi/referencias/zapatos-graduacion/` (`zapato.webp`, con su propia transparencia; `hemi.webp` y
  `hemi-tap.webp` son solo referencia).
- **Sale:** `img/accesorios/zapato-graduacion.webp`.
- **Medidas:** el script imprime `ZAPATO_IMG` (`js/mascota.js`), en coordenadas del zapato.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/zapatos.py`
- **Comprobar:** `npx playwright test tests/zapatos-graduacion.spec.js --project=http --project=file`.

## Ambo «Circulación» (`ambo_circulacion.py`)

- **Entra:** `docs/hemi/referencias/ambo-circulacion/` (`globulos.webp`, con su propia transparencia; `ambo.webp` y
  `hemi.webp` son solo referencia: la chaqueta se dibuja por código).
- **Sale:** `img/accesorios/globulo-1.webp` a `globulo-4.webp`.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/ambo_circulacion.py`
- **Comprobar:** `npx playwright test tests/ambo-circulacion.spec.js --project=http --project=file`.

## Bigote de morsa sabia (`morsa.py`)

- **Entra:** `docs/hemi/referencias/bigote-morsa/` (`caido.webp`, `alto.webp` y `soplo.webp`, con su propia transparencia;
  `hemi.webp` y `hemi-suspiro.webp` son solo referencia).
- **Sale:** `img/accesorios/morsa.webp`, `morsa-alto.webp` (solo la mitad izquierda) y `morsa-soplo.webp`.
- **Medidas:** el script imprime las cajas de `MORSA_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/morsa.py`
- **Comprobar:** `npx playwright test tests/morsa.spec.js --project=http --project=file`.

## Bisturí dorado (`bisturi.py`)

`img/accesorios/bisturi.webp` desde `docs/hemi/referencias/bisturi-dorado/bisturi.webp` (fondo verde).

- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/bisturi.py`. Imprime `BISTURI_IMG` para `js/mascota.js`.

## Diploma enrollado (`diploma.py`)

De `docs/hemi/referencias/diploma-enrollado/` (`enrollado.webp` y `abierto.webp`, fondo verde) saca cinco piezas para poder
desplegarlo: `diploma-rollo`, `-lazo`, `-hoja`, `-rodillo` y `-sello`. Lo que tapaban el lazo y el sello se rellena con el
papel de al lado; solo se ve un instante, mientras se mueve.

- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/diploma.py`. Imprime `DIPLOMA_IMG` para `js/mascota.js`.

## Monóculo del diagnóstico diferencial (`monoculo.py`)

- **Entra:** `docs/hemi/referencias/monoculo/` (`aro.webp` y `cadena.webp`, con su propia transparencia; `hemi.webp` y
  `hemi-larga.webp` son solo referencia).
- **Sale:** `img/accesorios/monoculo.webp` y `monoculo-cadena.webp`.
- **Medidas:** el script imprime las cajas de `MONOCULO_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/monoculo.py`
- **Comprobar:** `npx playwright test tests/monoculo.spec.js --project=http --project=file`.

## Patines de emergencia (`patines.py`)

- **Entra:** `docs/hemi/referencias/patines/` (`patin.webp`, `rueda.webp` y `estela.webp`, con su propia transparencia;
  `hemi.webp` y `hemi-patina.webp` son solo referencia).
- **Sale:** `img/accesorios/patin.webp`, `patin-rueda.webp` y `patin-estela.webp`, volteados.
- **Medidas:** el script imprime las cajas de `PATINES_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/patines.py`
- **Comprobar:** `npx playwright test tests/patines.spec.js --project=http --project=file`.

## Estetoscopio dorado (`estetoscopio.py`)

- **Entra:** `docs/hemi/referencias/estetoscopio-dorado/` (`colgado.webp` y `campana.webp`, con su propia transparencia;
  `hemi.webp` y `hemi-escucha.webp` son solo referencia).
- **Sale:** `img/accesorios/esteto-dorado.webp` (el tubo, sin su campana) y `esteto-campana.webp`.
- **Medidas:** el script imprime `ESTETO_TUBO` y `ESTETO_CAMPANA` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/estetoscopio.py`
- **Comprobar:** `npx playwright test tests/estetoscopio-dorado.spec.js --project=http --project=file`.

## Aura de 20/20 (`aura2020.py` y `aura2020_transforma.py`)

- **Entra:** `docs/hemi/referencias/aura-2020/aura.webp`, con su propia transparencia (`hemi.webp` es solo referencia).
- **Sale:** `img/accesorios/aura2020.webp`: la llama, sin el resplandor ni los destellos.
- **La transformación** (`aura2020_transforma.py`): de `transforma-1.webp` a `-3.webp`, sobre fondo claro, salen
  `poder-pelo.webp` y las caras `poder-seria.webp`, `poder-grito.webp` y `poder-furia.webp`.
- **Medidas:** los scripts imprimen `AURA20_IMG` y `PODER_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/aura2020.py` (y lo mismo con `aura2020_transforma.py`)
- **Comprobar:** `npx playwright test tests/aura-2020.spec.js --project=http --project=file`.

## Corona de hemoglobina (`corona_hemoglobina.py`)

- **Entra:** `docs/hemi/referencias/corona-hemoglobina/` (`corona.webp`, con fondo verde liso, y `hemi-orgulloso.webp`, de
  donde sale la gema encendida; `hemi.webp` es solo referencia).
- **Sale:** `img/accesorios/corona-hb.webp` (gemas apagadas) y `corona-hb-gema.webp`.
- **Medidas:** el script imprime `CORONA_HB_IMG` y `CORONA_HB_GEMAS` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/corona_hemoglobina.py`
- **Comprobar:** `npx playwright test tests/corona-hemoglobina.spec.js --project=http --project=file`.

## Estela de oxígeno (`oxigeno.py`)

- **Entra:** `docs/hemi/referencias/estela-oxigeno/` (`feliz.webp`, `traviesa.webp`, `asustada.webp` y `pop.webp`, con su
  propia transparencia; `hemi.webp` y `hemi-camina.webp` son solo referencia).
- **Sale:** `img/accesorios/oxigeno-*.webp`, con el mismo lienzo, para cambiar de cara sin moverse.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/oxigeno.py`
- **Comprobar:** `npx playwright test tests/estela-oxigeno.spec.js --project=http --project=file`.

## Plaqui (`plaqui.py`)

- **Entra:** `docs/hemi/referencias/plaqui/contenta.webp`. Las otras 4 láminas (`salta`, `curita`, `abraza`, `con-hemi`)
  son referencia: Plaqui va dibujada en vectores en `js/plaqui.js`, no hay imágenes que descargar.
- **Sale:** imprime `PLAQUI_PUNTOS`, el contorno de su cuerpo.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/plaqui.py`
- **Comprobar:** `npx playwright test tests/plaqui.spec.js --project=http --project=file`.

## Aureola de santo de guardia (`aureola.py`)

- **Entra:** `docs/hemi/referencias/aureola-santo/` (`aro.webp`, `resplandor.webp`, `destello.webp` y `nota.webp`, con su
  propia transparencia; `hemi.webp` es solo referencia).
- **Sale:** `img/accesorios/aureola-*.webp`, con el mismo lienzo cuadrado: el aro y el resplandor encajan uno sobre otro.
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/aureola.py`
- **Comprobar:** `npx playwright test tests/aureola-santo.spec.js --project=http --project=file`.

## Traje EPP de primera línea (`epp.py`)

- **Entra:** `docs/hemi/referencias/traje-epp/capucha.webp`, con su propia transparencia. `mameluco.webp` y `visor.webp`
  se calcan en `js/mascota.js` (`eppSVG`, `capuchaSVG`); `hemi.webp` y `hemi-limpia.webp` son solo referencia.
- **Sale:** `img/accesorios/epp-capucha.webp`, sin la capelina y con la abertura a la altura de la cara.
- **Medidas:** el script imprime `EPP_IMG` (`js/mascota.js`).
- **Uso:** `~/recorte-venv/bin/python -I docs/hemi/recorte/epp.py`
- **Comprobar:** `npx playwright test tests/traje-epp.spec.js --project=http --project=file`.
