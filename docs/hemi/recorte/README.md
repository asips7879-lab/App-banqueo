# Recorte de peinados

Fabrica las imágenes de `img/peinados/` a partir de los dibujos de `docs/hemi/referencias/`: recorta el pelo,
lo pasa a las medidas de Hemi y lo ajusta a su cabeza.

**La app y las pruebas no usan nada de esta carpeta.** Solo se usa para rehacer o retocar un peinado. Necesita
Python 3 con numpy y OpenCV (una excepción aprobada a "Node solo para desarrollo") y el Node del proyecto.

## Cómo se usa (desde la raíz del repo)

1. Crea un entorno de Python fuera del repo, una sola vez:
   `python3 -m venv ~/recorte-venv && ~/recorte-venv/bin/pip install -r docs/hemi/recorte/requirements.txt`
2. Si cambiaron el contorno del cuerpo, las cejas o las burbujas en `js/mascota.js`, mide de nuevo a Hemi:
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
- **Limpieza:** nada de pelo dentro de las burbujas (+2) y lo rojizo que queda del cuerpo de la referencia pasa al
  color de la línea.
