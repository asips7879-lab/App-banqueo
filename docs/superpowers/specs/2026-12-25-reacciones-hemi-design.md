# Hemi reacciona al tocarlo

Pedido de Jorge (25 de diciembre de 2026): «cuando le haces click al cuerpo de Hemi, este reaccionará […] quiero que
reaccione, quizás no con la misma emoción como cuando está rojo normal […] con los ánimos de un Hemi blanco, y lo mismo con
los demás colores». Las reacciones por parte y el enojo ya estaban aprobados en
`2026-12-24-inicio-armario-design.md` (tabla «Reacciones por parte del cuerpo» y bocetos); aquí se suma el color.

## Qué hace

Cada clic en una parte de Hemi, en su cuarto de Inicio, es una reacción que empieza al instante, aunque la anterior no haya
terminado. Mientras tanto no camina; después vuelve a lo suyo. Los gestos son los del boceto en todos los colores; lo que
cambia es la cara, la fuerza y el ritmo:

| Cómo está | Ánimo | Ritmo | Ejemplo: barriga | Ejemplo: pie |
|---|---|---|---|---|
| Rojo normal | Juguetón | 1,3 s | Carcajada | Salta en el otro pie |
| Modo Hierro | Lleno de energía | Más rápido y más alto | Carcajada con saltitos | Salta alto, eufórico |
| Pálido | Cansado, sonrisa débil, con sudor | La mitad de rápido, más corto | Se ríe bajito, ojos caídos | Un saltito |
| Blanco | Casi sin fuerzas | El más lento, apenas se mueve | Media sonrisa y se cubre | No llega a saltar: le tiemblan las rodillas |
| Triste (días sin entrar) | Apagado, se le escapa una sonrisa | Lento | Sonríe con ojos tristes | Un saltito |
| Dormido | Se despierta de un susto y se vuelve a dormir | — | Igual en todas las partes | Igual |

Blanco, además: al tocarle la boca bosteza, la correa se le suelta de la mano y busca cariño en la mejilla (se arrima al
dedo en vez de apartarse).

**Molesto** (más de 8 clics seguidos, racha semanal rota o repasos atrasados): el gesto de enojo de esa parte, con el mismo
ritmo de su color; pálido y blanco conservan los ojos cansados. El noveno clic lo deja de brazos cruzados con la nube «Ya
basta, ponte a banquear mejor» y se le pasa banqueando, como está en el diseño aprobado.

## Enfoques

1. **Una pose y una partitura por parte; el color cambia cara, ritmo y fuerza (elegido).** 12 gestos y 12 de enojo
   sirven para los 5 estados y para cualquier accesorio.
2. Una pose por parte y color: 60 dibujos que mantener para una diferencia que se nota sobre todo en la cara y el ritmo.
3. Imágenes de Jorge: no llevarían los accesorios puestos. Siguen siendo opcionales.

## Reglas

- Qué parte: lo que se dibuja (manos, piernas, mochila) y, en el cuerpo, el punto más cercano (ojos, boca, mejillas,
  barriga, cabeza). Un accesorio cuenta como la parte donde lo lleva; la mano que tapa algo, como esa misma parte.
- Con algo en una mano, esa mano no lo suelta: se queda en su sitio y reacciona el resto.
- El enojo se guarda solo en el dispositivo (`banqueo-jorg-enojo`: fecha y cuántas preguntas iban) y se borra al cerrar
  sesión o reiniciar la partida. No toca salud, XP, monedas ni rachas.
- Mantener presionado o clic derecho siguen llevando al Armario, sin reacción.
- Teclado: un botón invisible sobre Hemi («Hacerle cosquillas a Hemi»), con Enter le toca la barriga. La nube se anuncia.
- Con `prefers-reduced-motion` cambia la pose, sin moverse.
- Números y frases en `js/reglas.js`; movimiento en `js/movimiento.js`; poses y caras en `js/reacciones.js`.

## Fuera de alcance

Sonidos, premios por jugar con Hemi y reacciones fuera de Inicio.
