# Tope de tiempo para la misión de simulacro

Aprobado por Jorge el 21 de diciembre de 2026 («Usar 70 s»).

## Por qué

En la etapa Especialista, la misión «Saca 15 o más en un simulacro de 40+ preguntas» (`MISIONES[4].nota`, con `sim: true`)
debe medir lo mismo que el examen real: responder bien con presión de tiempo. Desde que cada estudiante elige el tiempo
del simulacro (hasta 9 h 59 min), con 40 preguntas puede darse unos 15 min por pregunta y la misión pierde sentido.

## Qué cambia

- **Regla:** un simulacro cuenta para esa misión solo si su tiempo total es **como máximo 70 s × sus preguntas**
  (`SIM_SEGUNDOS`): no eligió tiempo (ya son 70 s por pregunta) o eligió ese tiempo o menos. 40 preguntas → hasta
  46 min 40 s. Las preguntas son las del examen sin las externas, como ya cuenta `notaSim40`.
- **El tiempo sigue siendo libre:** las casillas siguen aceptando de 0 a 9 h 59 min. El tope solo decide si cuenta.
- **Texto de la misión:** «Saca 15 o más en un simulacro de 40+ preguntas (máx. 70 s por pregunta)».
- **Aviso en Pruébate:** si hoy está la misión, el simulacro tiene 40 o más preguntas y el tiempo elegido pasa el
  tope, la línea de tiempo agrega «No cuenta para la misión de simulacro: elige 46 min o menos» (el tope de esa cantidad en minutos
  enteros, que es lo que aceptan las casillas). Con la misión ya cumplida no hay aviso.
- **Repetir banco:** misma regla, con las preguntas que se repiten y el tiempo guardado.
- Lo que ya se registró hoy (`notaSim40`) no se quita.

## No cambia

- La misión de nota en Práctica (30+ preguntas, etapa Residente): la práctica no tiene reloj a propósito.
- Bonus, logros, XP y monedas del examen.
- Nada pasa al servidor: no hay rankings ni venta (ver CLAUDE.md).

## Enfoques considerados

1. **70 s por pregunta (elegido).** Es el ritmo que ya usa el simulacro por defecto (`SIM_SEGUNDOS`), una sola regla
   que se entiende y crece con la cantidad de preguntas.
2. **Tope fijo de 3 horas** (lo que dura el examen real). Descartado: con 40 preguntas serían 4,5 min por pregunta.
3. **Tope más holgado, p. ej. 90 s por pregunta.** Descartado: deja la misión más fácil que el simulacro normal sin
   razón clara.

## Queda al constructor

Dónde vive la regla (una función en `js/logica.js` que usen la misión y el aviso), el texto exacto del aviso pasado por
ux-copy y sus pruebas.
