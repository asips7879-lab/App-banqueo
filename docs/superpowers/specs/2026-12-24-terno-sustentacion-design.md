# Terno de sustentación: ilustración de Jorge

**Qué y por qué.** Vigésimo primer accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/terno-sustentacion/`), del 24 de diciembre de 2026. Corbata «rojo vino», como la pidió.

## Qué se ve

- **Todos los días:** saco azul marino con solapas, camisa, corbata, botones dorados, pañuelo y pin; manga larga con puño
  de camisa y gemelo; pantalón.
- **Con 17 o más en un examen:** en Resultados, con la otra mano en la cintura, toma la solapa, le da dos tirones y saca
  pecho (5 s, se repite). El confeti sigue.
- **Tienda:** desde Residente por 680 monedas (precio y textos de siempre), con el mismo gesto.
- **Movimiento reducido:** sostiene la solapa, quieto.
- **Con el porta-suero:** también de perfil.

## Decisiones

- Va calcado en SVG, no como imagen: la tela tiene que doblarse con el brazo y la pierna, y al encoger el dibujo a la
  altura de Hemi los contornos y botones se aplastaban. Las cinco imágenes son la guía.
- El dibujo venía casi negro; se aclaró al azul marino que dice la tienda, para que se distinga del contorno.
- El saco sigue el contorno del cuerpo, a 3 unidades (pedido de Jorge: que se ajuste mejor a Hemi); el ruedo baja 3 más.
- La manga larga con puño (`manga.puno`) y el pantalón (`pantalon`) sirven para cualquier prenda que venga.
- Las botas de jebe van por encima del pantalón. En un examen de 40 o más con las botas puestas gana el salto en el charco.
- Con algo en la mano izquierda (linterna, martillo, escudo) no hay gesto: celebra como siempre.
- La mano toma la solapa con el guante `pinza`, con los dedos por encima del borde.

## Plan (prueba primero, `tests/terno-sustentacion.spec.js`)

- [x] Dibujo y pose (`js/mascota.js`), gesto (`js/movimiento.js`), solapa que se levanta (`css/estilos.css`), Resultados
  (`js/vistas/banquear.js`), SPEC y todas las pruebas.
