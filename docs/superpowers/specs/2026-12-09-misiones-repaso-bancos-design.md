# Misiones por etapa, alarma de repaso y Mis bancos sin límite

Diseño acordado con el dueño del proyecto el 9 de diciembre de 2026. Las tablas de misiones son de Jorge.

## Para qué

- **Misiones por etapa:** que las misiones diarias crezcan con el estudiante. Más volumen (siguen la meta diaria de la etapa) y más exigencia: después de "hacer preguntas" llegan condiciones de calidad (acertar las pendientes, acertar difíciles, sacar una nota mínima).
- **Alarma de repaso:** que el estudiante sienta la responsabilidad de repasar las preguntas que falló en los días que le tocan (1, 3, 7 y 15). Si no repasa, Hemi se indigna.
- **Mis bancos:** guardar todos los exámenes que el estudiante se arma, sin importar cuántos sean.

## Metas

1. Misiones y cofre distintos para cada etapa, con los valores de Jorge (abajo).
2. Lista de repaso del día (hasta 30 preguntas, elegidas por prioridad) que **bloquea la app** hasta terminarla, con el cartel "Hora de repasar".
3. Hemi indignado en Inicio cuando pasó un día de repaso sin hacerlo.
4. Mis bancos guarda todos los exámenes.

## Fuera de alcance

- **Notificación en el celular o la PC con la app cerrada:** va en la fase 7, con la app instalable (anotado en `SPEC.md`).
- Parecido entre preguntas por palabras del enunciado (se eligió por tema; ver "Enfoques").
- Calcular misiones, XP o monedas en el servidor. Sigue todo en el navegador, como hoy.
- Cambiar los intervalos del repaso (`REPASO_DIAS = [1, 3, 7, 15]`, aprobados).

## Lo que no puede pasar (anti-metas)

- **Atrapar al estudiante:** Ajustes siempre accesible, para cerrar sesión o borrar la cuenta.
- **Bloquear en plena sesión:** lo que se falla hoy no entra a la lista de hoy; si no, terminar un banco con errores bloquearía la app al instante.
- **Castigar por el tope de 30:** las preguntas que no entran en la lista de hoy no cuentan como atrasadas.
- **Romper la sincronización entre dispositivos** ni el progreso guardado de quien ya usa la app.

## Restricciones

- HTML, CSS y JavaScript puros, scripts clásicos, sin dependencias nuevas; `index.html` sigue abriéndose con doble clic.
- Los datos nuevos del día viajan con la sincronización: `js/fusion.js` tiene que combinarlos (y sus pruebas en `tests/cuentas.spec.js`).
- Las 415 pruebas siguen pasando por `http://` y `file://`; pruebas nuevas primero (TDD), sobre todo en XP de misiones.
- Accesibilidad: el cartel se maneja con teclado, botones de al menos 44 px, contraste suficiente; con `prefers-reduced-motion`, sin animaciones.

## Enfoques considerados

**Cómo decidir que dos preguntas son "parecidas"** (para priorizar el repaso):

- **A) Por tema — elegido.** Dos preguntas son parecidas si tienen la misma especialidad (`curso`) y el mismo `tema`. Exacto, rápido y poco código. Depende de que el tema se escriba siempre igual: el validador avisará cuando un tema aparezca escrito de varias formas (como ya hace con las especialidades). Las preguntas sin `tema` no tienen parecidas.
- **B) Por palabras del enunciado — descartado.** Funciona sin tema, pero es impreciso (palabras como "paciente" o "años" juntan preguntas que no tienen relación) y es bastante más código.

Lo demás tiene un solo camino razonable con lo que ya existe: misiones como lista por etapa en `js/reglas.js`, el cartel como `<dialog>` dentro de la página (como la guía "?"), la imagen de Hemi pixelado como archivo y la fuente Pixelify Sans desde Google Fonts, igual que Nunito.

## 1. Misiones por etapa

### Valores (Jorge)

Cada misión da +5 XP más que su equivalente de la etapa anterior; el cofre, +10.

| Misión | Cachimbo | Externo | Interno | Residente | Especialista |
|---|---|---|---|---|---|
| Cumple tu meta | 20 · 40 XP | 40 · 45 | 60 · 50 | 80 · 55 | 100 · 60 |
| Acierta X preguntas | 7 · 30 | 16 · 35 | 27 · 40 | — | — |
| Saca 13+ en un examen de 30+ preguntas | — | — | — | 13 · 45 | — |
| Saca 15+ en un **simulacro** de 40+ preguntas | — | — | — | — | 15 · 50 |
| Encadena X aciertos seguidos | 5 · 30 | 7 · 35 | 10 · 40 | 12 · 45 | 15 · 50 |
| Banquea X especialidades distintas | 2 · 20 | 3 · 25 | 4 · 30 | 5 · 35 | 5, **incluida tu más débil** · 40 |
| Repasa pendientes | 3 · 30 | 5 y acierta 3 · 35 | 8 y acierta 5 · 40 | 10 y acierta 7 · 45 | 12 y acierta 10 · 50 |
| Acierta X difíciles o muy difíciles | — | — | 5 · 40 | 8 · 45 | 12 · 50 |
| Cofre (todas reclamadas) | 60 | 70 | 80 | 90 | 100 |
| **XP del día si completas todo** | 210 | 245 | 320 | 360 | 400 |

En Residente, la misión de nota **reemplaza** a "Acierta X preguntas".

### Reglas (acordadas)

- **Todo suma en el día**, en uno o en varios bancos: 5 especialidades pueden ser 5 bancos de una especialidad o un simulacro que mezcle las 5. Lo mismo para aciertos, rachas, difíciles y repasos. La única excepción es la nota: tiene que salir en **un mismo examen**.
- **`MIS` y `COFRE_XP` pasan a ser una lista por etapa** en `js/reglas.js`. Se actualizan la tabla 3.8 de `SPEC.md` y la sección "Rachas y misiones" de la guía "?".
- **Si Hemi evoluciona a mitad del día,** se quedan las misiones de la etapa con la que empezó el día; las nuevas llegan mañana.
- **Si tienes menos pendientes que la meta,** la meta baja a las que tengas; con 0 pendientes, la misión de repaso se da por cumplida (igual hay que reclamarla).
- **Especialidad más débil:** la de menor % de aciertos entre las que tienen 20 o más respondidas. Se fija al empezar el día y no cambia hasta mañana.

### Datos nuevos del día (`S.daily`)

| Campo | Qué cuenta | Fusión entre dispositivos |
|---|---|---|
| `etapa` | etapa con la que empezó el día | la del dispositivo local |
| `revOk` | aciertos en el repaso | suma |
| `hardOk` | aciertos en Difícil o Muy difícil | suma |
| `nota30` | mejor nota del día en un examen de 30+ (práctica, simulacro o banco repetido) | máximo |
| `notaSim40` | mejor nota del día en un simulacro de 40+ | máximo |
| `debil` | especialidad más débil fijada al empezar el día (o `null`) | la del dispositivo local |

`daily.rev` (repasadas), `daily.courses` y `daily.run` ya existen.

### Decisiones del constructor (propuestas, se pueden corregir)

- **Ids estables por tipo de misión** (por ejemplo `meta`, `aciertos`, `nota`, `racha`, `esp`, `repaso`, `dificiles`), para que `claimed` no se mezcle entre etapas. Las misiones ya reclamadas el día del cambio de versión se respetan. `m1`…`m5` de hoy pasan a sus ids nuevos.
- **Repaso con pocas pendientes:** con N' = min(N, preguntas de la lista del día), los aciertos pedidos son ceil(N' × M ÷ N). Ejemplo: Externo pide 5 y acertar 3; con 3 pendientes pide 3 y acertar 2. Así un error no deja la misión imposible.
- **Si el banco tiene menos especialidades** que la meta, la meta baja a las que hay. Lo mismo si tiene menos preguntas difíciles o muy difíciles que la meta.
- **Sin especialidad más débil** (ninguna con 20+ respondidas): la misión de Especialista pide 5 especialidades, sin la condición de incluir la más débil.
- **Las notas** usan la nota exacta (la misma regla que el bonus): 12,95 no llega a 13.

## 2. Alarma de repaso

### Comportamiento (acordado)

- **Lista de repaso del día:** las falladas que tocan hoy (días 1, 3, 7 y 15), **hasta 30**. Si hay más de 30, se eligen por prioridad; las demás esperan a los días siguientes, sin castigo.
- **Bloqueo:** mientras la lista no esté terminada, todas las pantallas salvo **Repaso** y **Ajustes** muestran el cartel. **Terminar** es responder una vez cada pregunta de la lista en el repaso. Si fallas una, vuelve mañana (como hoy) y no te deja atrapado.
- **Lo que fallas hoy entra a la lista de mañana** (su día 1). Para practicarlas hoy de forma voluntaria ya está "Rehacer las falladas" en Pruébate.
- **Prioridad para elegir las 30:** primero los errores peligrosos (marcaste "Seguro" y fallaste). Después suman puntos las veces que fallaste esa pregunta, las preguntas parecidas (misma especialidad y tema) que también fallaste, y la dificultad (las más difíciles primero).
- **Hemi indignado:** aparece si pasó un día de repaso sin hacerlo (por ejemplo, no abriste la app). En Inicio se ve primero a Hemi indignado, con los brazos cruzados y la nube **"Ey ¿Por qué no estás repasando???"**, durante unos 2 segundos; luego aparece el cartel. Se le pasa al terminar la lista.
- **El enojo se suma a lo que ya pasaba, no lo reemplaza** (maqueta aprobada):
  - **Siempre:** los brazos cruzados, la nube y la ceja indignada del Hemi pixelado.
  - **El color** sigue la regla de salud de siempre, con la mochila de O₂ o CO₂ incluida.
  - **La cara** sigue el ánimo que ya tenía según los días:

| Situación | Color | Cara (más la ceja indignada) |
|---|---|---|
| Ayer no terminó el repaso, pero cumplió su meta | Rojo normal | Enojado: ojos entrecerrados y boca recta |
| 1 día sin entrar | Pálido | Enojado y cansado, con sudor |
| 2 días sin entrar | Pálido | Triste |
| 3 o más días sin entrar | Blanco | Muy triste, llorando |

  - **El mensaje de Inicio** también combina las dos cosas. Por ejemplo: "Te extrañé estos días… y tus repasos se acumularon."

### El cartel (maqueta aprobada)

Ventana al estilo clásico de escritorio (barra de título azul, cuerpo beige, botón con borde):

```
┌─ Hora de repasar ────────────────────┐
│  [Hemi pixelado]  Click en "A repasar"│
│                   para continuar.     │
│                   [ A repasar ]       │
└───────────────────────────────────────┘
```

- **Sin X ni otra forma de cerrarlo:** la tecla Escape tampoco lo cierra. El único botón es **"A repasar"**, que lleva a `#repaso`.
- **Letra Pixelify Sans** en el título, el texto y el botón.
- **Imagen:** el Hemi pixelado que dio el dueño, sin el fondo blanco (`img/hemi-pixel.png`; la versión recortada está en la maqueta).
- **Fondo de la página oscurecido;** en celular el cartel ocupa el ancho con 16 px de margen.
- **Accesibilidad:** `role="alertdialog"` con título y texto enlazados, foco en el botón al abrir y botón de al menos 44 px.

### Cómo funciona por dentro

- **Falladas fuera del repaso:** `S.srs[id] = { box: 0, due: mañana, danger }`. Hoy es `due: hoy`; cambia, y se ajustan la sección 3.7 de `SPEC.md` y las pruebas de `tests/repaso.spec.js`.
- **Lista del día:** se arma una vez, en el primer `ensureDaily()` del día: `S.repasoHoy = { fecha, ids, hechas: [], atrasado }`.
  - `ids`: las preguntas con `due <= hoy` que siguen en el banco, ordenadas por prioridad; las primeras 30.
  - Las que no entran pasan a `due = mañana`, así no quedan como atrasadas.
  - `atrasado`: si alguna de las elegidas tenía `due < hoy`.
- **`dueList()`** (Repaso y el contador "Repaso (N)") devuelve las preguntas de `repasoHoy.ids` que todavía no están en `hechas`, en orden de prioridad.
- **`record()` en modo repaso** agrega la pregunta a `hechas`.
- **Bloqueo en `route()`:** si `repasoHoy` tiene pendientes y la vista no es `repaso` ni `ajustes`, se pinta la vista y encima se abre el cartel. También queda libre `#banquear` mientras haya un repaso en curso (`Q.mode === 'repaso'`), porque la pregunta se muestra ahí.
- **Indignado no es un ánimo más, sino una capa encima del ánimo.**
  - `animo()` y `salud()` siguen igual (color, cansancio, tristeza por días sin entrar).
  - Hay una condición aparte, `indignado()`, que vale cuando `repasoHoy.atrasado` es verdadero y la lista tiene pendientes. Con ella, Hemi en Inicio cruza los brazos (pose que ya existe), suma la **ceja indignada** y muestra la nube.
- **La ceja indignada** es una pieza nueva del dibujo: una ceja levantada y la otra baja, inspirada en la imagen pixelada. Se dibuja sobre los ojos del ánimo de abajo.
- **Cara según el ánimo de abajo:**
  - Con `cansado`, `agotado`, `triste`, `muy_triste` o `enojado` (racha semanal rota), se quedan sus ojos, su boca y sus extras (sudor, lágrimas).
  - Con los ánimos alegres (`sonriente`, `feliz`, `euforico`) o con `serio` o `dormido`, la cara pasa a la de enojo: ojos entrecerrados y boca recta. Una cara sonriente con la ceja indignada no se entendería.
- **Movimiento:** golpecitos con el pie, salvo en `triste` y `muy_triste`, que conservan el suyo (suspiro y sollozo).
- **Solo en Inicio:** durante el examen y en los resultados, Hemi reacciona como siempre.
- **Mensajes de Inicio** (decisión del constructor, a pulir con `design:ux-copy`):
  - Rojo normal: "Tienes repasos atrasados. ¡Ponte al día!"
  - `cansado`: "Me falta oxígeno… y tus repasos se acumularon."
  - `triste`: "Te extrañé estos días… y tus repasos se acumularon."
  - `muy_triste`: "Pensé que no volverías… y tus repasos se acumularon."
  - `agotado`: "Estoy en anemia severa… y tus repasos se acumularon."
- **Puntaje de prioridad** (decisión del constructor):
  - Fórmula: `2 × veces fallada + preguntas parecidas falladas + dificultad`.
  - Dificultad: Fácil 0, Media 1, Difícil 2, Muy difícil 3.
  - Los errores peligrosos van antes que todo.
  - Desempates: la más atrasada primero y luego el id.
- **Validador:** aviso cuando un mismo tema (dentro de una especialidad) está escrito de varias formas.
- **Sincronización:** `repasoHoy` se fusiona como `daily`.
  - Si la fecha es la misma, se queda la lista local y se unen las `hechas`.
  - Si la fecha es distinta, gana la más reciente.

### Decisiones del constructor (propuestas, se pueden corregir)

- **El Cuaderno de errores también queda bloqueado** (es estudio, no ajustes), aunque se entra desde Ajustes.
- **La secuencia "Hemi indignado 2 s → cartel"** solo se da al entrar a Inicio. En otras pantallas el cartel aparece directo. Con `prefers-reduced-motion`, el cartel sale sin animación.
- **Día de gracia al estrenar esta versión:** el primer día, `atrasado` es `false` aunque haya repasos viejos vencidos. Nadie conocía la alarma antes, así que Hemi no se indigna por días anteriores a ella. La lista y el bloqueo sí funcionan desde ese día.
- **Un examen en curso no se interrumpe:** `#banquear` queda libre mientras haya cualquier sesión sin terminar, por ejemplo una empezada antes de la medianoche. Una sesión nueva no se puede empezar, porque Pruébate está bloqueado.
- **"Cumple tu meta"** usa la meta de la etapa con la que empezó el día, igual que el resto de las misiones. Si Hemi evoluciona a mitad del día, la tarjeta "Meta de hoy" ya muestra la meta nueva y la misión sigue con la anterior hasta mañana.

## 3. Mis bancos

- **Se quita el límite de 50** (`BANCOS_GUARDADOS`): se guardan todos. Mil bancos pesan como medio MB, y caben en el navegador y en la fila de Supabase.
- **En pantalla,** los 10 más recientes y un botón **"Ver más"** que muestra 10 más cada vez.

## Archivos que toca

- `js/reglas.js`: misiones por etapa, cofre por etapa, tope de repaso (30), sin `BANCOS_GUARDADOS`.
- `js/logica.js`: `ensureDaily` (datos nuevos del día y lista de repaso), `record`, `cerrarExamen` (notas del día), `dueList`, `indignado()`, `guardarBanco`.
- `js/estado.js`: campo `repasoHoy` y migración de los ids de misiones de hoy.
- `js/fusion.js`: fusión de los campos nuevos.
- `js/mascota.js`: ceja indignada y capa "indignado" sobre el ánimo (brazos cruzados).
- `js/app.js`: bloqueo en `route()`.
- `js/vistas/inicio.js`: misiones por etapa, nube de Hemi, mensaje y secuencia.
- `js/vistas/repaso.js`: textos (lista del día, "hasta 30").
- `js/vistas/banquear.js`: "Ver más" en Mis bancos.
- `js/vistas/ayuda.js`: misiones por etapa en la guía.
- Nuevo archivo para el cartel (por ejemplo `js/vistas/alarma.js`) e `img/hemi-pixel.png`.
- `css/estilos.css`: cartel, nube e indignado.
- `index.html`: fuente Pixelify Sans y el script nuevo, sin pasar Prettier por este archivo.
- `scripts/validar.js`: aviso de temas escritos de varias formas.
- `SPEC.md`: secciones 3.3, 3.7, 3.8 y 3.6 (Mis bancos), y la fase 7 (notificaciones del repaso).
- Pruebas: misiones por etapa (XP exacta de cada una y del cofre), contadores del día, pocas pendientes, evolución a mitad del día, lista del día con tope y prioridad, bloqueo y pantallas libres, falladas que entran mañana, indignado combinado con el color y el ánimo de cada caso, sincronización de los campos nuevos, Mis bancos sin límite y "Ver más", y aviso del validador.

## Lo que queda al constructor

- Los nombres exactos de las funciones y de los ids, y cómo repartir el código del cartel.
- Las animaciones de Hemi indignado y de la entrada del cartel, dentro del estilo actual.
- Comprimir la imagen pixelada (puede bajar a 192 px o a WebP) sin que se vea borrosa.
