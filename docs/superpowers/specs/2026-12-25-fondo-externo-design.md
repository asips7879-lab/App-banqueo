# Fondo vivo de la etapa Externo

**Pedido de Jorge (25 de diciembre de 2026):** «Vamos con externo», con diez láminas del laboratorio de prácticas: cinco sin
gente y cinco con gente (`docs/hemi/referencias/fondo-externo/`). Misma receta que Cachimbo, ya aprobada
(`2026-12-24-fondo-cachimbo-design.md`): fondo y personajes en movimiento, encajado en el cuadro donde está Hemi.

## Qué cambia frente a Cachimbo

En el campus la gente pasea; en el laboratorio, Jorge la dibujó trabajando. Entonces cada uno se mueve **haciendo lo suyo**, en
su sitio, y dos se desplazan.

| Personaje | Qué hace |
|---|---|
| Profesor de bata | Señala la pizarra con el puntero, camina unos pasos, se voltea y señala del otro lado |
| Rojo de gafas y bata | Trabaja en la campana; cada tanto camina hasta el pasillo del centro y vuelve |
| Neutrófilo de lentes y neutrófilo de mandil | Se acercan y se alejan del microscopio |
| Rojo del cuaderno | Escribe |
| Amarillo del banco | Da saltitos y señala |
| Rojo de la pipeta | Sube y baja la pipeta; cae una gota |
| Amarillo de la mesa del fondo | Baila con su vaso |
| Dos rojos que leen | Se mecen; uno balancea las piernas, el otro acerca su hoja |
| Morado | Lee y pasa la página |
| Rojo del matraz | Agita el matraz y salen burbujas |
| Rojo de la mochila | Se estira de puntitas hacia las batas |

Por las ventanas pasan nubes y aves. La cámara sigue a Hemi igual que en Cachimbo. Con «reducir movimiento», todo quieto.
Es decoración: el lector de pantalla no lo lee.

## Caminos

| Camino | A favor | En contra |
|---|---|---|
| Hacerlos caminar a todos | Igual que Cachimbo | No es lo que dibujó Jorge; casi ninguno tiene piernas a la vista |
| Tiras de cuadros por personaje | Movimiento libre | Más de 1 MB; a saltos si son pocos cuadros |
| **Cuerpo y brazos en piezas, movidos por el navegador** (elegido) | Fluido, liviano, reutiliza lo de Cachimbo | Hay que recortar y tapar los huecos |

## Piezas

- `docs/hemi/recorte/laboratorio.py` (usa las funciones de `campus.py`): saca a los personajes de la lámina con gente, rellena
  su hueco con la lámina vacía y los guarda en cuerpo y brazos. Sale `img/fondos/externo/`.
- `js/fondos.js`: `FONDOS[etapa]` pasa a tener una sola lista, `escena`, en orden de atrás hacia delante, para las dos etapas.
  Los que trabajan en su sitio llevan `hace` (la animación del CSS), dónde van y sus brazos.
- Peso: menos de 700 KB por etapa, y solo se descarga la de la etapa del estudiante.

Lo vigila `tests/fondos.spec.js`.
