# Ambo de sala de operaciones: ilustración de Jorge

**Qué y por qué.** Vigésimo accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/ambo-operaciones/`), del 23 de diciembre de 2026. Boceto aprobado: «Hacer el ambo así».

## Qué se ve

- **Todos los días:** ambo verde con los guantes blancos de siempre.
- **Al empezar un examen:** en la primera pregunta estira un guante celeste, ¡plac!, luego el otro, ¡plac!, y levanta las
  manos como cirujano. 4 s, una vez; no detiene nada. Vale para práctica, simulacro, repaso y cuaderno.
- **Durante el examen y en la explicación:** guantes celestes. En Resultados, blancos.
- **Tienda:** desde Externo por 213 monedas (precio y textos de siempre), con la escena repitiéndose.
- **Movimiento reducido:** los guantes aparecen puestos.

## Decisiones

- El ambo se baja para no tapar la boca: el cuello en V queda más abierto y poco profundo.
- El guante ilustrado solo viene abierto: el puño y el dedo que señala son las manos de siempre pintadas de celeste.
- El contorno de los guantes va más grueso, para que se note en chico, y sin las rayitas sueltas del guante estirado.
- La escena es una partitura de `js/movimiento.js` (`PARTITURAS.guantes` y `POSES_FLUIDAS.guantes`); el css solo anima el
  estirón y el «plac». Al terminar, Hemi sigue con su ánimo.
- Con algo en una mano, esa mano no lo suelta: ya sale celeste y solo se pone el otro guante. Con el porta-suero no hay escena.
- Si se vuelve a la primera pregunta más de 1 s después, no se los pone otra vez.

## Plan (prueba primero, `tests/ambo-operaciones.spec.js`)

- [x] Recorte (`docs/hemi/recorte/ambo.py`), dibujo y pose (`js/mascota.js`), escena (`js/movimiento.js`), animación
  (`css/estilos.css`), SPEC, README y todas las pruebas.
