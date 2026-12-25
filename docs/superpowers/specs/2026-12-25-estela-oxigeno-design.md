# Estela de oxígeno: ilustración de Jorge

**Qué y por qué.** Otro accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/estela-oxigeno/`), del 25 de diciembre de 2026. Muestra aprobada: «Hacer la estela así».

## Qué se ve

- **Al pasear por su cuarto:** Hemi suelta burbujas con carita que se quedan donde pasó. Suben un poquito, se asustan y
  revientan con un «¡pop!» escrito, sin sonido.
- **Parado, y en la tienda:** salen pocas y despacio, por turnos a cada lado, con las dos caras en ambos.
- **Movimiento reducido:** seis burbujas quietas alrededor de Hemi, sin la que revienta.
- Precio (1105 monedas), etapa (Especialista) y textos, los de siempre.

## Decisiones

- Capa nueva `aire`: detrás de Hemi y fuera de lo que lo inclina o lo hace saltar.
- Cada burbuja guarda su lugar del cuarto y se le resta lo que Hemi avanzó (con la cámara del fondo): sirve igual en la
  tienda, en las preguntas y con cualquier fondo. Cruzando con los patines salen donde va.
- Turquesa, porque las celestes de la espalda indican la salud.
- El Hemi del gesto siguiente hereda las burbujas; si el reloj se detiene, siguen donde iban.

## Plan (prueba primero, `tests/estela-oxigeno.spec.js`)

- [x] Recorte (`docs/hemi/recorte/oxigeno.py`), dibujo y capa (`js/mascota.js`), vida de las burbujas (`js/movimiento.js`),
  SPEC, README y todas las pruebas.
