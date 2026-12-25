# Patines de emergencia: ilustración de Jorge

**Qué y por qué.** Otro accesorio que sale del taller, con las ilustraciones de Jorge (`docs/hemi/referencias/patines/`), del
25 de diciembre de 2026. Boceto aprobado: «Hacer los patines así».

## Qué se ve

- **Al abrir la app:** Hemi entra patinando por la derecha, cruza la tarjeta de Inicio con la estela detrás, sale por la
  izquierda, vuelve a entrar, frena en su sitio y saluda (4 s). Pasa por detrás del texto y los botones.
- **Todos los días:** de buen ánimo se desliza un poquito a los lados y las ruedas giran lo que avanza.
- **Tienda:** desde Especialista por 1020 monedas (precio y textos de siempre); patina en su sitio con la estela.
- **Movimiento reducido:** los patines puestos y nada más.

## Decisiones

- La entrada es su gesto de Inicio: sale si los patines están entre los dos últimos accesorios que se puso. Va antes que el
  otro gesto, sea cual sea el orden.
- Las ruedas levantan a Hemi 14 unidades (`alza`); la sombra y el soporte del suero siguen en el piso.
- Se mueve el dibujo por dentro (`.hemi-alza`) y no el svg: fuera de la pantalla, el reloj dejaría de moverlo.
- Con el porta-suero no cruza: lo pasea rodando. Las pantuflas del enterizo no van encima de los patines.
- Al cruzar, las ruedas giran a la cuarta parte: a su velocidad los rayos se verían quietos.

## Plan (prueba primero, `tests/patines.spec.js`)

- [x] Recorte (`docs/hemi/recorte/patines.py`), dibujo y pose (`js/mascota.js`), patinada, entrada y ruedas
  (`js/movimiento.js`), estela y capas de la tarjeta (`css/estilos.css`), SPEC, README y todas las pruebas.
