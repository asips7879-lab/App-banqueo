# Martillo de reflejos: ilustración de Jorge

**Qué y por qué.** Sexto accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/martillo-reflejos/`). Aprobado el 22 de diciembre de 2026.

## Qué se ve

- **En la mano izquierda**, como en el dibujo: deja libres la mochila y las burbujas. Esa mano no saluda. Con el escudo o
  el termómetro pasa a la derecha, algo más chico, y no golpea.
- **Sonriente o feliz:** cada 8 s sigue la secuencia de Jorge: impulso, toc en la rodilla con la estrella, patada y
  martillo arriba con chispas. En los demás ánimos solo lo sostiene.
- **Tienda:** desde el nivel 8 por 238 monedas (precio de siempre), con todo el movimiento.
- **Movimiento reducido:** quieto, arriba.
- **Texto:** «Qué hace» dice «cabeza morada» y «cada cierto rato» en lugar de «cabeza naranja» y «al tocar a Hemi».

## Opciones

- **Solo, cada cierto rato (elegida):** igual que la linterna; se ve sin que nadie lo descubra.
- **Al tocar a Hemi:** todavía no reacciona al toque; se haría aparte, junto con el afro y la linterna.

## Decisiones de quien construye

- Más chico que en el dibujo, para que quepa, y con los guantes de siempre.
- El golpe y la patada son dibujos aparte que el CSS alterna: el brazo, girado entero, no llega a la rodilla. El zapato
  que lleve puesto también patea.

## Plan (prueba primero, `tests/martillo-reflejos.spec.js`)

- [x] Recorte (`docs/hemi/recorte/martillo.py`), brazo, golpe y patada (`js/mascota.js`), animación (`css/estilos.css`),
  texto (`js/catalogo.js`), SPEC, README y todas las pruebas.
