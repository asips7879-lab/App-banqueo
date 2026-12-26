# Aureola de santo de guardia: ilustración de Jorge

**Qué y por qué.** Otro accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/aureola-santo/`), del 26 de diciembre de 2026. Muestra aprobada: «Hacer la aureola así».

## Qué se ve

- **Puesta:** flota y se mece sobre la cabeza, también de perfil. Sin racha, solo el aro; desde el primer día brilla un
  poco más cada día, y a los 7 le salen destellos.
- **Gesto de la tienda y del Inicio:** Hemi junta las palmas en el pecho, mira al cielo, la aureola se enciende del todo y
  suben cuatro notas: el coro, sin sonido.
- **Movimiento reducido:** quieta, con su brillo.
- Precio (1275 monedas), etapa (Especialista) y textos, los de siempre.

## Decisiones

- Va en la capa `halo` y no entra en el gesto si Hemi sostiene algo: necesita las dos manos.
- Sube 9 con el afro y 32 con el halo de célula madre, para no chocar. El birrete de la evolución toma su sitio.
- Manos juntas (`MANOS.junta`): de canto, con el puño del guante siguiendo al brazo. Al acercarse van abiertas y cambian
  cuando están por tocarse; Jorge pidió corregir la primera versión, que quebraba la muñeca.
- En la tienda Hemi sale al 84 %, para que el resplandor quede dentro de la tarjeta.

## Plan (prueba primero, `tests/aureola-santo.spec.js`)

- [x] Recorte (`docs/hemi/recorte/aureola.py`), dibujo, manos y mirada (`js/mascota.js`), partitura (`js/movimiento.js`),
  efectos (`css/estilos.css`), SPEC, README y todas las pruebas.
