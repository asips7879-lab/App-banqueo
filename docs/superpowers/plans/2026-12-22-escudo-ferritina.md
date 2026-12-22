# Plan: escudo de ferritina

**Diseño:** `docs/superpowers/specs/2026-12-22-escudo-ferritina-design.md`. Se ejecuta en la misma sesión, prueba primero.
**Límites:** sin dependencias nuevas, scripts clásicos, cada imagen de menos de 60 KB (las escenas, de 100 KB), Prettier en
`css js tests`. Pruebas nuevas en `tests/escudo-ferritina.spec.js`.

## Qué podría fallar (cada uno con su prueba)

1. Banco de sangre y Ferritina ganados a la vez: una ventana después de la otra, sin ids repetidos.
2. Una escena no carga: cierre con el premio.
3. Movimiento reducido: solo la última escena.
4. El escudo con cualquier ánimo o salud no tapa ojos, boca, mochila ni burbujas.
5. Algo en la mano derecha (café) y se gana el escudo: lo reemplaza, porque comparten espacio.

## Tarea 1: imágenes (`docs/hemi/recorte/escudo.py`)

- [x] Prueba: existen `img/accesorios/escudo-ferritina.webp` y `img/logros/escudo-ferritina-{1..4}.webp` y pesan poco.
- [x] `escudo.py`: recorta el escudo de la vista 3/4 (sin sombra ni etiqueta) e imprime `ESCUDO_IMG`; lleva las 4 escenas
  al mismo lienzo 9:16 (720 × 1280, como el video), con Hemi a tamaño parejo. README.

## Tarea 2: Hemi con el escudo (`js/mascota.js`, `css/estilos.css`)

- [x] Pruebas: imagen dentro de `.hemi-brazo-escudo`; brazo derecho igual que sin escudo; nada importante tapado en los 14
  ánimos; la tarjeta de la tienda usa `anim-escudo` con 4 fases.
- [x] `DIBUJO_ACC.escudoFerritina`: capa `escudo` y `brazo` (puntos del brazo que lo lleva). `BRAZOS.pulgar` y guante
  `pulgar`. `POSE_TIENDA.escudoFerritina` con fases y efectos `empuje`, `impacto`. CSS `anim-escudo` (8 s).

## Tarea 3: celebración (`js/reglas.js`, `js/vistas/celebracion.js`, `css/estilos.css`)

- [x] Pruebas: sale con las 4 escenas y sin toast; termina sola en el cierre; Saltar, Esc, movimiento reducido, escena
  que no carga; «Hemi ya lo lleva puesto.»; los dos logros a la vez; se equipa y reemplaza lo de la mano.
- [x] Logro `ferritina`: `equipa: true` y `escenas` (4 rutas), `foto`, `alt` y `describe`; `bancoSangre` igual.
  `checkLog` llama a `celebrar` si hay `foto`.

## Cierre

- [x] SPEC (3.3, 3.9, 3.10, pendientes), las 829 pruebas más las nuevas, revisión de código y lámina para Jorge.
