# Fondo vivo de la etapa Interno

**Pedido de Jorge (25 de diciembre de 2026):** «Vamos con interno», con diez láminas de la entrada del Hospital Médula Ósea:
cinco sin gente y cinco con gente (`docs/hemi/referencias/fondo-interno/`). Misma receta que Cachimbo y Externo, ya aprobada:
fondo y personajes en movimiento detrás de Hemi; nadie camina de espaldas; Hemi pisa el piso.

## Quién hace qué

| Personaje | Qué hace |
|---|---|
| Ambulancia | Estacionada con las luces prendidas; cada 48 s da la vuelta a la glorieta y vuelve a su sitio |
| Paramédicos con la camilla | Entran por la calle y llevan al paciente a la puerta |
| Enfermera con la silla de ruedas | Sale del hospital, cruza por la rampa y se va por la plaza; la rueda gira |
| Mamá roja y su hijo | Llegan de la mano por la plaza, cruzan y entran; el chiquito da dos pasos por cada uno |
| Neurona con muletas y el morado | Salen despacio hacia el parque: apoya las muletas con el yeso y luego el pie sano |
| Neutrófilo de bata | Va del parque a la puerta con su tabla |
| Paramédico del fondo | Va y viene por el paradero |
| Los tres de bata y el celeste | Conversan junto a la entrada y al fondo |

Se mueven también las nubes, las aves y las hojas de los dos árboles. La ambulancia, la camilla, la silla y la familia comparten
un mismo turno de 48 s para que nadie esté en la calle cuando pasa la ambulancia. Con «reducir movimiento», todo quieto. Es
decoración: el lector de pantalla no lo lee. Las luces cambian una vez por segundo (menos de tres destellos, WCAG 2.3.1).

## Caminos

| Camino | A favor | En contra |
|---|---|---|
| Ambulancia quieta en la lámina | Nada que rellenar | Lo más llamativo de la lámina, sin vida |
| Ambulancia que cruza de lado a lado | Un solo tramo recto | No se entiende de dónde sale; la de la lámina seguiría ahí |
| **Da la vuelta a la glorieta** (elegido) | Usa la calle que dibujó Jorge | Pasa detrás y delante de la jardinera: va en dos copias que se turnan |

Se recorta a la gente de las láminas verticales, donde se ve casi el doble de grande.

## Piezas

- `docs/hemi/recorte/hospital.py` (usa las funciones de `campus.py`): personajes con piernas, rueda y muletas que andan; el
  paramédico rojo se voltea para que mire a donde va; quita la ambulancia y pinta lo que tapaba. Sale `img/fondos/interno/`.
- `js/fondos.js`: `cada` (turno compartido), `ciclo` (paso más lento) y `rueda` (la vuelta de la ambulancia).
- Peso: menos de 700 KB, y solo se descarga la etapa del estudiante.

Lo vigila `tests/fondos.spec.js`.
