# Gorra «Modo Maratón»: ilustración de Jorge

**Qué y por qué.** Duodécimo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/gorra-maraton/`), del 22 de diciembre de 2026.

## Qué se ve

- **Menos de 100 preguntas en el día:** visera adelante, sin tapar ojos ni cejas.
- **Al responder la número 100:** gira hacia atrás en cuatro cuadros, hace «clic» (rayos y destellos) y salta confeti. En
  la práctica se ve en la Hemi que reacciona a esa respuesta; en un simulacro, en los resultados. En los resultados de la
  sesión donde se llegó a 100 siempre se repite.
- **El resto del día:** visera atrás en todas las pantallas. Al día siguiente vuelve adelante.
- **Tienda:** desde el nivel 8 por 187 monedas (precio de siempre), girando de ida y vuelta.
- **Movimiento reducido:** aparece ya hacia atrás, sin girar.
- **Textos:** los de siempre.

## Decisiones de quien construye

- Cuenta `S.dias`, el mismo número de la meta diaria: no se guarda nada nuevo. Las preguntas externas del cuaderno no
  suman, igual que en la meta.
- Con la visera atrás la gorra baja unas 11 unidades, para que por la abertura se vea la cabeza de Hemi.
- El «clic» es visual: la app no tiene sonidos.
- Lo que en la ilustración salta por debajo de la gorra no se usa: caería en la cara.

## Plan (prueba primero, `tests/gorra-maraton.spec.js`)

- [x] Recorte (`docs/hemi/recorte/gorra.py`), dibujo (`js/mascota.js`), momento del giro (`js/vistas/banquear.js`),
  animación (`css/estilos.css`), SPEC, README y todas las pruebas.
