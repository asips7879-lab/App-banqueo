# Mascarilla de burbujas: ilustración de Jorge

**Qué y por qué.** Décimo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/mascarilla-burbujas/`). Aprobado el 22 de diciembre de 2026.

## Qué se ve

- **Sano (o en Modo Hierro):** burbujas celestes que sonríen; cada 10 s sale la ráfaga con estrellitas.
- **Pálido o blanco:** burbujas grises con «CO₂», y suelta burbujitas grises. Al recuperarse vuelven a celeste.
- **Tiras (pedido de Jorge: «que estén bien colocadas»):** cuatro, de las esquinas de la mascarilla al borde del cuerpo.
- **Tienda:** desde el nivel 8 por 213 monedas (precio de siempre), con la secuencia completa, de gris a celeste.
- **Movimiento reducido:** quieta, sin ráfaga, con el color de su salud. **Textos:** los de siempre.

## Opciones

- **Tiras que rodean el cuerpo (elegida):** Hemi no tiene orejas; las asas del dibujo quedaban sueltas en la cara.
- **Las asas tal como en el dibujo:** no sostienen nada.

## Decisiones de quien construye

- La ráfaga va agrandada y por detrás del cuerpo: en su sitio del dibujo caería sobre los ojos.
- Sin burbujas de la ráfaga a la derecha: se confundirían con las de la mochila, que indican la salud.
- Las tiras y el recorte del cuerpo usan `CU`; si el rediseño del cuerpo corre la cara, hay que compensarlo aquí.

## Plan (prueba primero, `tests/mascarilla-burbujas.spec.js`)

- [x] Recorte (`docs/hemi/recorte/mascarilla.py`), dibujo (`js/mascota.js`), animación (`css/estilos.css`), SPEC, README
  y todas las pruebas.
