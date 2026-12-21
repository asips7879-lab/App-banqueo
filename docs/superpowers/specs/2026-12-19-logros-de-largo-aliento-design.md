# Logros de largo aliento: diseño corto

**Fecha:** 19 de diciembre de 2026. **Decidido por Jorge** en el chat (respuestas del 19 de diciembre).

## Por qué

Con las etapas nuevas (Especialista en el nivel 36, hacia los 10 meses), el último logro largo ("Diez mil glóbulos")
llega hacia los 5 meses y medio. De ahí en adelante no queda nada por ganar. Jorge quiere premios para el tramo de
los 6 a los 10 meses: uno de volumen y dos de constancia.

## Qué se construye

Los 12 logros actuales quedan **confirmados tal cual** ("Transfusión exitosa" incluida). Se suman 3:

| Logro | Qué pide | Premio | Llega hacia |
|---|---|---|---|
| Banco de sangre | 18 000 preguntas respondidas | Medalla de platino (cuello) y 300 monedas | 8 meses |
| Ferritina (Hierro de reserva) | 240 días seguidos cumpliendo el mínimo | Escudo de ferritina (mano) | 8 meses |
| Célula madre | 300 días seguidos cumpliendo el mínimo | Halo de célula madre (efecto) | 10 meses |

- Los 3 premios son **accesorios exclusivos nuevos** (opción A de Jorge). Jorge aprueba sus dibujos en láminas.
- Mientras no se ganan, salen en la tienda como los otros premios de logro: "Se gana con el logro", con cuánto falta y
  la grieta según el avance.
- Nombres: verificados, ninguno de los 15 logros se repite ni choca con otro nombre de la app.

## Enfoques

- **A (elegido por Jorge):** un accesorio exclusivo nuevo por logro. Más trabajo (3 dibujos), pero a los 8–10 meses
  las monedas pesan poco y un accesorio que nadie más tiene motiva más.
- **B:** solo monedas (300, 400 y 500). Rápido, sin dibujos; premio débil a esa altura.

## Decisiones de Claude (se pueden corregir)

- **Medalla de platino:** la misma forma que las de plata y oro, metal platino con cinta morada y una gota de sangre
  al centro (por el "banco de sangre"), para que no se confunda con la de plata.
- **Escudo de ferritina:** escudo redondo que Hemi lleva en la mano: la cáscara de la ferritina (anillo de
  subunidades) con el núcleo de hierro adentro.
- **Halo de célula madre:** anillo de células de la sangre (glóbulo rojo, glóbulo blanco y plaqueta) que gira sobre
  la cabeza. No es una aureola dorada, para no parecerse a la "Aureola de santo de guardia" de la tienda.
- Cada uno con su pose y animación de tienda, como los demás.
- Los contadores ya existen: preguntas = `S.total`, días seguidos = `S.streak` (los mismos que usan "Diez mil
  glóbulos" y "Vida media").

## Límites

- No tapan ni cambian el color del cuerpo de Hemi; mochila, burbujas, ojos, cejas y mano siguen a la vista.
- Partidas viejas cargan igual; quien ya cumple la condición gana el logro en la siguiente revisión, como los demás.
- Sin dependencias nuevas; la app sigue abriéndose con doble clic.
