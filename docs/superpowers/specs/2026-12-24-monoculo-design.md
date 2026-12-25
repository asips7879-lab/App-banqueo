# Monóculo del diagnóstico diferencial: ilustración de Jorge

**Qué y por qué.** Otro accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/monoculo/`), del 24 de diciembre de 2026. Boceto aprobado: «Hacer el monóculo así».

## Qué se ve

- **Todos los días:** el aro en el ojo derecho y la cadenita, que se mece; cada 5 s pasa un brillo por el cristal.
- **Pregunta larga** (40 palabras o más): el ojo crece de golpe, sube la ceja y la pupila recorre los renglones hasta que se
  responde. No detiene nada.
- **Tienda:** desde Residente por 553 monedas (precio y textos de siempre); el ojo crece, mira a los lados y vuelve, cada 5 s.
- **Movimiento reducido:** en una pregunta larga, el ojo grande y quieto.

## Decisiones

- El ojo grande se dibuja encima del suyo, dentro del cristal: sirve para cualquier ánimo y parpadea a la vez que el otro.
- No se agranda dormido, celebrando, indignado ni con la cara de mewing.
- `--lleva` (segundos que la pregunta lleva en pantalla) evita que vuelva a crecer al redibujarse la vista.
- La cadena va por encima de la ropa; el visor, por encima del monóculo.

## Plan (prueba primero, `tests/monoculo.spec.js`)

- [x] Recorte (`docs/hemi/recorte/monoculo.py`), dibujo y pose (`js/mascota.js`), ojo y brillo (`css/estilos.css`), cadena
  (`js/movimiento.js`), aviso de pregunta larga (`js/vistas/banquear.js`), SPEC, README y todas las pruebas.
