# Los 5 logros secretos: diseño (fase C)

**Fecha:** 25 de diciembre de 2026. **Fuente:** el [encargo](2026-12-10-logros-legendarios-encargo.md) (secciones 3 y 4.2) y su
[diseño](2026-12-10-logros-legendarios-design.md) (sección 6). Donde difieran, manda este documento.

**Por qué.** Quien completa todos los logros normales se queda sin metas. Los secretos dan una sorpresa y un tramo más.

## Decidido por Jorge (25 de diciembre)

| id | Nombre | Pista | Condición | Premio |
|---|---|---|---|---|
| `tetramero` | Tetrámero perfecto | «Cuatro cadenas, cuatro hierros, casi ningún error.» | 19 o más en un simulacro de 100+ | 2 000 monedas y `coronaHemoglobina` |
| `megacariocito` | Megacariocito | «Lo que vive un glóbulo rojo, por tres.» | 365 días seguidos | 3 000 monedas y `plaqui` |
| `jefeServicio` | Jefe de servicio | «Después del especialista, todavía hay alguien que manda.» | Nivel 40 | 2 000 monedas, 6.ª etapa, `bataJefe` y `credencialJefe` |
| `medulaOro` | Médula de oro | «La médula nunca deja de producir.» | 50 000 preguntas | 2 500 monedas y +10 % de XP en cada examen |
| `leyenda` | Leyenda de la hemoglobina | «Solo para quien lo tiene todo.» | Los otros 4 | 5 000 monedas y Modo Leyenda |

- «Megacariocito» reemplaza a «Célula madre», que ya es un logro normal. El nivel 40 reemplaza al 30: Especialista empieza en
  el 36.
- Los 4 accesorios salen «en el taller» hasta que lleguen las ilustraciones de Jorge, y no se ven en la tienda antes de la
  revelación.

## Cómo funciona

- **Antes de revelarse:** tarjeta con candado, «???», la pista y «Premio: ???», al final de Progreso, con cuántos logros
  normales van. No se ve la condición ni se gana ninguno.
- **Revelación:** al ganar el último normal (de Investigador solo cuenta el I). Un aviso y las tarjetas completas. Queda
  anotada en `S.marcas` (`secretos`): si mañana hay más logros normales, no se vuelven a esconder.
- **Lo ya hecho cuenta:** un secreto cumplido antes de tiempo se anota en `S.marcas` con su id y se gana al revelarse, aunque
  la racha se haya cortado después.
- **6.ª etapa:** `stageOf` devuelve 5 solo con el logro. Misma meta y mismas misiones que Especialista. Hemi evoluciona al
  ganar el logro. Antes de la revelación no aparece en ningún texto; en la guía «?» no aparece nunca.
- **+10 % de XP:** sobre la XP total del examen, hacia abajo. No toca monedas ni misiones. El desglose lo dice.
- **Modo Leyenda:** contorno dorado, burbujas con brillo dorado y el título «Leyenda» junto al nombre en Inicio y en la
  cuenta. Se apaga en Ajustes (`S.leyendaActiva`). No cambia el color del cuerpo.

## Decisiones de Claude (se pueden corregir)

- Más de 3 logros de golpe siguen saliendo en un solo aviso, también los secretos.
- «Pasarela del hospital» no cuenta el espacio nuevo «Acompañante» (el de Plaqui): sigue pidiendo 7.
- Las prendas de jefe son premio del logro, como las demás de logro, y se ponen solas si ya tienen dibujo; si no, Hemi
  conserva la ropa que lleva.
- En las tarjetas de la tienda Hemi va sin el contorno dorado, para que se vea bien el accesorio.

## Enfoques

- **Elegido:** entradas en `LOG` con `secreto` y `pista`; lo de un momento, en `S.marcas`. Un solo campo nuevo.
- **Descartado:** campos `mejorSim100` y `mejorStreak` (diseño de diciembre): `S.marcas` ya guarda lo mismo y ya se fusiona
  entre dispositivos.
- **Descartado:** una lista de secretos aparte: duplica premios, avisos y tarjetas.
