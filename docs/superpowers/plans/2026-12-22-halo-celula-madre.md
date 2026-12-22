# Plan: halo de célula madre

**Diseño:** `docs/superpowers/specs/2026-12-22-halo-celula-madre-design.md`. Misma sesión, prueba primero, en
`tests/halo-celula-madre.spec.js`. **Límites:** los del escudo (sin dependencias, 60 KB por imagen, 100 KB por escena).

## Qué podría fallar (cada uno con su prueba)

1. Banco de sangre, Ferritina y Célula madre a la vez: tres ventanas, una por una.
2. Las células tapan burbujas, ojos o mochila en algún punto del giro.
3. El halo sube más que el sombrero de mago y se corta.
4. Células tristes con Hemi contento, o al revés.
5. Llevaba el aura: la reemplaza y no la pierde.

## Tareas

- [x] **1. Imágenes** (`docs/hemi/recorte/halo.py`): `img/accesorios/halo-aro.webp`, `halo-{rojo,blanco,plaqueta}.webp`,
  sus versiones `-triste` y `img/logros/celula-madre-{1..4}.webp`. README.
- [x] **2. Hemi con el halo** (`js/mascota.js`, `css/estilos.css`): `DIBUJO_ACC.haloCelulaMadre` con imágenes y variante
  `triste`; órbita `halo-orbita` a la medida del aro; `POSE_TIENDA` en 4 fases con `anim-halo` y `BRAZOS.indiceArriba`.
- [x] **3. Celebración** (`js/reglas.js`): `equipa`, `escenas`, `describe`, `foto`, `alt`; movimiento propio de estas
  escenas en el CSS.
- [x] **4. Cierre:** SPEC, todas las pruebas y video de muestra.
