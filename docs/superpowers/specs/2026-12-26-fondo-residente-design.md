# Fondo vivo de la etapa Residente

**Pedido de Jorge (26 de diciembre de 2026):** «Vamos con el fondo de RESIDENTE», con diez láminas del piso de hospitalización:
cinco sin gente y cinco con gente (`docs/hemi/referencias/fondo-residente/`). Misma receta que las otras tres etapas, ya
aprobada: fondo y personajes en movimiento detrás de Hemi; nadie camina de espaldas; Hemi pisa el piso, no los muebles.

## Quién hace qué

| Personaje | Qué hace |
|---|---|
| Neutrófilo de lentes | Sale del ascensor, rodea el mostrador y se va por el pasillo |
| Enfermera de la tabla | Sale del ascensor, visita al de la cama y vuelve a subir |
| Enfermera con la silla de ruedas | Viene del fondo del pasillo con el paciente enyesado y se va por la izquierda; la rueda gira |
| Papá rojo y el amarillo del maletín | Cruzan de lado a lado, juntos; el chiquito da dos pasos por cada uno |
| Neutrófilo que saluda | Pasea entre la sala de espera y el pasillo |
| Enfermera celeste | Sostiene el suero, que gotea |
| Neutrófilo del teléfono y enfermera de la computadora | Atienden en el mostrador; ella teclea |
| Amarillo de la taza y rosado vendado | Esperan sentados y mueven los pies |
| Rojo del periódico y rosado del fondo | Esperan sentados |
| Rojo de la cama | Duerme: respira, le salen «z» y late su monitor |

Se mueven también las nubes y las aves tras las ventanas, las burbujas del dispensador y las puertas del ascensor, que se abren
solo cuando alguien entra o sale. Los que cruzan comparten un turno de 60 s para no chocar en el pasillo ni en el ascensor. Con
«reducir movimiento», todo quieto. Es decoración: el lector de pantalla no lo lee.

## Caminos

| Camino | A favor | En contra |
|---|---|---|
| Todos en su sitio, como en Externo | Poco que dibujar | El pasillo y el ascensor, sin vida |
| Todos caminan, como en Interno | Mucho movimiento | Vacía la sala de espera, la cama y el mostrador |
| **La mitad trabaja y la mitad camina** (elegido) | Cada quien hace lo que hace en la lámina | Más piezas; se reutilizan los dos recortadores |

La escena es la lámina vacía, con la cama ocupada de la lámina con gente. A la gente se la recorta de las verticales, donde se
ve casi el doble de grande. La enfermera celeste va un poco a la derecha, junto al suero que solo está en la vacía, y el rosado
vendado, en la silla de al lado, para no tapar el dispensador de alcohol.

## Piezas

- `docs/hemi/recorte/piso.py` (usa `campus.py`, `laboratorio.py` y `hospital.py`). Sale `img/fondos/residente/`.
- `js/fondos.js`: `abre`, para las puertas del ascensor; y un sendero que termina donde empieza no se desvanece.
- Peso: menos de 700 KB, y solo se descarga la etapa del estudiante.

Lo vigila `tests/fondos.spec.js`.
