# Tienda por etapas — plan

> **Para agentes:** SUB-SKILL REQUERIDA: superpowers:subagent-driven-development (recomendada) o superpowers:executing-plans para ejecutar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`).

**Meta:** los 79 accesorios están en la tienda desde el primer día; los que aún no tocan salen como un disco de tejido con un "?" que se agrieta nivel a nivel y se despega al llegar a la etapa.

**Arquitectura:** el catálogo gana el campo `etapa`. Una sola función (`bloqueo(a)` en `js/logica.js`) dice si un accesorio está abierto y, si no, por qué y en qué fase de grieta va; la usan la tienda para dibujar y `comprarAccesorio(id)` para negarse. `S.abiertos` recuerda qué "?" ya se despegaron (se sincroniza uniendo listas). El despegue reusa el `IntersectionObserver` de `animarVitrinas` y anima cuadros WebP con la Web Animations API del navegador.

**Tecnología:** HTML, CSS y JS puros (scripts clásicos), SVG, WebP, Playwright. Python + OpenCV solo en `docs/hemi/recorte/` para recortar las imágenes.

**Diseño:** `docs/superpowers/specs/2026-12-13-tienda-por-etapas-design.md`

**Requisito:** ejecutar antes el plan de la melena (`docs/superpowers/plans/2026-12-11-melena-vanidosa-y-espacio-arriba.md`): deja `POSE_TIENDA.melenaAlViento`, que la Tarea 7 exige.

## Restricciones globales

- Sin frameworks ni dependencias nuevas; `index.html` se sigue abriendo con doble clic (rutas relativas `img/grietas/…`).
- No cambian precios, rarezas, textos del catálogo ni la economía (monedas, XP, recompensas).
- Partidas viejas cargan; nadie pierde algo comprado o puesto. Lo tuyo nunca se bloquea.
- Comprar algo bloqueado no cambia nada: ni `coins`, ni `owned`, ni `equip`.
- `abiertos` se fusiona con `conjunto3` (como `owned`).
- `prefers-reduced-motion`: sin flotación ni despegue; la tarjeta sale abierta y se marca en `abiertos` igual.
- Nada tapa ni cambia el color del cuerpo de Hemi; mochila y burbujas siempre visibles (pose del afro).
- Texto de las tarjetas con contraste ≥ 4,5:1 en claro y oscuro.
- Python solo en `docs/hemi/recorte/`; la app y las pruebas no lo usan.
- Nunca correr prettier sobre `index.html`: `npx prettier --write css js tests` o archivos sueltos.
- Commits terminan con las dos líneas `Co-Authored-By:` y `Claude-Session:` de la sesión; push solo a `logros-legendarios`; no se une nada a `main` ni a otras ramas.

## Decisiones mías dentro del diseño (para que Jorge las revise)

1. **Lo de Cachimbo no se despega:** nunca fue "?" (se abre en el nivel 1), así que sale abierto sin animación.
2. **Sin dibujo = siempre "Todavía en el taller · Llega pronto"**, en cualquier nivel, sin grietas (así salía en la
   maqueta aprobada; "Se abre en Interno" sería una promesa que no se cumple al llegar).
3. **Solo entra callado lo que ya tenías al actualizar.** Las prendas de etapa y los premios de logro que ganes
   después sí se despegan la primera vez que los ves.
4. **No hay service worker todavía:** las imágenes van en `img/grietas/` como los peinados; cuando la app sea PWA
   instalable entran en su lista para usar sin conexión.
5. **Las imágenes miden 383 px** (vitrina 168 px × 1,14 de margen × 2 de pantalla nítida), no 336.
6. **Comprar algo que ya es tuyo también se niega** (un doble toque no cobra dos veces).

## Revisión: dónde mirar

1. Doble toque rápido en "Comprar": cobra una sola vez. → Tarea 2 (`comprarAccesorio` dos veces seguidas).
2. Partida vieja con algo comprado que ahora es de una etapa más alta (p. ej. el afro en nivel 2): sigue abierto,
   puesto y sin despegue. → Tareas 1 y 4.
3. Celular y PC, uno con `abiertos` y el otro con una partida vieja sin el campo: se unen, no se borra nada. → Tarea 1.
   _Límite aceptado:_ en un dispositivo nuevo que baja una partida vieja de la nube, algo ya comprado puede
   despegarse una vez (no se pierde nada).
4. Muchas tarjetas abiertas a la vez (alguien que ya era Especialista): solo se despega lo que está en pantalla; lo
   de abajo espera. → Tarea 5.
5. Si una imagen del despegue no carga (red lenta en la web), la tarjeta igual termina abierta y se puede comprar;
   nunca queda "¡Se abre!" con los botones escondidos. → Tarea 5.

---

### Tarea 1: etapas en el catálogo y progreso `abiertos`

**Archivos:**

- Modificar: `js/catalogo.js` (las 79 entradas y el comentario de arriba)
- Modificar: `js/estado.js` (`def()` y `cargarEstado`)
- Modificar: `js/fusion.js` (`FUSIONES`)
- Prueba nueva: `tests/etapas-tienda.spec.js`

**Interfaces:**

- Produce:
  - `a.etapa` (0–4) en cada accesorio con precio y en las 6 prendas de etapa; los 7 premios de logro no lo tienen.
    El campo `fase` desaparece.
  - `S.abiertos: string[]` (ids cuyo "?" ya se despegó), `[]` en `def()`.
  - Partida guardada sin `abiertos` (vieja): al cargar, `S.abiertos = [...S.owned]` y `cargarEstado` devuelve `true`
    (para que se guarde).
  - `FUSIONES.abiertos = conjunto3`.

- [ ] **Paso 1: escribir las pruebas que fallan**

`tests/etapas-tienda.spec.js` (encabezado: `'use strict'; const { test, expect } = require('./ayudantes');`):

```js
test('cada accesorio trae su etapa: por precio, las prendas de su etapa y los de logro sin etapa', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    const porPrecio = (c) => (c <= 102 ? 0 : c <= 238 ? 1 : c <= 298 ? 2 : c <= 680 ? 3 : 4);
    const conPrecio = CATALOGO.filter((a) => a.c);
    return {
      fueraDeTramo: conPrecio.filter((a) => a.etapa !== porPrecio(a.c)).map((a) => a.id),
      porEtapa: [0, 1, 2, 3, 4].map((e) => conPrecio.filter((a) => a.etapa === e).length),
      prendas: Object.fromEntries(
        Object.values(PRENDAS_ETAPA)
          .flat()
          .map((id) => [id, accesorio(id).etapa]),
      ),
      deLogroConEtapa: LOG.filter((l) => l.item && 'etapa' in accesorio(l.item)).length,
      conFase: CATALOGO.filter((a) => 'fase' in a).length,
    };
  });
  // Si Jorge mueve un accesorio de etapa, se anota aquí como excepción en fueraDeTramo.
  expect(r).toEqual({
    fueraDeTramo: [],
    porEtapa: [14, 17, 9, 17, 9],
    prendas: { fotocheck: 1, libreta: 1, bataInterno: 2, estetoscopio: 3, bataLarga: 4, birrete: 4 },
    deLogroConEtapa: 0,
    conFase: 0,
  });
});

test('partida vieja: lo que ya era tuyo entra abierto, sin despegue', async ({ app }) => {
  await app.abrir({ estado: { owned: ['afroBolsillos'], equip: ['afroBolsillos'] } });
  expect((await app.estado()).abiertos).toEqual(['afroBolsillos']);
});

test('partida con abiertos: no se toca al cargar', async ({ app }) => {
  await app.abrir({ estado: { owned: ['afroBolsillos'], abiertos: [] } });
  expect((await app.estado()).abiertos).toEqual([]);
});

test('abiertos se unen entre dispositivos, también con una partida vieja', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => [
    fusionar({ abiertos: ['a'] }, { abiertos: ['a', 'b'] }, { abiertos: ['a', 'c'] }).abiertos.sort(),
    fusionar({}, { abiertos: ['b'] }, {}).abiertos,
  ]);
  expect(r).toEqual([['a', 'b', 'c'], ['b']]);
});
```

- [ ] **Paso 2: comprobar que fallan**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js --project=http --project=file`
Esperado: FALLAN 3 (no hay `etapa`, `abiertos` es `undefined`, la fusión no une). "partida con abiertos" ya pasa:
es la guarda de que la migración no pise un `abiertos` que ya existe.

- [ ] **Paso 3: catálogo**

Con un script de una sola vez (en el scratchpad, no se guarda) reemplaza en cada entrada la línea `fase: '…',` por
`etapa: N,` con N por precio (hasta 102 → 0; 103–238 → 1; 239–298 → 2; 299–680 → 3; 681 o más → 4), las 6
prendas con su etapa de `PRENDAS_ETAPA`, y bórrala en los 7 premios de logro (`corona`, `lentesEsp`, `medallaPlata`,
`medallaOro`, `aura`, `bandana`, `capa`). En el comentario de arriba, `fase (...)` pasa a
`etapa (0–4, índice de STAGES: en qué etapa se abre en la tienda; los premios de logro no la tienen)`.

- [ ] **Paso 4: estado y fusión**

`abiertos: [], // accesorios cuyo "?" ya se despegó en la tienda (js/vistas/tienda.js)` en `def()`. En
`cargarEstado(guardado)`, después de `migrar()`: si `guardado.abiertos` no es un arreglo, `S.abiertos = [...S.owned]`
y devuelve `true`. `abiertos: conjunto3` en `FUSIONES`, junto a `owned`.

- [ ] **Paso 5: comprobar que pasan**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js --project=http --project=file`
Esperado: PASAN las 4.

- [ ] **Paso 6: commit**

```bash
git add js/catalogo.js js/estado.js js/fusion.js tests/etapas-tienda.spec.js
git commit -m "Tienda por etapas: etapa en el catálogo y progreso abiertos"
```

---

### Tarea 2: la regla del bloqueo y la compra segura

**Archivos:**

- Modificar: `js/reglas.js` (`GRIETAS` junto a `PRENDAS_ETAPA`; `progreso` en 5 entradas de `LOG`)
- Modificar: `js/logica.js` (sección "Accesorios y consumibles")
- Prueba: `tests/etapas-tienda.spec.js`

**Interfaces:**

- Consume: `a.etapa`, `S.abiertos` (Tarea 1); `DIBUJO_ACC` (`js/mascota.js`), `STAGES`, `stageOf`, `levelInfo`, `LOG`.
- Produce:
  - `GRIETAS = { 1: [1, 1, 2, 3], 2: [4, 5, 6, 7], 3: [8, 10, 11, 12], 4: [13, 15, 17, 19] }` (nivel en que aparece
    cada fase 1–4, según la etapa que abre el objeto).
  - `progreso: () => [va, meta, unidad]` en `sinHemolisis` `[S.seguidos14, 5, 'exámenes']`, `hematopoyesis`
    `[S.total, 5000, 'preguntas']`, `diezMil` `[S.total, 10000, 'preguntas']`, `oxigenado`
    `[S.rachaSem.semanas, 4, 'semanas']`, `vidaMedia` `[S.streak, 120, 'días']`. `sato2` y `sideroblasto` no lo tienen.
  - `bloqueo(a)` → `null` si está abierto; si no, uno de:
    - `{ motivo: 'etapa', etapa, faltan, fase }` (con precio y dibujo, etapa no alcanzada)
    - `{ motivo: 'taller', fase: 0 }` (con precio, sin dibujo; en cualquier nivel)
    - `{ motivo: 'prenda', etapa, faltan, fase }` (prenda de etapa que aún no tienes)
    - `{ motivo: 'logro', logro, fase }` y, si el logro tiene `progreso`, también `va, meta, unidad`
      (`logro` es el id de `LOG`).
      `faltan = STAGES[etapa].min - nivel`; `fase` = cuántos números de `GRIETAS[etapa]` son ≤ nivel; en logros,
      `fase = min(4, floor(5 · va / meta))` (0 sin `progreso`). Lo de `S.owned` siempre da `null`.
  - `porAbrir(a)` → `true` si `bloqueo(a)` es `null`, no está en `S.abiertos` y no es de Cachimbo con precio
    (`a.c && a.etapa === 0`).
  - `comprarAccesorio(id)` → `false` sin cambiar nada si no existe, no tiene precio, `bloqueo` no es `null`, ya es
    tuyo o no alcanzan las monedas; si no, descuenta, lo agrega a `owned`, lo pone con `alternarAccesorio(id)` (que
    guarda) y devuelve `true`. Como `comprarConsumible`.

- [ ] **Paso 1: escribir las pruebas que fallan**

En `tests/etapas-tienda.spec.js`:

```js
// [id, nivel, estado extra, bloqueo esperado]
const CASOS = [
  ['gorroEquipoHemi', 3, {}, { motivo: 'etapa', etapa: 2, faltan: 5, fase: 0 }],
  ['gorroEquipoHemi', 4, {}, { motivo: 'etapa', etapa: 2, faltan: 4, fase: 1 }],
  ['gorroEquipoHemi', 7, {}, { motivo: 'etapa', etapa: 2, faltan: 1, fase: 4 }],
  ['gorroEquipoHemi', 8, {}, null],
  ['rulosEsponjosos', 1, {}, { motivo: 'etapa', etapa: 1, faltan: 3, fase: 2 }],
  ['afroBolsillos', 9, {}, { motivo: 'etapa', etapa: 3, faltan: 4, fase: 1 }],
  ['afroBolsillos', 12, {}, { motivo: 'etapa', etapa: 3, faltan: 1, fase: 4 }],
  ['capaSuperOxigenado', 16, {}, { motivo: 'etapa', etapa: 4, faltan: 4, fase: 2 }],
  ['gorroAprobe', 1, {}, { motivo: 'taller', fase: 0 }],
  ['aureolaSantoGuardia', 20, {}, { motivo: 'taller', fase: 0 }],
  ['bataInterno', 5, {}, { motivo: 'prenda', etapa: 2, faltan: 3, fase: 2 }],
  ['afroBolsillos', 1, { owned: ['afroBolsillos'] }, null],
  [
    'bandana',
    1,
    { rachaSem: { semanas: 2 } },
    { motivo: 'logro', logro: 'oxigenado', fase: 2, va: 2, meta: 4, unidad: 'semanas' },
  ],
  [
    'capa',
    1,
    { streak: 30 },
    { motivo: 'logro', logro: 'vidaMedia', fase: 1, va: 30, meta: 120, unidad: 'días' },
  ],
  ['corona', 1, { mejorNota20: 19 }, { motivo: 'logro', logro: 'sato2', fase: 0 }],
];

test('bloqueo: etapa, taller, prenda y logro, con su fase de grieta', async ({ app, page }) => {
  await app.abrir();
  for (const [id, nivel, extra, esperado] of CASOS) {
    const r = await page.evaluate(
      ([id, nivel, extra]) => {
        Object.assign(S, { owned: [], xp: xpDelNivel(nivel) }, extra);
        return bloqueo(accesorio(id));
      },
      [id, nivel, extra],
    );
    expect(r, `${id} en nivel ${nivel}`).toEqual(esperado);
  }
});

test('comprar: lo bloqueado no se compra y nada cambia; un doble toque cobra una vez', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: { coins: 1000 } }); // nivel 1
  const r = await page.evaluate(() => {
    const foto = () => JSON.stringify([S.coins, S.owned, S.equip]);
    const antes = foto();
    const negados = ['rulosEsponjosos', 'gorroAprobe', 'corona', 'noExiste'].map(comprarAccesorio);
    const igual = foto() === antes;
    const toques = [comprarAccesorio('pelitoSuerte'), comprarAccesorio('pelitoSuerte')];
    return { negados, igual, toques, coins: S.coins, owned: S.owned };
  });
  expect(r).toEqual({
    negados: [false, false, false, false],
    igual: true,
    toques: [true, false],
    coins: 932,
    owned: ['pelitoSuerte'],
  });
});

test('porAbrir: lo de Cachimbo nunca; lo abierto y no visto sí; lo ya visto no', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    Object.assign(S, { xp: xpDelNivel(4), owned: [], abiertos: ['zuecosQuirofano'] });
    return ['pelitoSuerte', 'rulosEsponjosos', 'zuecosQuirofano', 'gorroEquipoHemi'].map((id) =>
      porAbrir(accesorio(id)),
    );
  });
  expect(r).toEqual([false, true, false, false]);
});
```

- [ ] **Paso 2: comprobar que fallan**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js --project=http --project=file -g "bloqueo|comprar|porAbrir"`
Esperado: FALLAN las 3 (`bloqueo is not defined`, etc.).

- [ ] **Paso 3: implementar** `GRIETAS` y `progreso` en `js/reglas.js`; `bloqueo`, `porAbrir` y `comprarAccesorio` en
      `js/logica.js`, con un comentario de una línea cada una. En el manejador `[data-acc]` de `js/vistas/tienda.js`:
      `if (!comprarAccesorio(b.dataset.acc)) return;` y después el `toast` y `route()` de siempre (el `ACC.find` y las
      líneas de monedas/owned/alternar se van).

- [ ] **Paso 4: comprobar que pasan, y la tienda de siempre**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js tests/tienda.spec.js tests/cuentas.spec.js --project=http --project=file`
Esperado: PASAN todas.

- [ ] **Paso 5: commit**

```bash
git add js/reglas.js js/logica.js js/vistas/tienda.js tests/etapas-tienda.spec.js
git commit -m "Tienda por etapas: regla del bloqueo y compra que se niega"
```

---

### Tarea 3: imágenes de la pared de tejido y del despegue

**Archivos:**

- Crear: `docs/hemi/referencias/pared-1.webp` … `pared-4.webp` (copias de las imágenes 30–33 de Jorge:
  `/tmp/claude-0/-home-user-app-banqueo/3e8f020b-35fd-5491-97f4-6d96a6eaa3b0/images/30.webp` … `33.webp`) y
  `docs/hemi/referencias/despegue.webp` (la 34)
- Crear: `docs/hemi/recorte/pared.py` (une los recortes de las maquetas `scratchpad/f3/tejido.py` y
  `scratchpad/f3/despegue.py`, en el mismo scratchpad)
- Crear: `img/grietas/grieta-0.webp` … `grieta-4.webp`, `img/grietas/despegue-1.webp` … `despegue-6.webp`
- Modificar: `docs/hemi/recorte/README.md` (sección "Pared de la tienda")
- Prueba: `tests/etapas-tienda.spec.js`

**Interfaces:**

- Produce: 11 WebP de 383 × 383 px con fondo transparente (y el agujero transparente en `despegue-*`), en
  `img/grietas/`. `grieta-N` = fase N (0 = la fase 1 sin la herida).

- [ ] **Paso 1: escribir la prueba que falla**

```js
const fs = require('fs');
const path = require('path');

test('las imágenes de la pared existen, miden 383 px y son livianas', async ({ app, page }) => {
  const nombres = [0, 1, 2, 3, 4]
    .map((i) => `grieta-${i}`)
    .concat([1, 2, 3, 4, 5, 6].map((i) => `despegue-${i}`));
  for (const n of nombres)
    expect(fs.statSync(path.join(__dirname, '..', 'img', 'grietas', n + '.webp')).size, n).toBeLessThan(
      60_000,
    );
  await app.abrir();
  const anchos = await page.evaluate(
    (nombres) =>
      Promise.all(
        nombres.map(async (n) => {
          const im = new Image();
          im.src = `img/grietas/${n}.webp`;
          await im.decode();
          return [im.naturalWidth, im.naturalHeight];
        }),
      ),
    nombres,
  );
  expect(anchos).toEqual(nombres.map(() => [383, 383]));
});
```

- [ ] **Paso 2: comprobar que falla**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js --project=http --project=file -g "imágenes de la pared"`
Esperado: FALLA (`ENOENT … grieta-0.webp`).

- [ ] **Paso 3: escribir `pared.py` y generar**

Uso: `~/recorte-venv/bin/python -I docs/hemi/recorte/pared.py` (desde la raíz; en esta sesión el venv es
`/tmp/claude-0/-home-user-app-banqueo/3e8f020b-35fd-5491-97f4-6d96a6eaa3b0/scratchpad/f0/trazar/venv/bin/python`).
Mismos pasos y números que las maquetas aprobadas: máscara `(dif.sum > 40) | (r − b > 40)` con relleno de agujeros y
la mancha más grande; círculo con `minEnclosingCircle` sobre la máscara abierta con una elipse de 61 px; lienzo de
1,14 × el radio; fase 0 = fase 1 con la herida borrada (`inpaint` TELEA radio 12 en la elipse centro (515, 397), ejes
(138, 70), −42°, más una mezcla con desenfoque al 0,8). Despegue: frente `(r − b > 35) | (r + g + b > 240)`, cuadros
en los centros `[(234,198), (672,198), (1110,198), (234,564), (672,565), (1110,565)]` de radio 160, se queda lo que
está a menos de 1,3 radios. Guarda con `cv2.imwrite(…, [cv2.IMWRITE_WEBP_QUALITY, 84])` y redimensiona con
`cv2.INTER_AREA` (sin Pillow: `requirements.txt` no cambia). Mira `grieta-0..4` y `despegue-1..6` lado a lado
contra las maquetas `scratchpad/f3/tejido-*.webp` y `despegue-*.webp`: deben verse iguales.

- [ ] **Paso 4: comprobar que pasa**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js --project=http --project=file -g "imágenes de la pared"`
Esperado: PASA. Si alguna pasa de 60 KB, baja la calidad de esa familia a 80.

- [ ] **Paso 5: commit**

```bash
git add docs/hemi/referencias/pared-*.webp docs/hemi/referencias/despegue.webp docs/hemi/recorte/pared.py docs/hemi/recorte/README.md img/grietas tests/etapas-tienda.spec.js
git commit -m "Tienda por etapas: imágenes de la pared de tejido y del despegue"
```

---

### Tarea 4: la tarjeta bloqueada y el orden de la tienda

**Archivos:**

- Modificar: `js/vistas/tienda.js` (`vTienda`, `tarjetaAccesorio` ~176; nueva `tarjetaBloqueada`)
- Modificar: `js/reglas.js` (se van `ACC` y `PROXIMAMENTE`)
- Modificar: `css/estilos.css` (cerca de `.item .vitrina` ~1885; se va `.item.bloqueado svg` ~757; nueva `.solo-lector`)
- Pruebas: `tests/etapas-tienda.spec.js`, `tests/tienda.spec.js`, `tests/navegacion.spec.js`, `tests/capturas.spec.js`

**Interfaces:**

- Consume: `bloqueo(a)`, `a.etapa` (Tareas 1–2); `img/grietas/grieta-N.webp` (Tarea 3).
- Produce:
  - `tarjetaBloqueada(a, b)` → `<div class="card item bloqueado" data-item="ID">` con
    `<div class="vitrina" style="--disco:url(img/grietas/grieta-F.webp)"><span class="pregunta" aria-hidden="true">?</span></div>`,
    `<span class="solo-lector">Accesorio bloqueado.</span>`, `<p class="cuando">`, `<p class="meta">` y, si hay,
    `<p class="falta">`. Sin nombre, rareza, precio, botones ni Hemi.
  - Textos (borradores del diseño):

    | motivo   | `.cuando`            | `.meta`                   | `.falta`                                   |
    | -------- | -------------------- | ------------------------- | ------------------------------------------ |
    | `etapa`  | Se abre en           | `Interno · nivel 8`       | `Faltan 3 niveles` / `Falta 1 nivel`       |
    | `prenda` | Llega gratis en      | `Residente · nivel 13`    | igual                                      |
    | `taller` | Todavía en el taller | Llega pronto              | —                                          |
    | `logro`  | Se gana con el logro | `«Oxigenado»` (`LOG[].n`) | `Vas 2 de 4 semanas` (solo con `progreso`) |

  - Orden dentro de cada sección: `etapa` y luego precio (`(a.etapa ?? 5) - (b.etapa ?? 5) || (a.c || 0) - (b.c || 0)`,
    los de logro al final). Secciones por espacio con todos los de precio (`CATALOGO.filter((a) => a.c && a.espacio === e)`);
    "Exclusivos" con `EXCLUSIVOS`, mismo orden.

- [ ] **Paso 1: textos con design:ux-copy**

Pasa la tabla de textos, la intro nueva de la sección de accesorios (reemplaza "Catálogo de lanzamiento…": dice que
cada etapa de Hemi abre accesorios nuevos) y el aviso de la Tarea 6 por design:ux-copy. Si cambia alguno, cámbialo en
la tabla de arriba y en las pruebas de esta tarea y de la 6 **antes** de correrlas.

- [ ] **Paso 2: escribir las pruebas que fallan**

En `tests/etapas-tienda.spec.js` (XP para llegar a cada nivel, de `xpDelNivel`):

```js
const XP = { 4: 1600, 7: 7500, 8: 10750, 13: 38650, 20: 117450 };

test('tienda de un cachimbo: los 79 accesorios, 9 a la venta y 70 bloqueados sin nombre ni dibujo', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { coins: 0 } });
  await expect(page.locator('#view [data-item]')).toHaveCount(79);
  await expect(page.locator('[data-acc]')).toHaveCount(9);
  const bloqueados = page.locator('.item.bloqueado');
  await expect(bloqueados).toHaveCount(70);
  await expect(bloqueados.locator('svg, h3, .rareza, button')).toHaveCount(0);
  await expect(page.locator('#view details', { hasText: 'más adelante' })).toHaveCount(0);
});

test('la tarjeta bloqueada dice cuándo se abre y cuánto falta, con la grieta de su fase', async ({
  app,
  page,
}) => {
  // total 1200 y no la racha semanal: la racha se recalcula al abrir la app
  await app.abrir({ vista: 'tienda', estado: { xp: XP[7], total: 1200 } });
  const ver = async (id, cuando, meta, falta, fase) => {
    const t = page.locator(`[data-item="${id}"]`);
    await expect(t.locator('.solo-lector')).toHaveText('Accesorio bloqueado.');
    await expect(t.locator('.cuando')).toHaveText(cuando);
    await expect(t.locator('.meta')).toHaveText(meta);
    if (falta) await expect(t.locator('.falta')).toHaveText(falta);
    else await expect(t.locator('.falta')).toHaveCount(0);
    await expect(t.locator('.vitrina')).toHaveAttribute('style', new RegExp(`grieta-${fase}\\.webp`));
  };
  await ver('gorroEquipoHemi', 'Se abre en', 'Interno · nivel 8', 'Falta 1 nivel', 4);
  await ver('afroBolsillos', 'Se abre en', 'Residente · nivel 13', 'Faltan 6 niveles', 0);
  await ver('gorroAprobe', 'Todavía en el taller', 'Llega pronto', '', 0);
  await ver('bataInterno', 'Llega gratis en', 'Interno · nivel 8', 'Falta 1 nivel', 4);
  await ver('medallaPlata', 'Se gana con el logro', '«Hematopoyesis»', 'Vas 1200 de 5000 preguntas', 1);
});

test('orden por etapa y precio; lo tuyo de una etapa más alta sigue abierto y puesto', async ({
  app,
  page,
}) => {
  await app.abrir({ vista: 'tienda', estado: { owned: ['afroBolsillos'], equip: ['afroBolsillos'] } });
  const cabeza = await page
    .locator('h3.sec:has-text("Cabeza") + .shop [data-item]')
    .evaluateAll((l) => l.slice(0, 5).map((e) => e.dataset.item));
  expect(cabeza).toEqual([
    'pelitoSuerte',
    'gorroAprobe',
    'copeteJefeGuardia',
    'gorraTurnoManana',
    'gorroQuirofanoPrimerDia',
  ]);
  await expect(page.locator('[data-item="afroBolsillos"]')).not.toHaveClass(/bloqueado/);
  await expect(page.locator('[data-eq="afroBolsillos"]')).toHaveText('Puesto');
});
```

Y cambia las que ya existen:

- `tests/tienda.spec.js` · "el catálogo de lanzamiento: 30 a la venta…": se queda con lo del pelito y la capa
  (`capaSuperOxigenado` ahora bloqueada: quita esa línea) y sin la línea del `details`; título "el pelito: rareza,
  texto y días estimados".
- `tests/tienda.spec.js` · "filtrar la tienda por espacio": Pies → `[data-acc]` 1 y `.shop [data-item]` 6; Todos →
  `[data-acc]` 9.
- `tests/tienda.spec.js` · "los exclusivos no se venden…": `corona` sin `[data-acc]`, con `.meta` `«SatO₂ 100 %»`;
  `bataInterno` con `.meta` `Interno · nivel 8`; `h2.sec:has-text("Exclusivos") ~ .shop .item.bloqueado`: 13.
- `tests/navegacion.spec.js` · vitrinas: abre con `estado: { owned: ['aura'] }` (el aura, de logro, ya no tiene dibujo
  si no es tuya).
- `tests/navegacion.spec.js` · "cada accesorio de la tienda tiene su propia pose": la lista pasa a
  `CATALOGO.filter((a) => DIBUJO_ACC[a.id] && a.id !== 'afroBolsillos')` (el afro llega en la Tarea 7) y abre con
  `estado: { owned: ['capaSuperOxigenado'] }`.
- `tests/capturas.spec.js:209`: `[...ACC, ...EXCLUSIVOS]` → `CATALOGO.filter((a) => DIBUJO_ACC[a.id])`.

- [ ] **Paso 3: comprobar que fallan**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js tests/tienda.spec.js tests/navegacion.spec.js --project=http --project=file`
Esperado: FALLAN las 3 nuevas y las 3 cambiadas de `tienda.spec.js` (hoy hay 30 `[data-acc]` y ningún `.cuando`).
Las de `navegacion.spec.js` pasan: sus cambios preparan lo que viene.

- [ ] **Paso 4: implementar**

- `vTienda`: secciones y chips con todos los accesorios, orden de arriba, sin el `details` de "más adelante", intro
  nueva. `tarjetaAccesorio(a)` empieza con `const b = bloqueo(a); if (b) return tarjetaBloqueada(a, b);` y pierde la
  clase `bloqueado` de los exclusivos.
- `js/reglas.js`: borra `ACC` y `PROXIMAMENTE` y su comentario (ya nadie los usa: `grep -rn "\bACC\b\|PROXIMAMENTE" js tests`
  no encuentra nada).
- CSS, como en la maqueta aprobada (`scratchpad/f3/maqueta-tejido.js`): `.item.bloqueado .vitrina` sin fondo propio y
  con `::before` en `inset: -7%` que pinta `var(--disco) center/100% no-repeat` con `drop-shadow(0 6px 6px rgba(0,0,0,.28))`;
  en oscuro `drop-shadow(… .5) brightness(.78)`. "?" de vidrio: `900 70px/1 system-ui`, `color: rgba(255,255,255,.42)`,
  `-webkit-text-stroke: 2.5px #1d2a31`, `paint-order: stroke fill`, flota despacio (sube y baja 4 px, 3 s) salvo con
  `prefers-reduced-motion`. `.cuando` 13 px `--mute`; `.meta` 16 px 800 `--ink`; `.falta` 13 px 700 `--mute`.
  `.solo-lector`: el patrón estándar de texto solo para lectores (posición absoluta, 1 px, `clip-path: inset(50%)`).
  Borra `.item.bloqueado svg { filter: … }` (ya no hay svg).

- [ ] **Paso 5: comprobar que pasan**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js tests/tienda.spec.js tests/navegacion.spec.js tests/cuentas.spec.js tests/alarma.spec.js --project=http --project=file`
Esperado: PASAN todas.

- [ ] **Paso 6: commit**

```bash
npx prettier --write css js tests
git add css/estilos.css js/reglas.js js/vistas/tienda.js tests
git commit -m "Tienda por etapas: tarjeta bloqueada con grietas y orden por etapa"
```

---

### Tarea 5: el despegue

**Archivos:**

- Modificar: `js/vistas/tienda.js` (`tarjetaAccesorio`, `vTienda`, `animarVitrinas`; nueva `despegar(tarjeta)`)
- Modificar: `css/estilos.css` (junto a lo de la Tarea 4)
- Prueba: `tests/etapas-tienda.spec.js`

**Interfaces:**

- Consume: `porAbrir(a)`, `S.abiertos`, `save()`, `img/grietas/grieta-4.webp` y `despegue-1..6.webp`.
- Produce:
  - Tarjeta por abrir: la tarjeta abierta de siempre con la clase `por-abrir` (su contenido, Hemi incluido, con
    `visibility: hidden`) más `<div class="despegue" aria-hidden="true">` sobre la vitrina (mismo `inset: -7%`) con
    `<img>` de `grieta-4` y `despegue-1…6` (en ese orden, cada una encima de la siguiente), el "?" y
    `<p class="rotulo">¡Se abre!</p>` donde va el texto. Así la tarjeta no cambia de alto al abrirse.
  - `despegar(tarjeta)`: agrega el id a `S.abiertos` y llama `save()` **antes** de animar; espera
    `img.decode()` de sus 7 imágenes (con `.catch(() => {})`: si una no carga, sigue); anima; al terminar quita
    `.despegue` y la clase `por-abrir`.
  - `animarVitrinas()` también observa las `.item.por-abrir`; la primera vez que una entra en pantalla, deja de
    observarla y llama `despegar`.
  - `vTienda`, con `matchMedia('(prefers-reduced-motion: reduce)').matches`: antes de dibujar agrega a `S.abiertos`
    todo lo que esté `porAbrir` y guarda una vez; así no sale ninguna `por-abrir`.

Línea de tiempo (≈ 1,3 s; `element.animate` con `fill: 'forwards'`):

| Tramo        | Qué pasa                                                                                                                                                              |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0–300 ms     | `.despegue` tiembla (giro 3°, −3°, 2,5°, −2,5°, 1,5°, −1°) y el "?" se desvanece                                                                                      |
| 300–1020 ms  | 6 pasos de 120 ms: en el paso k, `despegue-k` pasa a opacidad 1 de golpe (debajo) y la imagen anterior (`grieta-4` en el paso 1) se desvanece encima; las demás, en 0 |
| 1020–1100 ms | `despegue-6` empieza a desvanecerse; "¡Se abre!" se desvanece                                                                                                         |
| 1100–1300 ms | termina `despegue-6`; el contenido de la tarjeta (Hemi, nombre, rareza, botón) aparece                                                                                |

- [ ] **Paso 1: escribir las pruebas que fallan**

```js
test('al llegar a la etapa, la tarjeta se despega una sola vez', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: XP[4] } });
  const rulos = page.locator('[data-item="rulosEsponjosos"]');
  await expect(rulos).toHaveClass(/por-abrir/);
  await rulos.scrollIntoViewIfNeeded();
  await expect(rulos).not.toHaveClass(/por-abrir/);
  await expect(rulos.locator('[data-acc="rulosEsponjosos"]')).toBeVisible();
  expect((await app.estado()).abiertos).toContain('rulosEsponjosos');
  await app.ir('inicio');
  await app.ir('tienda');
  expect(await page.locator('.por-abrir[data-item="rulosEsponjosos"]').count()).toBe(0); // sin esperar
});

test('lo que no está en pantalla no se despega hasta que aparece', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { xp: XP[20] } });
  const arriba = page.locator('[data-item="rulosEsponjosos"]'),
    abajo = page.locator('[data-item="desfibriladorRachas"]');
  await arriba.scrollIntoViewIfNeeded();
  await expect(arriba).not.toHaveClass(/por-abrir/);
  await expect(abajo).toHaveClass(/por-abrir/);
  expect((await app.estado()).abiertos).not.toContain('desfibriladorRachas');
  await abajo.scrollIntoViewIfNeeded();
  await expect(abajo).not.toHaveClass(/por-abrir/);
});

test('un cachimbo no ve despegues: lo de su etapa ya está abierto', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda' });
  expect(await page.locator('.por-abrir').count()).toBe(0);
  expect((await app.estado())?.abiertos ?? []).toEqual([]); // sin nada guardado, app.estado() es null
});

test('sin animaciones: nada se despega y todo queda marcado', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ vista: 'tienda', estado: { xp: XP[4] } });
  expect(await page.locator('.por-abrir').count()).toBe(0);
  expect((await app.estado()).abiertos.sort()).toEqual([
    'amboInterno',
    'corbataCasoClinico',
    'fotocheck',
    'libreta',
    'libro3Kilos',
    'rulosEsponjosos',
    'zuecosQuirofano',
  ]);
});

test('si las imágenes del despegue no cargan, la tarjeta igual termina abierta', async ({
  app,
  page,
}, info) => {
  test.skip(info.project.name === 'file', 'page.route solo intercepta http');
  await page.route('**/img/grietas/despegue-*.webp', (r) => r.abort());
  await app.abrir({ vista: 'tienda', estado: { xp: XP[4] } });
  const rulos = page.locator('[data-item="rulosEsponjosos"]');
  await rulos.scrollIntoViewIfNeeded();
  await expect(rulos).not.toHaveClass(/por-abrir/);
  await expect(rulos.locator('[data-acc="rulosEsponjosos"]')).toBeVisible();
});
```

- [ ] **Paso 2: comprobar que fallan**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js --project=http --project=file -g "despeg|cachimbo no ve|sin animaciones|no cargan"`
Esperado: FALLAN "se despega una sola vez", "no está en pantalla", "sin animaciones" y "no cargan" (no hay
`por-abrir`); "un cachimbo" puede pasar ya (es la guarda de lo que viene).

- [ ] **Paso 3: implementar** lo de Interfaces y la línea de tiempo. Mira el resultado en el navegador (claro y oscuro,
      celular 390 px) contra `scratchpad/f3/despegue-tarjeta.gif`: el despegue sale del centro, nunca se ve un hueco y los
      textos no se enciman.

- [ ] **Paso 4: comprobar que pasan, y lo demás de la tienda**

Ejecutar: `npx playwright test tests/etapas-tienda.spec.js tests/tienda.spec.js tests/navegacion.spec.js tests/cuentas.spec.js --project=http --project=file`
Esperado: PASAN todas.

- [ ] **Paso 5: commit**

```bash
npx prettier --write css/estilos.css js/vistas/tienda.js tests/etapas-tienda.spec.js
git add css/estilos.css js/vistas/tienda.js tests/etapas-tienda.spec.js
git commit -m "Tienda por etapas: el tejido se despega al llegar a la etapa"
```

---

### Tarea 6: aviso al evolucionar

**Archivos:**

- Modificar: `js/logica.js` (`gain`; nuevas `nuevosEnTienda` y `avisoTienda`)
- Modificar: `js/vistas/banquear.js` (línea `.evo` ~288)
- Prueba: `tests/reglas.spec.js` (describe "niveles, etapas y celebración"; `xpDelNivel` y `neutro` ya están ahí)

**Interfaces:**

- Consume: `a.etapa`, `DIBUJO_ACC`.
- Produce:
  - `nuevosEnTienda(desde, hasta)` → cuántos accesorios con precio y dibujo tienen `desde < etapa ≤ hasta`
    (hoy: Externo 5, Interno 6, Residente 9, Especialista 3).
  - `avisoTienda(n)` → `''` si n es 0; `'Se abrió 1 accesorio en la tienda.'`; `'Se abrieron N accesorios en la tienda.'`
  - `gain()` devuelve también `abrieron` (0 si no evolucionó). El toast de evolución pasa a
    `'¡' + S.name + ' evolucionó a ' + etapa + '!'` + (`' ' + avisoTienda(abrieron)` si no es vacío).
  - Resultados: `.evo` agrega `' ' + avisoTienda(r.abrieron)` después de "Estrena: …." si no es vacío.

- [ ] **Paso 1: escribir las pruebas que fallan**

```js
test('al evolucionar, Resultados y el aviso dicen cuántos accesorios se abrieron en la tienda', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: neutro({ xp: xpDelNivel(8) - 10 }) });
  await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
  await app.responder();
  await app.siguiente();
  await expect(app.toasts()).toContainText(
    '¡Hemi evolucionó a Interno! Se abrieron 6 accesorios en la tienda.',
  );
  await expect(page.locator('#view .evo')).toContainText('Se abrieron 6 accesorios en la tienda.');
});

test('si se saltan dos etapas, se cuentan las dos; el aviso dice singular y nada con 0', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate(() => {
    S.xp = xpDelNivel(4) - 10;
    return [gain(0, xpDelNivel(8) - S.xp).abrieron, avisoTienda(0), avisoTienda(1)];
  });
  expect(r).toEqual([11, '', 'Se abrió 1 accesorio en la tienda.']);
});
```

- [ ] **Paso 2: comprobar que fallan**

Ejecutar: `npx playwright test tests/reglas.spec.js --project=http --project=file -g "se abrieron|dos etapas"`
Esperado: FALLAN las 2 (`avisoTienda is not defined`; el toast no trae el aviso).

- [ ] **Paso 3: implementar** lo de Interfaces (`abrieron = nuevosEnTienda(stageOf(antes), stageOf(despues))`).

- [ ] **Paso 4: comprobar que pasan**

Ejecutar: `npx playwright test tests/reglas.spec.js --project=http --project=file`
Esperado: PASAN todas (las de evolución que ya existían siguen igual: usan `toContainText`).

- [ ] **Paso 5: commit**

```bash
git add js/logica.js js/vistas/banquear.js tests/reglas.spec.js
git commit -m "Tienda por etapas: aviso de accesorios abiertos al evolucionar"
```

---

### Tarea 7: pose del afro y pose para todo lo dibujado

**Archivos:**

- Modificar: `js/mascota.js` (`BRAZOS` ~289, `EFECTOS` ~2494, `POSE_TIENDA` ~2413)
- Modificar: `css/estilos.css` (bloque "Tienda: animaciones por accesorio" y sus `@keyframes`, junto a `tienda-sorbo`)
- Prueba: `tests/navegacion.spec.js`

**Interfaces:**

- Consume: `POSE_TIENDA.melenaAlViento` (plan de la melena).
- Produce:
  - `BRAZOS.afro`: mano izquierda arriba, metida en el borde del afro (por encima de la ceja, sin tapar ojos ni cejas);
    la derecha en la cadera, como en `BRAZOS.melena`.
  - `EFECTOS.saca`: tres objetos chicos en `<g class="saca-1">` (lapicero), `saca-2` (caramelo) y `saca-3` (ficha de
    repaso), con la línea `LINEA` y colores de la app.
  - `POSE_TIENDA.afroBolsillos = { animo: 'sonriente', ojos: 'brillantes', boca: 'sonrisa', brazos: 'afro', extra: 'saca', anim: 'anim-afro' }`.
  - `anim-afro` (6 s): la mano baja del afro con un objeto, lo muestra y vuelve a subir; en cada tercio del ciclo se
    ve uno de los tres (`saca-1`, `saca-2`, `saca-3`). Quieto con `prefers-reduced-motion` (mano abajo, lapicero).

- [ ] **Paso 1: escribir la prueba que falla**

En "cada accesorio de la tienda tiene su propia pose" quita el `&& a.id !== 'afroBolsillos'` de la Tarea 4, y agrega
con `estado: { owned: ['afroBolsillos'] }`:

```js
await expect(page.locator('[data-item="afroBolsillos"] svg')).toHaveClass(/anim-afro/);
await expect(page.locator('[data-item="afroBolsillos"] svg .saca-1')).toHaveCount(1);
```

- [ ] **Paso 2: comprobar que falla**

Ejecutar: `npx playwright test tests/navegacion.spec.js --project=http --project=file -g "propia pose"`
Esperado: FALLA en `afroBolsillos` (`POSE_TIENDA.afroBolsillos` es `undefined`).

- [ ] **Paso 3: implementar** lo de Interfaces.

- [ ] **Paso 4: comprobar que pasa, y que el afro sigue dejando ver lo de siempre**

Ejecutar: `npx playwright test tests/navegacion.spec.js tests/peinados.spec.js --project=http --project=file`
Esperado: PASAN todas (las de peinados miden ojos, cejas, mochila y burbujas con el afro puesto).

- [ ] **Paso 5: commit**

```bash
npx prettier --write css/estilos.css js/mascota.js tests/navegacion.spec.js
git add css/estilos.css js/mascota.js tests/navegacion.spec.js
git commit -m "Tienda por etapas: pose del afro (saca un lapicero, un caramelo o una ficha)"
```

---

### Tarea 8: documentación, revisión de diseño y verificación

**Archivos:**

- Modificar: `SPEC.md` (sección 3.10 Tienda, datos del estado con `abiertos`, catálogo con `etapa` en vez de `fase`)
- Modificar: `js/vistas/ayuda.js` (sección "Monedas, tienda y botiquín": una línea sobre los "?" que se abren por
  etapa)
- Modificar: `tests/capturas.spec.js` (la captura de la tienda: un estudiante en nivel 10, claro y oscuro, celular)

- [ ] **Paso 1:** actualiza `SPEC.md` y la guía; corre `npm run capturas` y mira las de la tienda.
- [ ] **Paso 2:** design:design-critique y design:accessibility-review sobre las capturas de la tienda (tarjeta
      bloqueada en claro y oscuro, contraste ≥ 4,5:1 de `.cuando`, `.meta` y `.falta`, botones ≥ 44 px, el "?" legible
      en las 5 fases). Lo que encuentren se arregla aquí con su prueba si cambia lógica.
- [ ] **Paso 3:** verificación completa.

Ejecutar: `npm test 2>&1 | tail -5`
Esperado: todas pasan (415 de antes + las nuevas), 0 fallas. Mostrar el resultado a Jorge.

- [ ] **Paso 4:** superpowers:requesting-code-review sobre la rama, con la sección "Revisión: dónde mirar".
- [ ] **Paso 5: commit y push**

```bash
npx prettier --write css js tests
git add SPEC.md js/vistas/ayuda.js tests/capturas.spec.js tests/capturas
git commit -m "Tienda por etapas: documentación y capturas"
git push -u origin logros-legendarios
```
