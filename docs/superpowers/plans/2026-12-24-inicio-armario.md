# Inicio vivo y Armario (imágenes 1 a 6): plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** barra grande con mini Hemis, Hemi caminando en su cuarto, y el Armario al que llega por el casillero.

**Architecture:** la caminata del porta-suero (dibujo de perfil + `zancada`) pasa a servir para cualquier Hemi: `js/paseo.js`
lo lleva de un punto a otro con una animación del navegador y `js/movimiento.js` da los pasos según lo recorrido. El
viaje y la pantalla van en `js/vistas/armario.js`.

**Tech Stack:** HTML, CSS y JavaScript puros; pruebas con Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-inicio-armario-design.md`

## Global Constraints

- Sin dependencias; `index.html` con doble clic; Prettier solo en `css js tests`.
- `S` no gana campos. XP, monedas, salud y rachas no cambian.
- Barra y «Banquear ahora»: `#E4A303` → `#FFD41F`. Mini Hemis: 2 o 3 cada 5 s, sin accesorios, sin tapar texto.
- `prefers-reduced-motion`: sin mini Hemis, sin caminata y Armario directo.
- Botones de 44 px, contraste AA en claro y oscuro, teclado.

## Review Focus

1. El Inicio se redibuja (misión reclamada, llega la nube) con Hemi a medio camino o a medio viaje: sigue donde estaba; el
   viaje termina.
2. Doble clic derecho, o clic derecho y percha a la vez: un solo viaje.
3. Atrás del navegador a medio viaje: se queda en la pantalla a la que fue, sin casillero ni velo encima.
4. Una imagen no carga: el viaje no se cuelga y llega al Armario.
5. Nombre de 20 letras o con `<`: cabe en la placa y no se interpreta.

### Task 1: barra y mini Hemis

**Files:** `js/vistas/inicio.js`, `js/reglas.js`, `css/estilos.css`, `tests/inicio.spec.js` (nuevo).

**Produces:** `.bar.xp` (role `progressbar`), `asomarHemis()`, `ASOMAN = { cada: 5000, caras: [...] }`.

- [ ] Pruebas que fallan: degradado de la barra y del botón; de 2 a 3 `.asomado` por ronda, unos arriba y otros abajo,
  dentro del ancho y sin pisar los textos vecinos a 320, 390, 768 y 1280 px; ninguno con movimiento reducido.
- [ ] Código mínimo; commit.

### Task 2: Hemi en su cuarto

**Files:** `js/paseo.js` (nuevo), `js/mascota.js`, `js/movimiento.js`, `js/vistas/inicio.js`, `css/estilos.css`,
`index.html`; pruebas `tests/inicio.spec.js`, `tests/porta-suero.spec.js` y los selectores `.hero` → `.cuarto`.

**Produces:**
- `hemi({ paseante: true })`: trae el dibujo de perfil si todo lo puesto lo tiene.
- `caminar(anda, lugar): Promise` (0, a la izquierda; 1, a la derecha), `pasear(anda)`, `dondeEsta(anda): number`.
- `anda.tramo = { anim, largo }`, que lee `pasos(h)`; clases `gira`, `camina`, `izq` en el SVG.
- `partituraDe(svg)`, `enlazar(antes, t, h)`, `PARTITURAS.paseo`.

- [ ] Pruebas que fallan: Hemi está en `.cuarto` y no en `.hero`; va y vuelve sin salirse, de perfil y mirando hacia donde
  va; el pie apoyado no resbala; de frente si lleva algo sin perfil; dormido, agotado e indignado no pasean; al redibujar
  sigue en su lugar; en celular el cuarto va bajo la portada.
- [ ] Código mínimo; commit.

### Task 3: pantalla Armario

**Files:** `js/vistas/armario.js` (nuevo), `js/vistas/tienda.js`, `js/app.js`, `index.html`, `css/estilos.css`,
`img/armario/`, `tests/armario.spec.js` (nuevo).

**Produces:** `vArmario()`, `cambiarColorEsteto()` (compartido con la Tienda), percha `#armario-btn`.

- [ ] Pruebas que fallan: `#armario` marca Inicio; salen solo los accesorios propios, por zona; un toque pone y quita y
  queda guardado; sin accesorios, enlace a la Tienda; cabe sin desplazarse a los lados a 320, 390, 768, 1280 px.
- [ ] Código mínimo; commit.

### Task 4: viaje por el casillero

**Files:** `js/vistas/armario.js`, `js/vistas/inicio.js`, `js/movimiento.js`, `css/estilos.css`, `tests/armario.spec.js`.

**Produces:** `irAlArmario(): Promise`.

- [ ] Pruebas que fallan: clic derecho, mantener presionado y percha llevan al Armario; aparece del lado con más espacio;
  un toque lo salta; los cinco casos de Review Focus; con movimiento reducido va directo.
- [ ] Código mínimo; mirar cada escena a 390 y 1280 px; commit.

### Task 5: cierre

- [ ] Crítica de diseño y accesibilidad; `SPEC.md` 3.3, 3.10 y 4; guía «?»; Prettier; suite completa; PR.
