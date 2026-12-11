# Melena vanidosa y espacio arriba — plan

> **Para agentes:** SUB-SKILL REQUERIDA: superpowers:subagent-driven-development (recomendada) o superpowers:executing-plans para ejecutar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`).

**Meta:** que nada de lo que Hemi lleva en la cabeza se salga de su tarjeta al saltar, y que con la melena Hemi se arregle el pelo (entrecerrado, guiño al final) en la tienda y como estado de reposo en el Inicio.

**Arquitectura:** el espacio se arregla solo con CSS en los tres lugares donde Hemi salta (Inicio, respuesta, Resultados), medido por una prueba con el accesorio más alto. La melena usa lo que ya existe: una pose nueva en `BRAZOS`, su entrada en `POSE_TIENDA`, un segundo juego de ojos (`ojosFin`) que el CSS alterna con el primero, y una función `poseInicio` que el Inicio usa solo con ánimo sonriente o feliz.

**Tecnología:** HTML, CSS y JS puros (scripts clásicos), SVG, Playwright.

**Diseño:** `docs/superpowers/specs/2026-12-11-melena-vanidosa-y-espacio-arriba-design.md`

## Restricciones globales

- Sin frameworks ni dependencias nuevas; `index.html` se sigue abriendo con doble clic.
- Hemi no cambia de tamaño. Nada tapa ni cambia el color del cuerpo; mochila y burbujas siempre visibles.
- El pelo de imagen no rebota aparte (`.hemi-pelo`); el pelo nunca tapa la mano, los ojos ni las cejas.
- Con `prefers-reduced-motion`: Hemi quieto, ojos entrecerrados, mano sobre el pelo, sin guiño.
- La pose de la melena solo con ánimo `sonriente` o `feliz` y sin `indignado`; los demás ánimos quedan como están.
- No tocar la economía ni el catálogo (precios, `fase`).
- Nunca correr prettier sobre `index.html`: `npx prettier --write css js tests` o archivos sueltos.
- Commits terminan con las dos líneas `Co-Authored-By:` y `Claude-Session:` de la sesión; no se une nada a `main` ni a otras ramas.

## Revisión: dónde mirar

1. Anchos intermedios (entre 641 y 1000 px): el sombrero tampoco se sale. → Tarea 1 mide a 390, 800 y 1280 px.
2. Inicio indignado: el aire nuevo no separa a Hemi de su nube "Ey ¿Por qué no estás repasando???". → Tarea 1 comprueba que `.hemi-zona .mascot` no recibe margen.
3. Dos Hemis con la pose de la melena en la misma página: no repiten ids (el segundo juego de ojos tiene sus `clipPath`). → Tarea 2.
4. Un ánimo distinto de sonriente o feliz (eufórico, cansado, dormido…) con la melena puesta: sigue con su cara y su movimiento. → Tarea 3 recorre todos los `ANIMOS`.
5. Mirada que sigue al cursor con dos juegos de ojos: las pupilas de los dos se mueven juntas (si no, durante el guiño saltan al centro). → Tarea 3.

**Nota para el dueño:** `melenaAlViento` (y `afroBolsillos`) están en `fase: 'mas-adelante'`: hoy salen en la lista "llegarán más adelante" y no se pueden comprar. La pose queda lista y se verá en la vitrina en cuanto la melena se ponga a la venta; este plan no cambia el catálogo.

---

### Tarea 1: espacio arriba al saltar

**Archivos:**

- Modificar: `css/estilos.css` (`.hero .mascot` ~175 y su versión de ≤640 px ~539; `.fb-hemi` ~645; una clase nueva para el Hemi de Resultados)
- Modificar: `js/vistas/banquear.js:293` (la `div` de 150 px de Resultados recibe esa clase)
- Prueba: `tests/navegacion.spec.js`

**Interfaces:**

- Consume: nada nuevo.
- Produce: nada que usen otras tareas.

- [ ] **Paso 1: escribir la prueba que falla**

En `tests/navegacion.spec.js` (agrega `neutro` al `require('./ayudantes')` de la línea 4):

```js
// Holgura (px) entre lo más alto del sombrero de mago y el borde de arriba de su tarjeta, en el peor momento:
// cada instante de las animaciones de 0,85 s (salto, rebote del gorro) con el hop de entrada en su punto alto (30 %).
const holguraArriba = (page, svgSel, cajaSel) =>
  page.evaluate(
    ([svgSel, cajaSel]) => {
      const svg = document.querySelector(svgSel),
        caja = svg.closest(cajaSel).getBoundingClientRect().top,
        gorro = svg.querySelector('[data-accesorio="sombreroMagoNota"]'),
        anims = document.getAnimations();
      let min = Infinity;
      for (let t = 0; t <= 850; t += 10) {
        anims.forEach((a) => {
          a.pause();
          a.currentTime = a.animationName === 'hop' ? 180 : t;
        });
        min = Math.min(min, gorro.getBoundingClientRect().top - caja);
      }
      return min;
    },
    [svgSel, cajaSel],
  );

// El sombrero de mago es lo más alto que puede llevar Hemi (más que el afro, la corona o el aura). Hemi no se achica.
for (const ancho of [390, 800, 1280])
  test(`al saltar, lo que lleva en la cabeza no se sale de la tarjeta (${ancho} px)`, async ({
    app,
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await app.abrir({ estado: neutro({ owned: ['sombreroMagoNota'], equip: ['sombreroMagoNota'] }) });
    await page.addStyleTag({ content: '*{animation-play-state:paused!important}' });
    // Inicio: eufórico (salta)
    await page.evaluate(() => {
      document.querySelector('.hero .mascot').outerHTML = hemi({
        animo: 'euforico',
        equip: ['sombreroMagoNota'],
        cls: 'vivo',
      });
    });
    expect(await holguraArriba(page, '.hero .mascot', '.hero'), 'Inicio').toBeGreaterThanOrEqual(4);
    // Al responder bien: Hemi chico con hop
    await app.empezar({ cantidad: 1 });
    await app.responder();
    expect((await page.locator('.fb-hemi svg').boundingBox()).width).toBeCloseTo(64, 0);
    expect(await holguraArriba(page, '.fb-hemi svg', '.fb'), 'respuesta').toBeGreaterThanOrEqual(4);
    // Resultados con 20/20: celebrando (salta) y hop
    await app.siguiente();
    await expect(page.locator('.nota')).toBeVisible();
    const res = '#view .card .row svg.mascot';
    expect((await page.locator(res).boundingBox()).width).toBeCloseTo(150, 0);
    expect(await holguraArriba(page, res, '.card'), 'resultados').toBeGreaterThanOrEqual(4);
  });
```

El ancho del Hemi del Inicio no lo fija ninguna regla en px (depende de la columna); el paso 3 no lo toca, y la revisión visual de la Tarea 4 lo confirma.

En `tests/alarma.spec.js`, dentro de `describe('Hemi indignado')`, agrega al primer caso (`'ayer no terminó el repaso'`) o en una prueba propia:

```js
// El aire de arriba es para cuando salta: el indignado no salta y su nube va pegada a él.
await expect(page.locator('.hero .hemi-zona .mascot')).toHaveCSS('margin-top', '0px');
```

- [ ] **Paso 2: correrla y ver que falla**

Ejecutar: `npx playwright test tests/navegacion.spec.js -g "no se sale de la tarjeta"`
Esperado: FALLA en `Inicio 390` con una holgura cercana a −15 (medido antes del plan: Inicio −15 a −17, respuesta −9, resultados −21). La de `alarma` pasa ya (guarda que el arreglo no toque al indignado).

- [ ] **Paso 3: dar aire arriba en los tres lugares**

Solo CSS (y la clase en la `div` de Resultados, `banquear.js:293`). Hemi conserva su ancho. La cantidad de aire en cada lugar la decides tú midiendo con la prueba; la regla de `.hero .mascot` no debe alcanzar a `.hero .hemi-zona .mascot`.

- [ ] **Paso 4: correr las dos pruebas y ver que pasan**

Ejecutar: `npx playwright test tests/navegacion.spec.js tests/alarma.spec.js`
Esperado: todo PASA.

- [ ] **Paso 5: commit**

```bash
git add css/estilos.css js/vistas/banquear.js tests/navegacion.spec.js tests/alarma.spec.js
git commit -m "Hemi: aire arriba para que lo que lleva en la cabeza no se salga al saltar"
```

---

### Tarea 2: la pose de la melena (tienda)

**Archivos:**

- Modificar: `js/mascota.js` (`BRAZOS` ~289; `POSE_TIENDA` ~2413; `hemi()` en la línea de `ojosHemi(a.ojos, …)`)
- Modificar: `css/estilos.css` (bloque de animaciones de la tienda, después de `.mascot.vivo.anim-peina` ~1916, y sus `@keyframes` junto a `tienda-vaiven` ~2076)
- Prueba: `tests/peinados.spec.js`

**Interfaces:**

- Consume: nada nuevo.
- Produce:
  - `BRAZOS.melena`: la mano izquierda (`i`) sobre la melena, la derecha en la cadera.
  - `POSE_TIENDA.melenaAlViento = { animo: 'sonriente', ojos: 'entrecerrados', ojosFin: 'guino', boca: 'ladeada', brazos: 'melena', anim: 'anim-melena' }`.
  - Campo de pose `ojosFin` (tipo de ojos): `hemi()` dibuja `<g class="hemi-ojos">` (los de `a.ojos`) y `<g class="hemi-ojos-fin" opacity="0">` (los de `ojosFin`, con un sufijo propio para los ids de `ojosHemi`, p. ej. `` `${k}f` ``). Sin `ojosFin`, la cara se dibuja igual que hoy (sin grupos nuevos).
  - Clase `anim-melena`: el CSS mueve `.hemi-brazo-i` (la pasada), alterna `.hemi-ojos` / `.hemi-ojos-fin` con la misma duración, y deja quieto `.hemi-brazo-d` (en la cadera).

- [ ] **Paso 1: escribir las pruebas que fallan**

En `tests/peinados.spec.js`:

```js
const POSE_MELENA = {
  animo: 'sonriente',
  ojos: 'entrecerrados',
  ojosFin: 'guino',
  boca: 'ladeada',
  brazos: 'melena',
  anim: 'anim-melena',
};

test('la melena tiene pose propia: ojos entrecerrados, guiño escondido y sin ids repetidos', async ({
  app,
  page,
}) => {
  await app.abrir();
  expect(await page.evaluate(() => POSE_TIENDA.melenaAlViento)).toEqual(POSE_MELENA);
  const r = await page.evaluate(() => {
    const d = document.createElement('div');
    const una = () =>
      hemi({ animo: 'sonriente', equip: ['melenaAlViento'], pose: POSE_TIENDA.melenaAlViento });
    d.innerHTML = una() + una();
    const ids = [...d.querySelectorAll('[id]')].map((e) => e.id);
    const s = d.querySelector('svg');
    return {
      repetidos: ids.length - new Set(ids).size,
      ojos: s.querySelectorAll(':scope .hemi-ojos').length,
      fin: s.querySelector('.hemi-ojos-fin')?.getAttribute('opacity'),
      clase: s.getAttribute('class'),
      sinPose: hemi({ animo: 'sonriente' }).includes('hemi-ojos'),
    };
  });
  expect(r).toEqual({
    repetidos: 0,
    ojos: 1,
    fin: '0',
    clase: expect.stringContaining('anim-melena'),
    sinPose: false,
  });
});

// Con los estilos de la app: la mano baja por el pelo y, al llegar abajo, guiña. Nunca se ven dos caras a la vez.
test('la melena guiña al final de cada pasada de la mano', async ({ app, page }) => {
  await app.abrir();
  const filas = await page.evaluate(() => {
    document.querySelector('#view').innerHTML = `<div style="width:240px">${hemi({
      animo: 'sonriente',
      equip: ['melenaAlViento'],
      pose: POSE_TIENDA.melenaAlViento,
      cls: 'tienda vivo',
    })}</div>`;
    const svg = document.querySelector('#view svg'),
      brazo = svg.querySelector('.hemi-brazo-i'),
      guante = brazo.querySelector(':scope > g:last-child'),
      dur = brazo.getAnimations()[0].effect.getComputedTiming().duration,
      anims = svg.getAnimations({ subtree: true }),
      op = (sel) => +getComputedStyle(svg.querySelector(sel)).opacity;
    const out = [];
    for (let i = 0; i < 100; i++) {
      anims.forEach((a) => {
        a.pause();
        a.currentTime = (dur * i) / 100;
      });
      const g = guante.getBoundingClientRect();
      out.push({ y: g.top + g.height / 2, abiertos: op('.hemi-ojos'), guino: op('.hemi-ojos-fin') });
    }
    return out;
  });
  const ys = filas.map((f) => f.y);
  expect(Math.max(...ys) - Math.min(...ys), 'la mano baja por el pelo').toBeGreaterThanOrEqual(12);
  expect(
    filas.every((f) => f.abiertos >= 0.5 !== f.guino >= 0.5),
    'una sola cara a la vez',
  ).toBe(true);
  const guinos = filas.filter((f) => f.guino >= 0.5),
    abiertos = filas.filter((f) => f.guino < 0.5),
    media = (l) => l.reduce((s, f) => s + f.y, 0) / l.length;
  expect(guinos.length, 'el guiño es corto').toBeGreaterThanOrEqual(5);
  expect(guinos.length, 'el guiño es corto').toBeLessThanOrEqual(35);
  expect(media(guinos), 'guiña con la mano abajo').toBeGreaterThan(media(abiertos) + 4);
});

// Cada estado de la pasada (css/estilos.css, @keyframes tienda-melena): el pelo no tapa la mano.
test('el pelo no tapa la mano que se arregla la melena', async ({ app, page }) => {
  await app.abrir();
  const pasos = [
    ...require('fs')
      .readFileSync(require('path').join(__dirname, '..', 'css', 'estilos.css'), 'utf8')
      .match(/@keyframes tienda-melena \{[\s\S]*?\n\}/)[0]
      .matchAll(/transform: ([^;]+);/g),
  ].map((m) => m[1]);
  expect(pasos.length).toBeGreaterThanOrEqual(2);
  for (const t of pasos) {
    const [con, sin] = await page.evaluate(
      (t) =>
        [['melenaAlViento'], []].map((e) =>
          hemi({ animo: 'sonriente', equip: e, pose: POSE_TIENDA.melenaAlViento }).replace(
            '<g class="hemi-brazo-i">',
            `<g class="hemi-brazo-i" style="transform-origin:55px 123px;transform:${t}">`,
          ),
        ),
      t,
    );
    const [cambian, total] = await cambianDentro(page, con, sin, '.hemi-brazo-i > g:last-child');
    expect(total, t).toBeGreaterThan(100);
    expect(cambian, t).toBe(0);
  }
});

test('con "reducir movimiento", la melena queda quieta: entrecerrado y sin guiño', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir();
  const r = await page.evaluate(() => {
    document.querySelector('#view').innerHTML = hemi({
      animo: 'sonriente',
      equip: ['melenaAlViento'],
      pose: POSE_TIENDA.melenaAlViento,
      cls: 'tienda vivo',
    });
    const s = document.querySelector('#view svg'),
      op = (sel) => getComputedStyle(s.querySelector(sel)).opacity;
    return [s.getAnimations({ subtree: true }).length, op('.hemi-ojos'), op('.hemi-ojos-fin')];
  });
  expect(r).toEqual([0, '1', '0']);
});
```

La prueba que ya existe `melenaAlViento: se dibuja y deja ver ojos, cejas, mochila y burbujas` toma sola la pose nueva de `POSE_TIENDA` (cara quieta: ojos entrecerrados a la vista).

- [ ] **Paso 2: correrlas y ver que fallan**

Ejecutar: `npx playwright test tests/peinados.spec.js -g "melena"`
Esperado: FALLAN las cuatro nuevas (`POSE_TIENDA.melenaAlViento` es `undefined`; no hay `@keyframes tienda-melena`).

- [ ] **Paso 3: pose, ojos de cierre y animación**

- `BRAZOS.melena` en `js/mascota.js`, con un comentario de una línea. Puntos de partida (los de la maqueta E que aprobó el dueño): `delante: true, i: [[55,122],[22,92],[50,54]], d: [[181,124],[212,136],[188,160]], gi: 'abierta', gd: 'puno', ai: 25`. Ajústalos si una prueba o la revisión visual lo piden; la mano en reposo queda sobre el pelo.
- `POSE_TIENDA.melenaAlViento` exactamente como en Interfaces.
- `hemi()`: si `a.ojosFin`, los dos grupos de Interfaces; si no, igual que hoy. El indignado no cambia (su `a` no trae la pose).
- CSS `anim-melena` (después de `.mascot.vivo.anim-peina`, para ganarle al saludo de sonriente/feliz de la línea ~951, que tiene la misma especificidad): `.hemi-brazo-i` con `@keyframes tienda-melena` (rota alrededor del hombro, que ya es su `transform-origin`), un vaivén leve de `.hemi-todo` como de pose, `.hemi-ojos` y `.hemi-ojos-fin` con dos keyframes de opacidad sincronizados (misma duración que el brazo; el guiño cuando la mano está abajo), y `.hemi-brazo-d { animation: none }`. Duraciones y recorrido: decisión tuya.
- No hace falta tocar el bloque de `prefers-reduced-motion`: el de la línea ~1588 ya apaga todo en `.mascot.vivo *`.

- [ ] **Paso 4: correr las pruebas y ver que pasan**

Ejecutar: `npx playwright test tests/peinados.spec.js tests/navegacion.spec.js`
Esperado: todo PASA (incluida `cada accesorio de la tienda tiene su propia pose`).

- [ ] **Paso 5: mirar la pasada**

Saca una tira de 6 cuadros de la vitrina (fondo claro y oscuro) con un script en el scratchpad y revísala: la mano baja por el lado de la melena, el guiño cae al final, nada se ve cortado. Corrige recorrido o tiempos si hace falta (las pruebas siguen verdes).

- [ ] **Paso 6: commit**

```bash
git add js/mascota.js css/estilos.css tests/peinados.spec.js
git commit -m "Melena: Hemi se arregla el pelo, entrecerrado y con guiño al final de cada pasada"
```

---

### Tarea 3: la melena como estado de reposo en el Inicio

**Archivos:**

- Modificar: `js/mascota.js` (`poseInicio` junto a `POSE_TIENDA`; la mirada que sigue al cursor, `mirar()` ~2715)
- Modificar: `js/vistas/inicio.js:55`
- Prueba: `tests/navegacion.spec.js`, `tests/alarma.spec.js`

**Interfaces:**

- Consume: `POSE_TIENDA.melenaAlViento` y la clase `anim-melena` (Tarea 2).
- Produce: `poseInicio(animo: string, equip: string[]) -> object | null` en `js/mascota.js`: devuelve `POSE_TIENDA.melenaAlViento` si `equip` incluye `'melenaAlViento'` y `animo` es `'sonriente'` o `'feliz'`; si no, `null`.

- [ ] **Paso 1: escribir las pruebas que fallan**

En `tests/navegacion.spec.js`:

```js
test('poseInicio: con la melena, solo sonriente y feliz se arreglan el pelo', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() =>
    Object.keys(ANIMOS).map((a) => [
      a,
      !!poseInicio(a, ['melenaAlViento', 'capa']),
      !!poseInicio(a, ['capa']),
    ]),
  );
  for (const [a, con, sin] of r) {
    expect(con, a).toBe(a === 'sonriente' || a === 'feliz');
    expect(sin, a).toBe(false);
  }
});

const MELENA = neutro({ owned: ['melenaAlViento'], equip: ['melenaAlViento'] });

test('en el Inicio, con la melena puesta Hemi se arregla el pelo con la mano en la cadera', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: MELENA });
  const hero = page.locator('.hero svg.mascot');
  await expect(hero).toHaveAttribute('data-animo', 'sonriente');
  await expect(hero).toHaveClass(/\banim-melena\b/);
  expect(await hero.locator('.hemi-brazo-i').evaluate((g) => g.getAnimations()[0]?.animationName)).toBe(
    'tienda-melena',
  );
  expect(await hero.locator('.hemi-brazo-d').evaluate((g) => g.getAnimations().length)).toBe(0);
});

test('en el Inicio, sin la melena Hemi saluda como siempre', async ({ app, page }) => {
  await app.abrir();
  await expect(page.locator('.hero svg.mascot')).not.toHaveClass(/\banim-melena\b/);
});

test('con la melena, las pupilas de las dos caras siguen al cursor', async ({ app, page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await app.abrir({ estado: MELENA });
  const hero = page.locator('.hero svg.mascot');
  const caja = await hero.boundingBox();
  await page.mouse.move(caja.x - 300, caja.y + caja.height / 2);
  await expect(hero).toHaveClass(/\bsiguiendo\b/);
  const mirar = await hero.locator('.hemi-mirar').evaluateAll((gs) => gs.map((g) => g.style.transform));
  expect(mirar).toHaveLength(2);
  for (const t of mirar) expect(t).toMatch(/^translate\(-[\d.]+px/);
});
```

En `tests/alarma.spec.js`, dentro de `describe('Hemi indignado')`:

```js
test('con la melena, el indignado no se arregla el pelo', async ({ app, page }) => {
  await app.abrir({ estado: { ...atrasado(dia(-1)), owned: ['melenaAlViento'], equip: ['melenaAlViento'] } });
  const hemi = page.locator('.hero svg.mascot');
  await expect(hemi).toHaveAttribute('data-indignado', '1');
  await expect(hemi).not.toHaveClass(/\banim-melena\b/);
});
```

- [ ] **Paso 2: correrlas y ver que fallan**

Ejecutar: `npx playwright test tests/navegacion.spec.js tests/alarma.spec.js -g "melena|poseInicio"`
Esperado: FALLAN `poseInicio…` (no definida), `…se arregla el pelo…` (sin `anim-melena`) y `…dos caras siguen al cursor` (solo la primera `.hemi-mirar` tiene transform). Pasan `sin la melena…` y la del indignado (guardas).

- [ ] **Paso 3: implementar**

- `poseInicio(animo, equip)` en `js/mascota.js`, junto a `POSE_TIENDA`, con un comentario de una línea.
- `js/vistas/inicio.js:55`, rama sin enojo: `hemiAhora({ cls: 'vivo mira', pose: poseInicio(an, S.equip) })` (`an` ya es `animo()` en la línea 14). La rama del indignado no cambia.
- `mirar()` en `js/mascota.js`: aplicar el `translate` a todas las `.hemi-mirar` del svg (`querySelectorAll`), no solo a la primera. `soltar()` ya las limpia todas.

- [ ] **Paso 4: correr las pruebas y ver que pasan**

Ejecutar: `npx playwright test tests/navegacion.spec.js tests/alarma.spec.js`
Esperado: todo PASA.

- [ ] **Paso 5: commit**

```bash
git add js/mascota.js js/vistas/inicio.js tests/navegacion.spec.js tests/alarma.spec.js
git commit -m "Inicio: con la melena y de buen ánimo, Hemi se arregla el pelo"
```

---

### Tarea 4: revisión de diseño, verificación, revisión de código y push

**Archivos:** los que salgan de la revisión (normalmente ninguno nuevo).

- [ ] **Paso 1: capturas**

Ejecutar: `npm run capturas`
Esperado: PASA. La fila "pose tienda" de la melena sale sola de `POSE_TIENDA`.

- [ ] **Paso 2: design:design-critique y design:accessibility-review**

Con capturas de: Inicio con melena (390 y 1280 px, claro y oscuro), vitrina de la melena en la mitad de la pasada y en el guiño, y las tres tarjetas con el sombrero en lo alto del salto. Mirar: que el aire nuevo no deje la tarjeta desbalanceada, que el guiño se lea a 230 px, contraste de lo que rodea a Hemi. Lo que salga como crítico o moderado se corrige con su prueba; lo menor se anota para el dueño.

- [ ] **Paso 3: verificación completa (superpowers:verification-before-completion)**

Ejecutar, y mostrar el resultado al dueño:

```bash
npm test
npm run capturas
npx prettier --check css js tests
npm run validar
```

Esperado: todas pasan (hoy son 577 + 1 omitida; suben con las nuevas), prettier sin cambios, validar "Todo bien.".

- [ ] **Paso 4: revisión de código (superpowers:requesting-code-review) y /ponytail-review**

Un revisor nuevo sobre `git diff 670cb18..HEAD`, con este plan y el diseño. Lo crítico o importante se arregla con una prueba que falle primero.

- [ ] **Paso 5: push de la rama**

```bash
git push -u origin logros-legendarios
```

Sin PR ni merge salvo que el dueño lo pida.
