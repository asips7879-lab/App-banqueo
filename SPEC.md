# SPEC.md — Banqueo JorG

Especificación técnica de la aplicación de banqueo de preguntas médicas. Reúne todo lo construido hasta el **23 de noviembre de 2026** (versión 1) para seguir el desarrollo en Claude Code sobre los archivos locales.

- **Repositorio (fuente de verdad desde el 24 de noviembre de 2026):** https://github.com/asips7879-lab/App-banqueo (privado). El plan de trabajo está en la sección 7.
- **Carpeta local original:** `D:\App de banqueo JorG\` (versión 1; queda como respaldo)
- **Versión en línea (artifact de claude.ai, privada para el dueño):** https://claude.ai/artifact/TzeajyYpZ1y7GojFfmJZYL — slug `da9a291e-67a1-4bf3-a534-d386af43f941`, versión `1795458517-5907`
- **Doc de estado en el Project de claude.ai:** `claude/app-banqueo-estado.md`
- **Archivos de código:** `index.html` (toda la app) y `preguntas.js` (banco de preguntas). En la versión 1, los archivos locales y los del artifact eran idénticos (md5 `e3fbe363386b3c298a28096e6e39418c` para index.html y `a5d6ed970665e509ccca83cf2c9d43a5` para preguntas.js; commit `9d895bd` del repositorio).

---

## 1. Resumen y objetivo de la aplicación

**Qué es.** Una aplicación web para banquear (practicar con banco de preguntas) preguntas médicas tipo examen, con mecánicas de juego para mantener el estudio diario: una mascota que crece, monedas virtuales, misiones diarias, logros, racha de días y una tienda donde se canjean premios.

**Público objetivo.** Personas que van a postular a:
- el examen de **internado de EsSalud** (preinternado),
- el **ENAM** (Examen Nacional de Medicina),
- el **Residentado Médico (RM)**.

**Problema que resuelve.**
- Banquear todos los días cuesta. La app convierte el estudio en hábito con misiones diarias, racha y una mascota cuyo ánimo depende de que estudies.
- No basta con acertar; hay que entender. Cada pregunta trae una explicación de por qué la clave es correcta y por qué las demás no, más una "perla" clínica.
- Las preguntas falladas se olvidan. Un sistema de repaso espaciado las hace volver.
- Responder de memoria sin saber si de verdad uno domina el tema. El botón de confianza "Seguro / Dudo" premia la seguridad bien fundada y señala los **errores peligrosos** (fallar estando seguro).

**Origen de las preguntas (regla del proyecto).**
- Jorge colecciona las preguntas que le parecen interesantes y se las pasa a Claude.
- Jorge indica la **dificultad** y la **clave** de cada pregunta. Claude guarda la pregunta con su respuesta y claves tal como Jorge las dio, y redacta la explicación.
- Las preguntas se acumulan en `preguntas.js`.

**Requisito de plataforma.** Debe poder usarse en celular, navegador y computadora. Es una web adaptable a cualquier pantalla; al final se publica en una dirección pública y como app instalable.

**Quién la usa (decidido el 24 de noviembre de 2026).**
- **Estudiantes:** cualquier persona con el enlace (o que instale la app) puede usarla, pero primero debe **crear una cuenta** (usuario, correo y contraseña) e iniciar sesión. Su progreso se guarda en su cuenta y se **comparte entre su celular y su PC**.
- **Moderador (Jorge):** es el **único** que agrega, quita, clasifica y edita preguntas del banco oficial. Otra persona solo puede hacerlo si Jorge le da permiso de forma manual (como colaborador del repositorio en GitHub).

---

## 2. Stack tecnológico definido

| Capa | Elección | Detalle |
|---|---|---|
| Lenguajes | HTML5, CSS3, JavaScript (ES2020+, sin transpilar) | Todo el CSS y el JS van dentro de `index.html`. |
| Framework | Ninguno | JS "vanilla". Las vistas se renderizan con plantillas de texto (`innerHTML` con template literals y `map().join('')`). |
| Librerías | Ninguna | No hay dependencias de npm ni CDN de scripts. |
| Datos de preguntas | `preguntas.js` | Script que define `window.PREGUNTAS = [...]`. Se carga con `<script src="preguntas.js">` antes del script de la app. Funciona abriendo el archivo directamente (`file://`). |
| Persistencia | `localStorage` del navegador | Clave `banqueo-jorg-v1`. Todo el progreso es un solo objeto JSON. Lectura y escritura dentro de `try/catch`. No hay base de datos ni backend. |
| Respaldo | Texto JSON copiable | En Ajustes: botón Copiar y caja para pegar y restaurar. |
| Tipografía | Google Fonts **Nunito** (400, 600, 800, 900) | Fallback `system-ui, sans-serif`. Es lo único que se carga desde fuera. |
| Gráficos | SVG en línea generado por JS | Hemi por capas (`js/mascota.js`), íconos de navegación y logo. Sin imágenes externas. Las referencias de diseño de Jorge están en `docs/hemi/` (no las carga la app). |
| Estilos | CSS propio con variables y `light-dark()` | Tema claro u oscuro según `data-theme` en `<html>`: empieza en claro, sin mirar el del equipo, y se cambia con el botón junto al "?" de Inicio. Se guarda por dispositivo en `localStorage['banqueo-jorg-tema']`, fuera de la partida. |
| Navegación | Rutas por hash | `#inicio`, `#armario` (desde Inicio), `#banquear`, `#repaso`, `#tienda`, `#progreso`, `#ajustes`. |
| Hosting en línea | Artifact de claude.ai | Publicado desde los dos archivos (`index.html` + `preguntas.js`). Corre en un iframe con CSP: no permite `alert/confirm/prompt`, descargas, ni `fetch` a otros dominios. Por eso los diálogos están construidos dentro de la página y el respaldo es por texto copiable. |
| Pruebas | Playwright (`@playwright/test` 1.63.0, solo para desarrollo) | Suite en `tests/` (`npm test`): 255 pruebas (28 de noviembre de 2026) por `http://` y por `file://`, con banco de prueba propio, fecha simulada y 0 errores de consola exigidos. Más capturas para revisión visual (`npm run capturas`). Ver sección 7. |
| Validador del banco | `scripts/validar.js` (Node, sin dependencias) | `npm run validar`: resumen por curso y dificultad, errores (formato, tildes, clave, ids) y avisos (sin explicación, cursos escritos de dos formas). |

**Paleta (variables CSS):**

| Variable | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | `#F1F3F4` (blanco polar) | `#0A0910` (Ink Black) | Fondo |
| `--card` | `#ffffff` | `#13201f` | Tarjetas |
| `--ink` | `#10232a` | `#e4f0f0` | Texto |
| `--mute` | `#5b6f74` | `#93a9ac` | Texto secundario |
| `--line` | `#dbe6e7` | `#24393a` | Bordes |
| `--teal` | `#0b6f78` | `#2bb0ba` | Color principal (verde quirófano) |
| `--teal2` | `#0e8a95` | `#1d8790` | Botones y acentos |
| `--hero` | `#9CC6E0` (azul glaciar) | `#C9B6FF` (Soft Lilac) | Fondo del recuadro de la barra de XP en Inicio y de la cabecera de la guía |
| `--sobre-hero` | `#10232a` | `#0a0910` | Texto sobre `--hero`, que es claro en los dos temas |
| `--red` | `#e11d48` | `#e11d48` | Rojo hemoglobina (mascota, botón peligroso) |
| `--gold` | `#e9a400` | `#e9a400` | Monedas, botones de recompensa |
| `--ok` / `--okbg` | `#0b7a41` / `#e3f6ec` | `#38c47c` / `#123224` | Acierto (hasta el 21 de diciembre de 2026 el claro era `#0f8a4a`: no llegaba a 4,5:1) |
| `--bad` / `--badbg` | `#c62828` / `#fde8e8` | `#ff6b6b` / `#3a1717` | Error |
| `--sobre` | `#fff` | `#0b1416` | Texto sobre los rellenos `--teal`, `--ok` y `--bad` (encabezado, botones, chips, letras de las alternativas). En oscuro esos rellenos son claros y el texto blanco quedaba en 2,2–2,8:1 |

Todo texto sobre un relleno de color llega a 4,5:1 en los dos temas (lo comprueba `tests/navegacion.spec.js`). Por eso la píldora del nivel es apenas más clara que el encabezado (blanco al 10 %) y, en escritorio, las pestañas sin marcar van al 85 %.

**Diseño responsive.**
- En móvil la barra de navegación está fija abajo, con íconos.
- Desde 1024 px pasa a la parte superior derecha del encabezado, solo texto, y el encabezado reserva espacio a la derecha. (Hasta la fase 2 era desde 900 px; entre 900 y 1023 px los enlaces chocaban con el nivel y las monedas.)
- El contenido ocupa hasta 1680 px de ancho (`--ancho`), para que los textos de las tarjetas de Inicio no queden apretados en pantallas grandes.
- **Inicio** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-inicio-armario-design.md`): arriba, el nombre, la barra de XP y los botones; debajo, Meta de hoy, Misiones y el cuarto de Hemi (tercera tarjeta; en celular y tableta va antes que las otras dos).
- **Barra de XP de Inicio:** gruesa, con degradado `#E4A303` → `#FFD41F` y la punta más clara, que brilla; "Banquear ahora" lleva el mismo degradado. Cada 5 s se asoman 2 o 3 mini Hemis con caras distintas (`ASOMAN` en `js/vistas/inicio.js`), por arriba o, boca abajo, por debajo.
- Las animaciones se desactivan con `prefers-reduced-motion`.

---

## 3. Funcionalidades y reglas de negocio

### 3.1 Formato de una pregunta

```js
{
  id: "ej-001",              // único. Ejemplos: "ej-NNN". Propias del navegador: "u" + timestamp
  ejemplo: true,             // opcional. Marca preguntas de demostración
  examen: ["ENAM", "RM", "EsSalud"],        // una o varias
  curso: "Pediatría",        // la especialidad (en la app se muestra como "Especialidad")
  tema: "Exantemas virales",
  dificultad: "Fácil",       // "Fácil" | "Media" | "Difícil" | "Muy difícil" (con tilde, exacto)
  enunciado: "...",
  opciones: { A: "...", B: "...", C: "...", D: "...", E: "..." },  // A–D obligatorias, E opcional
  correcta: "B",
  explicacion: "...",
  perla: "...",              // opcional
  fuente: "..."              // opcional (p. ej. "ENAM 2024")
}
```

Al inicio de `preguntas.js` hay una plantilla comentada lista para copiar. El formato se revisa con `npm run validar`.

El banco completo en uso es `allQ() = [...window.PREGUNTAS]`: solo las preguntas de `preguntas.js`, que edita el moderador. (En la v1 también incluía las "preguntas propias" del usuario; desde el Cuaderno de errores, los estudiantes ya no agregan preguntas al banco.)

### 3.2 Estado guardado (`localStorage['banqueo-jorg-v1']`)

```js
{
  xp: 0, coins: 0, name: 'Hemi',
  ans: { [id]: { n, ok, last } },             // historial por pregunta
  srs: { [id]: { box, due: 'YYYY-MM-DD', danger } },   // repaso espaciado
  daily: { date, etapa, n, ok, run, runHoy, courses: [], rev, revOk, hardOk,
           nota30, notaSim40, debil, claimed: [] },  // contadores del día (misiones)
  run: 0, bestRun: 0,                          // aciertos seguidos (actual y récord)
  streak: 0, lastDay: '', lastAct: '',         // racha de días y última actividad
  owned: [], equip: [],                        // accesorios comprados y puestos
  abiertos: [],                                // accesorios cuyo "?" ya se despegó en la tienda (sección 3.10)
  premios: [{ id, nombre, costo }],            // premios personales
  canjes: [{ nombre, costo, fecha }],
  cuaderno: [],                                // Cuaderno de errores (sección 3.14)
  logros: [],                                  // ids de logros obtenidos
  total: 0, ok: 0, hardOk: 0,                  // totales
  course: { [curso]: { n, ok } },              // estadística por curso
  // Fase 4 (progreso de Hemi):
  dias: { 'YYYY-MM-DD': n },                   // preguntas respondidas cada día (historial)
  inicio, ultimaApertura, ausencia: { fecha, dias },  // primer día de uso, última apertura, días sin abrir
  examenes, mejorNota20, seguidos14, diasHierro,      // para los logros
  rachaSem: { dias, semanas, revisado, rota },        // racha semanal
  inventario: { guardia, sulfato }, regaloBienvenida, guardias: [], dosis: [], alta,  // consumibles
  transfusiones, saludPrev, ocultarPrendas,
  pagos: { 'logro:id' | 'semana:fecha': { monedas }, 'mision:fecha:id': { xp } },  // premios únicos ya pagados (sección 3.15)
  repasoHoy: { fecha, ids: [], hechas: [], atrasado }, // lista de repaso del día (sección 3.7)
  // Contadores de los logros del 24 de diciembre de 2026 (sección 3.9):
  marcas: [], cofreRacha: { ultimo, dias }, ultimaNota20, examenes17, rotacionCursos: [], dominadas,
  pendientesRecord, rachaSeguro
}
```
`ans[id]` guarda además `ts`, la fecha y hora de la última respuesta (Memoria y regla de los 5 días). `bancos` guarda los exámenes resueltos ("Mis bancos"): `{ id, ts, fecha, ids, modo, nota, total, cursos, veces, segundos? }`; `segundos` es el tiempo total que el estudiante eligió para un simulacro (no existe si no eligió).

- Al cargar se fusiona con el estado por defecto (`Object.assign(def(), guardado)`), así los campos nuevos no rompen datos viejos. Después `migrar()` adapta progresos de versiones anteriores: las `custom` (preguntas propias de la v1) pasan al cuaderno como preguntas externas. Lo mismo ocurre al restaurar una copia de seguridad.
- Una partida guardada antes de la tienda por etapas (sin `abiertos`) entra con todo lo comprado ya abierto, sin despegue. `abiertos` se combina entre dispositivos uniendo las listas, como `owned`.
- Las fechas son locales del dispositivo, en formato `YYYY-MM-DD`.
- `daily` se reinicia cuando cambia la fecha (`ensureDaily()`). Esto se ejecuta en cada cambio de vista y en cada respuesta.

### 3.3 Hemi (diseño de Jorge, fase 4)

Referencias de Jorge en `docs/hemi/`. Hemi es un **eritrocito bicóncavo** lleno de hemoglobina (de ahí su nombre), con la cara en la depresión central y vista 3/4 (la cara va corrida 5 unidades a la izquierda, `GIRO`, y a la derecha se ve el canto del cuerpo) (proporciones medidas sobre la vista de frente de Jorge: ojos crema de ~0,21 del radio y separados, con pupilas pequeñas y un brillito; cejas suaves en arco; boca ancha y baja —unas 2,3 veces más ancha que alta— con las esquinas redondeadas y dos dientes; cuerpo apenas más ancho que alto; brazos finos que salen a media altura; manos y pies pequeños), brazos y piernas de "fideo", **guantes blancos** de caricatura (parte de su ropa de siempre, en todas las etapas y ánimos), zapatos lisos color vino (más claros si está pálido o blanco) y una **mochila de cuero** (siempre en Cachimbo y Externo; desde Interno se deja, ver Etapas; pequeña, color vino, medio tapada por el cuerpo, con un asa por la que pasa el brazo derecho) de la que salen burbujas de O₂ con caritas. No tiene nariz, orejas ni pelo; las cejas solo aparecen en algunas expresiones y no lleva mejillas rosadas. Estilo (confirmado por Jorge): caricatura 2D al estilo de *Rick y Morty*, con línea oscura y fina (`#2A1A1A`), colores planos con sombra "cel" (media luna más oscura abajo a la derecha) y brillos de goma; mismo tamaño en todas las etapas. Los accesorios siguen la curva del cuerpo y tienen sombra y brillo propios; las prendas del cuerpo visten también la parte de arriba de los brazos (mangas).

**Dibujo** (`js/mascota.js`): SVG por capas, `hemi({ etapa, salud, animo, equip, extra, ctx })`. El `<svg>` lleva `data-etapa`, `data-salud`, `data-animo` y `data-equip`, y cada accesorio va en un `<g data-accesorio="id" data-variante="…">` (las pruebas los usan). Orden de capas: sombra, efecto (aura) y capas, mochila y burbujas, piernas y calzado, cuerpo, ropa (espacio cuerpo), cara, bigotes y barbas, cuello, asa de la mochila, brazos (con mangas si la prenda las tiene), objeto en la mano derecha, guantes, ojos (lentes), cabeza y efectos del ánimo. `ctx` lleva la racha, la hora y el color elegido, para las variantes. Con algo en la mano, Hemi lo sostiene delante del cuerpo con el puño.

**Rediseño del cuerpo** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-hemi-rediseno-design.md`). Hemi calca las láminas de Jorge (ángulos, estados, salud y colores): anillo ancho con la depresión marcada, brillos del color de la piel, pupilas pequeñas, boca vino, brazos y piernas parejos, poses de cada estado, sombra a rayitas de lápiz y burbujas junto al hombro. En Modo Hierro lo rodean racimos de gránulos. Los guantes blancos se quedan, a pedido de Jorge. Las piernas miden 8 unidades más y tienen rodilla (`PIERNAS`: cadera, rodilla y tobillo): se ve en las poses con la pierna doblada y, en Inicio, se flexiona al agacharse y al caer de cada saltito, sin mover los pies.

**Hemi vivo** (`cls: 'vivo'`, en Inicio, en la guía, en la pantalla de cuenta, al responder, en resultados y en la cabecera de la pregunta). Desde el 4 de diciembre de 2026 se mueve como caricatura y no como figura rígida: se balancea, rebota y da saltitos de vez en cuando con estiramiento; el gorro y lo que lleva en la cabeza siguen el movimiento con retraso; mueve los pies, las cejas y la boca; el brazo suelto se mece y saluda en ráfagas; parpadea, mira a los lados y las burbujas suben con ritmos distintos. Cada ánimo tiene su propio movimiento (sonriente y feliz saludan, eufórico/saltando/celebrando saltan, serio golpea el piso con el pie, pensando se da golpecitos, enojado tiembla y patea, obnubilado se marea con los brazos flojos, triste y cansado suspiran con los brazos caídos, muy triste solloza, dormido cabecea). Las curvas de movimiento usan rebote (`--rebote`) y suavidad (`--suave`). Todo en CSS (`css/estilos.css`), y se apaga con `prefers-reduced-motion`.

**Hemi fluido y expresiones** (23 de diciembre de 2026). Las caras calcan las 9 láminas de emociones de Jorge y los movimientos siguen sus videos (saludo, salto y celebración). `js/movimiento.js` mueve cuerpo, brazos, piernas y cara cuadro a cuadro: `PARTITURAS` tiene los tiempos de cada ánimo. Los brazos se doblan y la mano llega con retraso, las rodillas ceden y los pies quedan en el piso. `POSES_FLUIDAS` hace lo mismo con las poses de la tienda (corre, baila, toma café, anota…). En las poses por escenas (medalla de platino, cara de mewing, escudo y halo) el brazo cruza de una escena a otra y el CSS cambia guante, ojos y efecto. El martillo, la linterna de pupilas y el charco de las botas tienen su partitura. Es la regla para todos los accesorios, también los que vengan: `tests/hemi.spec.js` falla si uno no se mueve así. El CSS conserva parpadeo, mirada, burbujas y efectos. Con `prefers-reduced-motion` queda el dibujo quieto.

**Hemi en su cuarto** (24 de diciembre de 2026). En Inicio, Hemi vive en la tercera tarjeta y la recorre de lado a lado, lleve lo que lleve (`js/paseo.js`): se detiene, saluda, mira al cursor y vuelve a caminar, de perfil y con los brazos al compás (partitura `paseo` de `js/movimiento.js`); con un accesorio sin dibujo de lado, de frente con los ojos hacia donde va. No camina dormido, agotado ni indignado, ni con movimiento reducido.

**Fondo vivo por etapa** (24 a 26 de diciembre de 2026; `js/fondos.js`, diseños en `docs/superpowers/specs/2026-12-24-fondo-cachimbo-design.md`, `2026-12-25-fondo-externo-design.md`, `2026-12-25-fondo-interno-design.md` y `2026-12-26-fondo-residente-design.md`). Cachimbo tiene el campus al atardecer: la cámara sigue a Hemi, siete grupos caminan por los senderos y otros conversan, y se mueven el cielo, las aves y las hojas. Externo tiene el laboratorio de día: trece personajes trabajan en su sitio, el profesor va de un lado a otro de la pizarra, el de gafas sale de la campana a caminar y vuelve, y se mueven las nubes de las ventanas, la gota, las burbujas y la página del libro. Interno tiene la entrada del Hospital Médula Ósea: cada 48 s la ambulancia da la vuelta a la glorieta, entra una camilla, llega una familia, y salen una silla de ruedas y un paciente con muletas, con los tiempos medidos para que nadie esté en la calle cuando pasa la ambulancia; además van y vienen un médico y un paramédico. Residente tiene el piso de hospitalización: ocho personajes atienden, esperan o duermen en su sitio y, en un turno de 60 s, una silla de ruedas sale del pasillo, una familia cruza y dos del personal usan el ascensor, que se abre solo para ellos; se mueven además las nubes, los sueros, el monitor y el dispensador de agua. Quieto con movimiento reducido. Especialista lleva uno provisional hasta que lleguen sus láminas.

**Aire arriba al saltar** (15 de diciembre de 2026): el de la explicación (`.fb-hemi`) y el de Resultados (`.res-hemi`) tienen aire encima, para que lo que lleva en la cabeza (hasta el sombrero de mago) no se corte al saltar. El indignado no salta y no lo lleva.

**Hemi reacciona al tocarlo** (25 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-25-reacciones-hemi-design.md`). En su cuarto de Inicio, cada clic hace reaccionar la parte tocada (`js/reacciones.js`): las dos manos, los ojos, las mejillas, la boca, la barriga, la cabeza, los pies y la mochila. Reacciona con cualquier salud y ánimo; la cara, el ritmo y la fuerza dependen de cómo se siente: juguetón en rojo, más vivo en Modo Hierro, más lento y débil en pálido, casi sin fuerzas en blanco, con media sonrisa si está triste y de un susto si duerme. Mientras reacciona no camina; la mano que lleva algo no lo suelta. Con más de `TOQUES.paciencia` clics seguidos (sin 10 s de pausa) se enoja, dice «Ya basta, ponte a banquear mejor», se queda de brazos cruzados sin caminar y cada parte pasa a su gesto molesto. Con 1 pregunta baja los brazos, serio; con `TOQUES.perdona` se le pasa y dice «¡Eso! Así me gusta.»; al día siguiente ya no se acuerda. El enojo se guarda en el dispositivo (`banqueo-jorg-enojo`), fuera de la partida, y se borra al cerrar sesión o reiniciar. Con repasos atrasados está molesto desde el primer clic y conserva su nube. Con el teclado, un botón invisible sobre Hemi le hace cosquillas en la barriga, y lo que dice se anuncia (`role="status"`). Los brazos van en `BRAZOS` y el movimiento en `TOQUES_FLUIDOS`. Lo vigila `tests/reacciones.spec.js`.

**Dos gestos seguidos al abrir la app** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-dos-gestos-design.md`). En Inicio, una vez por apertura, sonriente o feliz, Hemi hace los gestos de la tienda (`POSE_TIENDA`) de los dos últimos accesorios que se puso, uno después del otro (unos 10 s), y vuelve a su pose de siempre; recién entonces empieza a caminar por su cuarto. Si lo mandan al Armario a medio gesto, lo deja y va. Los elige `gestosInicio()` (`js/mascota.js`): los gestos iguales van una vez; se salta el que necesita una mano ocupada; el del termómetro sale solo con 7 días de racha; la cara de mewing o la melena, que siguen en reposo, cuentan como el segundo. Los brazos pasan de un gesto a otro en medio segundo. Con movimiento reducido no hay gestos.

**Reposo con la melena** (15 de diciembre de 2026): en Inicio, con la melena al viento puesta y ánimo sonriente o feliz, Hemi usa la pose de la melena de la tienda (`poseInicio()` en `js/mascota.js`): se pasa la mano por el pelo, entrecierra los ojos y guiña al final de cada pasada (cada 2,6 s). El guiño es un segundo juego de ojos (`ojosFin`) que el CSS alterna de golpe, para que nunca se vean dos caras a la vez. Mientras tanto, piernas y sombra quedan quietas. Con `prefers-reduced-motion` queda quieto, entrecerrado y sin guiño.

**Cara de mewing y medalla de platino** (20 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-20-medalla-platino-mewing-design.md`). Son imágenes recortadas de las ilustraciones de Jorge, no dibujos nuevos: la medalla (`img/logros/medalla-platino.webp`) cuelga del cuello y la cara (`img/caras/`) reemplaza los ojos, la boca y las ojeras de Hemi, con el color de su salud (también pálido y blanco) y sin tapar mochila, burbujas ni lentes. Cada ánimo tiene la suya (`caraVisible()` en `js/mascota.js`): sonriente, feliz, saltando, eufórico, celebrando, serio y pensando llevan la cara de mewing; cansado, agotado, enojado y dormido, su propia versión; triste y muy triste, la triste (desde el 22 de diciembre de 2026, con tres ilustraciones más de Jorge). Indignado pone la enojada, salvo si está cansado, agotado o triste, que conserva la suya. Solo obnubilado vuelve a la cara de siempre. En Inicio, con la cara puesta y Hemi sonriente o feliz, **imita el video** (`poseInicio()`): hace «shh», se señala la mandíbula con un brillo y se despide guiñando con «¡BYE BYE!» (6 s, en fases que el CSS alterna de golpe); con `prefers-reduced-motion` queda quieto en la mandíbula. La cara manda sobre la melena.

**Escudo de ferritina** (22 de diciembre de 2026). Es la vista 3/4 de Jorge (`img/accesorios/escudo-ferritina.webp`), en el brazo izquierdo de la pantalla y fijo en todos los ánimos; el otro brazo sigue la pose. Más chico que en las ilustraciones para no tapar ojos, boca, mochila ni burbujas. En la tienda Hemi repite las 4 escenas del logro. Con la cara de mewing puesta, ese brazo no hace los gestos.

**Halo de célula madre** (22 de diciembre de 2026). El aro y las tres células de Jorge van en piezas (`img/accesorios/halo-aro.webp` y `halo-{rojo,blanco,plaqueta}.webp`): las células dan la vuelta al aro cada 9 s, sin encimarse ni tapar ojos, mochila o burbujas, y se quedan quietas si el dispositivo pide menos movimiento. Con Hemi triste o muy triste usan su cara triste (`halo-*-triste.webp`). Va por delante de gorros y peinados. En la tienda Hemi repite las 4 escenas del logro.

**Gorro de «¡Aprobé!»** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-gorro-aprobe-design.md`). El birrete azul de Jorge (`img/accesorios/gorro-aprobe*.webp`), en capas: gorro, borla, dos de brillos y confeti. Al ver los resultados con 11 o más, la estrella brilla, la borla se balancea y sale confeti, una vez (3,6 s); en la tienda se repite. Con movimiento reducido queda quieto. Sin sonido todavía. En la evolución a Especialista, el birrete del premio toma el sitio del gorro que llevaba Hemi.

**Bufanda de madrugada** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-bufanda-madrugada-design.md`). La ilustración de Jorge (`img/accesorios/bufanda*.webp`) acomodada al cuerpo, debajo de la boca. Las puntas ondean siempre; de 0 a 5 a. m. (cuando Hemi duerme) se encienden la luna y las estrellas, y en la tienda se ven encendidas a cualquier hora. Con movimiento reducido queda quieta, con la luna encendida si es de madrugada.

**Polo «Yo ♥ la hemoglobina»** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-polo-hemoglobina-design.md`). La ilustración de Jorge (`img/accesorios/polo-*.webp`) a la medida del cuerpo, debajo de la boca. El corazón late con un destello y se pone rosado si Hemi está pálido o blanco. Las mangas son una imagen que gira con el brazo (`manga.img` en `js/mascota.js`). Con movimiento reducido queda quieto.

**Linterna de pupilas** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-linterna-pupilas-design.md`). La ilustración de Jorge (`img/accesorios/linterna*.webp`) va en la mano izquierda (`zurda` en `js/mascota.js`); con el escudo, o si la mano queda delante de la cara, pasa a la derecha. Sonriente o feliz, en cada vuelta de 9 s se apunta a los ojos, se le achican las dos pupilas y parpadea. Con movimiento reducido queda quieta y encendida.

**Termómetro de racha** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-termometro-racha-design.md`). La ilustración de Jorge (`img/accesorios/termometro*.webp`) en piezas, en el brazo izquierdo de Hemi (el del escudo: ese brazo no saluda). El líquido sube con cada día de racha y se llena a los 7, cuando además salen chispas; sin racha, la llama está apagada. En la tienda repite la secuencia: sube, suelta chispas y baja. Con movimiento reducido queda quieto en su nivel.

**Martillo de reflejos** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-martillo-reflejos-design.md`). La ilustración de Jorge (`img/accesorios/martillo*.webp`) va en la mano izquierda, que no saluda (`brazo` en `js/mascota.js`); con el escudo o el termómetro pasa a la derecha y no golpea. Sonriente o feliz, en cada vuelta de 8 s se golpea la rodilla, la pierna patea y el martillo vuelve arriba con chispas. Con movimiento reducido queda quieto.

**Botas de jebe** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-botas-jebe-design.md`). La ilustración de Jorge (`img/accesorios/bota-jebe*.webp`) reemplaza a los zapatos en todas las posturas; la pierna entra por la boca de la bota (`cana` y `conBotas` en `js/mascota.js`). En los resultados de un examen con 40 preguntas respondidas o más, Hemi salta en un charco y salpica, con cualquier nota; en la tienda lo repite. Con movimiento reducido queda de pie en el charco.

**Sombrero de SERUMS** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-sombrero-serums-design.md`). La ilustración de Jorge (`img/accesorios/sombrero-*.webp`) va sobre la cabeza sin tapar las cejas ni las burbujas. Con racha de 7 días o más, una mariposa (`mariposa-*.webp`) llega, vuela por encima, se posa con chispas y cada 12 s da otra vuelta; en la tienda sale siempre. Con movimiento reducido queda posada y quieta.

**Gafas anti-Krebs** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-gafas-anti-krebs-design.md`). La ilustración de Jorge (`img/accesorios/krebs-*.webp`) va sobre los ojos. Cuando una pregunta pasa de `VAHO_SEGUNDOS` (60 s) sin responder, las gafas de la Hemi de la pregunta se empañan; al responder, la Hemi que reacciona las limpia con brillo y chispas, acierte o no. En la tienda repite la secuencia. Con movimiento reducido se empañan igual y al responder ya están limpias.

**Mascarilla de burbujas** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-mascarilla-burbujas-design.md`). La ilustración de Jorge (`img/accesorios/mascarilla-*.webp`) tapa la boca y sus cuatro tiras rodean el cuerpo. Las burbujas son celestes y se vuelven grises (CO₂) si Hemi está pálido o blanco. Cada 10 s suelta una ráfaga por detrás del cuerpo, sin burbujas del lado de la mochila; en la tienda pasa de gris a celeste. Con movimiento reducido queda quieta, sin ráfaga.

**Corbatín de pediatra** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-corbatin-pediatra-design.md`). La ilustración de Jorge (`img/accesorios/corbatin*.webp`) va en el cuello, bajo la boca. Cuando Hemi celebra (ánimo `celebrando`: nota de 17 o más, o subir de nivel) gira dos veces como hélice, con estela, corazones y destellos, y queda derecho; en la tienda gira sin parar. Con movimiento reducido no gira.

**Gorra «Modo Maratón»** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-gorra-maraton-design.md`). La ilustración de Jorge (`img/accesorios/gorra-*.webp`) va con la visera adelante hasta que el día suma `MARATON_PREGUNTAS` (100) preguntas; desde ahí queda hacia atrás hasta la medianoche. Al responder la número 100, la Hemi que reacciona la gira con un «clic» visual (sin sonido) y confeti, y lo repite en los resultados de esa sesión. En la tienda va y vuelve sin parar. Con movimiento reducido aparece ya hacia atrás.

**Historia clínica de tu racha** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-historia-clinica-design.md`). La ilustración de Jorge (`img/accesorios/historia-*.webp`) va en la mano izquierda; con el escudo o el termómetro, en la derecha y más pequeña. Muestra la nota del último examen de práctica o simulacro (`ultimoExamen()`, sale de «Mis bancos»; «—» si no hay) y los días de racha; con 11 o más lleva el sello «APROBADO». Al terminar un examen y en la tienda (ejemplo: 18 y 7 días) el lapicero escribe la nota y cae el sello con brillos. El repaso no la cambia. Con movimiento reducido, todo aparece ya puesto.

**Moño de concentración** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-mono-concentracion-design.md`). La ilustración de Jorge (`img/accesorios/mono-*.webp`): Hemi lleva el pelo suelto y, durante las preguntas de cualquier sesión (práctica, simulacro, repaso o cuaderno), el moño atado con el lapicero. En los resultados se suelta con brillos. En la tienda se suelta y se recoge sin parar. Con movimiento reducido no se ve el cambio: resultados con el pelo suelto y tienda con el moño.

**Linterna de guardia nocturna** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-linterna-guardia-design.md`). La ilustración de Jorge (`img/accesorios/guardia-*.webp`): de 7 p. m. a 6 a. m., según la hora del aparato, parpadea dos veces, prende y queda encendida, con el haz hacia la izquierda, la luna, las estrellas y una polilla. El resto del día va apagada. Durante las preguntas de noche ya está encendida, con el haz y sin nada que se mueva. En la tienda prende y apaga sin parar, a cualquier hora. Con movimiento reducido aparece ya encendida.

**Lentes de profesor de anatomía** (23 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-23-lentes-profesor-design.md`). La ilustración de Jorge (`img/accesorios/lentes-profesor.webp`) va a media altura, con el marco bajo las pupilas (baja un poco más si Hemi tiene los ojos a medio cerrar). Al fallar una pregunta «Fácil», en la explicación los lentes resbalan una vez, sube una ceja y Hemi mira por encima del marco (ojos `sospecha`); con las demás dificultades pone su cara de siempre. En la tienda la mirada se repite sin parar. Con movimiento reducido aparece ya mirando por encima.

**Porta-suero compañero** (23 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-23-porta-suero-design.md`). La ilustración de Jorge (`img/accesorios/suero-*.webp`): Hemi rodea el tubo con la mano izquierda. En Inicio camina con él por su cuarto, de perfil y mirando hacia donde va (dibujo en código a partir de sus hojas `perfil-*`), con la bolsa meciéndose y goteo lento. El perfil incluye lo que se gana por etapa (batas, estetoscopio, libreta, birrete) y la mochila; con otro accesorio, que no tiene dibujo de lado, camina de frente con los ojos hacia donde va. En las preguntas se queda quieto y gotea rápido. Con Hemi feliz (meta cumplida, buena nota) la bolsa sonríe, con corazones. En la tienda se turnan el goteo lento, el rápido y la carita. Con movimiento reducido queda quieto, con una gota a la vista.

**Bata manchada de café** (23 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-23-bata-cafe-design.md`). La ilustración de Jorge (`img/accesorios/bata-cafe*.webp` y `cafe-mancha-*.webp`): bata blanca de manga corta con 5 lapiceros en el bolsillo. La mancha depende de los exámenes terminados hoy, contados en «Mis bancos» (práctica y simulacro; el repaso no cuenta): gotita con 0, pequeña con 1, mediana con 2 y enorme con 3 o más; al día siguiente vuelve a la gotita. En Resultados crece con un rebote y Hemi se sorprende unos 3 segundos, más cuanto mayor es la mancha (ojos y boca `asombro0` a `asombro3`); luego vuelve a la cara de su nota. En la tienda pasan las cuatro manchas, cada una con su cara. Con la cara de mewing no hay sorpresa. Con movimiento reducido la mancha cambia de tamaño sin rebote y Hemi conserva la cara de su nota.

**Sombrero de chalán** (23 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-23-sombrero-chalan-design.md`). La ilustración de Jorge (`img/accesorios/chalan-*.webp`): al abrir la app, Hemi agarra el ala, levanta el sombrero, hace la venia y se lo vuelve a poner (5 s, uno de los gestos al abrir la app); el brazo y el sombrero los mueve la partitura `chalan`. Solo sonriente o feliz y con la mano izquierda libre; si no, lo lleva puesto. En la tienda saluda sin parar. Se ve de perfil con el porta-suero. Con movimiento reducido queda puesto y quieto.

**Ambo de sala de operaciones** (23 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-23-ambo-operaciones-design.md`). La ilustración de Jorge (`img/accesorios/ambo*.webp`, `guante*.webp` y `plac.webp`): ambo verde con los guantes blancos de siempre. En la primera pregunta de cada examen (también del repaso y del cuaderno) Hemi estira un guante celeste, lo suelta con un «plac», hace lo mismo con el otro y levanta las manos como cirujano: 4 s, una vez y sin detener nada (`PARTITURAS.guantes`, `js/movimiento.js`). Los lleva hasta terminar, también en la explicación; en Resultados vuelven los blancos. La mano que sostiene algo no lo suelta: ya aparece con el guante celeste. En la tienda la escena se repite. Con movimiento reducido aparecen puestos.

**Terno de sustentación** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-terno-sustentacion-design.md`). Calcado en SVG de las ilustraciones de Jorge (`ternoSVG`, `js/mascota.js`): saco azul marino, corbata rojo vino, manga larga con puño de camisa (`manga.puno`) y pantalón (`pantalon`), que se doblan con el brazo y la pierna; también de perfil con el porta-suero. En Resultados, con 17 o más y la mano izquierda libre, Hemi toma la solapa, le da dos tirones y saca pecho (`POSES_FLUIDAS.solapa`, `js/movimiento.js`); con las botas de jebe y 40 preguntas o más gana el charco. En la tienda el gesto se repite. Con movimiento reducido sostiene la solapa, quieto.

**Zapatos de graduación** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-zapatos-graduacion-design.md`). La ilustración de Jorge (`img/accesorios/zapato-graduacion.webp`): negros lustrados, con un destello en la punta cada 5 s. Cuando Hemi celebra (17 o más, o al subir de nivel) no salta: zapatea con las manos en alto, tap-tap con un pie y tap-tap con el otro (`PARTITURAS.zapateo` y `PUNTA_TAP`, `js/movimiento.js`); con el terno se acomoda la solapa a la vez. Se ven también de perfil con el porta-suero (`calzado`), y ahí no zapatea. En la tienda el zapateo se repite. Con movimiento reducido, de pie y sin destello.

**Ambo «Circulación»** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-ambo-circulacion-design.md`). Calcado de la ilustración de Jorge: ambo crema ceñido al cuerpo, con manga corta y pantalón, y sus glóbulos (`img/accesorios/globulo-*.webp`) que circulan sin parar de un hombro al otro (css, `circula`); por mangas y pantalón bajan otros más simples (`flujoSVG`). En las preguntas van a la mitad de velocidad y al celebrar, más del doble de rápido (`--flujo`). Siempre rojos: la salud se lee solo en el cuerpo. También de perfil con el porta-suero. Con movimiento reducido quedan quietos.

**Plaqui** (26 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-26-plaqui-design.md`). La plaqueta que acompaña a Hemi (espacio Acompañante, capa `aire`, detrás de él), dibujada en vectores en `js/plaqui.js` a partir de las láminas de Jorge. Lo sigue por su cuarto y queda siempre del lado de adentro (`--vuelta`, `js/paseo.js`); si está pálido o blanco le abraza la pierna; al fallar una pregunta le pega una curita y cada 5 aciertos seguidos (`S.run`) salta de alegría (`ctx.curita` y `ctx.fiesta`, en `calificar`; en simulacro no hay reacciones). Su gesto (5,2 s) va primero al abrir la app: entra corriendo, salta y se saludan. Con ella, el Hemi de la respuesta mide 104 px en vez de 64.

**Corona de hemoglobina** (25 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-25-corona-hemoglobina-design.md`). La ilustración de Jorge (`img/accesorios/corona-hb*.webp`): lleva sus 4 gemas encendidas. Al abrir la app y en la tienda empiezan apagadas, se encienden una por una y cada vez más rápido, un brillo la recorre y Hemi saca pecho (`POSES_FLUIDAS.corona`; css, `.corona-hb-*`). Se combina con lo que lleve en las manos y se ve de perfil.

**Estetoscopio dorado** (25 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-25-estetoscopio-dorado-design.md`). La ilustración de Jorge (`img/accesorios/esteto-*.webp`): cuelga de sien a sien; cada 6 s la campana da un doble latido y un brillo corre por el tubo (css, `.esteto-*`). En la tienda y al abrir la app Hemi rodea la campana con la mano (guante `aro`) y se escucha tres latidos, con ondas, un corazón y una estela dorada (`POSES_FLUIDAS.ausculta`, `js/movimiento.js`). También de perfil con el porta-suero. Con movimiento reducido cuelga quieto.

**Aura de 20/20** (25 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-25-aura-2020-design.md`). La ilustración de Jorge (`img/accesorios/aura2020.webp`) respira detrás de Hemi. El día en que un examen de Mis bancos saca 17 o más (`ctx.brilla`) va encendida: más grande y con otra llama por detrás. En la tienda y al abrir la app Hemi se transforma con la secuencia de Jorge (`img/accesorios/poder-*.webp`): pelo dorado y cara seria, grito con la llama en alto y, con los ojos en blanco y los dos puños arriba, un «20» (`POSES_FLUIDAS.veinte`, `js/movimiento.js`; css, `.aura20-*` y `.poder-*`). Con algo en la cabeza no le sale el pelo. Al caminar de perfil se angosta. Con movimiento reducido queda quieta.

**N95 de batalla** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-n95-design.md`). La ilustración de Jorge (`img/accesorios/n95*.webp`): respirador blanco en copa con tiras amarillas. La lleva puesta siempre; al terminar un examen (y en la tienda, donde se repite) la agarra, se la quita y le cuelga de la mano, y la marca le queda en la piel unos 5 s (`PARTITURAS.n95`, `js/movimiento.js`). Sigue con ella en la mano hasta salir de Resultados. No se la quita con la mano izquierda ocupada, al saltar en el charco (botas de jebe, 40 preguntas o más), al acomodarse la solapa del terno (17 o más) ni indignado. La cinta del fotocheck y la corbata pasan por debajo; lo demás del cuello, por encima. Con movimiento reducido queda quieta en la mano, con la marca.

**Escudo anti-preguntas trampa** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-visor-design.md`). La ilustración de Jorge (`img/accesorios/visor*.webp`): visor de banda azul y lámina transparente, que Hemi lleva siempre; los lentes van detrás. Al fallar una pregunta (y en la tienda, donde se repite) una X entra por la izquierda, choca con el visor y sale rebotada; Hemi se sacude y pasa de serio a tranquilo, y así se queda mientras se lee la explicación (`PARTITURAS.visor`, `js/movimiento.js`; la X, el choque y la cara, en el css). Dura unos 2 s, una vez: al volver a la pregunta ya no se repite. En el simulacro no hay rebote. Con los lentes de profesor y una pregunta fácil gana el rebote. Con la cara de mewing la X rebota y la cara no cambia. Con movimiento reducido queda quieta la foto del choque.

**Bigote de morsa sabia** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-morsa-design.md`). La ilustración de Jorge (`img/accesorios/morsa*.webp`): bigote blanco, enorme y caído, que se mece cuando Hemi se mueve. Cada 12 a 16 s (en la tienda, cada 5) Hemi toma aire, cierra los ojos y suspira: el bigote se levanta temblando con el viento y vuelve a caer (`conSuspiro`, `js/movimiento.js`, que mete el suspiro en la partitura de su ánimo). Suspira sonriente, feliz, serio, pensando, triste y cansado (`SUSPIRAN`, `js/mascota.js`); no cuando celebra, está enojado, duerme o indignado, ni con un accesorio que trae su propia escena (martillo, linterna, porta-suero). La boca solo asoma por debajo; los lentes van por encima del bigote y lo del cuello, por debajo. Con movimiento reducido queda quieto y caído.

**Monóculo del diagnóstico diferencial** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-monoculo-design.md`). La ilustración de Jorge (`img/accesorios/monoculo*.webp`): aro dorado en el ojo derecho y una cadenita que se mece con el cuerpo (`js/movimiento.js`). En una pregunta de 40 palabras o más (`PALABRAS_LARGA`, `js/reglas.js`), el ojo se agranda detrás del cristal, sube esa ceja y la pupila recorre los renglones hasta que se responde (`c.larga`); si la pregunta se redibuja, ya sale grande. En la tienda crece y vuelve cada 5 s. No se agranda dormido, celebrando, indignado ni con la cara de mewing. Con movimiento reducido, en esas preguntas sale grande y quieto.

**Patines de emergencia** (25 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-25-patines-design.md`). La ilustración de Jorge (`img/accesorios/patin*.webp`): patín, dos ruedas que giran lo que Hemi avanza y estela. De buen ánimo se desliza un poquito a los lados. Al abrir la app (`POSES_FLUIDAS.patina.entrada`, `js/movimiento.js`) entra por la derecha, cruza su cuarto, sale por la izquierda, vuelve, frena y saluda, en 4 s; es su gesto de Inicio, así que vale la regla de los dos últimos accesorios, y va antes que el otro. Las ruedas lo levantan 14 unidades (`alza`). Después pasea por su cuarto rodando, de perfil y casi sin mover los pies (con el porta-suero también, y entonces no cruza). Si lo mandan al Armario a media entrada, va al casillero. Con movimiento reducido no cruza.

**Estela de oxígeno** (25 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-25-estela-oxigeno-design.md`). Las burbujas turquesa de Jorge (`img/accesorios/oxigeno-*.webp`), en la capa `aire`: detrás de Hemi y sin moverse con él. Brotan donde está, suben, se asustan y revientan con un «¡pop!» escrito (`soplarOxigeno`, `js/movimiento.js`). Al pasear se quedan en el lugar del cuarto donde salieron, una cada 33 unidades; parado, una cada segundo y medio, por turnos a cada lado. No se confunden con las celestes de la espalda, que indican su salud. Con movimiento reducido quedan seis quietas a su alrededor.

**Aureola de santo de guardia** (26 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-26-aureola-santo-design.md`). El aro dorado de Jorge (`img/accesorios/aureola-*.webp`) flota sobre la cabeza, sin tocarla; con el afro o el halo de célula madre sube para no chocar. Sin racha se ve solo el aro; desde el primer día brilla un poco más cada día, y a los 7 le salen destellos. En su gesto (tienda e Inicio, con las dos manos libres) Hemi junta las palmas, mira al cielo, se enciende del todo y suben las notas del coro, sin sonido.

**Traje EPP de primera línea** (26 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-26-traje-epp-design.md`). Mameluco blanco de cintas celestes, calcado de la ilustración de Jorge (`eppSVG`), con su capucha (`img/accesorios/epp-capucha.webp`) y un visor transparente (`capuchaSVG`): por la abertura se ven la cara y el color de su salud; las burbujas y la mochila van por fuera. El visor se empaña un poco con cada respiración, sin llegar a los ojos; en el examen está limpio. En su gesto (tienda e Inicio, con la mano izquierda libre) se empaña entero y Hemi lo limpia con la palma (`POSES_FLUIDAS.empana`, `js/movimiento.js`; css, `.epp-*`). Con algo en la cabeza o con el escudo antitrampa, solo el mameluco.

**Mirada que sigue al cursor** (`cls: 'mira'`, en Inicio y en la pantalla de cuenta): las pupilas siguen al puntero del mouse y Hemi inclina un poco el cuerpo hacia él (`js/mascota.js`, al final); a los 4 s sin mover el mouse vuelve a mirar al frente. No se activa con `prefers-reduced-motion`.

**Caras de Inicio por color.** En rojo normal, Hemi está **sonriente** (ojos abiertos con brillo, cejas altas y sonrisa abierta con dos dientes, saludando); en **Modo Hierro**, **eufórico** (ojos brillantes, boca abierta, brazos arriba y chispas).

**Etapas** (solo por nivel; cambian la ropa, **nunca el color**; niveles fijados por Jorge el 18 de diciembre de 2026):

| # | Etapa | Nivel | Prendas que se ganan (exclusivos del catálogo) |
|---|---|---|---|
| 0 | Cachimbo | 1 | Hemi base: solo la mochila de O₂ |
| 1 | Externo | 8 | Fotocheck de externo (cuello) y libreta de externo (mano) |
| 2 | Interno | 20 | Bata de interno (cuerpo) y ojeras. Deja la mochila |
| 3 | Residente | 28 | Estetoscopio de residente (cuello) y, otra vez, ojeras |
| 4 | Especialista | 36 | Bata larga «Dr. Hemi» (cuerpo) y birrete (cabeza; aparece en la animación de graduación y queda para siempre) |

Las prendas se ganan al llegar a la etapa (`otorgarPrendas()`) y se ponen solas, reemplazando lo que haya en su espacio; el birrete solo se pone si la cabeza está libre. Como son accesorios, se pueden quitar desde la Tienda para lucir otra cosa. La etapa cambia la ropa, **nunca el color**.

**Ojeras** (24 de diciembre de 2026). Interno y Residente (`ETAPAS_CON_OJERAS`) empiezan su etapa con ojeras, que se borran un octavo por nivel: enteras en el 20 y en el 28, apenas visibles en el 27 y en el 35, y ninguna en el 36. La guía muestra cada etapa en su primer nivel.

**Mochila** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-mochila-interno-design.md`). Desde Interno (`ETAPA_SIN_MOCHILA`) Hemi no lleva mochila ni correa en ninguna pantalla y la mano que la sujetaba queda suelta. Las burbujas de O₂ y CO₂ se quedan, porque indican la salud. Quien la quiera la activa en Ajustes → «Tu mascota» → «Llevar la mochila» (`S.mochila`, apagada al inicio; la opción solo sale desde Interno). Al evolucionar a Interno, Resultados lo avisa.

**Salud = color** (`salud()` en `js/logica.js`), según las preguntas por día y la meta de la etapa (ver 3.4):

| Salud | Condición | Cuerpo | Mochila |
|---|---|---|---|
| Modo Hierro | Hoy o ayer por encima del máximo | Rojo intenso con gránulos | O₂ llena y partícula de hierro (Fe) |
| Rojo normal | Hoy llegaste al mínimo, o ayer lo cumpliste | `#E0261F` | O₂ llena |
| Pálido | 1 o 2 días seguidos (hasta ayer) por debajo del mínimo | `#E9A3A0` | Mitad O₂, mitad CO₂ |
| Blanco | 3 o más días seguidos por debajo del mínimo | `#F4EEE5` | Todo CO₂ |

- Llegar hoy al mínimo devuelve el rojo **al instante**. Los días anteriores al primer uso no cuentan. Un día con Certificado de guardia no cuenta. Un tratamiento completo con sulfato ferroso (alta) borra los días bajos anteriores.
- Pasar de blanco a rojo normal cuenta como **transfusión** (logro).

**Ánimo** (`animo()`), por prioridad: celebración y reacción al examen (en los resultados) > tristeza por inactividad (`triste`: 2 días sin abrir la app; `muy_triste`: 3 o más) > `enojado` (el día en que se rompe la racha semanal) > `dormido` (de 0 a 5 a. m.) > `euforico` (más del máximo hoy, o Modo Hierro) > por las preguntas de hoy: `feliz` (desde el mínimo), y por debajo del mínimo `sonriente` si está en rojo normal, `cansado` si está pálido o `agotado` si está blanco. (Hasta el 4 de diciembre de 2026, por debajo del mínimo en rojo normal estaba `serio`.)
- Durante el examen: `pensando` (junto al número de pregunta). Al responder: `feliz` con salto si acierta, `serio` si falla.
- Reacción a la nota: menos de 5 `obnubilado`; de 5 a menos de 10 `serio`; de 10 a menos de 14 `feliz`; de 14 a menos de 17 `saltando`; de 17 a 20 `celebrando`. Si sube de nivel, `celebrando`.
- Mensajes de Inicio según el ánimo (por ejemplo, sonriente: "¡Hola! Hoy toca banquear: la meta es 20 preguntas. ¿Empezamos?" o "¡Vamos bien! Hoy llevamos 5 de 20. ¿Seguimos?"; eufórico en Modo Hierro: "¡Sigo con la energía del Modo Hierro! Hoy llevamos 5 de 20.").
**Hemi indignado** (repaso atrasado; solo en Inicio). `indignado()` es verdadero cuando la lista de repaso de hoy trae preguntas vencidas antes de hoy (`repasoHoy.atrasado`, ver 3.7) y aún tiene pendientes; se le pasa al terminarla. No es un ánimo más sino una **capa** encima: `hemi({ …, indignado: true })` cruza los brazos, suma una **ceja indignada** (la izquierda levantada en arco y la derecha baja, como en el Hemi pixelado) y Hemi da golpecitos impacientes con el pie (partitura `indignado`). El color sigue la salud de siempre. La cara depende del ánimo de abajo (`caraIndignada()`): `cansado`, `agotado`, `triste`, `muy_triste` y `enojado` conservan sus ojos, su boca y su sudor o vapor (triste y muy triste conservan también su suspiro y su sollozo, sin golpecitos); los demás pasan a ojos entrecerrados y boca recta. Encima de Hemi aparece la nube **"Ey ¿Por qué no estás repasando???"**, y a los 2 segundos el cartel "Hora de repasar".

| Situación | Color | Cara (más la ceja indignada) | Mensaje de Inicio |
|---|---|---|---|
| Ayer no terminó el repaso, pero cumplió su meta | Rojo normal | La lámina «indignado»: ceño, mirada de reojo, puchero, vapor y venas | "Tienes repasos atrasados. ¡Ponte al día!" |
| 1 día sin entrar | Pálido | Cansado, con sudor | "Me falta oxígeno… y tus repasos se acumularon." |
| 2 días sin entrar | Pálido | Triste | "Te extrañé estos días… y tus repasos se acumularon." |
| 3 o más días sin entrar | Blanco | Muy triste, llorando | "Pensé que no volverías… y tus repasos se acumularon." |

En blanco por días bajos (`agotado`): "Estoy en anemia severa… y tus repasos se acumularon." Cualquier otro ánimo usa el mensaje de rojo normal. El `<svg>` lleva `data-indignado="1"` y la clase `indignado`.

### 3.4 Niveles, XP y meta diaria

- Para pasar del nivel L al L+1 se necesitan **175 × L^1,5 XP**, redondeado a múltiplos de 50 (`xpParaSubir`). XP acumulada: nivel 2 = 200, nivel 8 = 10 750, nivel 20 = 117 450, nivel 28 = 277 550, nivel 36 = 525 600. Después del 36 sigue la misma fórmula.
- **Cuánto dura cada etapa** (estimado, estudiando cada día a medio camino entre el mínimo y el máximo de la meta, con 70 % de aciertos y todas las misiones): Externo a las ~2 semanas, Interno a los ~3 meses, Residente a los ~6 meses y medio y Especialista a los ~10 meses. Con los niveles anteriores (4, 8, 13 y 20) eran 2 días, 10 días, 1 mes y 2 meses.
- **Meta diaria por etapa** (`META` en `js/reglas.js`): *mínimo* (Hemi sano, feliz, suma a la racha de días) y *máximo* (por encima: Modo Hierro, eufórico y el día cuenta para la racha semanal).

| Etapa | Mínimo | Máximo |
|---|---|---|
| Cachimbo | 20 | 50 |
| Externo | 40 | 70 |
| Interno | 60 | 90 |
| Residente | 80 | 120 |
| Especialista | 100 | 150 |

(Valores confirmados por Jorge el 30 de noviembre de 2026.)

### 3.5 Exámenes, XP y monedas

Cada banqueo (práctica, simulacro, repaso o cuaderno) es un **examen con nota de 0 a 20**: nota = 20 × aciertos ÷ preguntas del examen (las no respondidas bajan la nota). La XP y las monedas se dan **al cerrar el examen** (`cerrarExamen()`), al terminar, al acabarse el tiempo del simulacro o al cerrar una sesión a medias.

- **XP base** = por cada acierto, según la dificultad (`XP_DIF`): Fácil 15, Media 20, Difícil 30, Muy difícil 35; − 5 por cada error. Un examen **nunca resta XP**. Las no respondidas no restan.
- **Bonus por nota** (solo en exámenes de **20 preguntas o más**; el límite exacto cuenta en el rango de arriba), multiplicado por el factor de dificultad promedio del examen (`FACTOR_DIF`: Fácil 0,75, Media 1, Difícil 1,5, Muy difícil 2; con todas Muy difícil, el bonus es el doble):

| Nota | 0–<5 | 5–<10 | 10–<14 | 14–<17 | 17–20 |
|---|---|---|---|---|---|
| XP | 0 | +30 | +80 | +140 | +200 |
| Monedas | 0 | 3 | 8 | 12 | 15 |

- **Sin bonus por repetir:** si más de la mitad de las preguntas del examen se respondieron en los últimos **5 días** (`NOVEDAD_DIAS`), no hay bonus ni monedas.
- **Mis bancos** (en Banquear): cada examen de práctica o simulacro queda guardado, sin límite, con sus preguntas, especialidad, nota y fecha. Se ven los 10 más recientes y **"Ver más"** muestra 10 más cada vez. El botón **"Repetir banco"** aparece **exactamente 5 días** (`REPETIR_BANCO_DIAS`) después de resolverlo; antes se muestra "Podrás repetirlo el AAAA-MM-DD a las HH:MM". Repetirlo trae las mismas preguntas en el mismo modo, y al terminar vuelve a contar 5 días. Los repasos y el cuaderno no se guardan como bancos.
- **Monedas:** salen del bonus por nota, de la racha semanal y de los logros. Ya no hay monedas por acierto, ni ×1,5 por "Seguro", ni +10 cada 5 seguidos. "Seguro / Dudo" sirve para marcar los errores peligrosos.
- Las preguntas **externas** del cuaderno no dan XP ni cuentan en las estadísticas.
- Ejemplo: examen de 40 preguntas con 24 aciertos (nota 12): 480 − 80 + 80 = 480 XP y 8 monedas. Con un 20 % de aciertos (azar) la XP base es 0.

### 3.6 Banqueo (vista `#banquear`)

**Filtros de la pantalla "Pruébate"** (antes "Arma tu banqueo"):
- Examen: Todos, ENAM, RM o EsSalud (hasta el 21 de diciembre de 2026 se llamaba "Preinternado").
- Especialidad (antes "Curso"; en los datos sigue siendo el campo `curso`): Todas o la lista generada desde el banco.
- Dificultad: Todas, Fácil, Media, Difícil o Muy difícil.
- Estado: Todas, Ya respondidas (memoria) o Falladas alguna vez (`ans.ok < ans.n`).
- **No repetir preguntas** (botón que se activa y desactiva): solo preguntas que nunca se respondieron en la app. Desactiva el filtro de estado y se recuerda mientras la app está abierta.
- Cantidad de preguntas: **la escribe el estudiante** (cualquier número entero desde 1; 10 por defecto), sin opciones fijas. Si escribe más de las que hay con esos filtros, van todas (aviso "Hay N preguntas con esos filtros: van todas"); si deja el campo vacío o pone 0, aparece "Escribe cuántas preguntas quieres (1 o más)". La nota siempre es sobre 20, sea cual sea la cantidad.
- Modo: Práctica o Simulacro.
- Los filtros van en 2 columnas como máximo (cada una de 280 px o más): así ninguna opción se corta, ni siquiera "Práctica (explicación al instante)" o "Ginecología y Obstetricia".

**Memoria** (tarjeta debajo del formulario): cuántas preguntas se respondieron, cuántas se fallaron alguna vez y cuántas quedan por ver (con los filtros de examen, especialidad y dificultad), y los botones "Rehacer las falladas" y "Repasar las respondidas", que empiezan el banqueo directo.

El texto "N preguntas coinciden" se actualiza al cambiar filtros. El botón Empezar se desactiva si no hay coincidencias. Las preguntas se barajan con Fisher–Yates.

**Pantalla de pregunta:**
- Muestra el modo y la posición (n/total), una barra de progreso y etiquetas de curso, dificultad (coloreada), exámenes y "Error peligroso" si aplica.
- Debajo van el enunciado y las opciones A–E.
- El selector de confianza ("Dudo" por defecto, o "Seguro") está junto al botón Confirmar, que queda desactivado hasta elegir una opción.
- El botón **Terminar** cierra la sesión y lleva a los resultados.

**Modo práctica:**
- Al confirmar se marca en verde la clave y en rojo la opción elegida si era incorrecta.
- Aparece la explicación, la perla (si existe) y la fuente.
- El encabezado indica "¡Correcto!" o "Incorrecto · la respuesta es X", y si aplica, el bono de seguridad o el error peligroso.
- El selector de confianza se oculta y el botón cambia a "Siguiente" o "Ver resultados".
- **Hemi reacciona** en la esquina de la explicación: feliz y saltando (`.hop`) al acertar; serio al fallar. Lleva sus accesorios puestos. No aparece en la revisión de resultados.

**Modo simulacro:**
- **Tiempo a gusto.** En Pruébate, al elegir Simulacro aparece "Tiempo (opcional)" con dos casillas, **Horas** (0 a 9) y **Minutos** (0 a 59), enteros y vacías al empezar. Con un tiempo escrito, ese es el tiempo total del examen ("⏱ 3 h para 180 preguntas ≈ 1 min por pregunta"; el "≈ por pregunta" nunca baja de 1 s). Si se pide más preguntas de las que hay, el tiempo elegido no se reparte: se usa tal cual. La línea de tiempo va justo debajo de las casillas. Si una casilla no vale, esa línea lo dice mientras no se corrija ("⚠ Las horas van de 0 a 9" o "⚠ Los minutos van de 0 a 59", con la casilla marcada como no válida para lectores de pantalla), y se ve como error: la casilla con borde rojo y la línea en rojo (`--bad` sobre `--badbg`); "Empezar" no arranca, pone el foco en ella y repite el aviso. En Práctica las casillas no se ven. Si hoy toca la misión de simulacro (Especialista) y aún no está cumplida, el examen tiene 40+ preguntas y el tiempo elegido pasa de 70 s por pregunta, la línea agrega "No cuenta para la misión de simulacro: elige 46 min o menos" (el tope de esa cantidad en minutos enteros, que es lo que aceptan las casillas: 45 preguntas → 52 min; ver la sección 3.8). Se puede empezar igual: al empezar, un aviso lo repite ("Este simulacro no cuenta para la misión: pasa de 70 s por pregunta"). Ese aviso también sale con los botones de Memoria, que pueden armar otra cantidad que la línea de tiempo.
- **Sin tiempo elegido** (vacías o 0 y 0): tiempo total = `SIM_SEGUNDOS` (**70 s por pregunta**, en `js/reglas.js`) × las preguntas que tendrá el examen; la pantalla lo dice ("⏱ Si no eliges tiempo: 70 s por pregunta → 45 preguntas = 52 min 30 s") y cuenta las que de verdad tendrá. (Hasta el 4 de diciembre de 2026 eran 72 s.)
- Cuenta regresiva visible, con horas cuando pasa de 60 minutos (45 preguntas = 52:30; 3 h = 3:00:00). Al llegar a 0 se termina solo. El tiempo elegido no cambia la XP ni las monedas.
- En **Mis bancos**, un simulacro con tiempo elegido lo guarda (`segundos`) y lo muestra ("Simulacro · 45 min · nota 14 · …"); "Repetir banco" usa el mismo tiempo. Los bancos sin `segundos` usan 70 s × las preguntas que siguen en el banco, igual que el reloj al repetir. Si alguna pregunta se borró del banco, lo dice: "3 preguntas (1 ya no está en el banco)".
- No hay explicación inmediata: al responder pasa a la siguiente.
- Las recompensas se calculan igual en cada respuesta.

**Modo repaso:** se entra desde `#repaso` y usa la misma pantalla que práctica. (El modo `cuaderno` también; ver la sección 3.14.)

**Sesión a medias.** Si se intenta empezar un repaso o un repaso del cuaderno mientras hay un banqueo sin terminar, aparece un aviso dentro de la página: "Tienes un banqueo a medias (n de N respondidas)…", con "Cerrarlo y empezar" o "Volver a mi banqueo". Lo ya respondido queda guardado.

**Atajos de teclado** (solo con una pregunta en pantalla y sin foco en un campo de texto):
- A–E o 1–5: elegir opción.
- S: alternar Seguro/Dudo.
- Enter: confirmar o pasar a la siguiente.

**Resultados:**
- Muestra a Hemi reaccionando a la nota (o celebrando si subió de nivel; con animación y, en la evolución a Especialista, birrete), "X/N correctas · %", la **nota /20** (y cuántas quedaron sin responder), la XP y las monedas ganadas ("incluye +N por logros" si corresponde), el desglose ("Aciertos y errores: +X XP · Bonus por nota: +Y XP y Z monedas", con el motivo si no hubo bonus) y cuántas preguntas pasan al repaso.
- Debajo hay una revisión pregunta por pregunta en elementos plegables, con la respuesta propia, la correcta y la explicación completa. En simulacro, las falladas aparecen abiertas.
- Botones: "Nuevo banqueo" y "Ver misiones".
- Los resultados se cierran al ir a otra vista: al volver a `#banquear` aparece "Pruébate".

### 3.7 Repaso espaciado (vista `#repaso`)

- Una pregunta fallada fuera del repaso se agrega con `box: 0`, vence **mañana** y lleva `danger` si se marcó "Seguro". Si ya estaba en seguimiento, vuelve a `box: 0` y a mañana, **conservando** la marca `danger` que tuviera. Así lo que fallas hoy nunca entra a la lista de hoy (para practicarlas el mismo día está "Falladas alguna vez" en Pruébate).
- **Lista de repaso del día (`repasoHoy`).** Se arma una sola vez, en el primer `ensureDaily()` del día:
  - Entran las preguntas con `due <= hoy` que siguen en el banco, como máximo `REPASO_TOPE` (30).
  - Si hay más, se eligen por prioridad y las demás pasan a `due = mañana`, sin contar como atrasadas.
  - **Prioridad:** primero los errores peligrosos; luego el puntaje `2 × veces fallada + preguntas parecidas falladas + dificultad` (parecidas: misma especialidad y mismo `tema`; dificultad: Fácil 0, Media 1, Difícil 2, Muy difícil 3). Desempates: la más atrasada y luego el id.
  - `atrasado` es verdadero si alguna de las elegidas vencía antes de hoy. El primer día con esta versión (sin `repasoHoy` guardado) es falso: día de gracia.
  - Responder una pregunta de la lista en el repaso la agrega a `hechas`, aciertes o falles. Las pendientes son las de `ids` que no están en `hechas`.
  - Al sincronizar, con la misma fecha queda la lista local y se unen las `hechas`; con otra fecha, gana la más reciente.
  - **Con dos dispositivos** (la lista puede armarse antes de que llegue la nube): sale de la lista lo que otro dispositivo ya repasó (su `due` pasó a otro día), y se agrega durante el día lo que llegue con `due <= hoy` hasta completar el tope (lo demás pasa a mañana, sin cambiar `atrasado`). Hemi se indigna solo si queda pendiente alguna que vencía antes de hoy.
- **Al responder en modo repaso:**
  - Suma 1 a `daily.rev` (y a `daily.revOk` si acierta), que cuentan para la misión de repaso.
  - Si acierta: `box++` (aciertos seguidos en el repaso). Si `box` supera la cantidad de intervalos de `REPASO_DIAS` (`[1, 3, 7, 15]`, en `js/reglas.js`), sale del repaso; si no, `due = hoy + REPASO_DIAS[box - 1]` y se quita `danger`. Es decir: vuelve a los **1, 3, 7 y 15 días** y sale al **5.º acierto seguido**.
  - Si falla: `box = 0`, vence mañana y `danger` se mantiene (o se activa si marcó "Seguro").
- Acertar una pregunta en seguimiento desde práctica o simulacro **no** cambia su estado de repaso.
- **Alarma de repaso (bloqueo).** Mientras la lista de hoy tenga pendientes, todas las vistas salvo **Repaso** y **Ajustes** se pintan con el cartel "Hora de repasar" encima (`js/vistas/alarma.js`, llamado desde `route()`). También queda libre **Banquear** mientras haya una sesión en curso o sus resultados (una empezada antes de la medianoche se termina). El Cuaderno de errores queda bloqueado.
  - El cartel es un `<dialog>` modal con `role="alertdialog"`, estilo de ventana clásica de escritorio y letra Pixelify Sans: título "Hora de repasar", el Hemi pixelado (`img/hemi-pixel.png`), el texto `Click en "A repasar" para continuar.` y un único botón, **"A repasar"**, que lleva a `#repaso`. No tiene X; Escape no lo cierra. Al abrir, el foco va al botón (44 px o más).
  - Ajustes se alcanza desde Repaso, así nadie queda atrapado (cerrar sesión o borrar la cuenta). Con repaso pendiente, "Abrir mi cuaderno" y "Repasar cuaderno" (en Repaso) quedan desactivados, con el motivo debajo: "Termina tu repaso de hoy para abrir o repasar el cuaderno." (antes "Abrir mi cuaderno" llevaba al cartel).
  - Si el sistema cierra el cartel igual (gesto "Atrás" de Android), vuelve a abrirse.
- La vista muestra tres contadores (pendientes de la lista de hoy, errores peligrosos y total en seguimiento), el botón "Repasar ahora" y la lista de pendientes en orden de prioridad.
- **Modo intenso** (22 de diciembre de 2026): interruptor encima de "Repasar ahora", visible con pendientes. Empieza apagado y se recuerda mientras la app está abierta (no se guarda en `S`). Con él, cada pregunta tiene `INTENSO_SEGUNDOS` (30), con el reloj del simulacro en rojo los últimos 10 s.
  - Al llegar a 0 vale la opción marcada; sin ninguna, cuenta como un error normal (nunca `danger`) y dice "Se acabó el tiempo · la respuesta es X" con la explicación. El reloj espera a "Siguiente" y vuelve a 30.
  - Cambiar de pantalla no lo detiene ni lo reinicia. No aplica a "Repasar cuaderno". No da XP ni monedas extra.
- Al volver a una pregunta ya respondida (práctica o repaso) se ve su respuesta; antes se podía contestar otra vez y contaba doble.
- Debajo del repaso del día va la tarjeta **Cuaderno de errores**: cuántas preguntas hay guardadas (del banco y externas), "Abrir mi cuaderno" (vista `#cuaderno`) y "Repasar cuaderno" (lo guardado más las falladas del banco). Reemplaza a "Agregar pregunta propia" y a "Copiar para enviar a Claude" de la v1. Hasta el 21 de diciembre de 2026 estaba en Ajustes. Ver la sección 3.14.

### 3.8 Misiones, racha de días y racha semanal

Las misiones crecen con la etapa (valores de Jorge, 9 de diciembre de 2026, en `MISIONES` de `js/reglas.js`). La etapa se fija al empezar el día (`daily.etapa`): subir de nivel a media tarde no cambia las de hoy.

| Misión | Cachimbo | Externo | Interno | Residente | Especialista |
|---|---|---|---|---|---|
| Cumple tu meta (mínimo de la etapa, `daily.n`) | 20 · +40 | 40 · +45 | 60 · +50 | 80 · +55 | 100 · +60 |
| Acierta N preguntas (`daily.ok`) | 7 · +30 | 16 · +35 | 27 · +40 | — | — |
| Saca N o más en un examen de 30+ (`daily.nota30`) | — | — | — | 13 · +45 | — |
| Saca N o más en un simulacro de 40+, máx. 70 s por pregunta (`daily.notaSim40`) | — | — | — | — | 15 · +50 |
| Encadena N aciertos seguidos (`daily.run`, solo de hoy) | 5 · +30 | 7 · +35 | 10 · +40 | 12 · +45 | 15 · +50 |
| Banquea N especialidades distintas (`daily.courses`) | 2 · +20 | 3 · +25 | 4 · +30 | 5 · +35 | 5, incluida la más débil · +40 |
| Repasa N pendientes y acierta M (`daily.rev`, `daily.revOk`) | 3 y 0 · +30 | 5 y 3 · +35 | 8 y 5 · +40 | 10 y 7 · +45 | 12 y 10 · +50 |
| Acierta N difíciles o muy difíciles (`daily.hardOk`) | — | — | 5 · +40 | 8 · +45 | 12 · +50 |
| Cofre del día (todas reclamadas) | +60 | +70 | +80 | +90 | +100 |
| **Total del día** | **210 XP** | **245 XP** | **320 XP** | **360 XP** | **400 XP** |

- **Notas:** cuentan la práctica, el simulacro y los bancos repetidos de 30+ preguntas (40+ y solo simulacro para Especialista), sin contar externas. Se guarda la mejor nota exacta del día; se muestra con un decimal sin redondear hacia arriba (12.95 → 12.9).
- **Tope de tiempo del simulacro** (Jorge, 21 de diciembre de 2026): para la misión de Especialista, el simulacro cuenta solo si su tiempo es de `SIM_SEGUNDOS` (70 s) por pregunta o menos: sin tiempo elegido, o con ese tiempo o menos (40 preguntas → hasta 46 min 40 s; con las casillas por minutos, 46 min cuenta y 47 no). Vale igual al repetir un banco con su tiempo guardado (`cuentaParaMisionSim()` en `js/logica.js`). El estudiante puede elegir más tiempo: ese simulacro sigue contando para la nota de 30+ y todo lo demás, solo no para esta misión. La misión lo dice: "Saca 15 o más en un simulacro de 40+ preguntas (máx. 70 s por pregunta)"; mientras no haya uno que cuente, su progreso dice "Aún sin simulacro de 40+ que cuente".
- **Topes:** si el banco tiene menos especialidades o menos difíciles que la meta, la meta baja a lo que hay. En el repaso, N baja a las preguntas de la lista de hoy y M baja en proporción (redondeando hacia arriba). Sin pendientes, la misión dice "Repasa tus pendientes (hoy no tienes)" y se cumple sola.
- **Especialidad más débil** (`daily.debil`, se fija al empezar el día): la de menor % de aciertos entre las que tienen 20+ respondidas y siguen en el banco; empate, por nombre. Si no hay ninguna, la misión pide solo las 5 especialidades.
- Al actualizar desde la versión anterior, las misiones ya reclamadas hoy (m1 a m5) pasan a sus ids nuevos y no se vuelven a pagar.
- Se reclaman con un botón, una vez por día. Dan **XP**, no monedas.
- **Racha de días:** al llegar al **mínimo** del día; si `lastDay` fue ayer, `streak++`, si no, `streak = 1`. La racha mostrada es 0 si `lastDay` no es hoy ni ayer.
- **Racha semanal:** cada día por encima del **máximo** (o con una dosis de sulfato ferroso) suma un día. Cada 7 días seguidos paga **20 monedas** la primera semana y **5 más cada semana seguida, sin tope** (semana 10: 65). Un día por debajo la rompe: ese día siguiente Hemi está enojado. Se calcula al cerrar los días (`cerrarDias()`).

### 3.9 Logros (32, más los rangos II a V de Investigador)

| Logro | Condición | Premio |
|---|---|---|
| Primer latido | Terminar el primer examen | 30 monedas |
| Aprobado | Primera nota de 11 o más (examen de 20+) | 30 monedas |
| SatO₂ 100 % | 20/20 en un examen de 20+ | Corona (exclusiva) |
| Sin hemólisis | 5 exámenes seguidos (de 20+) con 14 o más | Lentes de especialista y 50 monedas |
| Médula activa | 1 000 preguntas | 100 monedas |
| Hematopoyesis | 5 000 preguntas | Medalla de plata |
| Diez mil glóbulos | 10 000 preguntas | Medalla de oro y 200 monedas |
| Banco de sangre | 18 000 preguntas (unos 8 meses) | Medalla de platino, cara de mewing (se pone las dos) y 300 monedas |
| Sideroblasto | Primer día en Modo Hierro (por encima del máximo) | Aura de hierro |
| Oxigenado | 4 semanas seguidas de racha semanal | Bandana de O₂ |
| Eritropoyetina | 30 días seguidos cumpliendo el mínimo | 150 monedas |
| Vida media: 120 días | 120 días seguidos cumpliendo el mínimo | Capa "Hemi veterano" |
| Ferritina (Hierro de reserva) | 240 días seguidos cumpliendo el mínimo (unos 8 meses) | Escudo de ferritina (se lo pone) |
| Célula madre | 300 días seguidos cumpliendo el mínimo (unos 10 meses) | Halo de célula madre |
| Transfusión exitosa | Llevar a Hemi de blanco a rojo normal | 50 monedas |
| Ritmo sinusal | 7 días seguidos cumpliendo el mínimo | 50 monedas |
| Ciclo circadiano | Abrir el cofre de misiones 7 días seguidos | 70 monedas |
| Primera guardia | 100 preguntas en un mismo día (vale el historial) | 60 monedas |
| Policitemia vera | 25 000 preguntas | Pulseras de hierro y 400 monedas |
| RCE | Menos de 10 en un examen de 20+ y 14 o más en el siguiente | 50 monedas |
| Saturación sostenida | 17 o más en 10 exámenes de 20+, no seguidos | 150 monedas |
| Mano de cirujano | 16 o más en un examen de 20+ con todas Difícil o Muy difícil | Bisturí dorado |
| Simulacro de fuego | 14 o más en un simulacro de 100+, con 70 s por pregunta o menos | Diploma enrollado y 200 monedas |
| Interconsulta | 20 respondidas de cada especialidad del banco | 100 monedas |
| Rotación completa | 14 o más en un examen de 20+ de una sola especialidad, en cada una del banco | 250 monedas |
| Hemograma normal | 60 % o más en todas las especialidades con 50+ respondidas (mínimo 4) | 100 monedas |
| Memoria inmunológica | 50 preguntas que salieron del repaso (5 aciertos seguidos cada una) | 80 monedas |
| Hemostasia | Repaso del día en cero tras haber tenido 20 o más pendientes | 60 monedas |
| Ojo clínico | 25 «Seguro» y correctas seguidas | 80 monedas |
| Pasarela del hospital | Algo puesto a la vez en 7 espacios (sin contar Muñecas ni Efecto) | 80 monedas |
| Maduración completa | Llegar a Especialista | 300 monedas |
| Investigador I a V | 25, 55, 85, 115 y 145 preguntas externas completas en el cuaderno | 50, 75, 100, 125 y 150 monedas |

**Los 5 secretos** (25 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-25-logros-secretos-design.md`):

| Secreto | Condición | Premio |
|---|---|---|
| Tetrámero perfecto | 19 o más en un simulacro de 100+ | 2 000 monedas y Corona de hemoglobina |
| Megacariocito | 365 días seguidos cumpliendo el mínimo | 3 000 monedas y Plaqui (acompañante) |
| Jefe de servicio | Nivel 40 | 2 000 monedas, 6.ª etapa, bata y credencial de jefe |
| Médula de oro | 50 000 preguntas | 2 500 monedas y +10 % de XP en cada examen (hacia abajo; no toca monedas ni misiones) |
| Leyenda de la hemoglobina | Los otros 4 | 5 000 monedas y Modo Leyenda |

En Progreso van al final, con candado, «???» y una pista, hasta completar los 32 normales (de Investigador, solo el rango I). Entonces se revelan juntos (`S.marcas` guarda `secretos`, para que no se vuelvan a esconder). Lo cumplido antes queda anotado en `S.marcas` y se gana al revelarse, aunque la racha se corte. Hasta la revelación, ni la tienda ni el Inicio los nombran; la guía «?» no los nombra nunca. La 6.ª etapa usa la meta y las misiones de Especialista y solo llega con el logro. El Modo Leyenda (contorno dorado, burbujas con brillo y el título «Leyenda» en Inicio y en la cuenta) se apaga en Ajustes (`S.leyendaActiva`, que solo se guarda al usar el interruptor) y no sale en las tarjetas de la tienda, las miniaturas del Armario ni los mini Hemis de la barra. De sus 4 accesorios (rareza Secreto) ya están dibujadas la corona y Plaqui; la bata y la credencial de jefe esperan la ilustración de Jorge. Hoy nadie puede revelarlos: Interconsulta y Rotación necesitan especialidades con 20 preguntas reales.

**Los 17 del 24 de diciembre de 2026** (diseño en `docs/superpowers/specs/2026-12-24-logros-normales-design.md`). Un logro sin `f()` se gana cuando su `progreso()` llega a la meta (`cumplido`). «Examen de 20+» en ellos es práctica o simulacro. «Especialidad del banco» es la que tiene 20 o más preguntas reales (sin `ejemplo`); si no hay ninguna, Interconsulta y Rotación no se pueden ganar y la tarjeta lo dice. Progreso muestra una barra con lo que va en los logros que se cuentan, e Investigador en una sola tarjeta. Los tres accesorios que dan (Pulseras de hierro, Bisturí dorado y Diploma enrollado) ya tienen la ilustración de Jorge (sección 3.10). Uno que aún no la tenga sale «Todavía en el taller», quien gana el logro ya los tiene y se destapan al llegar el dibujo. Más de 3 logros de golpe salen en un solo aviso.

Se revisan después de cada respuesta, examen, cierre de día y cambio de salud. Los logros de la v1 (l1…l8) se descartan al migrar. Banco de sangre, Ferritina (Hierro de reserva) y Célula madre se sumaron el 19 de diciembre de 2026 para que haya metas después de los 6 meses; una vez ganados se quedan aunque la racha se corte (diseño en `docs/superpowers/specs/2026-12-19-logros-de-largo-aliento-design.md`). También se revisan al abrir la app: una partida vieja que ya cumple un logro lo gana aunque ese día ya estuviera cerrado.

**Banco de sangre se celebra con video** (20 de diciembre de 2026; `js/vistas/celebracion.js`). En vez del aviso chico, al instante sale una ventana encima de todo, como una pausa de la app: el video vertical 9:16 de Jorge (`video/banco-sangre.mp4`, 4 s, con sonido) con «Saltar». Si el navegador no deja empezar con sonido, sigue sin sonido y ofrece «Activar sonido». Al terminar, con «Saltar» o con Esc (y el gesto «Atrás» de Android) pasa al cierre: la foto fija, «¡Logro: Banco de sangre!», el premio, «Hemi ya los lleva puestos.» y «Continuar», que devuelve el foco a donde estaba. Con `prefers-reduced-motion` o si el video no carga, va directo al cierre. Mientras está abierta, el reloj del simulacro no corre, el teclado del banqueo no responde y el cartel «Hora de repasar» espera. El video no se descarga hasta ganar el logro. Es el único logro que pone sus premios (`equipa: true`); los demás solo los dan. Una partida vieja que ya tenía el logro recibe la cara sin ponérsela.

**Ferritina se celebra con 4 escenas** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-escudo-ferritina-design.md`). La misma ventana, con las ilustraciones de Jorge en lugar de video (`img/logros/escudo-ferritina-1..4.webp`): Hemi en guardia, adelanta el escudo, bloquea el ataque y celebra. Duran 6 s, sin sonido, con «Saltar»; el cierre es la última escena. Con movimiento reducido, o si una no carga, va directo al cierre. Si se ganan varios de estos logros a la vez, sale una ventana y luego la otra.

**Célula madre también** (22 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-22-halo-celula-madre-design.md`), con `img/logros/celula-madre-1..4.webp` en el orden que eligió Jorge: se asombra, señala el halo, llora de alegría y celebra. Pone el halo (`equipa: true`) en lugar del aura si la llevaba.

### 3.10 Tienda (vista `#tienda`)

**Mis premios** (premios reales que define Jorge):
- Cada premio muestra nombre, costo y los botones Canjear y Quitar.
- El formulario "Nuevo premio" pide nombre (obligatorio; si solo tiene espacios avisa "Escribe un nombre para el premio") y costo (entero ≥ 1, por defecto 200).
- Al canjear aparece un cuadro de confirmación dentro de la página ("¿Canjear '…' por N monedas?" con "Sí, canjear" y "Cancelar"). Al confirmar se descuentan las monedas, se registra en `canjes` y aparece el aviso "¡Disfruta: …!".
- Historial: últimos 10 canjes.
- Premios de ejemplo por defecto: "Un episodio de mi serie" (150) y "Mi postre favorito" (300).

**Catálogo de Jorge** (Excel «Tienda de Hemi · catálogo y precios», que conserva Jorge; convertido a `js/catalogo.js`): 78 accesorios (la «Barba de residente» del Excel se quitó el 22 de diciembre de 2026 a pedido de Jorge), más 4 premios de los logros largos y 3 de los logros del 24 de diciembre (85 en total), con espacio, rareza (Básico, Común, Raro, Épico, Exclusivo), precio, días estimados para comprarlos (casual, regular, intenso), cómo se obtienen, etapa en que se abren (`etapa`, de 0 = Cachimbo a 4 = Especialista; reemplazó a la "fase" del Excel), texto de la tienda y qué hacen en Hemi.
- **Con precio: 65, todos en la tienda desde el primer día.** Por etapa: Cachimbo 14, Externo 17, Interno 8, Residente 17 y Especialista 9. Los 65 tienen dibujo desde el 26 de diciembre de 2026 (entre ellos la melena al viento, en Interno, y el afro de bolsillos, en Residente). Uno nuevo sin dibujo saldría como "Todavía en el taller · Llega pronto", sin grietas, en cualquier nivel.
- **Exclusivos: 20.** Por logros: corona SatO₂ 100 %, lentes de especialista, bandana de O₂ (cuello), medallas de plata, oro y platino, cara de mewing (cara; se quita como cualquier accesorio y Hemi vuelve a su cara con la medalla), aura de hierro (efecto), capa «Hemi veterano» (cuerpo), escudo de ferritina (mano), halo de célula madre (efecto: sección 3.3), pulseras de hierro (muñecas), bisturí dorado y diploma enrollado (mano). Por etapas, gratis: fotocheck, libreta, bata de interno, estetoscopio de residente, bata larga y birrete. Hasta ganarlos se ven cerrados, como los de abajo.
- **Tienda por etapas** (15 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-13-tienda-por-etapas-design.md`). Lo que aún no te toca sale como un disco de tejido (`img/grietas/`) con un "?" de vidrio que flota, sin nombre ni precio, y tres líneas: "Se abre en / Interno · nivel 20 / Faltan 3 niveles" (las prendas: "Llega gratis en"; los premios de logro: "Se gana con el logro / «Oxigenado» / Vas 2 de 4 semanas"). Un lector de pantalla oye antes "Accesorio bloqueado.".
  - **Se agrieta de a pocos**, en 4 fases, a medida que te acercas (`GRIETAS` en `js/reglas.js`; niveles en que aparece cada fase: Externo 1-3-5-7, Interno 8-12-16-19, Residente 20-23-25-27, Especialista 28-31-33-35; empieza en la etapa anterior y llega a la fase 4 un nivel antes de abrirse). Los premios de logro se agrietan con tu avance real en el logro (20, 40, 60 y 80 %); si la racha se corta, las grietas se cierran.
  - **Una sola regla:** `bloqueo(a)` en `js/logica.js` dice si está abierto o, si no, por qué y en qué fase. Lo que ya es tuyo nunca se bloquea. `comprarAccesorio(id)` se niega (sin tocar monedas, comprados ni puestos) si está cerrado, si ya es tuyo (un doble toque no cobra dos veces) o si no alcanzan las monedas.
  - **El despegue:** la primera vez que ves en pantalla algo recién abierto, la pared tiembla, el "?" se va y el tejido se despega desde el centro (6 cuadros de Jorge, `despegue-1…6.webp`, unos 1,3 s, una sola vez); Hemi con el accesorio aparece cuando empieza. Queda anotado en `abiertos`. Lo de Cachimbo nunca fue "?" y sale abierto. Si una imagen no carga, a los 2 s la tarjeta se abre igual. Con `prefers-reduced-motion` no flota ni se despega: sale abierta y se anota igual.
  - **Al evolucionar,** el aviso y Resultados suman "Se abrió 1 accesorio en la tienda." o "Se abrieron N accesorios en la tienda.".
  - **Orden:** por etapa y, dentro de la etapa, por precio (en cada espacio y en los exclusivos).
- **Pulseras de hierro** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-pulseras-hierro-design.md`): dos, con las piezas de la ilustración de Jorge, sobre el puño de cada guante (capa `muneca`). Brillan suave siempre y la «Fe» queda derecha aunque la mano gire. En la tienda, y al abrir la app (sección 3.3) con las manos libres, hace el gesto de poder (5 s): las mira sorprendido, junta fuerza, suelta una onda dorada y plateada con moléculas de hierro y termina con un puño en la cintura y otro en el pecho.
- **Bisturí dorado** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-bisturi-dorado-design.md`): la ilustración de Jorge, en la mano izquierda. Lo mira, lo gira dos vueltas entre los dedos y lo levanta con un brillo y tres destellos (4,4 s): en la tienda sin parar, al abrir la app y, una vez, al acertar una Difícil o Muy difícil (en el simulacro no, que no avisa si acertó). Con el escudo o el termómetro pasa a la derecha y no lo gira.
- **Diploma enrollado** (24 de diciembre de 2026; diseño en `docs/superpowers/specs/2026-12-24-diploma-enrollado-design.md`): las ilustraciones de Jorge, en la mano izquierda. Lo mira, lo levanta, se suelta la cinta, el papel se abre hacia abajo, cae el sello dorado con destellos y lo vuelve a enrollar (5,6 s): en la tienda sin parar, al abrir la app y, una vez, en los resultados con 14 o más. En los resultados, con el terno y 17 o más sale solo el gesto del terno, sin el diploma; con las botas de jebe y 40 preguntas o más, el charco. Con el escudo o el termómetro pasa a la derecha y no lo abre.
- **Espacios:** cabeza, ojos, cara, cuello, cuerpo, pies, mano, muñecas (se llevan junto con lo de la mano) y efecto; uno por espacio (`alternarAccesorio`).
- **La tienda** muestra filtros por espacio y, en cada tarjeta, a Hemi con el accesorio dentro de una vitrina redonda con el color de la rareza, la rareza, el texto, el precio, "≈ N días de banqueo" (ritmo regular) y "Qué hace". El estetoscopio arcoíris permite elegir el color (rosado, morado, turquesa o neón).
- **Pose y animación por accesorio** (`POSE_TIENDA` en `js/mascota.js`, los 45 dibujados): en su tarjeta Hemi luce cada accesorio con una cara, una pose de brazos y piernas y una animación propias (por ejemplo, señala el pelito, se acomoda la gorra, sorbe el café de guardia, ausculta con el estetoscopio, vuela con la capa, levanta la pesa o hace magia con el sombrero). Con la melena se pasa la mano por el pelo y guiña; con el afro mete el puño en el pelo y saca, por turnos, un lapicero, un caramelo o una ficha de repaso (quieto con `prefers-reduced-motion`: la mano abajo con el lapicero). Las manos que tocan el gorro o los lentes se dibujan por delante. Para no cargar el celular, solo se animan las tarjetas que están en pantalla (`IntersectionObserver` en `js/vistas/tienda.js`).
- **Comportamientos ya implementados** (variantes según el estado):
  - el pelito se pone de punta al celebrar (17+) y se marchita si Hemi está pálido o blanco;
  - el copete deja caer un mechón cuando Hemi está cansado;
  - la gorra «Turno Mañana» tiene el sol brillando de 5 a 9 a. m.;
  - el sombrero del mago saca un «20» al celebrar;
  - las zapatillas de racha cambian de color según los días de racha (1 a 7);
  - el desfibrilador de rachas reanima a Hemi (feliz) al volver tras 2 o más días;
  - el estetoscopio arcoíris tiene color a elegir.
- **Pendientes para una fase posterior** (están descritos en "Qué hace"): sonidos (cornetita, coro, sirena, latido), efectos propios del accesorio (confeti, destellos, giros, gotas, burbujas que se mueven) y comportamientos durante el examen (ajustarse el gorro, rulos que crecen, lentes que se empañan, etc.).
- **Migración:** los accesorios provisionales pasan a su equivalente (lentes → lentes de ratón de biblioteca, mascarilla → mascarilla de turno, gorro → gorro de quirófano «Primer día»); la medalla al mérito, que no está en el catálogo, se devuelve (200 monedas).

**Botiquín (consumibles):**
- **Certificado de guardia** (68 monedas, según el catálogo): se usa en el día; ese día no cuenta como día bajo para la salud. Máximo 2 en 7 días.
- **Sulfato ferroso** (128 monedas por pastilla, como en el Excel): se toma una pastilla al día durante 3 días seguidos, así que el tratamiento completo son 3 pastillas (384 monedas). Al tercer día Hemi vuelve a su color normal (alta: los días bajos anteriores dejan de contar). Cada día que tomas una, la racha semanal queda a salvo. Si un día no la tomas, el tratamiento vuelve a empezar.
- **Regalo de bienvenida:** cada usuario empieza con **5 pastillas de sulfato ferroso** en el botiquín (aviso al abrir la app por primera vez). Se entrega una sola vez por usuario: también a quien ya usaba la app antes de este cambio, pero no se repite al reiniciar el progreso. Las siguientes se compran en la Tienda (`REGALO_BIENVENIDA` en `js/reglas.js`).
- Los consumibles que tienes se usan desde Inicio (tarjeta "Meta de hoy") o desde la Tienda.

**Armario** (vista `#armario`, `js/vistas/armario.js`; 24 de diciembre de 2026). Hemi en su vestidor y, por zona, los accesorios que ya son suyos: un toque se lo pone y otro se lo quita (`alternarAccesorio`, uno por zona, como en la Tienda), con un giro y brillos. Sin accesorios, manda a la Tienda. Las imágenes son de Jorge (`img/armario/`).
- **Se llega** con la percha del cuarto, con clic derecho sobre Hemi o manteniéndolo presionado medio segundo.
- **El viaje** (unos 9 s): aparece el casillero con su nombre, Hemi camina hasta él, entra y se despide; el casillero brilla y desaparece, Hemi vuela por un vaso sanguíneo y sale por el casillero del vestidor. Un toque, Escape o cambiar de pantalla lo salta; con movimiento reducido va directo. El cartel "Hora de repasar" espera a que llegue.

### 3.11 Progreso (vista `#progreso`)

- Ocho tarjetas: respondidas, % de aciertos totales, mejor racha de aciertos, días de racha, exámenes terminados, mejor nota (20+ preguntas), preguntas distintas en la memoria y premios canjeados.
- **Aciertos por curso:** barras horizontales ordenadas por número de respuestas. Verde si es ≥70 %, dorado si es ≥50 % y rojo si es menos. Si no hay datos, muestra un mensaje.
- **Logros:** los 15, con estrella si está obtenido y su premio si falta.

### 3.12 Ajustes (vista `#ajustes`)

- **Tu cuenta** (solo con la nube configurada): nombre de usuario y correo, estado de la sincronización ("✓ Sincronizado hace…", "Sin conexión: …", "Hay cambios por subir…"), "Sincronizar ahora", "Cerrar sesión" (si hay progreso sin subir avisa antes de perderlo) y "Borrar mi cuenta" con segunda confirmación. Ver la sección 3.15.
- **Nombre de la mascota.**
- **Copia de seguridad:** caja de solo lectura con el JSON del estado y botón Copiar (`navigator.clipboard`; si falla, avisa "Selecciona y copia manualmente"). Para restaurar se pega el texto; es válido solo si es un objeto con `xp`. Si no, avisa "Ese texto no es una copia válida".
- **Zona peligrosa:** "Borrar todo mi progreso" pide una segunda confirmación dentro de la página. Reinicia el estado pero **conserva el cuaderno de errores**.

### 3.13 Avisos (toasts)

Aparecen arriba a la derecha (`aria-live="polite"`) y desaparecen a los 3.2 s. Se usan para subida de nivel, evolución, logros, bonos, racha, canjes, guardado y errores de validación.

### 3.14 Cuaderno de errores (vista `#cuaderno`, desde Repaso)

Espacio **personal** de cada estudiante, distinto de lo que hace el moderador: el estudiante **no** agrega preguntas a la app. Guarda preguntas que quiere recordar, con **su propia explicación** además de la explicación de la app. Diseño definido por Jorge el 24 de noviembre de 2026. Se entra desde la tarjeta de Repaso; dentro del cuaderno, "← Repaso" vuelve y la pestaña Repaso queda marcada.

**Agregar desde los resultados.** Al terminar un banqueo (práctica, simulacro, repaso o cuaderno), cada pregunta de la revisión, **acertada o fallada**, tiene el botón **"¿Agregar al cuaderno de errores?"**:
1. Al pulsarlo, la pregunta se guarda **de inmediato** con sus opciones, la clave, la explicación de la app, la respuesta que dio el estudiante y si acertó.
2. Aparece **"¿Quieres añadir alguna premisa extra a la explicación?"**:
   - **"Sí, editarla"** abre un cuadro con la explicación de la app ya escrita, para **agregar, quitar o reescribir** a gusto. "Guardar en mi cuaderno" la guarda como explicación personal.
   - **"No, dejar la explicación de la app"**: queda guardada con la explicación de la app.
3. Si la pregunta ya estaba en el cuaderno, se muestra "✓ En tu cuaderno de errores" y el botón "Editar mi explicación" (o "Añadir premisa extra").
- Si la explicación personal queda igual a la de la app (o vacía, o se cancela), se usa la de la app; no se duplica.
- **La explicación de la app nunca se pierde**: se muestran "Tu explicación" y "Explicación de la app" por separado. Si el moderador corrige la explicación oficial, el cuaderno muestra la versión al día. Si la pregunta se borra del banco, se usa la copia guardada.
- Cuando una pregunta del cuaderno aparece en cualquier banqueo, la explicación del estudiante se muestra junto a la de la app.

**Preguntas externas.** En el cuaderno, "Anotar una pregunta externa" (de un simulacro, otro banco o un examen pasado) pide curso (obligatorio), tema, dificultad (por defecto Media), enunciado (obligatorio), opciones A–D (obligatorias) y E (opcional), la respuesta correcta (debe tener texto), la fuente y la explicación del estudiante (opcional). **Solo las ve ese estudiante**: nunca entran al banco oficial.

**La vista del cuaderno.**
- Contadores: guardadas, del banco y externas.
- Filtro por curso, búsqueda sin tildes (en el enunciado, las opciones, el tema y la explicación personal) y "Ver archivadas". Lo más reciente va primero.
- Cada entrada, plegable, muestra el enunciado, las opciones (la correcta en verde y la que respondió mal en rojo), "Respondiste X (correcta/incorrecta)", la fecha, la fuente, las dos explicaciones y la perla. Botones: "Editar mi explicación", "Ya lo domino" o "Volver a repasar" (archivar), y "Quitar" (con confirmación).

**Repasar el cuaderno.** "Repasar cuaderno" (en Repaso y en el cuaderno) arma una sesión en modo `cuaderno` con lo guardado (sin las archivadas) y, si está marcada la casilla (lo está por defecto), **las preguntas del banco que el estudiante falló alguna vez** y no están en su cuaderno. Respeta el filtro de curso.
- Las preguntas del banco se responden como en práctica: dan monedas y XP y, si se fallan, van al repaso espaciado.
- Las **externas no dan monedas ni XP** (salvo las del logro Investigador, sección 3.9), no cuentan en las estadísticas ni en las misiones, y no van al repaso espaciado. Así se evita ganar monedas con preguntas inventadas.

**Datos** (`S.cuaderno`, ver `js/cuaderno.js`): `{ id, origen: 'banco'|'externa', qid?, pregunta (copia), nota, miRespuesta?, acerto?, fecha, archivada }`. Se incluye en la copia de seguridad y se conserva al borrar el progreso. A partir de la fase 5 se guardará en la cuenta del estudiante y se sincronizará entre sus dispositivos.

---

### 3.15 Cuentas y sincronización (fase 5)

**Proveedor:** Supabase (confirmado al empezar la fase 5). La app habla con su API HTTP directamente con `fetch` (`js/nube.js`), sin librería ni CDN, así que sigue funcionando por `file://`. La configuración está en `js/config.js`; si está vacía, la app queda en **modo local** (como hasta la fase 4) y las pruebas de siempre corren así. La guía para crear el proyecto está en `supabase/LEEME.md`.

**Cuentas:**
- Con la nube configurada, sin sesión solo se ve la pantalla de cuenta (sin navegación ni monedas).
- **Crear cuenta:** nombre de usuario (2 a 30 caracteres), correo, contraseña (mínimo 8, escrita dos veces) y aceptar el **aviso de privacidad** (Ley 29733; el correo de contacto del responsable está por confirmar). Si Supabase pide confirmar el correo, la app avisa "Revisa tu correo"; el enlace del correo vuelve a la app con la sesión iniciada.
- **Entrar** con correo y contraseña. Se entra con el correo (no con el nombre de usuario) para no exponer a quién pertenece cada correo.
- **Recuperar contraseña:** envía un enlace; al abrirlo, la app pide la contraseña nueva dos veces y el formulario sigue ahí hasta guardarla, aunque mientras tanto llegue el progreso de la nube. Un enlace vencido o usado se explica.
- La sesión se renueva sola; si ya no sirve (por ejemplo, se cerró en otro lado), la app vuelve a pedir entrar.
- Los errores de Supabase se muestran en español (contraseña incorrecta, correo sin confirmar, cuenta ya existente, demasiados intentos, sin conexión…).

**Datos en la nube** (`supabase/esquema.sql`): tabla `progreso` con una fila por usuario `{ user_id, datos (todo el estado de la sección 3.2), rev, actualizado }`. Reglas (RLS): cada persona solo puede leer, crear y cambiar su propia fila; los visitantes sin sesión no pueden usar la tabla. Tope de 2 MB por fila. La función `borrar_mi_cuenta()` borra a quien la llama y, en cascada, su progreso. Las preguntas siguen en `preguntas.js` (las edita solo el moderador).

**Sincronización:**
- El progreso se guarda primero en el dispositivo; la app funciona sin conexión.
- Después de cada cambio (1,5 s después), al abrir la app, al volver a ella, al volver la conexión y cada 30 s si quedó algo pendiente, se sincroniza.
- Cada subida dice "cambia la fila solo si sigue en la revisión `rev` que conozco". Si otro dispositivo subió algo antes, se **combinan** los dos con `fusionar(base, local, remoto)` (`js/fusion.js`), donde la base es la última versión sincronizada que el dispositivo recuerda:
  - contadores (XP, monedas, preguntas, aciertos, botiquín…): se suman los avances de los dos;
  - premios únicos (las monedas de un logro, el pago de una semana de racha, el XP de una misión): cada pago queda anotado en `pagos`; si los dos dispositivos pagaron el mismo antes de sincronizar, se cobra una sola vez;
  - racha semanal: cada dispositivo cierra los días al abrir, antes de sincronizar. Si uno cerró días sin las preguntas que respondió el otro, la racha vuelve a la última que ambos conocían y esos días se cierran de nuevo con la historia combinada (una semana ya cobrada no se paga otra vez);
  - respuestas, repaso, cursos y días: pregunta por pregunta y día por día (en el repaso queda la fecha más próxima y la marca de "peligroso");
  - accesorios, logros, cuaderno, bancos, premios y canjes: se unen, respetando lo que cada lado quitó;
  - el día de hoy (misiones): se suman los avances si es el mismo día;
  - lo demás (accesorios puestos, nombre, racha de hoy…): queda lo del dispositivo que sincroniza.
- Si llegan cambios de otro dispositivo, la vista se vuelve a dibujar, salvo en medio de una pregunta.

**Primer inicio de sesión en un dispositivo:**
- Si la cuenta es nueva en la nube, se sube lo que hay en el dispositivo: el progreso de antes de tener cuenta pasa a la cuenta. Una cuenta nueva sin progreso recibe el regalo de bienvenida y lo avisa.
- Si la cuenta ya tenía progreso y el dispositivo tenía progreso de antes de las cuentas, se suman (sin repetir el regalo de bienvenida).
- **Cerrar sesión** borra el progreso del dispositivo (queda en la nube), así otra persona que use el mismo equipo no lo ve.

## 4. Arquitectura y estructura de carpetas

**Estructura actual (desde la fase 2):**

```
app-banqueo/
├── index.html            ← solo la estructura HTML y la lista de scripts, en orden
├── css/estilos.css       ← todos los estilos (empieza con la dirección de diseño: VOICE / IDEA / …)
├── js/
│   ├── utilidades.js     ← $, esc, fechas (today, addDays, fmt), shuffle, LET, clock, toast, nuevoId
│   ├── catalogo.js       ← CATALOGO: 78 accesorios del Excel de Jorge y los 4 de los logros largos (datos)
│   ├── reglas.js         ← curva de niveles, STAGES, META, XP y bonus de examen, racha semanal, EXCLUSIVOS, GRIETAS (fases del "?" de la tienda), CONSUMIBLES, MIS, LOG
│   ├── config.js         ← NUBE_CONFIG: dirección y clave pública de Supabase (vacío = modo local)
│   ├── estado.js         ← KEY, def(), cargarEstado() + migrar(), guardarLocal(), save(), progresoNuevo(), allQ(), Q
│   ├── fusion.js         ← fusionar(base, local, remoto): combina el progreso de dos dispositivos
│   ├── logica.js         ← ensureDaily, cerrarDias, salud, animo, hemiAhora, gain, checkLog, bloqueo y comprarAccesorio (tienda por etapas), consumibles, record, resultadoExamen, cerrarExamen
│   ├── nube.js           ← Nube: cuentas (registro, entrar, recuperar, salir, borrar) y sincronización con Supabase
│   ├── mascota.js        ← hemi({ etapa, salud, animo, equip, extra, ctx, cls }): Hemi en SVG por capas
│   ├── movimiento.js     ← partituras: el movimiento fluido de Hemi
│   ├── fondos.js         ← FONDOS: el fondo vivo del cuarto, por etapa
│   ├── paseo.js          ← la caminata de Hemi por su cuarto, y la cámara del fondo
│   ├── cuaderno.js       ← datos del Cuaderno de errores: agregar, nota personal, archivar, quitar, lista de repaso
│   ├── vistas/
│   │   ├── inicio.js     ← vInicio
│   │   ├── ayuda.js      ← abrirAyuda: la guía "¿Cómo funciona Banqueo JorG?" (botón "?" de Inicio)
│   │   ├── banquear.js   ← vBanquear, startQuiz, renderQuiz, pick, setConf, doConfirm, fbHtml, next, finishQuiz, renderResults
│   │   ├── repaso.js     ← vRepaso (incluye la tarjeta del cuaderno)
│   │   ├── tienda.js     ← vTienda
│   │   ├── armario.js    ← vArmario y el viaje por el casillero
│   │   ├── progreso.js   ← vProgreso
│   │   ├── ajustes.js    ← vAjustes
│   │   ├── cuaderno.js   ← vCuaderno (#cuaderno): lista, filtros, edición y preguntas externas
│   │   └── cuenta.js     ← vCuenta: entrar, crear cuenta, recuperar y nueva contraseña; aviso de privacidad
│   └── app.js            ← IC, TABS, renderNav, header, route, VIEWS (y PESTANA_DE), hashchange, atajos de teclado y arranque
├── preguntas.js          ← banco: window.PREGUNTAS = [...], con plantilla al inicio
├── docs/hemi/            ← imágenes de referencia de Hemi enviadas por Jorge (no las carga la app)
├── supabase/
│   ├── esquema.sql       ← tabla "progreso", reglas por usuario (RLS) y "borrar mi cuenta"
│   └── LEEME.md          ← pasos para crear el proyecto de Supabase y conectar la app
├── SPEC.md               ← este documento
├── README.md             ← cómo abrir, clonar, agregar preguntas y correr las pruebas
├── wrangler.jsonc        ← publicación en Cloudflare: copia a dist/ solo lo que usa la app y sube eso
├── package.json          ← scripts de desarrollo (dev, test, capturas, validar, formato); la app no tiene dependencias
├── playwright.config.js  ← proyectos de prueba: http, file y capturas
├── .prettierrc.json      ← formato del código (`npm run formato`)
├── scripts/
│   ├── servidor.js       ← servidor local sin dependencias (`npm run dev`, puerto 8080)
│   └── validar.js        ← validador del banco de preguntas (`npm run validar`)
├── tests/
│   ├── ayudantes.js      ← abrir la app con estado, fecha y banco dados; responder; vigilar la consola
│   ├── banco-prueba.js   ← 12 preguntas solo para pruebas (3 cursos × 4, 4 por dificultad)
│   ├── nube-falsa.js     ← Supabase falso (mismas rutas HTTP y reglas) para probar cuentas y sincronización
│   ├── *.spec.js         ← navegacion, banqueo, reglas (motor de progreso), repaso, tienda, ajustes, cuaderno, cuentas, banco-real, validar
│   └── capturas.spec.js  ← capturas para revisar a ojo (salen en tests/capturas/, no se suben)
├── .gitattributes        ← fuerza saltos de línea LF (también en Windows)
├── .editorconfig         ← UTF-8, LF, 2 espacios
└── .gitignore
```

**Cómo funciona:**
- Se usan `<script src>` **clásicos, no módulos ES**: los módulos (`import`/`export`) no cargan al abrir el archivo con `file://`, y ese uso es un requisito. Las declaraciones de nivel superior (`const`, `let`, `function`) se comparten entre archivos, así que **el orden de los `<script>` en `index.html` importa**: cada archivo solo usa lo que definen los anteriores (o lo usa dentro de funciones que se llaman después del arranque).
- Sin framework ni empaquetador: obligarían a compilar antes de abrir la app y añadirían dependencias.
- **Flujo de render:** `route()` lee el hash, asegura el día, pinta la navegación y el encabezado, y llama a la vista. Cada vista reemplaza `#view.innerHTML` y engancha sus eventos.
- **Sesión activa:** variable `Q = { list, mode, i, sel, conf, shown, res, coins0, xp0, finished, end?, tick? }`. Si existe y no terminó, `#banquear` muestra la pregunta en curso. Si terminó, muestra los resultados.
- **Escritura:** toda mutación de estado pasa por `save()`, que guarda en el dispositivo y, con cuenta, programa la subida a la nube. Las respuestas pasan por `record()`, que actualiza contadores, recompensas, repaso, racha y logros.
- **Formato:** el código se formatea con Prettier (`npm run formato`, configuración en `.prettierrc.json`).

---

## 5. Estado actual del avance

### Hecho y probado (v1)

- Las seis vistas funcionando: Inicio, Banquear, Repaso, Tienda, Progreso y Ajustes.
- Mascota con 5 etapas, 3 ánimos y 5 accesorios. Se revisaron visualmente las etapas 0–3; la etapa 4 (birrete) se revisó en la fase 1.
- Modos práctica, simulacro y repaso; botón de confianza; repaso espaciado; misiones con cofre; racha; 8 logros; tienda con premios personales y accesorios; agregar preguntas propias; respaldo y restauración; reinicio.
- Diseño responsive (probado a 1280×900 y 390×844) y tema claro/oscuro. Sin errores de consola en la prueba automatizada.
- Publicada como artifact y guardada en `D:\App de banqueo JorG\`.
- 6 preguntas de ejemplo (`ej-001` a `ej-006`): Pediatría, Ginecología y Obstetricia, Medicina Interna, Cirugía General, Salud Pública e Infectología.

### Pendiente

1. **Cargar las preguntas reales de Jorge** (con su dificultad y clave) y borrar las de ejemplo.
2. **Definir los premios reales** en la tienda. Los dos actuales son de ejemplo.
3. Cada vez que cambie `preguntas.js`, actualizarlo en la carpeta local y republicar el artifact. En el artifact: `publish_files` con slug `da9a291e-67a1-4bf3-a534-d386af43f941`, `base_version` vigente y modo `patch`.

### Errores y detalles conocidos

**No hay errores conocidos pendientes.** Los 10 de la lista se corrigieron en la fase 3 (28 de noviembre de 2026), cada uno con su prueba:

| # | Error | Corrección |
|---|---|---|
| 1 | El texto del repaso decía "1, 3, 7 y 15 días" pero los intervalos reales eran 3, 7 y 15. | Los intervalos son los que dice el texto (`REPASO_DIAS = [1, 3, 7, 15]`) y la pregunta sale al 5.º acierto seguido. El texto se genera desde esa tabla, así que no puede volver a desalinearse. |
| 2 | Fallar en práctica una pregunta del repaso podía borrar su marca de error peligroso. | Se conserva la marca. |
| 3 | La racha de aciertos de ayer contaba para la misión m3 de hoy. | La misión usa `daily.runHoy`, que empieza en 0 cada día. La racha global (`S.run`) sigue contando para el récord y el bono de 5 seguidos. |
| 4 | Las monedas de logros se sumaban a "+N monedas" de la sesión sin distinguirse y no pasaban por `gain()`. | Los resultados muestran "(incluye +N por logros)". Logros y bono de 5 seguidos pasan por `gain()`. |
| 5 | Los resultados seguían en `#banquear` después de salir. | Se cierran al ir a otra vista. |
| 6 | Empezar un repaso con un banqueo a medias lo descartaba sin aviso. | Aviso dentro de la página (también en "Repasar cuaderno"). |
| 7 | La animación `.hop` no se usaba durante las preguntas y la mascota no aparecía. | Hemi reacciona en la explicación: salta y sonríe al acertar; boca recta al fallar. |
| 8 | Un premio con nombre de solo espacios se guardaba con nombre vacío. | Se rechaza con un aviso. |
| 9 | Los puntitos del reticulocito tocaban la boca. | Puntitos reubicados; una prueba mide que no choquen con la boca en los 3 ánimos. |
| 10 | La navegación de escritorio quedaba apretada entre 900 y 1000 px. | El menú superior aparece desde 1024 px (al menos 77 px de separación con el nivel y las monedas); por debajo se usa la barra inferior con íconos. |

### Decisiones tomadas (24 de noviembre de 2026)

- **Dónde vive el código:** repositorio privado de GitHub `asips7879-lab/App-banqueo`. Cada fase se guarda con commits.
- **Arquitectura:** separar en varios archivos con scripts clásicos (ver la sección 4). Se hace en la fase 2, después de las pruebas.
- **Pruebas y validador:** se agregan pruebas con Playwright y un validador del banco de preguntas. Son solo herramientas de desarrollo; la app sigue sin dependencias. El validador se adelantó a la fase 1 porque Jorge irá agregando preguntas (con su curso y dificultad) directamente en `preguntas.js`.
- **Uso público con cuentas:** cualquiera con el enlace puede usar la app, pero tiene que crear una cuenta e iniciar sesión.
- **Sincronización:** el progreso de cada estudiante se guarda en la nube y se comparte entre su celular y su PC.
- **Moderación del banco:** solo Jorge edita las preguntas. Siguen en `preguntas.js`, dentro del repositorio privado. Para dar permiso a otra persona se la invita en GitHub (*Settings → Collaborators*), sin compartir la contraseña. Separar preguntas (en el repositorio) y progreso (en la nube) cumple esta regla sin necesidad de un panel de administración.
- **Cuaderno de errores:** reemplaza a "Agregar pregunta propia" (ver la sección 3.14).
- **Mascota:** se mantiene el nombre **Hemi**. Su aspecto y su progresión (etapas, logros, mejoras) los define Jorge en una fase propia.
- **Publicación al final:** dirección pública (Cloudflare Pages o Netlify, conectados al repositorio privado) y app instalable, cuando la app esté terminada.

### Decisiones de la fase 4 (30 de noviembre de 2026)

- Diseño de Hemi, etapas, curva de XP, bonus por nota, monedas, racha semanal sin tope, Modo Hierro, consumibles y 12 logros según Jorge (secciones 3.3 a 3.10); el 19 de diciembre de 2026 sumó 3 logros largos (sección 3.9).
- **"No repetir preguntas" y Memoria** en Banquear (sección 3.6).
- La dificultad cambia la XP del acierto y el bonus (factor 0,75 / 1 / 1,5; desde el 4 de diciembre de 2026, "Muy difícil" da 35 XP por acierto y factor 2 en el bonus).

**Confirmado por Jorge (30 de noviembre de 2026):** las metas por etapa (Cachimbo 20–50, Externo 40–70, Interno 60–90, Residente 80–120, Especialista 100–150), el sulfato ferroso a 75 monedas (luego cambiado a 128 por pastilla, ver abajo) y "Repetir banco" disponible 5 días después de resolver cada banco (la regla de novedad del bonus pasó de 24 horas a 5 días para ser coherente).

**Confirmado por Jorge (30 de noviembre de 2026, segunda parte):** el multiplicador de dificultad (0,75 / 1 / 1,5, también en el bonus), los dos efectos del sulfato ferroso con tratamiento de 3 días, y el catálogo de la tienda (los espacios salen del Excel: la capa va en cuerpo, la bandana en cuello y el aura en efecto).

**Diferencias entre el Excel y lo acordado por chat, resueltas por Jorge (30 de noviembre de 2026, tercera parte):**
- **Sulfato ferroso:** como en el Excel, **128 monedas por una pastilla**, y se toma **1 pastilla al día durante 3 días** (tratamiento de 3 pastillas que devuelve el color; cada día protege la racha semanal). Reemplaza al precio anterior de 75 monedas por caja de 3 dosis. El "máximo 1 por semana" del Excel no se aplica, porque impediría completar el tratamiento.
- **Regalo de bienvenida:** 5 pastillas de sulfato ferroso para cada usuario desde el inicio; las demás se compran.
- **Bonus por nota:** lo del chat: 0–5: 0 XP y 0 monedas; 5–10: 30 y 3; 10–14: 80 y 8; 14–17: 140 y 12; 17–20: 200 y 15 (la hoja "Supuestos" del Excel usaba 25/2, 50/5, 80/8, 120/11 y 200/15).
- El Excel describe la bandana de O₂ y el aura de hierro con los umbrales anteriores (100 y 281 preguntas); en la app usan el máximo de tu etapa.

### Correcciones de Jorge (4 de diciembre de 2026)

- **Inicio:** fondo del recuadro de Hemi `#CCE2E4`; contenido más ancho (hasta 1680 px); la tarjeta "Cómo ganas" se quitó y su lugar queda **vacío** hasta que Jorge decida qué poner ahí.
- **Guía de la app:** botón **"?"** en la esquina superior derecha del recuadro de Hemi. Abre un cuadro con 8 secciones contadas por Hemi, con dibujos (Pruébate y XP, bonus por nota, colores de salud, rachas y misiones, etapas, monedas/tienda/botiquín, repaso y cuaderno). Los números salen de `js/reglas.js`, así la guía no queda desactualizada.
- **Hemi más animado**, sonriente en rojo normal, eufórico en Modo Hierro, y con la mirada que sigue al cursor (sección 3.3).
- **Tienda:** mejor presentación y una pose y animación de Hemi para cada accesorio (sección 3.10).
- **Banqueo:** "Pruébate" en vez de "Arma tu banqueo", "Especialidad" en vez de "Curso" en toda la app, dificultad "Muy difícil", cantidad de preguntas libre y simulacro de 70 s por pregunta (sección 3.6).
- **Confirmado por Jorge (4 de diciembre de 2026, segunda parte):** simulacro de **70 s por pregunta**, con el cronómetro total según la cantidad que elija el estudiante (reemplaza la propuesta de 1,3 minutos); **"Muy difícil" da +35 XP por acierto** y el **bonus por nota doble** (factor 2).

### Confirmado por Jorge (18 de diciembre de 2026)

Los precios de los accesorios, tal como los propuso Claude, y las etapas en los niveles **8 (Externo), 20 (Interno), 28 (Residente) y 36 (Especialista)**, en lugar de 4, 8, 13 y 20. Las grietas de la tienda se repartieron de nuevo para esos niveles (sección 3.10). En una partida que ya pasó de etapa, lo comprado y las prendas ganadas se quedan; Hemi muestra la etapa de su nivel y lo abierto sin comprar vuelve a agrietarse hasta el nuevo nivel.

### Confirmado por Jorge (19 de diciembre de 2026)

Los 12 logros quedan como están. Se suman 3 para estudiantes de 8 a 10 meses: **Banco de sangre** (18 000 preguntas, en lugar de las 20 000 propuestas; medalla de platino y 300 monedas), **Ferritina (Hierro de reserva)** (240 días seguidos; escudo de ferritina) y **Célula madre** (300 días seguidos; halo de célula madre). Cada uno con un accesorio exclusivo nuevo (opción A). Los nombres no se repiten con otros logros ni accesorios.

### Confirmado por Jorge (20 de diciembre de 2026)

Banco de sangre da también la **cara de mewing**, y el logro se pone la medalla y la cara. Cada ánimo tiene su versión de la cara (sección 3.3), que toma el color pálido o blanco. La cara es un accesorio que se puede quitar. El video de Jorge sale al instante, como una pausa de la app, recortado a 9:16 para celulares. En la tienda y en Inicio (solo con la cara puesta), Hemi imita el video.

### Confirmado por Jorge (21 de diciembre de 2026)

Las condiciones y los premios de los 12 logros, tal como están en la sección 3.9 (ya los había dejado así el 19 de diciembre). Con esto, todos los valores numéricos de logros, precios y etapas están confirmados.

- **Tiempo del simulacro a gusto:** el ENAM, el examen de EsSalud y el Residentado duran 3 horas, pero cada estudiante elige el tiempo total de su simulacro en horas y minutos; si no lo elige, 70 s por pregunta. La Práctica no tiene reloj (sección 3.6).
- **"Preinternado" pasa a llamarse "EsSalud"** en el filtro, las preguntas y el validador.
- **El Cuaderno de errores va en Repaso**, en una tarjeta debajo del repaso del día, y sale de Ajustes. Las preguntas externas quedan como están: solo las ve el estudiante y no dan monedas ni XP (sección 3.14).

### Pedido por Jorge (22 de diciembre de 2026)

Colores nuevos de Inicio y botón de tema: claro (el original) con azul glaciar y blanco polar; oscuro con Soft Lilac e Ink Black (paleta, sección 2).

### Pedido por Jorge (24 de diciembre de 2026)

Inicio nuevo (barra grande, Hemi en su cuarto) y Armario. **Falta**, con las imágenes que enviará Jorge: el fondo del cuarto por etapa, las reacciones de Hemi según la parte que le toquen y su enojo al pasar de 8 clics ("Ya basta, ponte a banquear mejor"), que se le quita banqueando.

### Decisiones abiertas


- **Qué va en el espacio de "Cómo ganas"** (Inicio): queda vacío por pedido de Jorge.

- **Proyecto de Supabase de Jorge.** Creado el 1 de diciembre de 2026: **banqueo-jorg**, región São Paulo (sa-east-1), plan gratuito, con el esquema aplicado y conectado en `js/config.js`. Falta que Jorge configure en el panel la URL de la app y el largo mínimo de la contraseña (paso 3 de `supabase/LEEME.md`) y, antes de publicar, el correo propio (paso 4). Se eligió Supabase en São Paulo y no un servidor propio en Lima: ningún proveedor grande tiene una región completa en el Perú (AWS solo tiene una "Local Zone" con servidores básicos), y la Ley 29733 con su reglamento (D.S. 016-2024-JUS) permite el flujo transfronterizo con las garantías que fija; el aviso de privacidad lo informa. Si más adelante se quiere tener los datos en el Perú, Supabase se puede instalar en un servidor propio sin cambiar la app (solo `js/config.js`). Condiciones del plan gratuito revisadas el 30 de noviembre de 2026: hasta 50 000 usuarios activos al mes y 500 MB de base de datos; el proyecto se pausa tras 7 días sin actividad; el correo incluido envía unos 2 correos por hora y solo a la propia organización, así que **antes de publicar hace falta un SMTP propio** (por ejemplo, Brevo o Resend) para la confirmación y la recuperación de contraseña.
- **Comportamientos animados del catálogo** (sonidos y animaciones de "Qué hace").
- **Aviso de privacidad.** Al guardar correos y progreso de personas en Perú aplica la Ley 29733 de Protección de Datos Personales. Hay un borrador en la pantalla de crear cuenta (`AVISO_PRIVACIDAD` en `js/vistas/cuenta.js`); falta el correo de contacto del responsable, los términos de uso y revisarlo antes de publicar (fase 7).

---

## 6. Código generado hasta ahora

**Referencia histórica:** es el código de la versión 1, tal como llegó del Project de claude.ai (commit `9d895bd`). El código vigente está en el repositorio (ver la sección 4).

### 6.1 `D:\App de banqueo JorG\index.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Banqueo JorG</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;800;900&display=swap" rel="stylesheet">
<style>
/* VOICE: compañero de estudio cálido y clínico, motivador sin infantilizar
   IDEA: una libreta de guardia con un glóbulo rojo que crece contigo
   PICTURE: Hemi, la mascota glóbulo rojo, grande en la portada
   COLOUR and TYPE: verde quirófano + rojo hemoglobina + oro de monedas; Nunito
   LAYOUT: portada con mascota, misiones debajo; banqueo a pantalla limpia */
:root{color-scheme:light dark;
 --bg:light-dark(#f3f7f7,#0b1416);--card:light-dark(#ffffff,#13201f);--ink:light-dark(#10232a,#e4f0f0);
 --mute:light-dark(#5b6f74,#93a9ac);--line:light-dark(#dbe6e7,#24393a);--teal:light-dark(#0b6f78,#2bb0ba);
 --teal2:light-dark(#0e8a95,#1d8790);--red:#e11d48;--gold:#e9a400;--ok:light-dark(#0f8a4a,#38c47c);
 --okbg:light-dark(#e3f6ec,#123224);--bad:light-dark(#c62828,#ff6b6b);--badbg:light-dark(#fde8e8,#3a1717)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif;overflow-x:clip;padding-bottom:84px}
h1,h2,h3{line-height:1.1;margin:0 0 .4em;text-wrap:balance}
h1{font-size:clamp(28px,4vw,40px);font-weight:900}h2{font-size:22px;font-weight:900}h3{font-size:17px;font-weight:800}
button,input,select,textarea{font:inherit;font-size:16px;color:inherit}
button{cursor:pointer}
:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
header{display:flex;align-items:center;gap:12px;padding:10px max(4vw,14px);background:var(--teal);color:#fff;position:sticky;top:0;z-index:5}
.logo{font-weight:900;font-size:19px;margin-right:auto;display:flex;align-items:center;gap:8px}
.pill{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.16);border-radius:99px;padding:5px 12px;font-weight:800;white-space:nowrap}
.coin{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe27a,var(--gold) 60%,#a87400);display:inline-block;flex:none}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:var(--card);border-top:1px solid var(--line);z-index:6}
nav a{flex:1;text-align:center;padding:10px 4px 12px;color:var(--mute);text-decoration:none;font-weight:800;font-size:13px;min-height:56px;display:flex;flex-direction:column;align-items:center;gap:2px}
nav a svg{width:22px;height:22px}
nav a.on{color:var(--teal)}
main{max-width:1100px;margin:0 auto;padding:18px max(4vw,14px)}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px}
.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:20px;align-items:center;background:linear-gradient(160deg,var(--teal),var(--teal2));color:#fff;border-radius:24px;padding:clamp(18px,3vw,32px);margin-bottom:18px}
.hero .mascot{aspect-ratio:1;max-width:340px;width:100%;justify-self:center}
.hero p{margin:.2em 0 .8em;opacity:.92}
.bar{height:12px;background:rgba(0,0,0,.18);border-radius:99px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--gold);border-radius:99px;transition:width .5s}
.card .bar{background:var(--line)}.card .bar i{background:var(--teal)}
.btn{border:0;border-radius:14px;padding:12px 18px;min-height:46px;font-weight:900;background:var(--teal);color:#fff}
.btn.alt{background:transparent;color:inherit;border:2px solid currentColor}
.btn.gold{background:var(--gold);color:#2b1d00}
.btn.red{background:var(--red)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.mute{color:var(--mute)}.small{font-size:14px}
.mission{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.mission:last-child{border:0}
.mission .t{flex:1}
.tag{display:inline-block;font-size:13px;font-weight:800;border-radius:99px;padding:2px 10px;background:var(--line);margin:0 4px 4px 0}
.tag.F{background:var(--okbg);color:var(--ok)}.tag.M{background:#fff1cc;color:#7a5600}.tag.D{background:var(--badbg);color:var(--bad)}
label{font-weight:800;font-size:14px;display:block;margin-bottom:4px}
select,input,textarea{width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);min-height:44px}
textarea{min-height:90px;resize:vertical}
.q{font-size:18px;font-weight:600;margin:10px 0 16px}
.opt{display:flex;gap:12px;width:100%;text-align:left;background:var(--bg);border:2px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px;align-items:flex-start;min-height:52px}
.opt b{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--line);font-size:14px}
.opt.sel{border-color:var(--teal)}.opt.sel b{background:var(--teal);color:#fff}
.opt.ok{border-color:var(--ok);background:var(--okbg)}.opt.ok b{background:var(--ok);color:#fff}
.opt.bad{border-color:var(--bad);background:var(--badbg)}.opt.bad b{background:var(--bad);color:#fff}
.conf{display:flex;border:2px solid var(--line);border-radius:14px;overflow:hidden}
.conf button{border:0;background:transparent;padding:10px 14px;font-weight:800;min-height:44px}
.conf button.on{background:var(--teal);color:#fff}
.fb{border-radius:16px;padding:16px;margin-top:14px}
.fb.ok{background:var(--okbg)}.fb.bad{background:var(--badbg)}
.fb .perla{margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--card);font-weight:600}
.shop{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,170px),1fr))}
.item{text-align:center}
.item svg{width:110px;height:110px}
.stat{font-size:30px;font-weight:900;line-height:1}
.hbar{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr) 3.5em;gap:10px;align-items:center;margin:8px 0}
.hbar span:last-child{text-align:right;font-weight:800}
.logro{display:flex;gap:10px;align-items:center;padding:8px 0}
.logro .ic{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--line);flex:none;font-weight:900}
.logro.got .ic{background:var(--gold);color:#2b1d00}
#toasts{position:fixed;top:66px;right:14px;left:14px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;z-index:9;pointer-events:none}
.toast{background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:14px;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.25);animation:tin .3s}
@keyframes tin{from{transform:translateY(-10px);opacity:0}}
svg.mascot{width:100%;height:auto;display:block}
.hop{animation:hop .6s}
@keyframes hop{30%{transform:translateY(-14px) scale(1.04)}60%{transform:translateY(0) scale(.98)}}
@media(prefers-reduced-motion:reduce){.hop,.toast{animation:none}.bar i{transition:none}}
.sec{margin:22px 0 10px}
.kbd{font-size:13px;color:var(--mute)}
@media(min-width:900px){nav{position:fixed;top:0;bottom:auto;left:auto;right:max(calc((100vw - 1100px)/2),14px);background:transparent;border:0;height:54px}
 nav a{color:#fff;opacity:.75;flex-direction:row;align-items:center;font-size:15px;min-height:54px;padding:0 9px;flex:none}nav a.on{color:#fff;opacity:1;text-decoration:underline;text-underline-offset:6px}
 nav a svg{display:none}body{padding-bottom:20px}header{min-height:54px;padding-right:max(calc((100vw - 1100px)/2 + 580px),20px)}}
@media(max-width:640px){.hero{grid-template-columns:1fr;text-align:center}.hero .row{justify-content:center}.hero .mascot{max-width:230px;order:-1}.hide-s{display:none}}
</style>
</head>
<body>
<header>
 <div class="logo"><svg width="26" height="26" viewBox="0 0 200 200"><ellipse cx="100" cy="100" rx="90" ry="78" fill="#e11d48"/><ellipse cx="100" cy="100" rx="48" ry="36" fill="#f43f5e"/></svg>Banqueo JorG</div>
 <span class="pill" id="h-lvl">Nv 1</span>
 <span class="pill"><i class="coin"></i><span id="h-coins">0</span></span>
</header>
<nav id="nav"></nav>
<main id="view"></main>
<div id="toasts" aria-live="polite"></div>
<script src="preguntas.js"></script>
<script>
{
const KEY='banqueo-jorg-v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>fmt(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return fmt(d)};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LET=['A','B','C','D','E'];

const def=()=>({xp:0,coins:0,name:'Hemi',ans:{},srs:{},daily:{},run:0,bestRun:0,streak:0,lastDay:'',lastAct:'',
 owned:[],equip:[],premios:[{id:'p1',nombre:'Un episodio de mi serie',costo:150},{id:'p2',nombre:'Mi postre favorito',costo:300}],
 canjes:[],custom:[],logros:[],total:0,ok:0,hardOk:0,course:{}});
let S=def();
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(def(),JSON.parse(raw))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const allQ=()=>[...(window.PREGUNTAS||[]),...S.custom];

const REW={'Fácil':3,'Media':5,'Difícil':8},XPR={'Fácil':8,'Media':12,'Difícil':18};
const STAGES=[{min:1,n:'Célula madre'},{min:3,n:'Reticulocito'},{min:6,n:'Interno'},{min:10,n:'Residente'},{min:15,n:'Especialista'}];
const ACC=[{id:'lentes',n:'Lentes de lectura',c:60},{id:'mascarilla',n:'Mascarilla N95',c:80},{id:'gorro',n:'Gorro quirúrgico',c:120},{id:'medalla',n:'Medalla al mérito',c:200},{id:'corona',n:'Corona del primer puesto',c:500}];
const MIS=[
 {id:'m1',t:'Responde 10 preguntas',g:10,v:d=>d.n,r:30},
 {id:'m2',t:'Acierta 7 preguntas',g:7,v:d=>d.ok,r:40},
 {id:'m3',t:'Encadena 5 aciertos seguidos',g:5,v:d=>d.run,r:30},
 {id:'m4',t:'Banquea 2 cursos distintos',g:2,v:d=>d.courses.length,r:20},
 {id:'m5',t:'Repasa 3 preguntas pendientes',g:3,v:d=>d.rev,r:30}];
const levelInfo=xp=>{let l=1,need=100,r=xp;while(r>=need){r-=need;l++;need=100+(l-1)*25}return{l,r,need}};
const stageOf=l=>{let i=0;STAGES.forEach((s,k)=>{if(l>=s.min)i=k});return i};
const LOG=[
 {id:'l1',n:'Primera pregunta',d:'Responde tu primera pregunta',f:()=>S.total>=1},
 {id:'l2',n:'Banqueador',d:'100 preguntas respondidas',f:()=>S.total>=100},
 {id:'l3',n:'Maratonista',d:'500 preguntas respondidas',f:()=>S.total>=500},
 {id:'l4',n:'Constancia',d:'Racha de 7 días',f:()=>S.streak>=7},
 {id:'l5',n:'Imparable',d:'15 aciertos seguidos',f:()=>S.bestRun>=15},
 {id:'l6',n:'Nivel 5',d:'Llega al nivel 5',f:()=>levelInfo(S.xp).l>=5},
 {id:'l7',n:'Cazador de difíciles',d:'Acierta 10 preguntas difíciles',f:()=>S.hardOk>=10},
 {id:'l8',n:'Ojo clínico',d:'80% de aciertos con 50+ respondidas',f:()=>S.total>=50&&S.ok/S.total>=.8}];

function ensureDaily(){if(S.daily.date!==today())S.daily={date:today(),n:0,ok:0,run:0,courses:[],rev:0,claimed:[]}}
function mood(){if(!S.lastAct||S.lastAct===today())return 'feliz';if(S.lastAct===addDays(today(),-1))return 'normal';return 'triste'}
function streakNow(){return(S.lastDay===today()||S.lastDay===addDays(today(),-1))?S.streak:0}
function dueList(){const t=today();return allQ().filter(q=>S.srs[q.id]&&S.srs[q.id].due<=t).sort((a,b)=>(S.srs[b.id].danger?1:0)-(S.srs[a.id].danger?1:0))}

function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),3200)}
function gain(c,x){const before=levelInfo(S.xp).l;S.coins+=c;S.xp+=x;const after=levelInfo(S.xp).l;
 if(after>before){toast('¡Subiste a nivel '+after+'!');if(stageOf(after)>stageOf(before))toast('¡'+S.name+' evolucionó a '+STAGES[stageOf(after)].n+'!')}}
function checkLog(){LOG.forEach(l=>{if(!S.logros.includes(l.id)&&l.f()){S.logros.push(l.id);S.coins+=50;toast('Logro: '+l.n+' (+50)')}})}

/* ---------- Mascota ---------- */
function mascot(stage,equip,md,cls){
 const body=stage===0?'#b57edc':'#e11d48',inner=stage===0?'#8f56c4':'#f43f5e';
 const mouth=md==='feliz'?'<path d="M84 120 Q100 136 116 120" stroke="#3b0a14" stroke-width="5" fill="none" stroke-linecap="round"/>':
  md==='triste'?'<path d="M86 130 Q100 118 114 130" stroke="#3b0a14" stroke-width="5" fill="none" stroke-linecap="round"/>':
  '<path d="M88 125 H112" stroke="#3b0a14" stroke-width="5" stroke-linecap="round"/>';
 const has=id=>equip.includes(id);
 let s=`<svg class="mascot ${cls||''}" viewBox="0 0 200 200" role="img" aria-label="Mascota ${esc(S.name)}">
 <ellipse cx="100" cy="188" rx="58" ry="7" fill="rgba(0,0,0,.18)"/>
 <ellipse cx="74" cy="176" rx="14" ry="9" fill="${body}"/><ellipse cx="126" cy="176" rx="14" ry="9" fill="${body}"/>
 <ellipse cx="38" cy="118" rx="10" ry="16" fill="${body}" transform="rotate(25 38 118)"/><ellipse cx="162" cy="118" rx="10" ry="16" fill="${body}" transform="rotate(-25 162 118)"/>
 ${stage===0?`<circle cx="100" cy="108" r="60" fill="${body}"/><circle cx="100" cy="112" r="28" fill="${inner}" opacity=".55"/>`:
 `<ellipse cx="100" cy="108" rx="66" ry="60" fill="${body}"/><ellipse cx="100" cy="112" rx="36" ry="28" fill="${inner}"/>`}
 <ellipse cx="78" cy="78" rx="18" ry="8" fill="#fff" opacity=".25" transform="rotate(-25 78 78)"/>`;
 if(stage===1)s+='<circle cx="92" cy="112" r="3" fill="#9f1239"/><circle cx="108" cy="106" r="3" fill="#9f1239"/><circle cx="104" cy="120" r="3" fill="#9f1239"/>';
 if(stage>=2)s+=`<path d="M50 140 Q100 156 150 140 L160 186 H40 Z" fill="#fff" stroke="#c8d6d8" stroke-width="2"/><path d="M100 152 L86 186 M100 152 L114 186" stroke="#c8d6d8" stroke-width="3"/><rect x="122" y="160" width="18" height="12" rx="3" fill="#bae6fd"/>`;
 if(stage>=3)s+=`<path d="M70 142 Q72 176 100 176 Q128 176 130 142" stroke="#334155" stroke-width="4" fill="none"/><circle cx="100" cy="178" r="7" fill="#94a3b8" stroke="#334155" stroke-width="3"/>`;
 s+=`<circle cx="80" cy="98" r="8" fill="#1f0a10"/><circle cx="120" cy="98" r="8" fill="#1f0a10"/><circle cx="83" cy="95" r="3" fill="#fff"/><circle cx="123" cy="95" r="3" fill="#fff"/>
 <ellipse cx="66" cy="114" rx="8" ry="5" fill="#ff8fab" opacity=".7"/><ellipse cx="134" cy="114" rx="8" ry="5" fill="#ff8fab" opacity=".7"/>`;
 s+=has('mascarilla')?'<path d="M74 110 H126 Q126 136 100 138 Q74 136 74 110Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/><path d="M74 114 L52 104 M126 114 L148 104" stroke="#7dd3fc" stroke-width="2"/>':mouth;
 if(md==='triste'&&!has('mascarilla'))s+='<path d="M126 106 q4 10 0 14 q-4 -4 0 -14z" fill="#7dd3fc"/>';
 if(has('lentes'))s+='<circle cx="80" cy="98" r="15" fill="rgba(255,255,255,.15)" stroke="#111827" stroke-width="4"/><circle cx="120" cy="98" r="15" fill="rgba(255,255,255,.15)" stroke="#111827" stroke-width="4"/><path d="M95 98 H105" stroke="#111827" stroke-width="4"/>';
 if(has('medalla'))s+='<path d="M92 150 L100 162 L108 150" stroke="#2563eb" stroke-width="5" fill="none"/><circle cx="100" cy="168" r="9" fill="#f5c542" stroke="#a87400" stroke-width="2"/>';
 if(has('gorro'))s+='<path d="M46 74 Q100 8 154 74 Q100 60 46 74Z" fill="#38bdf8"/><path d="M60 64 Q100 50 140 64" stroke="#0284c7" stroke-width="2" fill="none" stroke-dasharray="4 4"/>';
 else if(stage>=4)s+='<path d="M100 58 L82 66 V78 H118 V66Z" fill="#111827"/><path d="M58 52 L100 36 L142 52 L100 68Z" fill="#1f2937"/><path d="M142 52 L146 78" stroke="#f5c542" stroke-width="3"/><circle cx="146" cy="80" r="4" fill="#f5c542"/>';
 if(has('corona'))s+='<path d="M72 50 L76 24 L90 40 L100 18 L110 40 L124 24 L128 50Z" fill="#f5c542" stroke="#a87400" stroke-width="2"/><circle cx="100" cy="40" r="4" fill="#e11d48"/>';
 return s+'</svg>';
}

/* ---------- Navegación ---------- */
const IC={inicio:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',banquear:'M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z M8 9h8 M8 13h6',repaso:'M4 12a8 8 0 0114-5l2-2v6h-6l2-2a5 5 0 10.9 6',tienda:'M4 8h16l-1 12H5z M8 8a4 4 0 018 0',progreso:'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',ajustes:'M12 8a4 4 0 100 8 4 4 0 000-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3'};
const TABS=[['inicio','Inicio'],['banquear','Banquear'],['repaso','Repaso'],['tienda','Tienda'],['progreso','Progreso'],['ajustes','Ajustes']];
function renderNav(v){$('#nav').innerHTML=TABS.map(([id,n])=>`<a href="#${id}" class="${v===id?'on':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[id]}"/></svg>${n}</a>`).join('')}
function header(){const li=levelInfo(S.xp);$('#h-lvl').textContent='Nv '+li.l;$('#h-coins').textContent=S.coins}

let Q=null; // sesión de preguntas activa
function route(){const v=(location.hash||'#inicio').slice(1);const view=VIEWS[v]?v:'inicio';ensureDaily();renderNav(view);header();
 VIEWS[view]();window.scrollTo(0,0)}

/* ---------- Inicio ---------- */
function vInicio(){
 const li=levelInfo(S.xp),st=stageOf(li.l),md=mood(),d=S.daily,due=dueList().length;
 const msg={feliz:'¡Listo para seguir sumando! Cada pregunta me hace crecer.',normal:'Ayer no banqueamos… ¿empezamos con unas cuantas?',triste:'Te extrañé. Diez preguntas hoy y vuelvo a sonreír.'}[md];
 const allDone=MIS.every(m=>d.claimed.includes(m.id));
 $('#view').innerHTML=`
 <section class="hero">
  <div><div class="small" style="opacity:.85;font-weight:800">${STAGES[st].n} · Nivel ${li.l}</div>
   <h1>${esc(S.name)}</h1><p>${msg}</p>
   <div class="bar" aria-label="Experiencia"><i style="width:${li.r/li.need*100}%"></i></div>
   <p class="small">${li.r} / ${li.need} XP para el nivel ${li.l+1}${st<4?' · evoluciona en el nivel '+STAGES[st+1].min:''}</p>
   <div class="row"><a class="btn gold" href="#banquear" style="text-decoration:none">Banquear ahora</a>
   <a class="btn alt" href="#repaso" style="text-decoration:none;color:#fff">Repaso (${due})</a></div></div>
  ${mascot(st,S.equip,md)}
 </section>
 <div class="grid">
  <div class="card"><h2>Misiones de hoy</h2>
   ${MIS.map(m=>{const v=Math.min(m.v(d),m.g),done=v>=m.g,cl=d.claimed.includes(m.id);
    return `<div class="mission"><div class="t"><b>${m.t}</b><div class="bar" style="margin-top:6px"><i style="width:${v/m.g*100}%"></i></div><span class="small mute">${v}/${m.g} · +${m.r} monedas</span></div>
    <button class="btn ${cl?'alt':'gold'}" data-claim="${m.id}" ${!done||cl?'disabled':''}>${cl?'Hecho':'Reclamar'}</button></div>`}).join('')}
   <div class="mission"><div class="t"><b>Cofre del día</b><br><span class="small mute">Completa todas las misiones · +60 monedas</span></div>
   <button class="btn gold" data-claim="all" ${!allDone||d.claimed.includes('all')?'disabled':''}>${d.claimed.includes('all')?'Abierto':'Abrir'}</button></div>
  </div>
  <div class="card"><h2>Tu día</h2>
   <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center">
    <div><div class="stat">${d.n}</div><span class="small mute">respondidas</span></div>
    <div><div class="stat">${d.n?Math.round(d.ok/d.n*100):0}%</div><span class="small mute">aciertos</span></div>
    <div><div class="stat">${streakNow()}</div><span class="small mute">días de racha</span></div></div>
   <p class="small mute" style="margin-top:14px">La racha suma un día cuando respondes 10 preguntas. Pendientes de repaso: <b>${due}</b>. Banco disponible: <b>${allQ().length}</b> preguntas.</p>
   <h3 class="sec">Cómo ganas</h3>
   <p class="small">Acierto fácil +3, media +5, difícil +8 monedas. Si marcas <b>“Seguro”</b> y aciertas, ganas ×1.5; si fallas estando seguro, la pregunta va primero a tu repaso como <b>error peligroso</b>. Cada 5 aciertos seguidos: +10.</p>
  </div>
 </div>`;
 document.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const id=b.dataset.claim;if(S.daily.claimed.includes(id))return;
  S.daily.claimed.push(id);const r=id==='all'?60:MIS.find(m=>m.id===id).r;gain(r,10);toast('+'+r+' monedas');checkLog();save();route()});
}

/* ---------- Banquear ---------- */
function vBanquear(){if(Q&&!Q.finished)return renderQuiz();if(Q&&Q.finished)return renderResults();
 const qs=allQ(),cursos=[...new Set(qs.map(q=>q.curso))].sort();
 $('#view').innerHTML=`<div class="card" style="max-width:720px;margin:auto"><h1>Arma tu banqueo</h1>
 <p class="mute">Elige qué quieres practicar. ${qs.length} preguntas en el banco.</p>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))">
  <div><label for="f-ex">Examen</label><select id="f-ex"><option value="">Todos</option><option>ENAM</option><option>RM</option><option>Preinternado</option></select></div>
  <div><label for="f-cu">Curso</label><select id="f-cu"><option value="">Todos</option>${cursos.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div>
  <div><label for="f-di">Dificultad</label><select id="f-di"><option value="">Todas</option><option>Fácil</option><option>Media</option><option>Difícil</option></select></div>
  <div><label for="f-st">Estado</label><select id="f-st"><option value="">Todas</option><option value="new">No vistas</option><option value="bad">Falladas alguna vez</option></select></div>
  <div><label for="f-n">Cantidad</label><select id="f-n"><option>10</option><option>20</option><option>50</option><option value="9999">Todas</option></select></div>
  <div><label for="f-mo">Modo</label><select id="f-mo"><option value="practica">Práctica (explicación al instante)</option><option value="simulacro">Simulacro (cronometrado)</option></select></div>
 </div>
 <p class="small mute" id="f-count"></p>
 <button class="btn" id="go" style="width:100%">Empezar</button></div>`;
 const pool=()=>{const ex=$('#f-ex').value,cu=$('#f-cu').value,di=$('#f-di').value,st=$('#f-st').value;
  return qs.filter(q=>(!ex||(q.examen||[]).includes(ex))&&(!cu||q.curso===cu)&&(!di||q.dificultad===di)&&
   (!st||(st==='new'?!S.ans[q.id]:(S.ans[q.id]&&S.ans[q.id].ok<S.ans[q.id].n))))};
 const upd=()=>{const n=pool().length;$('#f-count').textContent=n+' preguntas coinciden';$('#go').disabled=!n};
 ['f-ex','f-cu','f-di','f-st'].forEach(id=>$('#'+id).onchange=upd);upd();
 $('#go').onclick=()=>startQuiz(shuffle(pool()).slice(0,+$('#f-n').value),$('#f-mo').value);
}
function startQuiz(list,mode){if(!list.length)return;if(Q)clearInterval(Q.tick);Q={list,mode,i:0,sel:null,conf:'dudo',shown:false,res:[],coins0:S.coins,xp0:S.xp,finished:false};
 if(mode==='simulacro'){Q.end=Date.now()+list.length*72000;Q.tick=setInterval(()=>{const t=$('#timer');if(!t)return;const left=Q.end-Date.now();if(left<=0){finishQuiz()}else t.textContent=clock(left)},1000)}
 location.hash='#banquear';route()}
const clock=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+pad(s%60)};
function renderQuiz(){const q=Q.list[Q.i],sim=Q.mode==='simulacro',dc=(q.dificultad||'M')[0];
 $('#view').innerHTML=`<div class="card" style="max-width:780px;margin:auto">
 <div class="row" style="justify-content:space-between"><b>${Q.mode==='repaso'?'Repaso':sim?'Simulacro':'Práctica'} · ${Q.i+1}/${Q.list.length}</b>
 ${sim?`<span class="pill" style="background:var(--line)" id="timer">${clock(Q.end-Date.now())}</span>`:''}
 <button class="btn alt" id="quit" style="min-height:38px;padding:6px 12px">Terminar</button></div>
 <div class="bar" style="margin:10px 0"><i style="width:${Q.i/Q.list.length*100}%"></i></div>
 <span class="tag">${esc(q.curso)}</span><span class="tag ${dc}">${esc(q.dificultad)}</span>${(q.examen||[]).map(e=>`<span class="tag">${esc(e)}</span>`).join('')}${S.srs[q.id]&&S.srs[q.id].danger?'<span class="tag D">Error peligroso</span>':''}
 <div class="q">${esc(q.enunciado)}</div>
 <div id="opts">${LET.filter(l=>q.opciones[l]).map(l=>`<button class="opt" data-l="${l}"><b>${l}</b><span>${esc(q.opciones[l])}</span></button>`).join('')}</div>
 <div class="row" style="justify-content:space-between;margin-top:6px" id="ctl">
  <div class="conf" role="group" aria-label="Confianza"><button data-c="dudo" class="on">Dudo</button><button data-c="seguro">Seguro</button></div>
  <button class="btn" id="ok" disabled>${sim?'Responder':'Confirmar'}</button></div>
 <div id="fb"></div><p class="kbd hide-s">Atajos: A–E o 1–5 para elegir · S para “Seguro” · Enter para confirmar / siguiente</p></div>`;
 Q.sel=null;Q.conf='dudo';Q.shown=false;
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(b.dataset.l));
 document.querySelectorAll('.conf button').forEach(b=>b.onclick=()=>setConf(b.dataset.c));
 $('#ok').onclick=doConfirm;$('#quit').onclick=finishQuiz;
}
function pick(l){if(Q.shown||!Q.list[Q.i].opciones[l])return;Q.sel=l;document.querySelectorAll('.opt').forEach(b=>b.classList.toggle('sel',b.dataset.l===l));$('#ok').disabled=false}
function setConf(c){if(Q.shown)return;Q.conf=c;document.querySelectorAll('.conf button').forEach(b=>b.classList.toggle('on',b.dataset.c===c))}
function doConfirm(){if(!Q.sel)return;if(Q.shown)return next();const q=Q.list[Q.i],ok=Q.sel===q.correcta;
 record(q,Q.sel,Q.conf,Q.mode);Q.res.push({q,sel:Q.sel,ok,conf:Q.conf});
 if(Q.mode==='simulacro')return next();
 Q.shown=true;document.querySelectorAll('.opt').forEach(b=>{if(b.dataset.l===q.correcta)b.classList.add('ok');else if(b.dataset.l===Q.sel)b.classList.add('bad')});
 $('#fb').innerHTML=fbHtml(q,ok,Q.conf);$('#ok').textContent=Q.i+1<Q.list.length?'Siguiente':'Ver resultados';
 document.querySelector('.conf').style.visibility='hidden';header();$('#fb').scrollIntoView({behavior:'smooth',block:'nearest'})}
function fbHtml(q,ok,conf){return `<div class="fb ${ok?'ok':'bad'}"><h3>${ok?'¡Correcto!':'Incorrecto · la respuesta es '+q.correcta}${ok&&conf==='seguro'?' · bono de seguridad ×1.5':''}${!ok&&conf==='seguro'?' · error peligroso, irá primero a tu repaso':''}</h3>
 <div>${esc(q.explicacion)}</div>${q.perla?`<div class="perla">Perla: ${esc(q.perla)}</div>`:''}${q.fuente?`<p class="small mute" style="margin:8px 0 0">Fuente: ${esc(q.fuente)}</p>`:''}</div>`}
function next(){if(Q.i+1<Q.list.length){Q.i++;renderQuiz()}else finishQuiz()}
function finishQuiz(){if(!Q)return;clearInterval(Q.tick);if(!Q.res.length){Q=null;return route()}Q.finished=true;save();location.hash='#banquear';route()}
function renderResults(){const n=Q.res.length,ok=Q.res.filter(r=>r.ok).length,pct=Math.round(ok/n*100),md=pct>=70?'feliz':pct>=40?'normal':'triste';
 $('#view').innerHTML=`<div class="card" style="max-width:780px;margin:auto">
 <div class="row" style="gap:18px"><div style="width:140px">${mascot(stageOf(levelInfo(S.xp).l),S.equip,md,'hop')}</div>
 <div><h1>${ok}/${n} correctas · ${pct}%</h1><p class="mute">+${S.coins-Q.coins0} monedas · +${S.xp-Q.xp0} XP${n-ok?' · '+(n-ok)+' preguntas pasan a tu repaso':''}</p>
 <div class="row"><button class="btn" id="again">Nuevo banqueo</button><a class="btn alt" href="#inicio" style="text-decoration:none">Ver misiones</a></div></div></div>
 <h2 class="sec">Revisión</h2>${Q.res.map((r,i)=>`<details ${!r.ok&&Q.mode==='simulacro'?'open':''} style="border-top:1px solid var(--line);padding:10px 0"><summary><b style="color:${r.ok?'var(--ok)':'var(--bad)'}">${r.ok?'✓':'✗'}</b> ${i+1}. ${esc(r.q.enunciado.slice(0,90))}${r.q.enunciado.length>90?'…':''}</summary>
 <p class="small">Tu respuesta: <b>${r.sel}</b> · Correcta: <b>${r.q.correcta}) ${esc(r.q.opciones[r.q.correcta])}</b></p>${fbHtml(r.q,r.ok,r.conf)}</details>`).join('')}</div>`;
 $('#again').onclick=()=>{Q=null;route()}}

function record(q,sel,conf,mode){ensureDaily();const d=S.daily,ok=sel===q.correcta,t=today();
 S.total++;d.n++;const c=S.course[q.curso]||(S.course[q.curso]={n:0,ok:0});c.n++;
 if(!d.courses.includes(q.curso))d.courses.push(q.curso);
 const a=S.ans[q.id]||{n:0,ok:0};a.n++;a.last=ok;S.ans[q.id]=a;
 if(ok){S.ok++;d.ok++;c.ok++;a.ok++;S.run++;S.bestRun=Math.max(S.bestRun,S.run);d.run=Math.max(d.run,S.run);if(q.dificultad==='Difícil')S.hardOk++;
  let coins=REW[q.dificultad]||5;if(conf==='seguro')coins=Math.round(coins*1.5);gain(coins,XPR[q.dificultad]||12);
  if(S.run%5===0){S.coins+=10;toast(S.run+' aciertos seguidos · +10')}}
 else{S.run=0;gain(0,3)}
 const s=S.srs[q.id];
 if(mode==='repaso'&&s){d.rev++;if(ok){s.box++;if(s.box>=4)delete S.srs[q.id];else{s.due=addDays(t,[1,3,7,15][s.box]);s.danger=false}}else{s.box=0;s.due=addDays(t,1);s.danger=s.danger||conf==='seguro'}}
 else if(!ok)S.srs[q.id]={box:0,due:t,danger:conf==='seguro'};
 if(d.n===10){if(S.lastDay===addDays(t,-1))S.streak++;else if(S.lastDay!==t)S.streak=1;S.lastDay=t;toast('Racha: '+S.streak+' día'+(S.streak>1?'s':''))}
 S.lastAct=t;checkLog();save()}

/* ---------- Repaso ---------- */
function vRepaso(){if(Q&&Q.mode==='repaso'&&!Q.finished){location.hash='#banquear';return}
 const due=dueList(),all=Object.keys(S.srs).length,danger=due.filter(q=>S.srs[q.id].danger).length;
 $('#view').innerHTML=`<div class="card" style="max-width:720px;margin:auto"><h1>Repaso espaciado</h1>
 <p>Las preguntas que fallas vuelven hoy, y luego a los 1, 3, 7 y 15 días cada vez que las aciertas. Al acertarlas 4 veces seguidas, salen del repaso.</p>
 <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;margin:16px 0">
  <div><div class="stat">${due.length}</div><span class="small mute">para hoy</span></div>
  <div><div class="stat" style="color:var(--bad)">${danger}</div><span class="small mute">errores peligrosos</span></div>
  <div><div class="stat">${all}</div><span class="small mute">en seguimiento</span></div></div>
 <button class="btn" id="rgo" style="width:100%" ${due.length?'':'disabled'}>${due.length?'Repasar ahora':'Nada pendiente por hoy'}</button>
 ${due.length?`<h3 class="sec">Pendientes</h3>${due.map(q=>`<div class="mission"><div class="t">${esc(q.enunciado.slice(0,100))}…<br><span class="tag">${esc(q.curso)}</span>${S.srs[q.id].danger?'<span class="tag D">Peligroso</span>':''}</div></div>`).join('')}`:''}</div>`;
 $('#rgo').onclick=()=>startQuiz(due,'repaso')}

/* ---------- Tienda ---------- */
function vTienda(){const li=levelInfo(S.xp),st=stageOf(li.l);
 $('#view').innerHTML=`<h1>Tienda</h1><p class="mute">Tienes <b><i class="coin"></i> ${S.coins}</b> monedas.</p>
 <h2 class="sec">Mis premios</h2><p class="small mute">Premios reales que tú defines y te das al canjearlos.</p>
 <div class="grid">${S.premios.map(p=>`<div class="card"><h3>${esc(p.nombre)}</h3><p class="row"><i class="coin"></i><b>${p.costo}</b></p>
  <div class="row"><button class="btn gold" data-buy="${p.id}" ${S.coins<p.costo?'disabled':''}>Canjear</button><button class="btn alt" data-del="${p.id}">Quitar</button></div></div>`).join('')}
  <form class="card" id="padd"><h3>Nuevo premio</h3><label for="pn">Nombre</label><input id="pn" required placeholder="Ej.: Salida al cine">
  <label for="pc" style="margin-top:8px">Costo en monedas</label><input id="pc" type="number" min="1" required value="200"><button class="btn" style="margin-top:10px">Agregar</button></form></div>
 ${S.canjes.length?`<h3 class="sec">Historial de canjes</h3>${S.canjes.slice(-10).reverse().map(c=>`<div class="small">${c.fecha} · ${esc(c.nombre)} · ${c.costo}</div>`).join('')}`:''}
 <h2 class="sec">Accesorios para ${esc(S.name)}</h2>
 <div class="shop">${ACC.map(a=>{const own=S.owned.includes(a.id),on=S.equip.includes(a.id);
  return `<div class="card item">${mascot(st,[a.id],'feliz')}<h3>${a.n}</h3>${own?`<button class="btn ${on?'':'alt'}" data-eq="${a.id}">${on?'Puesto':'Ponérselo'}</button>`:
  `<button class="btn gold" data-acc="${a.id}" ${S.coins<a.c?'disabled':''}><i class="coin"></i> ${a.c}</button>`}</div>`}).join('')}</div>
 <div id="confirmBox"></div>`;
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const p=S.premios.find(x=>x.id===b.dataset.buy);
  $('#confirmBox').innerHTML=`<div class="card" style="position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:10;width:min(92vw,380px);box-shadow:0 20px 60px rgba(0,0,0,.35)"><h3>¿Canjear “${esc(p.nombre)}” por ${p.costo} monedas?</h3><div class="row"><button class="btn gold" id="cy">Sí, canjear</button><button class="btn alt" id="cn">Cancelar</button></div></div>`;
  $('#cn').onclick=()=>$('#confirmBox').innerHTML='';$('#cy').onclick=()=>{S.coins-=p.costo;S.canjes.push({nombre:p.nombre,costo:p.costo,fecha:today()});save();toast('¡Disfruta: '+p.nombre+'!');route()}});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{S.premios=S.premios.filter(x=>x.id!==b.dataset.del);save();route()});
 $('#padd').onsubmit=e=>{e.preventDefault();S.premios.push({id:'p'+Date.now(),nombre:$('#pn').value.trim(),costo:Math.max(1,+$('#pc').value)});save();route()};
 document.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{const a=ACC.find(x=>x.id===b.dataset.acc);if(S.coins<a.c)return;S.coins-=a.c;S.owned.push(a.id);S.equip.push(a.id);save();toast(S.name+' estrena '+a.n.toLowerCase());route()});
 document.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const id=b.dataset.eq;S.equip=S.equip.includes(id)?S.equip.filter(x=>x!==id):[...S.equip,id];save();route()});
}

/* ---------- Progreso ---------- */
function vProgreso(){const cs=Object.entries(S.course).sort((a,b)=>b[1].n-a[1].n);
 $('#view').innerHTML=`<h1>Progreso</h1><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))">
 ${[[S.total,'respondidas'],[S.total?Math.round(S.ok/S.total*100)+'%':'—','aciertos totales'],[S.bestRun,'mejor racha de aciertos'],[streakNow(),'días de racha'],[S.canjes.length,'premios canjeados']].map(([v,l])=>`<div class="card"><div class="stat">${v}</div><span class="small mute">${l}</span></div>`).join('')}</div>
 <div class="grid" style="margin-top:14px"><div class="card"><h2>Aciertos por curso</h2>${cs.length?cs.map(([c,v])=>{const p=Math.round(v.ok/v.n*100);
  return `<div class="hbar"><span class="small"><b>${esc(c)}</b><br><span class="mute">${v.n} resp.</span></span><div class="bar"><i style="width:${p}%;background:${p>=70?'var(--ok)':p>=50?'var(--gold)':'var(--bad)'}"></i></div><span>${p}%</span></div>`}).join(''):'<p class="mute">Aún no hay datos. Banquea unas preguntas y aquí verás tus fortalezas y debilidades.</p>'}</div>
 <div class="card"><h2>Logros</h2>${LOG.map(l=>{const g=S.logros.includes(l.id);return `<div class="logro ${g?'got':''}"><div class="ic">${g?'★':'·'}</div><div><b>${l.n}</b><br><span class="small mute">${l.d}${g?'':' · +50 monedas'}</span></div></div>`}).join('')}</div></div>`}

/* ---------- Ajustes ---------- */
function vAjustes(){
 $('#view').innerHTML=`<h1>Ajustes</h1><div class="grid">
 <form class="card" id="fname"><h2>Tu mascota</h2><label for="mn">Nombre</label><input id="mn" value="${esc(S.name)}" maxlength="20"><button class="btn" style="margin-top:10px">Guardar</button></form>
 <div class="card"><h2>Copia de seguridad</h2><p class="small mute">Tu progreso vive en este navegador. Copia este texto para guardarlo o pasarlo a otro dispositivo, y pégalo abajo para restaurarlo.</p>
  <textarea id="bk" readonly>${esc(JSON.stringify(S))}</textarea><button class="btn alt" id="cp" style="margin-top:8px">Copiar</button>
  <label for="imp" style="margin-top:12px">Restaurar</label><textarea id="imp" placeholder="Pega aquí tu copia"></textarea><button class="btn" id="doimp" style="margin-top:8px">Restaurar progreso</button></div></div>
 <form class="card" id="fq" style="margin-top:14px"><h2>Agregar pregunta propia</h2><p class="small mute">Se guarda en este navegador. Para que quede en el banco oficial, pásamela en el chat.</p>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))">
  <div><label>Examen</label><div class="row">${['ENAM','RM','Preinternado'].map(e=>`<label style="font-weight:600;display:flex;gap:6px;align-items:center"><input type="checkbox" name="ex" value="${e}" style="width:20px;min-height:20px" checked>${e}</label>`).join('')}</div></div>
  <div><label for="qc">Curso</label><input id="qc" required list="cursos"><datalist id="cursos">${[...new Set(allQ().map(q=>q.curso))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
  <div><label for="qt">Tema</label><input id="qt"></div>
  <div><label for="qd">Dificultad</label><select id="qd"><option>Fácil</option><option selected>Media</option><option>Difícil</option></select></div></div>
 <label for="qe" style="margin-top:10px">Enunciado</label><textarea id="qe" required></textarea>
 ${LET.map(l=>`<label for="q${l}" style="margin-top:8px">Opción ${l}</label><input id="q${l}" ${l<'E'?'required':''}>`).join('')}
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));margin-top:8px"><div><label for="qk">Clave correcta</label><select id="qk">${LET.map(l=>`<option>${l}</option>`).join('')}</select></div><div><label for="qf">Fuente</label><input id="qf" placeholder="Ej.: ENAM 2024"></div></div>
 <label for="qx" style="margin-top:8px">Explicación</label><textarea id="qx" required></textarea>
 <label for="qp" style="margin-top:8px">Perla (opcional)</label><input id="qp">
 <button class="btn" style="margin-top:12px">Guardar pregunta</button>
 ${S.custom.length?`<p class="small mute" style="margin-top:12px">Tienes ${S.custom.length} pregunta(s) propias. <button type="button" class="btn alt" id="cpq" style="min-height:36px;padding:4px 10px">Copiar para enviar a Claude</button></p>`:''}</form>
 <div class="card" style="margin-top:14px"><h2>Zona peligrosa</h2><button class="btn red" id="rst">Borrar todo mi progreso</button><div id="rstc"></div></div>`;
 $('#fname').onsubmit=e=>{e.preventDefault();S.name=$('#mn').value.trim()||'Hemi';save();toast('Ahora se llama '+S.name)};
 const copy=(txt)=>{try{navigator.clipboard.writeText(txt).then(()=>toast('Copiado'),()=>toast('Selecciona y copia manualmente'))}catch(e){toast('Selecciona y copia manualmente')}};
 $('#cp').onclick=()=>copy($('#bk').value);
 $('#doimp').onclick=()=>{try{const o=JSON.parse($('#imp').value);if(typeof o!=='object'||o.xp===undefined)throw 0;S=Object.assign(def(),o);save();toast('Progreso restaurado');route()}catch(e){toast('Ese texto no es una copia válida')}};
 $('#fq').onsubmit=e=>{e.preventDefault();const op={};LET.forEach(l=>{const v=$('#q'+l).value.trim();if(v)op[l]=v});
  if(!op[$('#qk').value]){toast('La clave elegida no tiene texto');return}
  S.custom.push({id:'u'+Date.now(),examen:[...document.querySelectorAll('input[name=ex]:checked')].map(x=>x.value),curso:$('#qc').value.trim(),tema:$('#qt').value.trim(),dificultad:$('#qd').value,
   enunciado:$('#qe').value.trim(),opciones:op,correcta:$('#qk').value,explicacion:$('#qx').value.trim(),perla:$('#qp').value.trim(),fuente:$('#qf').value.trim()||'Propia'});save();toast('Pregunta guardada');route()};
 if($('#cpq'))$('#cpq').onclick=()=>copy(JSON.stringify(S.custom,null,1));
 $('#rst').onclick=()=>{$('#rstc').innerHTML='<p>Se perderán nivel, monedas, misiones y repaso. ¿Seguro?</p><button class="btn red" id="rsy">Sí, borrar</button>';$('#rsy').onclick=()=>{const keep=S.custom;S=def();S.custom=keep;save();toast('Progreso reiniciado');location.hash='#inicio';route()}};
}

const VIEWS={inicio:vInicio,banquear:vBanquear,repaso:vRepaso,tienda:vTienda,progreso:vProgreso,ajustes:vAjustes};
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{if(!Q||Q.finished||!$('#opts')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toUpperCase();
 if(LET.includes(k))pick(k);else if('12345'.includes(k)&&k)pick(LET[+k-1]);else if(k==='S')setConf(Q.conf==='seguro'?'dudo':'seguro');else if(e.key==='Enter'){e.preventDefault();if(Q.sel)doConfirm()}});
route();
}
</script>
</body>
</html>
```

### 6.2 `D:\App de banqueo JorG\preguntas.js`

```js
// =====================================================================
//  BANCO DE PREGUNTAS — Banqueo JorG
//  Cada pregunta sigue este formato. Las marcadas con ejemplo:true son
//  de demostración y se pueden borrar cuando empiecen a llegar las tuyas.
//  examen: cualquier combinación de "ENAM", "RM", "Preinternado"
//  dificultad: "Fácil" | "Media" | "Difícil"
// =====================================================================
window.PREGUNTAS = [
  {
    id: "ej-001", ejemplo: true,
    examen: ["ENAM", "Preinternado"], curso: "Pediatría", tema: "Exantemas virales",
    dificultad: "Fácil",
    enunciado: "Lactante de 10 meses con fiebre de 39.5 °C durante 3 días, en buen estado general. Al desaparecer la fiebre aparece un exantema maculopapular rosado que inicia en el tronco. ¿Cuál es el agente etiológico más probable?",
    opciones: {
      A: "Parvovirus B19",
      B: "Herpesvirus humano 6",
      C: "Virus del sarampión",
      D: "Streptococcus pyogenes",
      E: "Virus de la rubéola"
    },
    correcta: "B",
    explicacion: "Es el exantema súbito (roséola infantum), típico entre los 6 meses y 2 años. La clave es la secuencia: fiebre alta por 3–5 días con buen estado general y, cuando cae la fiebre, aparece el exantema en tronco que se extiende a cuello y extremidades. Parvovirus B19 da 'mejillas abofeteadas'; el sarampión tiene exantema CON fiebre, pródromo catarral y manchas de Koplik; la escarlatina da exantema en 'lija' con líneas de Pastia; la rubéola, adenopatías retroauriculares y occipitales.",
    perla: "La complicación más frecuente del exantema súbito es la convulsión febril.",
    fuente: "Pregunta de ejemplo"
  },
  {
    id: "ej-002", ejemplo: true,
    examen: ["ENAM", "RM", "Preinternado"], curso: "Ginecología y Obstetricia", tema: "Preeclampsia",
    dificultad: "Fácil",
    enunciado: "Gestante de 34 semanas con PA 165/110 mmHg, cefalea intensa y proteinuria. ¿Cuál es el fármaco de elección para prevenir las convulsiones?",
    opciones: {
      A: "Diazepam",
      B: "Fenitoína",
      C: "Sulfato de magnesio",
      D: "Nifedipino",
      E: "Labetalol"
    },
    correcta: "C",
    explicacion: "En preeclampsia con signos de severidad, el sulfato de magnesio es el fármaco de elección para prevenir y tratar la eclampsia; ha demostrado ser superior al diazepam y a la fenitoína. El nifedipino y el labetalol sirven para controlar la presión arterial, pero no previenen las convulsiones.",
    perla: "El primer signo de toxicidad por magnesio es la pérdida del reflejo rotuliano; el antídoto es el gluconato de calcio.",
    fuente: "Pregunta de ejemplo"
  },
  {
    id: "ej-003", ejemplo: true,
    examen: ["ENAM", "RM"], curso: "Medicina Interna", tema: "Trastornos del potasio",
    dificultad: "Media",
    enunciado: "Paciente con enfermedad renal crónica, potasio sérico de 7.2 mEq/L y ECG con ondas T picudas y QRS ensanchado. ¿Cuál es la primera medida terapéutica?",
    opciones: {
      A: "Insulina regular más dextrosa",
      B: "Gluconato de calcio endovenoso",
      C: "Salbutamol nebulizado",
      D: "Bicarbonato de sodio",
      E: "Furosemida endovenosa"
    },
    correcta: "B",
    explicacion: "Con cambios en el ECG, lo primero es estabilizar la membrana del miocardio con gluconato de calcio EV: actúa en minutos aunque NO baja el potasio. Después se redistribuye el potasio hacia la célula (insulina con glucosa, β2 agonistas) y finalmente se elimina del cuerpo (diuréticos, resinas, diálisis).",
    perla: "Orden mental: Estabilizar → Redistribuir → Eliminar.",
    fuente: "Pregunta de ejemplo"
  },
  {
    id: "ej-004", ejemplo: true,
    examen: ["ENAM", "Preinternado"], curso: "Cirugía General", tema: "Patología biliar",
    dificultad: "Fácil",
    enunciado: "Mujer de 45 años con dolor en hipocondrio derecho de 12 horas, fiebre y signo de Murphy positivo. ¿Cuál es el examen de imagen inicial?",
    opciones: {
      A: "Tomografía abdominal",
      B: "Ecografía abdominal",
      C: "CPRE",
      D: "Colangiorresonancia",
      E: "Gammagrafía HIDA"
    },
    correcta: "B",
    explicacion: "La ecografía es el examen de primera línea ante sospecha de colecistitis aguda: muestra cálculos, engrosamiento de la pared (>4 mm), líquido perivesicular y Murphy ecográfico. La gammagrafía HIDA es la más sensible y específica, pero no es el examen inicial. La CPRE es diagnóstica y terapéutica para coledocolitiasis, no para colecistitis.",
    perla: "Dolor en HCD + fiebre + Murphy = colecistitis hasta demostrar lo contrario.",
    fuente: "Pregunta de ejemplo"
  },
  {
    id: "ej-005", ejemplo: true,
    examen: ["ENAM", "RM", "Preinternado"], curso: "Salud Pública", tema: "Pruebas diagnósticas",
    dificultad: "Fácil",
    enunciado: "La sensibilidad de una prueba diagnóstica se define como:",
    opciones: {
      A: "La proporción de sanos que tienen una prueba negativa",
      B: "La proporción de enfermos que tienen una prueba positiva",
      C: "La probabilidad de estar enfermo si la prueba es positiva",
      D: "La probabilidad de estar sano si la prueba es negativa",
      E: "La proporción de resultados correctos entre todos los evaluados"
    },
    correcta: "B",
    explicacion: "Sensibilidad = verdaderos positivos / total de enfermos. La opción A es la especificidad, la C el valor predictivo positivo, la D el valor predictivo negativo y la E la exactitud.",
    perla: "SnNout: una prueba muy sensible con resultado negativo descarta. SpPin: una muy específica con resultado positivo confirma.",
    fuente: "Pregunta de ejemplo"
  },
  {
    id: "ej-006", ejemplo: true,
    examen: ["ENAM", "RM"], curso: "Infectología", tema: "ITS",
    dificultad: "Media",
    enunciado: "Adulto con chancro indoloro en el surco balanoprepucial y VDRL reactivo, sin alergias. ¿Cuál es el tratamiento de elección?",
    opciones: {
      A: "Penicilina G benzatínica 2.4 millones UI IM, dosis única",
      B: "Ceftriaxona 250 mg IM, dosis única",
      C: "Doxiciclina 100 mg VO cada 12 h por 7 días",
      D: "Azitromicina 1 g VO, dosis única",
      E: "Penicilina G cristalina EV por 14 días"
    },
    correcta: "A",
    explicacion: "En la sífilis temprana (primaria, secundaria y latente precoz) el tratamiento es penicilina G benzatínica 2.4 millones UI IM en dosis única. La sífilis latente tardía requiere 3 dosis semanales; la neurosífilis, penicilina G cristalina EV por 10–14 días. La doxiciclina es alternativa en alérgicos (14 días). La ceftriaxona IM es tratamiento de gonorrea.",
    perla: "Si a las horas del tratamiento aparecen fiebre, malestar y mialgias, piensa en la reacción de Jarisch-Herxheimer.",
    fuente: "Pregunta de ejemplo"
  }
];
```

---

## 7. Plan de trabajo en Claude Code

Acordado el 24 de noviembre de 2026. Se marca cada fase al terminarla.

- [x] **Fase 0: estructura base y entorno.** Repositorio, versión 1 exacta (md5 verificado), `.gitattributes` (LF), `.editorconfig`, `.gitignore`, `package.json` con `npm run dev` (servidor sin dependencias) y `README.md`.
- [x] **Fase 1: pruebas y validador.** 191 pruebas con Playwright por `http://` y por `file://`: las 6 vistas, teclado, filtros, simulacro con reloj simulado, reglas (XP, monedas, confianza, repaso, racha, misiones y logros), tienda, ajustes, y el banco real completo. 3 errores conocidos marcados con `test.fail`. Capturas a 390 y 1280 px, modo oscuro y las 5 etapas (la etapa 4 se revisó y se ve bien). Validador `npm run validar` y plantilla en `preguntas.js` (adelantados de la fase 4).
- [x] **Fase 2: reestructura.** `index.html` separado en `css/estilos.css` y 12 archivos en `js/` (scripts clásicos), con formato legible (Prettier). El comportamiento no cambió: las 191 pruebas pasan igual por `http://` y `file://`. El guardado queda aislado en `js/estado.js` para llevarlo a la nube en la fase 5.
- [x] **Fase 3: errores conocidos y Cuaderno de errores.** Cuaderno de errores (sección 3.14) con migración de las "preguntas propias". Los 10 errores conocidos corregidos, cada uno con su prueba (tabla en la sección 5). `REPASO_DIAS` y `SIM_SEGUNDOS` quedan como valores ajustables en `js/reglas.js`. 255 pruebas.
- [x] **Fase 4: diseño de Hemi y progresión.** Hemi nuevo en SVG por capas (5 etapas, 4 colores de salud, 13 ánimos, accesorios y exclusivos), motor de progreso (exámenes con nota, XP por dificultad, bonus, metas por etapa, salud, ánimos, rachas, consumibles, 12 logros), "No repetir preguntas", Memoria y "Mis bancos" (repetir a los 5 días). Fase 4c: catálogo de Jorge (30 accesorios a la venta y 13 exclusivos dibujados, prendas de etapa como exclusivos, filtros por espacio, rarezas y variantes de comportamiento). Fase 4d: Hemi redibujado al estilo de las láminas de Jorge (línea fina tipo *Rick y Morty*, sombra cel, guantes blancos, mochila de cuero, los 43 accesorios con volumen y fieles a su descripción) y "Hemi vivo" (respira, parpadea, saluda y se mueve según el ánimo). Pendiente: animaciones y sonidos del catálogo, y los 36 accesorios "Más adelante".
- [x] **Fase 5: cuentas y sincronización.** Supabase por su API HTTP, sin librería ni CDN (sección 3.15). Crear cuenta (usuario, correo, contraseña y aviso de privacidad), entrar, recuperar contraseña, confirmar el correo, cerrar sesión y borrar la cuenta. Progreso, premios y cuaderno por usuario en la nube, con reglas que impiden ver o cambiar datos ajenos (`supabase/esquema.sql`). Funciona sin conexión y sincroniza al volver; si dos dispositivos cambiaron, se combinan. El progreso local existente pasa a la cuenta. Sin configuración, la app sigue en modo local (el artifact de claude.ai queda como vista previa sin cuentas). Probado con un Supabase falso: varios dispositivos, sin conexión, correos y sesión vencida. Proyecto **banqueo-jorg** creado en São Paulo y conectado; las reglas de la base de datos se comprobaron dentro de Supabase. Falta configurar la URL de la app y el correo propio en el panel (`supabase/LEEME.md`).
- [x] **Correcciones del 4 de diciembre de 2026.** Inicio con fondo `#CCE2E4`, más ancho y con la guía "?"; Hemi más animado, con caras sonriente y eufórica y mirada que sigue al cursor; pose y animación propias para los 43 accesorios de la tienda; "Pruébate" con "Muy difícil", cantidad libre, 70 s por pregunta en simulacro (con su duración a la vista) y "Especialidad" (ver la sección 5).
- [x] **Tienda por etapas (15 de diciembre de 2026).** Los 79 accesorios en la tienda desde el primer día; lo que aún no te toca sale como un disco de tejido con "?" que se agrieta nivel a nivel y se despega al llegar a la etapa (sección 3.10). Pose del afro (saca un lapicero, un caramelo o una ficha) y, en Inicio, reposo con la melena (sección 3.3).
- [x] **Etapas en los niveles 8, 20, 28 y 36 y precios confirmados (18 de diciembre de 2026).** Grietas de la tienda repartidas de nuevo para esos niveles (secciones 3.3, 3.4 y 3.10).
- [x] **Logros de largo aliento (19 de diciembre de 2026).** Banco de sangre, Ferritina (Hierro de reserva) y Célula madre, con la medalla de platino, el escudo de ferritina y el halo de célula madre (secciones 3.9 y 3.10).
- [x] **Medalla de platino y cara de mewing (20 de diciembre de 2026).** Ilustraciones de Jorge recortadas, la cara según el ánimo, el video de Banco de sangre como pausa de la app y Hemi que imita el video en la tienda y en Inicio (secciones 3.3, 3.9 y 3.10).
- [x] **Tiempo a gusto, EsSalud y Cuaderno en Repaso (21 de diciembre de 2026).** En Simulacro cada estudiante elige el tiempo total (horas y minutos; si no, 70 s por pregunta) y Mis bancos lo recuerda; el cronómetro muestra horas; "Preinternado" pasa a "EsSalud"; el Cuaderno de errores pasa de Ajustes a Repaso (secciones 3.6, 3.7 y 3.14).
- [x] **Escudo de ferritina (22 de diciembre de 2026).** Ilustración de Jorge en Hemi, 4 escenas al ganar el logro y pose que las repite en la tienda (secciones 3.3 y 3.9).
- [x] **Halo de célula madre (22 de diciembre de 2026).** Ilustración de Jorge en piezas que giran, células tristes con Hemi triste, 4 escenas al ganar el logro y pose que las repite en la tienda (secciones 3.3 y 3.9).
- [x] **Gorro de «¡Aprobé!» (22 de diciembre de 2026).** Primero de los accesorios "en el taller": ilustración de Jorge, con su secuencia al aprobar y en la tienda (secciones 3.3 y 3.10).
- [x] **Bufanda de madrugada (22 de diciembre de 2026).** Segundo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Polo «Yo ♥ la hemoglobina» (22 de diciembre de 2026).** Tercer accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Linterna de pupilas (22 de diciembre de 2026).** Cuarto accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Termómetro de racha (22 de diciembre de 2026).** Quinto accesorio que sale "del taller": ilustración de Jorge cuyo líquido sube con los días de racha (secciones 3.3 y 3.10).
- [x] **Martillo de reflejos (22 de diciembre de 2026).** Sexto accesorio que sale "del taller" y primero de Externo, con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Botas de jebe (22 de diciembre de 2026).** Séptimo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Sombrero de SERUMS (22 de diciembre de 2026).** Octavo accesorio que sale "del taller", con la ilustración de Jorge y su mariposa de racha (secciones 3.3 y 3.10).
- [x] **Gafas anti-Krebs (22 de diciembre de 2026).** Noveno accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Mascarilla de burbujas (22 de diciembre de 2026).** Décimo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Corbatín de pediatra (22 de diciembre de 2026).** Undécimo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Gorra «Modo Maratón» (22 de diciembre de 2026).** Duodécimo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Historia clínica de tu racha (22 de diciembre de 2026).** Decimotercer accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Moño de concentración (22 de diciembre de 2026).** Decimocuarto accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Linterna de guardia nocturna (22 de diciembre de 2026).** Decimoquinto accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Lentes de profesor de anatomía (23 de diciembre de 2026).** Decimosexto accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Porta-suero compañero (23 de diciembre de 2026).** Decimoséptimo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Bata manchada de café (23 de diciembre de 2026).** Decimoctavo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Sombrero de chalán (23 de diciembre de 2026).** Decimonoveno accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Ambo de sala de operaciones (23 de diciembre de 2026).** Vigésimo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Terno de sustentación (24 de diciembre de 2026).** Vigésimo primer accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Zapatos de graduación (24 de diciembre de 2026).** Otro accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Ambo «Circulación» (24 de diciembre de 2026).** Otro accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Estetoscopio dorado (25 de diciembre de 2026).** Otro accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Aura de 20/20 (25 de diciembre de 2026).** Otro accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **N95 de batalla (24 de diciembre de 2026).** Vigésimo segundo accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Escudo anti-preguntas trampa (24 de diciembre de 2026).** Vigésimo cuarto accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Bigote de morsa sabia (24 de diciembre de 2026).** Vigésimo quinto accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Monóculo del diagnóstico diferencial (24 de diciembre de 2026).** Otro accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Patines de emergencia (25 de diciembre de 2026).** Otro accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Estela de oxígeno (25 de diciembre de 2026).** Otro accesorio que sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **17 logros normales (24 de diciembre de 2026).** Con su avance en Progreso; Investigador en 5 rangos (sección 3.9). Faltan los 6 legendarios.
- [x] **5 logros secretos (25 de diciembre de 2026).** Con la 6.ª etapa y el Modo Leyenda (sección 3.9). La corona de hemoglobina y Plaqui ya tienen la ilustración de Jorge (sección 3.3); faltan las de la bata y la credencial de jefe.
- [x] **Aureola de santo de guardia (26 de diciembre de 2026).** Sale "del taller", con la ilustración de Jorge (secciones 3.3 y 3.10).
- [x] **Traje EPP de primera línea (26 de diciembre de 2026).** El último con precio que quedaba "en el taller" (secciones 3.3 y 3.10).
- [ ] **Fase 6: contenido real.** Preguntas de Jorge (pueden cargarse en paralelo desde ya), premios por defecto y borrar las preguntas de ejemplo.
- [ ] **Fase 7: publicación.** Dirección pública (Cloudflare Pages o Netlify desde el repositorio privado), app instalable (ícono, pantalla completa, uso sin conexión), aviso de privacidad y términos, y dominio propio opcional.
  - **Dirección pública (22 de diciembre de 2026):** https://banqueo-withhemi.asips7879.workers.dev (Cloudflare Workers). Se actualiza sola con cada cambio en `main`. `wrangler.jsonc` limita lo publicado a la app; una carpeta nueva que la app cargue se agrega ahí (lo vigila `tests/publicacion.spec.js`).
  - **Aviso del repaso con la app cerrada:** notificación en el celular o la PC cuando toca repasar (días 1, 3, 7 y 15). Necesita la app instalable y un envío programado desde Supabase. Dentro de la app ya existe el cartel "Hora de repasar" (sección 3.7).
  Notas para la app instalable (PWA), anotadas el 4 de diciembre de 2026; se hace al final, cuando la app esté completa:
  - Solo se instala desde una dirección https. La versión con doble clic (`file://`) debe seguir funcionando, aunque no se pueda instalar.
  - Las preguntas nuevas y los cambios tienen que llegar solos a quien ya la instaló, sin quedarse con la copia vieja.
  - En iPhone no hay botón "Instalar": se instala desde Safari → Compartir → "Agregar a inicio". Explicarlo dentro de la app.
  - La fuente Nunito viene de Google Fonts: guardarla para que la app se vea igual sin conexión. El ícono, con Hemi.
  - Antes de abrirla a estudiantes: correo propio (SMTP) y la dirección de la app en Supabase (`supabase/LEEME.md`, pasos 3 y 4).
  - Decidir qué hacer con el banco: al publicarla, `preguntas.js` se puede descargar con la dirección aunque no se tenga cuenta.
