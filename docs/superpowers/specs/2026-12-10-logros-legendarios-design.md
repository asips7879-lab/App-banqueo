# Peinados nuevos, 17 logros, 5 secretos y 6 legendarios: diseño

**Fecha:** 10 de diciembre de 2026 · **Rama:** `logros-legendarios`, encima de `misiones-repaso-bancos` (PR #9)

**Fuente de los valores exactos:** el encargo del dueño, copiado sin cambios en
[`2026-12-10-logros-legendarios-encargo.md`](2026-12-10-logros-legendarios-encargo.md). Sus tablas (logros, premios,
objetos, precios, días) mandan. Este documento dice **qué cambió en la conversación**, **qué decidí yo** (marcado
*Decisión mía*) y cómo se divide el trabajo. Donde este documento y el encargo digan cosas distintas, gana este
documento (son decisiones posteriores del dueño).

Referencias de dibujo (del dueño): `docs/hemi/referencias/copete.webp`, `rulos.webp`, `melena.webp`, `afro.webp`,
`mascarilla.webp`.

## 1. Para qué

La app ya tiene metas cortas (misiones, racha, 12 logros). Le faltan **metas de largo plazo** que sigan tirando del
estudiante cuando ya es Especialista y estudia meses seguidos: logros difíciles, objetos caros que se ven desde el
primer día y una capa secreta que solo aparece al completarlo todo. Además, los peinados y la mascarilla actuales no
convencen: el copete parece un casco, los rulos parecen galletas en fila.

## 2. Objetivos, no objetivos y anti-objetivos

**Objetivos**
- Redibujar el copete, los rulos y la mascarilla de turno, y dibujar melena y afro, según las referencias.
- Los 17 logros normales (con Investigador en 5 rangos), los 5 secretos, los 13 objetos nuevos (3 exclusivos,
  4 premios secretos, 6 legendarios), los espacios `fondo` y `acompanante`, las rarezas `Legendario` y `Secreto`,
  la 6.ª etapa, el +10 % de XP y el Modo Leyenda.
- Todo sincroniza entre celular y PC como el resto del progreso.

**No objetivos**
- Rankings entre usuarios, venta de monedas, cálculo en el servidor.
- Cambiar la economía existente (XP por acierto, bonus por nota, monedas, precios del catálogo actual).
- Dibujar el moño o la mascarilla de burbujas; poner a la venta la melena o el afro.
- Cambios en Supabase: el progreso es un JSON en `progreso`; no hay tablas, RLS ni funciones nuevas.

**Anti-objetivos** (sería un fracaso aunque funcione)
- Un accesorio o fondo que cambie o tape por completo el color del cuerpo, o que tape la mochila o sus burbujas.
- Un peinado que tape los ojos o las cejas (las cejas cargan el ánimo y a Hemi indignado).
- Una partida vieja que no carga, o un avance que se pierde al sincronizar dos dispositivos.
- Un secreto que se ve o se gana antes de tiempo.

## 3. Cambios respecto del encargo (acordados con el dueño)

1. **Investigador en 5 rangos** (reemplaza la fila `investigador` de la sección 1 del encargo):

   | id | Nombre | Preguntas externas completas en el cuaderno | Premio |
   |---|---|---|---|
   | `investigador1` | Investigador I | 25 | 50 monedas |
   | `investigador2` | Investigador II | 55 | 75 monedas |
   | `investigador3` | Investigador III | 85 | 100 monedas |
   | `investigador4` | Investigador IV | 115 | 125 monedas |
   | `investigador5` | Investigador V | 145 | 150 monedas |

   - Cuenta las entradas del cuaderno con `origen: 'externa'` que existen **ahora** (archivadas incluidas): borrar y
     volver a crear no suma dos veces. Un rango ganado no se pierde.
   - **Completa** = enunciado, opciones A a D, clave y explicación propia (`nota`) no vacíos.
   - Esta es la única excepción a "las externas no cuentan para nada".
   - Para revelar los secretos solo cuenta **Investigador I**: "todos los normales" = los no secretos, sin los
     rangos II a V. Hoy son 29 (12 de antes + 17 nuevos); el número se calcula, no se fija.
   - En la vista de logros es **una sola tarjeta**: el rango más alto ganado y una barra hacia el siguiente
     («Investigador III · 67 / 115 para el IV»); con el V, la barra queda llena.
2. **Base del trabajo:** rama nueva encima del PR #9 (usa `MISIONES`, `META` y la lista de repaso del día).
3. **Semana del maletín:** de lunes a domingo según la fecha del dispositivo (`today()`, como el resto de la app);
   para un usuario en Perú es la hora de Lima.
4. **Pendientes de `hemostasia`:** los de la lista de repaso del día (`dueList().length`, lo que muestra Repaso), que
   con el PR #9 tienen tope de 30.

## 4. Fase 0: peinados y mascarilla

Se hace primero, con su propia aprobación. Dibujos en SVG en `js/mascota.js` (`DIBUJO_ACC`), al estilo de Hemi:
contorno oscuro grueso, colores planos, brillos y textura de mechones. Color de pelo de las referencias: café muy
oscuro con mechones algo más claros.

| Objeto | Cómo debe verse (ver la referencia) |
|---|---|
| `copeteJefeGuardia` (se vende) | Pelo corto pegado a la parte de arriba con un **mechón alto delante que sube y se curva hacia atrás**, raya al costado, patilla hacia el lado de la mochila. Nada de casco plano. La variante `mechon` (cansado o agotado) se mantiene: el copete caído. |
| `rulosEsponjosos` (se vende) | **Masa de crespos** chicos, apretados y desordenados en la parte de arriba, con borde irregular y espirales de distinto tamaño. Nada de círculos iguales en fila. |
| `melenaAlViento` (más adelante, sin venta) | Pelo largo ondulado que **cae por detrás del cuerpo a ambos lados** hasta cerca de las piernas, con flequillo arriba que enmarca la cara. Pasa **detrás de la mochila**. Necesita dos capas: la parte de atrás va detrás del cuerpo, el flequillo delante. |
| `afroBolsillos` (más adelante, sin venta) | **Nube grande y esponjosa** sobre la cabeza, de borde lobulado, que baja por los costados hasta la altura de los ojos, sin tapar ojos ni cejas. |
| `mascarillaTurno` (se vende) | **Mascarilla quirúrgica** celeste, ancha, con 3 pliegues, borde cosido y tira de nariz; tapa la boca desde debajo de los ojos; las tiras van hacia los costados del cuerpo. |

- **Combinaciones:** un objeto por espacio, y todos los espacios se combinan (por ejemplo rulos + mascarilla + lentes
  + estetoscopio + bata). Se revisan en una lámina de combinaciones: cada peinado con la mascarilla, con lentes, con
  algo en el cuello y con la bata de cada etapa; los 4 colores de salud; Hemi indignado; las poses de la tienda
  (`POSE_TIENDA`, incluida la del copete que se peina y los rulos que bailan).
- La melena y el afro siguen en "llegarán más adelante" (fase `mas-adelante`): quedan dibujados para cuando Jorge los
  lance. El moño y la mascarilla de burbujas no cambian.
- *Decisión mía:* el dibujo se verifica con láminas (capturas) y pruebas de que cada objeto pinta su capa y no
  tapa ojos, cejas ni mochila; no hay pruebas por píxel.

## 5. Datos nuevos del estado `S`

Valores por defecto en `def()`; una partida vieja carga sin errores. Cada campo tiene su regla en `FUSIONES`
(`js/fusion.js`); sin regla, en un choque ganaría el dispositivo local y se perderían avances.

| Campo | Para | Por defecto | Dónde se actualiza | Fusión entre dispositivos |
|---|---|---|---|---|
| `cofreRacha: { ultimo, dias }` | `cicloCircadiano` | `{ ultimo: '', dias: 0 }` | al reclamar el cofre (Inicio) | el de `ultimo` más reciente; igual fecha → mayor `dias` |
| `ultimaNota20` | `rce` | `null` | `cerrarExamen()` (examen de 20+) | local |
| `marcas` (lista) | `rce`, `manoCirujano`, `hemostasia` (logros de un momento) | `[]` | `cerrarExamen()`; `hemostasia` en `ensureDaily()` | unión |
| `examenes17` | `saturacion` | `0` | `cerrarExamen()` | suma |
| `rotacionCursos` (lista) | `rotacion` | `[]` | `cerrarExamen()` | unión |
| `dominadas` | `memoria` | `0` | `record()`, donde una pregunta sale de `S.srs` | suma |
| `pendientesRecord` | `hemostasia` | `0` | `ensureDaily()`: guarda el mayor; al llegar a 0, si era 20+, agrega la marca `hemostasia`, y vuelve a 0 | local |
| `rachaSeguro`, `mejorRachaSeguro` | `ojoClinico` | `0`, `0` | `record()` | local / mayor |
| `mejorSim100` | `simulacroFuego`, `tetramero` | `0` | `cerrarExamen()` (simulacro de 100+) | mayor |
| `mejorStreak` | `celulaMadre` | la `S.streak` de la partida al migrar | donde cambia `S.streak` | mayor |
| `maletinSemana` | maletín | `''` (lunes de la última semana con regalo) | `ensureDaily()` | el más reciente |
| `leyendaActiva` | Modo Leyenda | `true` | interruptor en Ajustes | local |

Lo que se calcula (sin campo nuevo): `S.streak`, `S.total`, `S.course`, la etapa, `S.equip`, el máximo de
`S.dias` (retroactivo), las externas completas de `S.cuaderno`.

- Todas las notas usan la **nota exacta** (`notaExacta`), como los logros actuales: 13,95 no llega a 14.
- "Examen de 20+": práctica o simulacro (incluye repetir un banco) con 20+ preguntas sin externas.
- "Examen de una sola especialidad": todas sus preguntas (sin externas) del mismo `curso`.
- "Especialidad del banco": curso con 20+ preguntas en `allQ()` sin `ejemplo: true`.
- `ojoClinico` usa la mejor racha (`mejorRachaSeguro`), así no se pierde si la racha se rompe antes de que se
  revisen los logros. *Decisión mía:* cuentan las respuestas de todos los modos (práctica, simulacro, repaso y
  cuaderno), sin externas.
- *Decisión mía:* `hemograma` mira todas las especialidades de `S.course`, aunque ya no estén en el banco.

## 6. Logros secretos

- Mecánica, pistas, premios y condiciones: sección 3 del encargo.
- Un secreto solo se puede ganar con los normales completos (punto 1 de la sección 3).
- En `checkLog()` los secretos van después de los normales. Si el último normal se gana en una pasada, en esa misma
  pasada aparece «Se revelaron 5 logros secretos» y se ganan, uno por uno con su aviso, los secretos que ya cumplen.
- **6.ª etapa:** `stageOf` devuelve 5 solo con nivel 30 y el logro `jefeServicio`. Ganar el logro hace evolucionar a
  Hemi aunque el nivel no cambie (aviso y animación de evolución). Usa `META[4]` y `MISIONES[4]` sin copiarlas.
  Sus prendas (`bataJefe`, `credencialJefe`) se ponen solas, como las de `PRENDAS_ETAPA`.
- *Decisión mía:* hasta que se revelen los secretos, la 6.ª etapa **no aparece en ningún texto** (Inicio, Progreso,
  la guía): para un Especialista no se muestra "evoluciona a Jefe de servicio en el nivel 30".
- *Decisión mía:* el título «Leyenda» va junto al nombre de Hemi en Inicio y junto al usuario en Ajustes › Tu
  cuenta.
- **+10 % de XP** (`medulaOro`): en `cerrarExamen()`, `Math.floor(r.xp * MEDULA_ORO_PCT / 100)` extra. No toca
  monedas, misiones ni premios de logros.

## 7. Objetos, espacios y tienda

Valores en las secciones 4 y 5 del encargo.

- `ESPACIOS` suma `fondo` («Fondo») y `acompanante` («Acompañante»); un objeto por espacio.
- `RAREZAS` suma `Legendario` (dorado o naranja) y `Secreto` (morado oscuro con brillo sutil).
- *Decisión mía:* **dónde se ven el fondo y el acompañante.** Las reacciones del encargo ocurren en el examen. Por
  eso se dibujan detrás o al lado de Hemi en cuerpo entero:
  - Inicio y la tarjeta de la tienda;
  - el Hemi que reacciona tras cada respuesta (latido del monitor, Leuco atrapa la X, Plaqui pone la curita, el
    bisturí gira);
  - los resultados (aplauso, vuelta de la ambulancia, diploma).

  No van en el Hemi mini de la cabecera de la pregunta. El fondo va dentro del recuadro del dibujo de Hemi, nunca
  detrás de textos, así no afecta el contraste. La misma regla vale para las reacciones de los exclusivos: los
  destellos de la medalla y las gemas de la corona al abrir la app, en Inicio; el bisturí, tras cada respuesta; el
  diploma, en los resultados.
- **Maletín:** con el maletín comprado, puesto o no, en el primer `ensureDaily()` de cada semana (lunes a domingo)
  da 1 certificado de guardia y 1 pastilla de sulfato ferroso, y guarda el lunes en `maletinSemana`. Varias semanas
  sin abrir dan un solo regalo. La semana de la compra cuenta. `GUARDIA_MAX_SEMANA` no cambia.
- **Tienda:**
  - «Legendarios» va arriba del todo, visible desde el primer día;
  - una tarjeta grande por objeto, con vista previa animada y la barra «Te faltan X monedas» con su porcentaje;
  - con monedas suficientes, el botón de compra; tras comprar, «Ponérselo».
- **Logros:** barra de progreso con contador en los logros con número; los secretos van al final, con candado,
  «???», la pista y «Premio: ???» hasta que se revelen.
- `prefers-reduced-motion`: fondos, acompañantes, Modo Leyenda y efectos quietos o con movimiento mínimo.

## 8. Fases y entregables

Cada fase termina con todas las pruebas (`npm test`), `npx prettier --check css js tests`, `npm run validar`, las
capturas nuevas y **el visto bueno del dueño antes de seguir**. Un plan por fase, escrito al empezarla.

| Fase | Contenido |
|---|---|
| 0 | Sección 4: copete, rulos, melena, afro y mascarilla, con su lámina de combinaciones. |
| A | Datos de la sección 5 (salvo `maletinSemana`, en la B, y `leyendaActiva`, en la C), los 17 logros con Investigador en rangos, los 3 exclusivos dibujados (`medallaPlatino`, `bisturiDorado`, `diplomaEnrollado`) y las barras de progreso en Logros. |
| B | Espacios `fondo` y `acompanante`, rareza `Legendario`, los 6 legendarios dibujados y animados, la sección «Legendarios» y el maletín. |
| C | Secretos (sección 6), rareza `Secreto`, corona, Plaqui, prendas de jefe, 6.ª etapa, +10 % de XP y Modo Leyenda con su interruptor. |
| D | Guía (`js/vistas/ayuda.js`), `SPEC.md` (3.9 logros, tienda y rarezas, etapas, datos del estado), revisión de diseño y accesibilidad, /ponytail-review, revisión final y PR en borrador. |

## 9. Pruebas

- Las de la sección 6 del encargo, en `tests/reglas.spec.js` y `tests/tienda.spec.js`, y además:
  - Investigador: 24 frente a 25 externas completas; una incompleta no cuenta; borrar no quita el rango.
  - Solo Investigador I cuenta para revelar.
  - Cada campo nuevo se fusiona bien entre dos dispositivos (`tests/cuentas.spec.js`).
  - Una partida vieja (sin campos nuevos) carga y sincroniza.
  - Fase 0: cada peinado y la mascarilla pintan su capa, la melena tiene parte detrás del cuerpo, nada tapa ojos,
    cejas ni mochila, y las combinaciones no dan errores.
- Capturas con `npm run capturas`: lámina de peinados y combinaciones, tienda con legendarios, logros con secretos
  ocultos y revelados, la 6.ª etapa y el Modo Leyenda, a 390 y 1280 px.

## 10. Lo que queda a quien construye

- Nombres internos de funciones, la forma exacta del SVG de cada objeto y sus animaciones, siempre que respeten las
  reglas de las secciones 2 y 4.
- Cómo se agrupan en la vista los 5 rangos de Investigador (una tarjeta) y el orden de las tarjetas nuevas.
- El valor exacto de los colores de las rarezas nuevas (contraste AA en claro y oscuro).

## 11. Enfoques que se consideraron

- **Elegido: usar lo que la app ya tiene.** Logros en `LOG`, objetos en `CATALOGO`, dibujos en `DIBUJO_ACC`, datos
  en `S` con su fusión. Es el menor código y sigue la estructura actual.
- **Descartado: usar las imágenes de referencia como PNG.** No calzan con la pose ni las animaciones, no cambian con
  la salud y no se combinan con otros accesorios.
- **Descartado: un sistema de logros nuevo o genérico.** Es más código sin ganancia; `LOG` ya tiene la forma.
- **Descartado: calcular logros en el servidor.** Solo haría falta con rankings, que están fuera.
