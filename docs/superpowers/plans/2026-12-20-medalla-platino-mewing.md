# Medalla de platino, cara de mewing y video del logro: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** la medalla de platino y la «Cara de mewing» salen recortadas de las ilustraciones de Jorge, el logro «Banco de
sangre» las da y las pone, y al ganarlo la app se pausa para mostrar el video.

**Architecture:** un programa de recorte (Python, solo desarrollo) deja imágenes `.webp` en `img/logros/` e
`img/caras/`; `js/mascota.js` las dibuja con `<image>` como los peinados. La regla de qué cara se ve va en `hemi()`.
El logro pasa a dar dos objetos (`item` puede ser lista) y a ponerlos (`equipa`). Un cartel nuevo
(`js/vistas/celebracion.js`, `<dialog>`) pasa el video cuando `checkLog()` gana un logro con `video`.

**Tech Stack:** HTML, CSS y JavaScript puros (scripts clásicos); Playwright; Python + OpenCV y ffmpeg solo para
preparar archivos (`docs/hemi/recorte/`, venv `~/recorte-venv`, `python -I`).

**Spec:** `docs/superpowers/specs/2026-12-20-medalla-platino-mewing-design.md`

## Global Constraints

- Sin dependencias nuevas; `index.html` abre con doble clic (proyecto `file` de las pruebas). Prettier solo con
  `npx prettier --write css js tests` (nunca index.html).
- Nombres exactos: logro «Banco de sangre»; accesorios «Medalla de platino» y «Cara de mewing».
- Logro: `S.total >= 18000`; da 300 monedas (una sola vez, por `S.pagos['logro:bancoSangre']`), `medallaPlatino` y
  `caraMewing`, y pone los dos. Ningún otro logro pone accesorios.
- Nada tapa ni cambia el color del cuerpo de Hemi; mochila y burbujas siempre a la vista; lo que no es cara no tapa
  ojos, cejas ni mano.
- Cara de mewing visible solo con: sonriente, feliz, saltando, euforico, celebrando, serio, pensando (cara normal);
  cansado (cara cansada); agotado (cara agotada). Con triste, muy_triste, enojado, dormido, obnubilado o indignado:
  la cara propia de Hemi.
- Archivos: video `video/banco-sangre.mp4` vertical 9:16, 720×1280, H.264 + AAC, ≤ 1,2 MB; foto fija
  `img/logros/banco-sangre.webp`; los dos se piden solo al ganar el logro.
- Partidas viejas cargan; la que ya tiene el logro recibe la cara (sin ponérsela) y no ve el video.
- Láminas a Jorge antes de subir. Push solo a `logros-legendarios`; nada a main; sin PR.

## Review Focus

1. Gana el logro en medio de un simulacro: el reloj no corre mientras mira el video y no se acaba el examen detrás del
   cartel. → prueba en Task 4.
2. Gana el logro con otro cartel abierto (la alarma «Hora de repasar»): el video queda encima y, al cerrarlo, la
   alarma sigue. → prueba en Task 4.
3. Dos Hemis con la cara en la misma página (Inicio y tienda): ids únicos y nada se mezcla. → prueba en Task 2.
4. Cara puesta con lentes, gorro o peinado de imagen: los lentes caen sobre los ojos de la cara y el pelo no la tapa
   más que hoy a los ojos. → prueba en Task 2.
5. Sincronizar con otro dispositivo que ganó el logro: llegan los dos objetos y las monedas no se duplican. → prueba en
   Task 3.

---

### Task 1: Archivos (recorte, colores y video)

**Files:**
- Create: `docs/hemi/recorte/medalla.py`, `docs/hemi/recorte/video.py`, `docs/hemi/referencias/medalla-platino/{35,36,37,38,39,53,54,55,56,guino}.webp`,
  `img/logros/medalla-platino.webp`, `img/caras/mewing-{normal,guino,cansado,agotado}-{normal,hierro,palido,blanco}.webp`
  (16), `video/banco-sangre.mp4`, `img/logros/banco-sangre.webp`, `tests/pixeles.js`, `tests/medalla-platino.spec.js`
- Modify: `docs/hemi/recorte/README.md`, `scripts/servidor.js` (`'.mp4': 'video/mp4'`), `tests/peinados.spec.js`
  (usa los ayudantes movidos)

**Interfaces:**
- Produces: las filas que imprime `medalla.py` para `js/mascota.js`:
  `MEDALLA_IMG = [x, y, w, h]` y `CARA_IMG = [x, y, w, h]` (unidades de Hemi; la misma caja para las 4 caras).
- Produces: `tests/pixeles.js` exporta `pintar, accesorioEn, fotos, enPixeles, tapadosPx, OJOS_PUNTOS, MOCHILA`
  (movidos tal cual desde `tests/peinados.spec.js`).

- [ ] **Step 1: Guardar las referencias.** Imágenes 35–39, 53–56 (en
  `/tmp/claude-0/-home-user-app-banqueo/3e8f020b-35fd-5491-97f4-6d96a6eaa3b0/images/`) y el último cuadro del video
  (guiño) a `docs/hemi/referencias/medalla-platino/` como `.webp` calidad 90.
- [ ] **Step 2: Mover los ayudantes de píxeles** a `tests/pixeles.js`; correr
  `npx playwright test tests/peinados.spec.js --project=http`. Expected: todo pasa igual que antes.
- [ ] **Step 3: Escribir las pruebas de archivos** en `tests/medalla-platino.spec.js`:
  `'los archivos de la medalla, las caras y el video existen y pesan poco'` (con `fs.statSync`: cada `.webp` < 60 KB,
  el `.mp4` ≤ 1 258 291 bytes) y `'el servidor manda el video como video/mp4'` (solo proyecto `http`).
  Correr: Expected FAIL (no existen).
- [ ] **Step 4: Escribir `medalla.py <medalla|caras>`** reusando `leer`, `guardar`, `limpiar` de `recortar.py`.
  - Medalla (de la 39): cinta y medalla, sin fondo. La cinta nace a los lados del hoyo (fuera del círculo
    `HOYO` 118,109 r42) y baja por el cuerpo; la medalla cuelga bajo el cuerpo (y ≈ 168–196). Recorta lo que salga
    del cuerpo salvo el disco de la medalla.
  - Caras (35, cuadro del guiño, 56 sin mano ni nube, 55): escala y mueve para que los centros de los ojos caigan en
    `OJOS` (94,90) y (142,90). Máscara: elipse dentro del hoyo con borde difuminado ~6 unidades.
  - Color: la piel (píxeles cerca del tono de piel de la referencia) se multiplica canal a canal por
    `PIEL[salud].hondo / piel_ref`; ojos, cejas, boca y líneas quedan iguales. Una salida por color de `PIEL`.
  - Imprime `MEDALLA_IMG` y `CARA_IMG`.
- [ ] **Step 5: Video.** Pasar a `docs/hemi/recorte/video.py <entrada> <salida> 9:16` el prototipo aprobado
  (`scratchpad/medalla/video/vertical.py`): cámara que sigue la caja de Hemi (sin el globo) suavizada ±6
  cuadros, encuadre 4:5 abajo y piernas pegadas abajo cuando llegan al borde; arriba, cielo de confeti hecho
  con los costados del video (x 0–260 y 1780–1920, sin las 100 filas de arriba) de otros cuadros, sin espejo,
  con la luz pareja (medida solo en el fondo) y uniones de 24 px; unión con el video difuminada en 60 px; globo «¡BYE BYE!» (zona x 1240–1760, y 30–480 del original, con el emoji) borrado con el fondo liso de
  alrededor (sin tocar las burbujas celestes) y pegado arriba a la derecha de la parte 4:5, al 42 % del ancho.
  Salida 720×1280, CRF 24, AAC 96k, `-movflags +faststart` (~1,03 MB). Foto fija = último cuadro, 720×1280
  `.webp`. Anotar el uso en el README.
- [ ] **Step 6: Correr las pruebas del Step 3.** Expected: PASS.
- [ ] **Step 7: Commit** («Medalla de platino: recortes, caras por color y video del logro»).

### Task 2: Medalla y Cara de mewing en el dibujo

**Files:**
- Modify: `js/mascota.js`, `js/catalogo.js`, `css/estilos.css` (solo si hace falta para `image`)
- Test: `tests/medalla-platino.spec.js`, `tests/peinados.spec.js` (`VISIBLES` ya incluye `medallaPlatino`)

**Interfaces:**
- Consumes: `MEDALLA_IMG`, `CARA_IMG` de Task 1; `tests/pixeles.js`.
- Produces: `caraVisible(animo: string, indignado: boolean) -> null | 'normal' | 'cansado' | 'agotado'` en
  `js/mascota.js`; catálogo `caraMewing`; `DIBUJO_ACC.caraMewing`.

- [ ] **Step 1: Pruebas que fallan** (en `tests/medalla-platino.spec.js`):
  - `'la medalla de platino es la imagen recortada y no tapa cara, mochila ni burbujas'`: el `<g
    data-accesorio="medallaPlatino">` tiene un `<image href="img/logros/medalla-platino.webp">`; `tapadosPx` con y sin
    medalla da `[]` para `OJOS_PUNTOS` y `MOCHILA`; en (118,185) `accesorioEn` da `medallaPlatino`.
  - `'caraVisible decide qué cara se ve'`: tabla exacta de Global Constraints, más indignado → `null` con cualquier
    ánimo.
  - `'con la cara puesta se ve la imagen y no los ojos ni la boca de Hemi'`: para cada ánimo con cara, hay un
    `<image href="img/caras/mewing-<cara>-<salud>.webp">` y no hay `.hemi-boca` ni pupilas; con triste, dormido,
    enojado e indignado no hay `<image>` de cara y sí ojos propios; con cansado y agotado sigue el `.hemi-efecto` del sudor
    encima de la cara.
  - `'la cara toma el color de Hemi sin costura'` (4 saludes): en 12 puntos del borde de la cara y 12 justo afuera,
    diferencia de color < 24 por canal; y el promedio del centro del hoyo se acerca al `hondo` de esa salud.
  - `'los lentes caen sobre los ojos de la cara de mewing'`: con `lentesRatonBiblioteca` + `caraMewing`, `accesorioEn`
    en `OJOS` da los lentes.
  - `'dos Hemis con la cara en la misma página no repiten ids'`.
  - `'la cara de mewing está en la tienda como exclusiva'`: catálogo `caraMewing` con `espacio:'cara'`,
    `rareza:'Exclusivo'`, `c:null`, `obtiene:'Logro «Banco de sangre»'`.
  Correr: Expected FAIL.
- [ ] **Step 2: Medalla.** `DIBUJO_ACC.medallaPlatino = { capa:'cuello', corrido:[0,0], svg: () => <image> }` con
  `MEDALLA_IMG`, `preserveAspectRatio="none"` (como `peloImg`). Borrar la medalla SVG de platino (plata y oro siguen).
- [ ] **Step 3: Cara.** `caraVisible` con un objeto `{ ánimo: cara }`. En `hemi()`, si `puesto` incluye `caraMewing`
  y `caraVisible(animo, indignado)` no es `null`: no dibujar ojeras de etapa 3, ojos ni boca; en su lugar
  `<g data-accesorio="caraMewing" class="hemi-ojos"><image href="img/caras/mewing-<cara>-<salud>.webp" …CARA_IMG/></g>`,
  y si `a.ojosFin` existe, la cara `guino` en `.hemi-ojos-fin` (opacity 0), igual que hoy con los ojos.
  `DIBUJO_ACC.caraMewing = { capa:'cara', svg: () => '' }`. Catálogo: entrada junto a `medallaPlatino`; textos con
  design:ux-copy (el «Qué hace» dice que vuelve a su cara cuando está triste, enojado o dormido).
- [ ] **Step 4: Correr** `npx playwright test tests/medalla-platino.spec.js tests/peinados.spec.js --project=http`.
  Expected: PASS.
- [ ] **Step 5: Lámina** (scratchpad): Hemi con medalla, con cara, con los dos, en los 4 colores y con cansado,
  agotado, triste. Mirarla antes del commit.
- [ ] **Step 6: Commit.**

### Task 3: El logro da y pone los dos objetos

**Files:**
- Modify: `js/reglas.js` (`bancoSangre`), `js/logica.js` (`checkLog`, `bloqueo`, `alternarAccesorio`),
  `js/estado.js` (`migrar`), `js/vistas/tienda.js` (`despegueHtml`), `js/vistas/progreso.js` (`premioDeLogro`)
- Test: `tests/medalla-platino.spec.js`, `tests/reglas.spec.js`, `tests/etapas-tienda.spec.js`, `tests/cuentas.spec.js`

**Interfaces:**
- Produces: `itemsDe(l) -> string[]` en `js/logica.js` (`[].concat(l.item || [])`); `equipar(id)` en `js/logica.js`
  (quita lo del mismo espacio y pone `id`; `alternarAccesorio` la usa). Logro:
  `item: ['medallaPlatino', 'caraMewing'], equipa: true`.

- [ ] **Step 1: Pruebas que fallan:**
  - `'Banco de sangre da 300 monedas, la medalla y la cara, y se las pone'`: estado con bigote y medalla de plata
    puestos y `total: 18000` → `owned` incluye los dos, `equip` incluye los dos y ya no el bigote ni la plata,
    `coins` +300, recargar no suma otra vez.
  - `'ningún otro logro pone su accesorio'`: Ferritina con `streak: 240` → `owned` tiene el escudo, `equip` no.
  - `'partida vieja con el logro recibe la cara sin ponérsela'`: `logros` con `bancoSangre`, `owned` con la medalla
    → al abrir `owned` incluye `caraMewing`, `equip` igual que antes, `coins` igual.
  - `'las dos tarjetas cerradas muestran el avance 9 000 / 18 000'` (extender la de `etapas-tienda.spec.js:85`).
  - `'Progreso nombra los dos premios'`: texto `+300 monedas y Medalla de platino (exclusivo) y Cara de mewing
    (exclusivo)`.
  - `'sincronizar con quien ganó Banco de sangre trae los dos objetos sin monedas dobles'` (en `cuentas.spec.js`, con
    la nube falsa); en ese dispositivo no sale el video.
  Correr: Expected FAIL.
- [ ] **Step 2: Implementar** `itemsDe` y `equipar`; `checkLog` entrega cada item de `itemsDe(l)` y, con `l.equipa`,
  llama `equipar`; `bloqueo`, `despegueHtml` y `premioDeLogro` buscan con `itemsDe(x).includes(a.id)`; `migrar`
  agrega `caraMewing` a `owned` si `logros` tiene `bancoSangre`.
- [ ] **Step 3: Ajustar** la prueba de `reglas.spec.js:564` al texto nuevo del premio.
- [ ] **Step 4: Correr** `npx playwright test tests/medalla-platino.spec.js tests/reglas.spec.js tests/etapas-tienda.spec.js tests/cuentas.spec.js --project=http`.
  Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 4: Cartel con el video

**Files:**
- Create: `js/vistas/celebracion.js`
- Modify: `index.html` (script después de `alarma.js`), `js/reglas.js` (`video: 'banco-sangre'`), `js/logica.js`
  (`checkLog`), `js/vistas/banquear.js` (reloj del simulacro), `css/estilos.css`
- Test: `tests/medalla-platino.spec.js`; pruebas que ganan el logro (`reglas.spec.js:550`, `:583`)

**Interfaces:**
- Consumes: `itemsDe` (Task 3).
- Produces: `celebrar(l: logro, premio: string[])` en `js/vistas/celebracion.js`: abre `<dialog id="celebra"
  class="celebra" role="dialog" aria-modal="true" aria-labelledby="celebra-titulo">` con `showModal()`.
  `checkLog` llama `celebrar` en lugar de `toast` cuando `l.video`.

- [ ] **Step 1: Pruebas que fallan:**
  - `'al ganar Banco de sangre sale el video al instante, sin toast'`: `#celebra` abierto con
    `video[src="video/banco-sangre.mp4"]`, `playsinline`; ningún toast «Logro: Banco de sangre».
  - `'Saltar y Esc llevan al cierre; Continuar cierra'`: tras «Saltar» (o Esc) se ve «¡Logro: Banco de sangre!»,
    «+300 monedas · Medalla de platino · Cara de mewing» y «Continuar»; «Continuar» cierra y devuelve el foco.
  - `'si el navegador no deja sonido, pasa sin sonido con «Activar sonido»'` (forzar que `play()` rechace la primera
    vez).
  - `'con reducir movimiento o si el video falla, se ve la foto fija y el texto'`.
  - `'el reloj del simulacro se detiene mientras el video está abierto'`: simulacro con `S.total` 17 999, responder
    una, adelantar el reloj 20 s con el cartel abierto, cerrar → el tiempo restante bajó < 2 s.
  - `'con la alarma abierta, el video queda encima y la alarma sigue al cerrarlo'`.
  - `'otro logro ganado a la vez sigue con su toast'`.
  - `'el video y la foto no se piden hasta ganar el logro'` (Inicio sin el logro: ninguna petición a `video/`).
  - `'funciona abriendo index.html con doble clic'` (proyecto `file`).
  Correr: Expected FAIL.
- [ ] **Step 2: Implementar `celebrar`** siguiendo el patrón de `alarma.js`. Video `autoplay playsinline`
  (`preload="auto"`, creado recién al ganar). `play()` rechaza → `muted = true`, `play()` y botón «Activar sonido».
  `ended`, «Saltar» o Esc (`cancel` → `preventDefault` y paso al cierre) muestran el cierre. `matchMedia('(prefers-reduced-motion: reduce)')`
  o `error` → foto fija + cierre. Textos finales con design:ux-copy. CSS: fondo oscuro; video 9:16 (`aspect-ratio`) de ancho
  completo en celular y limitado por el alto de la pantalla; «Saltar» encima del video, arriba; botones ≥ 44 px.
- [ ] **Step 3: Pausa del simulacro.** Al abrir guardar `Date.now()`; al cerrar, si `Q && Q.end`, sumar a `Q.end` lo que
  estuvo abierto. En el `setInterval` de `banquear.js`, salir si `#celebra` está abierto.
- [ ] **Step 4: Ajustar** las dos pruebas de `reglas.spec.js` que esperan el toast de Banco de sangre: esperan el
  cartel y lo cierran.
- [ ] **Step 5: Correr** `npx playwright test tests/medalla-platino.spec.js tests/reglas.spec.js --project=http --project=file`.
  Expected: PASS.
- [ ] **Step 6: Commit.**

### Task 5: Hemi imita el video (tienda e Inicio)

**Files:**
- Modify: `js/mascota.js` (`BRAZOS`, `EFECTOS`, `POSE_TIENDA`, `poseInicio`, `hemi()`), `css/estilos.css`
- Test: `tests/medalla-platino.spec.js`, `tests/navegacion.spec.js:153`

**Interfaces:**
- Consumes: la cara y `.hemi-ojos-fin` de Task 2.
- Produces: `pose.fases: [{ brazos: string, extra?: string }]`. `hemi()` dibuja cada fase envuelta en
  `<g class="hemi-fase hemi-fase-N">` (brazos donde van los brazos, extra donde van los extras); solo la fase
  `pose.quieta` (índice) sin `opacity="0"`. BRAZOS nuevos `shh`, `mandibula`, `punoArriba`; EFECTOS nuevos
  `brilloMandibula`, `byeBye`. Ojos nuevos `emocionado` (cerrados con lágrimas de alegría).

- [ ] **Step 1: Pruebas que fallan:**
  - `'la tarjeta de la cara hace shh, señala la mandíbula y se despide guiñando'`: `POSE_TIENDA.caraMewing` con 3
    fases (`shh`, `mandibula` + `brilloMandibula`, `saludo` + `byeBye`) y `ojosFin` → `guino`; en los momentos 0,2 s,
    2,2 s y 4,2 s de la animación se ve una sola fase y en la 3.ª la cara `guino`.
  - `'el globo ¡Bye bye! y el brillo no tapan mochila ni burbujas'` (`tapadosPx` con `MOCHILA`).
  - `'el dedo del shh queda en la boca de la cara'` (punta del índice a ≤ 4 unidades del centro de la boca medido en
    Task 1).
  - `'la tarjeta de la medalla celebra: puño arriba y luego brazos arriba con lágrimas de alegría'`.
  - `'en Inicio imita el video solo con la cara puesta y Hemi sonriente o feliz'`; con cansado o agotado, quieto; con
    la cara y la melena, gana la cara.
  - `'con reducir movimiento queda quieto en la fase de la mandíbula'`.
  - Actualizar `navegacion.spec.js:153` a la clase nueva de la medalla.
  Correr: Expected FAIL.
- [ ] **Step 2: Implementar.** `POSE_TIENDA.caraMewing = { animo:'sonriente', ojosFin:'guino', quieta:1, fases:[…],
  anim:'anim-mewing' }`; `POSE_TIENDA.medallaPlatino = { animo:'euforico', ojos:'brillantes', ojosFin:'emocionado',
  quieta:0, fases:[{brazos:'punoArriba'},{brazos:'arriba'}], anim:'anim-medalla' }` (normal, sin cara);
  `poseInicio` devuelve `POSE_TIENDA.caraMewing` con la cara puesta y ánimo sonriente o feliz, antes que la melena.
  CSS: ciclo de ~6 s (mewing) y ~4 s (medalla), fases con `steps(1)`, `.hemi-ojos-fin` solo en la última; bloque
  `prefers-reduced-motion` que deja la fase quieta.
- [ ] **Step 3: Correr** `npx playwright test tests/medalla-platino.spec.js tests/navegacion.spec.js tests/peinados.spec.js --project=http`.
  Expected: PASS.
- [ ] **Step 4: Lámina** con los cuadros de cada fase junto a los del video. Mirarla.
- [ ] **Step 5: Commit.**

### Task 6: Cierre

**Files:**
- Modify: `SPEC.md` (logros, tienda, «Decisiones abiertas»: la medalla deja de ser provisional), capturas

- [ ] **Step 1:** design:design-critique y design:accessibility-review del cartel del video, la tarjeta de la cara y
  el Inicio (390 px y escritorio, claro y oscuro). Arreglar lo crítico con su prueba.
- [ ] **Step 2:** `npm test > log 2>&1; tail`. Expected: 0 failed. `npm run capturas`, `npm run validar` («Todo
  bien.»), `npx prettier --check css js tests`.
- [ ] **Step 3:** Láminas finales a Jorge (medalla, cara en los 4 colores, cansado y agotado, cartel, tienda e
  Inicio). Esperar su visto bueno.
- [ ] **Step 4:** superpowers:requesting-code-review de la rama y /ponytail-review; arreglar lo importante con prueba.
- [ ] **Step 5:** Commit y `git push -u origin logros-legendarios`.
