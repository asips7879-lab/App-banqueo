# Ambo «Circulación»: ilustración de Jorge

**Qué y por qué.** Otro accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/ambo-circulacion/`), del 24 de diciembre de 2026.

## Qué se ve

- **Siempre:** ambo crema con cuello cruzado, bolsillo, manga corta y pantalón. Los glóbulos del estampado avanzan sin parar,
  en dos corrientes de un hombro al otro; por las mangas y el pantalón bajan otros más simples.
- **En las preguntas** circulan a la mitad de velocidad, para no distraer. **Al celebrar**, más del doble de rápido.
- **Tienda:** desde Residente por 510 monedas (precio y textos de siempre), luciéndolo con las manos en la cintura.
- **Con el porta-suero:** también de perfil.
- **Movimiento reducido:** los glóbulos quedan quietos, repartidos como un estampado.

## Decisiones

- La chaqueta va por código, calcada de la ilustración pero ceñida al contorno de Hemi (como el terno); los cuatro glóbulos
  son los de Jorge. Siempre rojos: la salud se lee solo en el cuerpo.
- Los glóbulos giran alrededor del centro del cuerpo (css, `circula`): un solo movimiento para todos y siempre dentro de la
  tela, recortados en las costuras.
- En mangas y pantalón son rayas cortas de un trazo (`flujoSVG`), que se doblan con el brazo y la pierna.

## Plan (prueba primero, `tests/ambo-circulacion.spec.js`)

- [x] Recorte (`docs/hemi/recorte/ambo_circulacion.py`), dibujo, perfil y pose (`js/mascota.js`), trazos que siguen al brazo y
  a la pierna (`js/movimiento.js`), circulación (`css/estilos.css`), SPEC, README y todas las pruebas.
