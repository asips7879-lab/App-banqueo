# Encargo: 17 logros nuevos, 5 logros secretos y 6 objetos legendarios en la tienda

Vas a agregar a la app tres cosas: 17 logros normales nuevos, 5 logros secretos que se revelan al completar todos los normales, y 6 objetos legendarios en la tienda que cuestan más de 5 000 monedas. Abajo está todo lo que tiene que existir, con las condiciones exactas, los premios, los datos nuevos que hay que registrar y los cambios de diseño.

## Cómo trabajar

- Sigue el flujo de `CLAUDE.md`: primero superpowers:brainstorming (pregúntame lo que no esté claro aquí), luego el plan, después las pruebas primero y al final las 415 pruebas más las nuevas.
- Hazlo en las 4 fases de la sección 8. Al terminar cada fase, corre todas las pruebas, muéstrame el resultado y espera mi visto bueno antes de seguir.
- No cambies precios, XP, monedas ni reglas que ya existen, salvo lo que este encargo pide de forma explícita.
- Todos los valores ajustables nuevos van en `js/reglas.js` (logros, recompensas, porcentajes) y en `js/catalogo.js` (objetos), como los que ya hay.
- Los dibujos nuevos van en SVG en `js/mascota.js`, con el mismo estilo de Hemi: caricatura 2D, contorno oscuro grueso, colores planos con brillos.
- Las partidas guardadas que ya existen (localStorage y la tabla `progreso` de Supabase) tienen que cargar sin errores. Todo campo nuevo del estado `S` necesita su valor por defecto y no debe romper una partida vieja.
- Dos reglas de diseño que no se rompen nunca:
  - **Color del cuerpo:** ningún accesorio ni fondo cambia el color del cuerpo de Hemi ni lo tapa por completo, porque ese color avisa de su salud (sano, pálido, blanco, Modo Hierro).
  - **Mochila:** sigue igual y siempre visible, porque sus burbujas indican O₂ o CO₂.

## 1. Los 17 logros normales nuevos

Van en `LOG` (`js/reglas.js`) con la misma forma que los actuales: `{ id, n, d, f, monedas, item }`. "Examen de 20+" significa un examen de práctica o simulacro con 20 preguntas o más, igual que en los logros que ya existen. Las preguntas externas no cuentan para nada, como ya pasa hoy.

| id | Nombre | Condición exacta | Premio |
|---|---|---|---|
| `ritmoSinusal` | Ritmo sinusal | 7 días seguidos cumpliendo el mínimo diario (`S.streak >= 7`) | 50 monedas |
| `cicloCircadiano` | Ciclo circadiano | Reclamar el cofre de misiones 7 días seguidos | 70 monedas |
| `primeraGuardia` | Primera guardia | Responder 100 preguntas en un mismo día | 60 monedas |
| `policitemia` | Policitemia vera | 25 000 preguntas respondidas (`S.total >= 25000`) | 400 monedas y `medallaPlatino` |
| `rce` | RCE | Después de un examen de 20+ con nota menor a 10, sacar 14 o más en el siguiente examen de 20+ | 50 monedas |
| `saturacion` | Saturación sostenida | Sacar 17 o más en 10 exámenes de 20+ (no hace falta que sean seguidos) | 150 monedas |
| `manoCirujano` | Mano de cirujano | Sacar 16 o más en un examen de 20+ donde todas las preguntas son Difícil o Muy difícil | `bisturiDorado` |
| `simulacroFuego` | Simulacro de fuego | Terminar un simulacro (modo cronometrado) de 100+ preguntas con 14 o más | 200 monedas y `diplomaEnrollado` |
| `interconsulta` | Interconsulta | Haber respondido al menos 20 preguntas de cada especialidad del banco | 100 monedas |
| `rotacion` | Rotación completa | Sacar 14 o más en un examen de 20+ de una sola especialidad, en cada especialidad del banco | 250 monedas |
| `hemograma` | Hemograma normal | Tener al menos 4 especialidades con 50+ respondidas, y que todas las que tengan 50+ estén en 60 % de aciertos o más | 100 monedas |
| `memoria` | Memoria inmunológica | 50 preguntas que salieron del repaso espaciado por acertarlas en todos sus repasos | 80 monedas |
| `hemostasia` | Hemostasia | Dejar los pendientes del repaso en cero después de haber tenido 20 o más | 60 monedas |
| `ojoClinico` | Ojo clínico | 25 respuestas seguidas marcadas «Seguro», todas correctas | 80 monedas |
| `pasarela` | Pasarela del hospital | Llevar puesto a la vez un accesorio en los 7 espacios de ropa: cabeza, ojos, cara, cuello, cuerpo, pies y mano | 80 monedas |
| `maduracion` | Maduración completa | Llegar a la etapa Especialista | 300 monedas |
| `investigador` | Investigador | Haber agregado 10 preguntas propias al banco | 50 monedas |

Detalles de las condiciones:

- **"Especialidad del banco"** (`interconsulta` y `rotacion`): solo cuentan las especialidades que tienen 20 o más preguntas reales en el banco (sin `ejemplo: true`). Si una especialidad tiene menos, no se exige. Si el banco no tiene ninguna especialidad así, el logro no se puede desbloquear todavía.
- **"Pendientes"** (`hemostasia`): usa la misma definición y el mismo número que muestra la vista de repaso. El récord de pendientes se reinicia cada vez que llegan a cero.
- **`ojoClinico`:** cualquier respuesta que no sea «Seguro» y correcta reinicia la racha a cero, incluso una correcta marcada «Dudo».
- **`rce`:** compara solo con el examen de 20+ inmediatamente anterior.
- **`pasarela`:** se revisa cada vez que el usuario se pone un accesorio. El espacio de efecto y los dos espacios nuevos (fondo y acompañante) no cuentan.

## 2. Datos nuevos que hay que registrar

Agrega al estado `S` solo lo necesario, con valores por defecto. Lo que se puede calcular con datos que ya existen se calcula, sin duplicarlo:

- **Ya existe, se calcula:**
  - `S.streak` (ritmoSinusal), `S.total` (policitemia), `S.course` (interconsulta y hemograma).
  - La etapa con `stageOf` (maduracion), las preguntas propias (investigador) y `S.equip` (pasarela).
  - El máximo de preguntas en un día sale de `S.dias` (primeraGuardia), así que es retroactivo.
- **Nuevos contadores** (empiezan en cero desde esta actualización):
  - Días seguidos reclamando el cofre: fecha del último cofre y la racha. Si hoy se reclama y el último fue ayer, la racha suma 1; si no, vuelve a 1.
  - Nota del último examen de 20+ (para `rce`).
  - Cantidad de exámenes de 20+ con 17 o más.
  - Especialidades donde ya se sacó 14 o más en un examen de 20+ de una sola especialidad (una lista de nombres de curso).
  - Preguntas dominadas del repaso: suma 1 cada vez que una pregunta sale de `S.srs` por superar todas las cajas de `REPASO_DIAS`.
  - El récord de pendientes desde la última vez que llegaron a cero.
  - La racha de respuestas «Seguro» y correctas.
  - La mejor nota en simulacros de 100+ preguntas (también para el logro secreto `tetramero`).
  - La mejor racha de días de toda la historia (la mayor `S.streak` alcanzada), para el logro secreto `celulaMadre`.
- **Dónde se registran:** en `record()` (respuestas), en `cerrarExamen()` (notas y exámenes), donde se reclaman las misiones (cofre), donde se borra una pregunta de `S.srs` (dominadas) y donde el usuario se pone un accesorio.

## 3. Los 5 logros secretos

### Mecánica

- Son entradas de `LOG` con `secreto: true` y una `pista`.
- Mientras no estén completos todos los logros normales (los que no son secretos, hoy 29), cada secreto se ve en la vista de logros como una tarjeta con candado, el título «???», su pista y «Premio: ???». No se muestra la condición.
- **Al revelarse:**
  - El conteo de logros normales se calcula solo, no está fijo en 29.
  - Cuando se desbloquea el último logro normal, se revelan los 5: aparece una animación o aviso «Se revelaron 5 logros secretos» y cada tarjeta muestra nombre, condición, premio y su progreso.
- **Progreso:** sus contadores corren desde el primer día, aunque estén ocultos. Si al revelarse alguno ya cumple su condición, se desbloquea en ese momento, uno por uno, con su aviso. Antes de revelarse no se desbloquea ninguno.
- `leyenda` exige los otros 4 secretos.

### Tabla

| id | Nombre | Pista (antes de revelarse) | Condición | Premio |
|---|---|---|---|---|
| `tetramero` | Tetrámero perfecto | «Cuatro cadenas, cuatro hierros, casi ningún error.» | Sacar 19 o más en un simulacro de 100+ preguntas | 2 000 monedas y `coronaHemoglobina` |
| `celulaMadre` | Célula madre | «Lo que vive un glóbulo rojo, por tres.» | Mejor racha de días de la historia ≥ 365 | 3 000 monedas y `plaqui` (acompañante) |
| `jefeServicio` | Jefe de servicio | «Después del especialista, todavía hay alguien que manda.» | Llegar al nivel 30 | 2 000 monedas y la 6.ª etapa secreta «Jefe de servicio» con sus prendas `bataJefe` y `credencialJefe` |
| `medulaOro` | Médula de oro | «La médula nunca deja de producir.» | 50 000 preguntas respondidas | 2 500 monedas y +10 % de XP permanente en cada examen |
| `leyenda` | Leyenda de la hemoglobina | «Solo para quien lo tiene todo.» | Tener los otros 4 logros secretos | 5 000 monedas y el Modo Leyenda |

### Detalles de los premios secretos

- **+10 % de XP (`medulaOro`):** se aplica en `cerrarExamen()` sobre la XP total del examen, redondeando hacia abajo. No toca monedas, misiones ni el bonus de logros. Guarda el porcentaje como valor ajustable en `js/reglas.js`.
- **6.ª etapa «Jefe de servicio» (`jefeServicio`):**
  - Agrégala a `STAGES`. Solo se alcanza con nivel 30 y el logro secreto desbloqueado; `stageOf` no la debe devolver sin el logro.
  - Usa la misma meta diaria (`META`) y las mismas misiones que Especialista.
  - Tiene su animación de evolución, como las otras etapas, y sus prendas se ponen solas como las de `PRENDAS_ETAPA`.
- **Modo Leyenda (`leyenda`):**
  - Es un estado permanente: contorno dorado alrededor de Hemi, burbujas de la mochila con brillo dorado y el título «Leyenda» junto al nombre del usuario.
  - No cambia el color del cuerpo. Las burbujas siguen pasando a CO₂ si Hemi enferma.
  - Se puede apagar y prender en Ajustes.

## 4. Objetos nuevos

Todos van en `CATALOGO` (`js/catalogo.js`) con los campos de siempre: `id, n, espacio, rareza, c, dias, obtiene, fase, texto, hace`. Los exclusivos y secretos tienen `c: null` y `dias: null`.

### 4.1 Exclusivos de los logros normales (rareza `Exclusivo`, no se venden)

| id | Nombre | Espacio | Se obtiene | Texto en la tienda | Qué hace en Hemi |
|---|---|---|---|---|---|
| `medallaPlatino` | Medalla de platino | cuello | Logro «Policitemia vera» | 25 000 preguntas. Un récord que pocos tocan. | Medalla de platino con un glóbulo rojo en relieve que lanza destellos blancos al abrir la app. |
| `bisturiDorado` | Bisturí dorado | mano | Logro «Mano de cirujano» | Para quien domina las preguntas más difíciles. | Bisturí dorado que Hemi hace girar entre los dedos cada vez que acierta una pregunta Difícil o Muy difícil. |
| `diplomaEnrollado` | Diploma enrollado | mano | Logro «Simulacro de fuego» | 100 preguntas de simulacro y aprobado con honores. | Diploma con cinta roja: Hemi lo despliega y lo muestra orgulloso cuando sacas 14 o más. |

### 4.2 Premios de los logros secretos (rareza nueva `Secreto`, no se venden)

| id | Nombre | Espacio | Se obtiene | Texto en la tienda | Qué hace en Hemi |
|---|---|---|---|---|---|
| `coronaHemoglobina` | Corona de hemoglobina | cabeza | Logro secreto «Tetrámero perfecto» | Cuatro cadenas, cuatro grupos hemo, una sola leyenda. | Corona con 4 gemas rojas que se encienden una por una al abrir la app. |
| `plaqui` | Plaqui | acompañante | Logro secreto «Célula madre» | Una plaqueta valiente que nunca deja solo a Hemi. | Plaqueta pequeña que sigue a Hemi: cuando fallas le pone una curita, salta de alegría con 5 aciertos seguidos y, si Hemi está pálido, se queda a su lado abrazándolo. |
| `bataJefe` | Bata de jefe de servicio | cuerpo | 6.ª etapa | La bata que todos reconocen al entrar al servicio. | Bata larga azul marino con insignias doradas en los hombros. |
| `credencialJefe` | Credencial dorada de jefe | cuello | 6.ª etapa | El fotocheck más importante del hospital. | Credencial dorada con cinta roja y la palabra «Jefe». |

### 4.3 Los 6 objetos legendarios de la tienda (rareza nueva `Legendario`, se compran con monedas)

| id | Nombre | Espacio | Precio | Texto en la tienda | Qué hace en Hemi |
|---|---|---|---|---|---|
| `armaduraHierro` | Armadura de hierro (Fe) | cuerpo | 5 500 | Forjada con el hierro de mil hemoglobinas. Pesa, brilla y asusta a cualquier anemia. | Pechera y hombreras metálicas con el símbolo «Fe» que dejan ver el color del cuerpo. En Modo Hierro brillan al rojo vivo y echan chispas; si Hemi está pálido, les salen manchas de óxido que desaparecen cuando recupera el color. |
| `quirofanoPrivado` | Quirófano privado | fondo | 6 500 | Tu propia sala de operaciones de fondo. Aquí se opera, se estudia y se triunfa. | Fondo animado de quirófano: la lámpara se enciende al empezar un examen, el monitor dibuja un latido con cada acierto y, al sacar 17 o más, el equipo de fondo aplaude. |
| `torrenteSanguineo` | Torrente sanguíneo en vivo | fondo | 7 000 | Hemi en su hábitat natural: una arteria llena de compañeros glóbulos. | Fondo animado de un vaso sanguíneo: los glóbulos pasan más rápido mientras más preguntas hagas en el día. Si Hemi está pálido, el flujo se vuelve lento y pálido. |
| `miniAmbulancia` | Mini ambulancia | pies | 7 500 | Para llegar a todas tus guardias con sirena y estilo. | Hemi va sentado en una mini ambulancia en lugar de caminar: entra a la pantalla con sirena al abrir la app y da una vuelta de celebración al aprobar un examen. |
| `maletinFarmacia` | Maletín de la farmacia | mano | 9 000 | Un maletín que nunca se vacía: tu botiquín se rellena solo cada semana. | Maletín de médico con una cruz. Mientras lo tengas comprado (aunque no lo lleves puesto), la primera vez que abres la app cada semana suma 1 certificado de guardia y 1 pastilla de sulfato ferroso al botiquín. |
| `leucoGuardaespaldas` | Leuco, el guardaespaldas | acompañante | 10 000 | Un glóbulo blanco con lentes oscuros y cero tolerancia a las preguntas trampa. | Neutrófilo que acompaña a Hemi: atrapa la X antes de que le llegue cuando fallas, choca los cinco con Hemi al sacar 17 o más y, si Hemi está pálido, le alcanza una bolsita de sangre. |

Para todos los legendarios: `obtiene: 'Tienda'` y `fase: 'lanzamiento'`. Los `dias`, con el mismo ritmo que el resto del catálogo (casual 8, regular 16 e intenso 49 monedas por día, redondeando hacia arriba):

| id | casual | regular | intenso |
|---|---|---|---|
| `armaduraHierro` | 688 | 344 | 113 |
| `quirofanoPrivado` | 813 | 407 | 133 |
| `torrenteSanguineo` | 875 | 438 | 143 |
| `miniAmbulancia` | 938 | 469 | 154 |
| `maletinFarmacia` | 1 125 | 563 | 184 |
| `leucoGuardaespaldas` | 1 250 | 625 | 205 |

**Regla del maletín:**
- El regalo se da una sola vez por semana (de lunes a domingo, hora de Lima), aunque el usuario abra la app varias veces.
- Si pasa semanas sin abrirla, no se acumulan: llega un solo regalo.
- El tope de uso de certificados (`GUARDIA_MAX_SEMANA`) sigue igual: el maletín rellena el botiquín, no cambia cuántos se pueden usar.

## 5. Cambios de diseño

1. **Dos espacios nuevos en el sistema de accesorios:**
   - **`fondo`:** se dibuja detrás de Hemi en la pantalla de inicio. Cuida el contraste del texto encima.
   - **`acompanante`:** un personaje más pequeño al lado de Hemi.
   - Siguen la regla de un accesorio por espacio. Plaqui y Leuco comparten el espacio de acompañante.
2. **Dos rarezas nuevas** con color propio en etiquetas y tarjetas:
   - `Legendario`: dorado o naranja.
   - `Secreto`: morado oscuro con un brillo sutil.
3. **Tienda:**
   - Una sección «Legendarios» arriba del todo, con una tarjeta grande por objeto, vista previa animada de Hemi con el objeto puesto y una barra «Te faltan X monedas» con su porcentaje.
   - Los legendarios se ven desde el primer día, para que sirvan de meta.
4. **Vista de logros:**
   - Barra de progreso con contador en los logros con número (por ejemplo, 12 340 / 25 000 preguntas o 45 / 120 días).
   - Las tarjetas de los secretos van al final, con candado y pista, hasta que se revelen.
5. **Animaciones:** respeta `prefers-reduced-motion`. Si el usuario lo tiene activo, fondos, acompañantes, Modo Leyenda y efectos quedan quietos o con un movimiento mínimo.
6. **Guía y documentación:** actualiza la guía de la app (`js/vistas/ayuda.js`), que toma los números de `js/reglas.js`, y `SPEC.md`:
   - Logros en la sección 3.9.
   - Tienda y rarezas.
   - Etapas.
   - Datos nuevos del estado.
7. Revisa cada pantalla cambiada con design:design-critique y design:accessibility-review, como dice `CLAUDE.md`.

## 6. Pruebas mínimas a agregar

Agrégalas en `tests/reglas.spec.js` y `tests/tienda.spec.js`, siguiendo el estilo de las que ya existen:

- Cada logro nuevo se desbloquea justo al cumplir su condición y no antes. Cubre los bordes: 99 frente a 100 preguntas, nota 13,9 frente a 14, una respuesta «Dudo» que rompe la racha de `ojoClinico`.
- Los secretos no se desbloquean ni muestran su condición antes de completar todos los normales, y se revelan al completar el último.
- Un secreto ya cumplido se desbloquea al revelarse.
- `leyenda` solo llega con los otros 4.
- El +10 % de XP se aplica solo a la XP del examen y solo después de `medulaOro`.
- La 6.ª etapa no aparece sin el logro, aunque el nivel sea 30.
- Comprar un legendario descuenta el precio exacto y no se puede comprar con menos monedas.
- El maletín da su regalo una sola vez por semana y no acumula semanas.
- Una partida guardada vieja, sin los campos nuevos, carga sin errores y con los valores por defecto.

## 7. Lo que no hay que hacer

- No agregues frameworks ni dependencias.
- No cambies la economía actual (XP por acierto, bonus por nota, monedas, precios del catálogo existente).
- No hagas rankings entre usuarios ni venta de monedas: XP y monedas se calculan en el navegador (ver `CLAUDE.md`).
- No hagas que ningún objeto tape o cambie el color del cuerpo de Hemi ni su mochila.

## 8. Fases y entregables

1. **Fase A: datos y logros normales.** Contadores de la sección 2, los 17 logros de la sección 1, los 3 exclusivos de 4.1 dibujados y las barras de progreso en logros. Pruebas incluidas.
2. **Fase B: tienda legendaria.** Espacios `fondo` y `acompanante`, rareza `Legendario`, los 6 objetos de 4.3 dibujados y animados, la sección «Legendarios» con barra de ahorro, y la regla del maletín. Pruebas incluidas.
3. **Fase C: logros secretos.** La mecánica de la sección 3, la rareza `Secreto`, los premios de 4.2 (corona, Plaqui, prendas de jefe), la 6.ª etapa, el +10 % de XP y el Modo Leyenda con su interruptor en Ajustes. Pruebas incluidas.
4. **Fase D: cierre.** Guía de la app, `SPEC.md`, revisión de diseño y accesibilidad, /ponytail-review y la corrida completa de pruebas con el resultado.

Antes de empezar la fase A, dime qué entendiste, qué dudas tienes y si algo de esto choca con lo que ya está hecho.
