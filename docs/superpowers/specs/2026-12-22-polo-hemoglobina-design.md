# Polo «Yo ♥ la hemoglobina»: ilustración de Jorge

**Qué y por qué.** Tercer accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/polo-hemoglobina/`). Aprobado el 22 de diciembre de 2026, después de ajustar la medida del polo,
el cuello y las mangas.

## Qué se ve

- **Puesto:** a la medida del cuerpo, debajo de la boca; el cuello azul termina en los hombros, bajo las mangas.
- **Mangas:** las del dibujo, del ancho del brazo; giran con él en cada postura.
- **Siempre:** el corazón late y le pasa un destello.
- **Hemi pálido o blanco:** el corazón se pone rosado.
- **Tienda:** desde el nivel 1 por 102 monedas (precio de siempre).
- **Movimiento reducido:** quieto.
- **Texto:** «Qué hace» dice polo crema en lugar de blanco.

## Opciones

- **Mangas de imagen que giran con el brazo (elegida):** se ve el dibujo de Jorge en todas las posturas.
- **Mangas por código, como la bata:** siguen mejor la curva, pero no son su dibujo.

## Decisiones de quien construye

- Sin las burbujas de alrededor (se confunden con las de oxígeno) ni los corazones y estrellas (caen sobre la mochila).
- El corazón rosado sale de aclarar el rojo.

## Plan (prueba primero, `tests/polo-hemoglobina.spec.js`)

- [x] Recorte (`docs/hemi/recorte/polo.py`), dibujo, manga y pose (`js/mascota.js`), latido (`css/estilos.css`), texto
  (`js/catalogo.js`), SPEC, README y todas las pruebas.
