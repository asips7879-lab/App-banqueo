# Escudo anti-preguntas trampa: ilustración de Jorge

**Qué y por qué.** Vigésimo cuarto accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/visor/`), del 24 de diciembre de 2026. Boceto aprobado: «Hacer el escudo así».

## Qué se ve

- **Todos los días:** el visor puesto, con toda la cara a la vista.
- **Al fallar una pregunta** (práctica, repaso y cuaderno): la X entra por la izquierda, choca a los 0,9 s y sale girando.
  Hemi se sacude y queda tranquilo mientras se lee la explicación. Una vez, sin detener nada.
- **Tienda:** desde Residente por 425 monedas (precio y textos de siempre); la X rebota cada 3 s.
- **Movimiento reducido:** la foto del choque, quieta.

## Decisiones

- La banda es más baja que en el dibujo, para no tapar las cejas, y la lámina más clara, para no apagar el color de Hemi.
- Los lentes van detrás del visor; gorros y pelo, por encima de la banda.
- El cuerpo es una partitura de `js/movimiento.js`; la X, el choque y el cambio de cara son efectos del css, a la par.
- En el simulacro no hay rebote: no se sabe si fallaste hasta el final.
- Con los lentes de profesor y una fácil gana el rebote, que termina con la misma mirada.

## Plan (prueba primero, `tests/visor.spec.js`)

- [x] Recorte (`docs/hemi/recorte/visor.py`), dibujo y pose (`js/mascota.js`), escena (`js/movimiento.js` y css), aviso al
  fallar (`js/vistas/banquear.js`), SPEC, README y todas las pruebas.
