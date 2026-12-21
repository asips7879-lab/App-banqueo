# Tiempo a gusto en el simulacro, «EsSalud» y el Cuaderno en Repaso (diseño corto)

Fecha: 21 de diciembre de 2026. Decidido con Jorge en la conversación de ese día.

## Para qué

- **Tiempo:** el ENAM, el examen de EsSalud y el Residentado duran 3 horas. Cada estudiante quiere ensayar
  con el ritmo que prefiera, así que en Simulacro elige el tiempo total de su banqueo.
- **EsSalud:** el filtro «Examen» debe decir EsSalud, no Preinternado.
- **Cuaderno de errores:** va con el repaso, no escondido en Ajustes.

## Lo que decidió Jorge

1. **Solo en Simulacro.** La Práctica sigue sin reloj.
2. **Tiempo a gusto, en horas y minutos.** Si el estudiante no lo elige, se usa lo de siempre: **70 s por
   pregunta** (`SIM_SEGUNDOS`).
3. **«Preinternado» pasa a llamarse «EsSalud» en todos lados**: filtro, preguntas, validador y banco de
   prueba. Se escribe «EsSalud», el nombre oficial.
4. **Cuaderno de errores:** una tarjeta debajo del repaso del día, en la vista Repaso. Sale de Ajustes.
5. **Preguntas externas:** quedan como están (solo las ve el estudiante y no dan monedas ni XP).

## Cómo se ve y cómo funciona

### Tiempo del simulacro (pantalla Pruébate)

Al elegir el modo Simulacro aparece, debajo de la cantidad:

```
Tiempo (opcional)
[ horas ] h  [ minutos ] min
Si no eliges tiempo: 70 s por pregunta → 45 preguntas = 52 min 30 s
```

- Las dos casillas empiezan **vacías**. Vacías (o en 0 y 0) = 70 s × las preguntas que de verdad tendrá el
  examen, como hoy.
- Con un tiempo escrito, la línea cambia a: «⏱ 3 h 0 min para 180 preguntas ≈ 1 min por pregunta».
- Límites: de **1 minuto** a **9 h 59 min**. Horas de 0 a 9 y minutos de 0 a 59, enteros. Solo horas →
  minutos 0.
- Si algo no vale, «Empezar» no arranca, avisa y pone el foco en la casilla. Textos:
  - Minutos fuera de rango: «Los minutos van de 0 a 59».
  - Horas fuera de rango: «Las horas van de 0 a 9».
  - Números con decimales o negativos: el mismo aviso de su casilla.
- Si se pide más preguntas de las que hay, el tiempo elegido **no** se reparte: se usa tal cual.
- En Práctica las casillas no se ven.
- **El cronómetro** muestra horas cuando pasa de 60 minutos: «2:59:58» en vez de «179:58». Pasa también hoy
  con 70 s × muchas preguntas.
- **XP y monedas no cambian con el tiempo elegido.** Las recompensas siguen igual (sección 3.5 de SPEC.md).

### Mis bancos

- Un simulacro con tiempo elegido guarda ese tiempo en su banco (`segundos`, total en segundos).
- «Repetir banco» usa el mismo tiempo, aunque alguna pregunta ya no exista en el banco.
- Bancos sin `segundos` (los viejos y los que se hicieron sin elegir tiempo): 70 s × preguntas.
- La línea del banco muestra el tiempo de los simulacros: «Simulacro · 3 h · nota 14 · resuelto el …».
- El campo nuevo es opcional: las partidas viejas cargan igual y la sincronización une los bancos como hoy
  (`lista3` en `js/fusion.js`, que conserva el objeto entero).

### «EsSalud»

- Filtro «Examen»: Todos, ENAM, RM, **EsSalud**.
- `preguntas.js`, `scripts/validar.js` (`EXAMENES`), `tests/banco-prueba.js`, README y SPEC.md usan
  «EsSalud». El validador rechaza «Preinternado» como cualquier examen desconocido.
- Al abrir la app, las copias de preguntas guardadas en el cuaderno que digan «Preinternado» pasan a
  «EsSalud» (una vez, en la carga del estado).
  *Nota al construirlo (21 de diciembre de 2026): no hizo falta. Las copias del cuaderno nunca guardan el
  examen (`copiaPregunta` en `js/cuaderno.js`, la migración de la v1 y las preguntas externas tampoco), y ni
  los bancos ni las respuestas guardan nombres de examen: no hay nada guardado que renombrar.*

### Cuaderno de errores en Repaso

```
Repaso espaciado
12 para hoy · 3 peligrosos · 40 en seguimiento
[ Repasar ahora ]
─────────────
Cuaderno de errores
5 guardadas (3 del banco · 2 externas)
[ Abrir mi cuaderno ] [ Repasar cuaderno ]
```

- La tarjeta que hoy está en Ajustes (`tarjetaCuaderno`) pasa tal cual a la vista Repaso, debajo de la
  tarjeta del repaso del día. Ajustes ya no la tiene.
- La página del cuaderno (`#cuaderno`) sigue igual, con «← Repaso» arriba. En la barra de navegación queda
  marcada la pestaña «Repaso» (`PESTANA_DE`).
- Se mantiene la regla: «Repasar cuaderno» espera a que termines el repaso del día.
- La guía «?» dice «En Repaso → Cuaderno de errores…».

## Enfoques considerados

- **EsSalud:** cambiar el nombre en todos lados (elegido) o solo en lo que se ve. Solo lo visible obligaba a
  Jorge a escribir «Preinternado» en sus preguntas.
- **Cuaderno:** tarjeta debajo del repaso (elegido), dos pestañas dentro de Repaso, o todo el cuaderno dentro
  de Repaso. La tarjeta es el cambio más chico y no alarga la página.
- **Tiempo:** una sola forma razonable con las reglas de Jorge (casillas opcionales, 70 s si quedan vacías).

## No entra

- Reloj en Práctica.
- Tiempos por examen (por ejemplo, un botón «ritmo ENAM»).
- Cambiar `SIM_SEGUNDOS`.

## Queda a quien lo construya

- El texto exacto de las etiquetas y avisos (pasarlos por design:ux-copy).
- Revisión de diseño y accesibilidad de Pruébate, Repaso y Ajustes (casillas de al menos 44 px, etiquetas
  para lector de pantalla).
- Pruebas primero; las de nota, XP y monedas no deben cambiar.
