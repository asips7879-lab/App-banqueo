# Moño de concentración: ilustración de Jorge

**Qué y por qué.** Decimocuarto accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/mono-concentracion/`), del 22 de diciembre de 2026.

## Qué se ve

- **Fuera de un examen:** pelo suelto, en dos partes: el flequillo sobre la cabeza y la melena detrás del cuerpo.
- **Durante las preguntas:** moño atado con el lapicero. En la primera aparece con un salto. Vale para práctica,
  simulacro, repaso y cuaderno (se le propuso a Jorge y no pidió limitarlo a los simulacros).
- **En los resultados:** el lapicero sale, el pelo cae y termina suelto, con brillos.
- **Tienda:** desde el nivel 8 por 187 monedas (precio de siempre); se suelta y se recoge.
- **Movimiento reducido:** resultados con el pelo suelto y tienda con el moño, quietos.
- **Textos:** los de siempre.

## Decisiones de quien construye

- `secuencia-2` se dibuja entera detrás del cuerpo, con el flequillo de siempre delante: así la cara queda libre.
- Los brillos que en la ilustración pisan el pelo se redibujan (`brillito`); los de alrededor salen del recorte.

## Plan (prueba primero, `tests/mono-concentracion.spec.js`)

- [x] Recorte (`docs/hemi/recorte/mono.py`), dibujo (`js/mascota.js`), cuándo va atado (`js/vistas/banquear.js`),
  animación (`css/estilos.css`), SPEC, README y todas las pruebas.
