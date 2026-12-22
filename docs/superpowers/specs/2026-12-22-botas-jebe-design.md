# Botas de jebe: ilustración de Jorge

**Qué y por qué.** Séptimo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/botas-jebe/`), del 22 de diciembre de 2026.

## Qué se ve

- **Puestas:** reemplazan a los zapatos en todas las posturas. La pierna entra por la boca de la bota; al correr o volar,
  la bota se inclina hacia la cadera, como en el dibujo.
- **Resultados con 40 preguntas respondidas o más:** salta dos veces en un charco, salpica al caer (poco y luego del todo,
  como la secuencia), repite una vez y queda de pie en el agua, con cualquier nota. Las que dejó sin responder no cuentan.
- **Tienda:** desde el nivel 8 por 238 monedas (precio de siempre), con los saltos sin parar.
- **Movimiento reducido:** de pie en el charco, sin salpicar.

## Decisiones de quien construye

- Más bajas que en el dibujo: las piernas de Hemi en la app son más cortas y así todavía se ven.
- La bota es la imagen de Jorge, con el contorno reforzado; el charco, las gotas y los destellos se redibujan en SVG,
  porque en las ilustraciones las botas los tapan.
- El charco va en el piso, fuera del salto (`suelo` en `js/mascota.js`).

## Plan (prueba primero, `tests/botas-jebe.spec.js`)

- [x] Recorte (`docs/hemi/recorte/botas.py`), botas, piernas y charco (`js/mascota.js`), animación (`css/estilos.css`),
  aviso desde los resultados (`js/vistas/banquear.js`), SPEC, README y todas las pruebas.
