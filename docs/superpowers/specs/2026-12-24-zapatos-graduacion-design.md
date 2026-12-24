# Zapatos de graduación: ilustración de Jorge

**Qué y por qué.** Otro accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/zapatos-graduacion/`), del 24 de diciembre de 2026.

## Qué se ve

- **Todos los días:** zapatos negros lustrados; cada 5 s un destello en la punta, primero un pie y luego el otro.
- **Cuando Hemi celebra (17 o más, o al subir de nivel):** con las manos en alto zapatea, tap-tap con un pie y tap-tap con
  el otro, sobre el talón y con rayitas en cada golpe. No salta.
- **Con el terno:** se acomoda la solapa mientras zapatea.
- **Tienda:** desde Residente por 425 monedas (precio y textos de siempre), zapateando.
- **Con el porta-suero:** camina de perfil con ellos puestos; al celebrar no zapatea, sigue con su paseo.
- **Al abrir la app:** zapatea si es uno de los dos últimos accesorios que se puso (`gestosInicio`). En los gestos que saltan
  (corbatín, birrete, gorro) no zapatea.
- **Movimiento reducido:** de pie, sin rayitas ni destello.

## Decisiones

- El zapato del dibujo es largo y bajo: se acortó y se alzó un poco para el pie de Hemi, con el contorno reforzado.
- Los pies van aparte de la partitura (`PUNTA_TAP`, `js/movimiento.js`), así zapatea con cualquier gesto de los brazos.
- `calzado` (`js/mascota.js`) es el dibujo de un solo zapato: con él, cualquier calzado puede verse de perfil.
- El tap-tap es solo visual: los sonidos de los accesorios siguen para una fase posterior.

## Plan (prueba primero, `tests/zapatos-graduacion.spec.js`)

- [x] Recorte (`docs/hemi/recorte/zapatos.py`), dibujo y pose (`js/mascota.js`), zapateo (`js/movimiento.js`), destello
  (`css/estilos.css`), SPEC, README y todas las pruebas.
