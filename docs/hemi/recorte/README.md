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
