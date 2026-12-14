# Tienda por etapas: accesorios con "?" que se rompen al llegar — diseño

Fecha: 2026-12-13 · Rama: `logros-legendarios` · Dueño: Jorge

## 1. Para qué

Hoy la tienda vende 30 accesorios desde el primer día, muestra 13 exclusivos con su dibujo y deja 36 como una
lista de nombres "llegarán más adelante". Ese "más adelante" era una etapa de desarrollo (sin dibujo todavía), no
algo que el estudiante gana.

Jorge quiere que la tienda sea un **mapa del progreso**: todos los accesorios están ahí desde el primer día, pero
bloqueados. Cada uno pertenece a una **etapa de Hemi**. Hasta llegar, se ve un espacio gris con un "?" flotando que
dice en qué etapa y nivel se abre. Al llegar, el "?" **se rompe** y aparece el accesorio: si tiene precio, ya se
puede comprar; si es una prenda de etapa, ya es tuyo. Da una razón más para subir de nivel y una sorpresa en cada
etapa.

## 2. Metas, fuera de alcance y fracasos

**Metas**

- Los 79 accesorios del catálogo aparecen en la tienda desde el primer día.
- Cada accesorio con precio (66) se abre en una etapa; antes no se puede comprar.
- Las 6 prendas de etapa (fotocheck, libreta, bata de interno, estetoscopio, bata larga, birrete) también salen como
  "?" con la etapa en que llegan gratis.
- Los 7 premios de logro (corona, lentes, bandana, medalla de plata, medalla de oro, capa, aura) salen como "?" con
  el logro que los da.
- La rotura se ve una sola vez por accesorio; la app recuerda cuáles ya se abrieron y lo sincroniza entre
  dispositivos.
- Al evolucionar, Resultados avisa cuántos accesorios se abrieron en la tienda.

**Fuera de alcance**

- Dibujar los 34 accesorios que no tienen dibujo (trabajo aparte, etapa por etapa).
- Cambiar precios, rarezas, textos del catálogo o la economía (monedas, XP, recompensas).
- Los objetos del plan de logros legendarios (legendarios, secretos, 6.ª etapa): todavía no existen. Cuando se
  construyan, los legendarios quedan fuera de esta regla (sección 9).

**Sería un fracaso si…**

- Alguien rompe un "?" y encuentra un hueco o un accesorio sin dibujo.
- Se puede comprar algo bloqueado (aunque sea con un clic rápido o desde otra pestaña de la app).
- Un estudiante pierde algo que ya compró o que ya tenía puesto.
- Una partida guardada vieja no carga, o la sincronización entre celular y PC borra lo que ya se abrió.
- La tarjeta gris no se entiende (no dice qué hacer para abrirla) o no se lee bien (contraste, tamaño de letra).
- La rotura molesta: se repite cada vez que entras, o salta mientras la tarjeta no está a la vista.

## 3. Restricciones

- HTML, CSS y JS puros; sin dependencias. Se sigue abriendo con doble clic.
- Funciona en celular (Android, iPhone), web y computadora; botones y letra cómodos para horas de estudio.
- `prefers-reduced-motion`: sin flotación ni rotura; el accesorio simplemente aparece.
- Las monedas y la etapa se calculan en el navegador (como hoy). El bloqueo se puede saltar desde las herramientas
  del navegador; se acepta porque no hay ranking ni venta. Si algún día los hay, habría que calcularlo en el
  servidor.
- Progreso nuevo con regla de fusión (como `owned` y `logros`): se unen las dos listas.

## 4. Enfoques considerados

- **A. La etapa escrita en el catálogo (elegido por Jorge).** Cada accesorio de `js/catalogo.js` lleva un campo
  `etapa` (0 a 4). Se llena según el precio y se puede cambiar uno por uno.
- **B. La etapa calculada por precio.** Menos código, pero no se puede mover un accesorio de etapa sin cambiar su
  precio.

## 5. Datos

### 5.1 Campo `etapa` en el catálogo

Índice de `STAGES` (`js/reglas.js`): 0 Cachimbo (nivel 1), 1 Externo (4), 2 Interno (8), 3 Residente (13),
4 Especialista (20).

- **Con precio:** se llena por precio con estos tramos (Jorge puede mover cualquiera después):

  | Etapa          | Precio    | Accesorios | Ya dibujados | De los 30 que hoy se venden |
  | -------------- | --------- | ---------- | ------------ | --------------------------- |
  | 0 Cachimbo     | hasta 102 | 14         | 9            | 9                           |
  | 1 Externo      | 103 a 238 | 17         | 5            | 5                           |
  | 2 Interno      | 239 a 298 | 9          | 6            | 5 (+ la melena)             |
  | 3 Residente    | 299 a 680 | 17         | 9            | 8 (+ el afro)               |
  | 4 Especialista | 681 o más | 9          | 3            | 3                           |

  La melena (255) queda en Interno; el afro (553), en Residente. Consecuencia: un estudiante nuevo empieza con 9
  accesorios para comprar (hoy, 30); los otros 21 de hoy pasan a etapas más altas.

- **Prendas de etapa:** su etapa de `PRENDAS_ETAPA` (fotocheck y libreta 1, bata de interno 2, estetoscopio 3,
  bata larga y birrete 4). `PRENDAS_ETAPA` sigue siendo quien las da.
- **Premios de logro:** sin `etapa`; se abren al ganar el logro que los da (`LOG[].item` en `js/reglas.js`).

El campo `fase` deja de usarse (lo reemplaza `etapa`) y se quita del catálogo y de sus comentarios. Jorge actualiza
la columna en su Excel.

### 5.2 Progreso nuevo: `abiertos`

- `S.abiertos: []`: ids de accesorios cuyo "?" ya se rompió delante del estudiante.
- En `def()` de `js/estado.js`. Partidas viejas: sin el campo, empieza vacío.
- En `js/fusion.js`: `abiertos: conjunto3` (se unen, como `owned`).

## 6. Reglas

Un accesorio está **abierto** si:

- ya es tuyo (`S.owned`), o
- tiene precio, tiene dibujo (`DIBUJO_ACC[id]`) y la etapa de Hemi (`stageOf(levelInfo(S.xp).l)`) es mayor o igual
  que su `etapa`.

Si no, está **bloqueado**, con un motivo que se muestra en la tarjeta:

| Caso                                        | Texto (borrador; se pule con design:ux-copy) |
| ------------------------------------------- | -------------------------------------------- |
| Con precio, etapa no alcanzada              | "Se abre en Interno · nivel 8"               |
| Con precio, etapa alcanzada pero sin dibujo | "Todavía en el taller · llega pronto"        |
| Prenda de etapa, no alcanzada               | "Llega gratis en Residente · nivel 13"       |
| Premio de logro, no ganado                  | "Se gana con el logro «Oxigenado»"           |

- La regla vive en una sola función que usan la tienda (para dibujar) y la compra (para negarse). La compra de un
  bloqueado no cambia nada: ni monedas, ni `owned`, ni `equip`.
- Lo que ya es tuyo nunca se bloquea, aunque su etapa sea más alta (compras anteriores a este cambio).
- Un accesorio sin dibujo no se puede tener todavía (no estaba a la venta), así que siempre está bloqueado.

## 7. Cómo se ve y se siente

### 7.1 La tarjeta gris

```
┌──────────────────┐
│ ░░░░░░░░░░░░░░░░ │
│ ░░░░░  ?  ░░░░░░ │   ← el "?" flota despacio
│ ░░░░░░░░░░░░░░░░ │
│ Se abre en       │
│ Interno · nivel 8│
└──────────────────┘
```

- Mismo tamaño que la tarjeta normal (la vitrina redonda de 168 px). Sin nombre, rareza, precio ni dibujo: es
  sorpresa.
- Para lectores de pantalla: "Accesorio bloqueado. Se abre en Interno, nivel 8." El "?" es decorativo.
- Contraste del texto de al menos 4,5:1 en modo claro y oscuro.

### 7.2 La rotura

- Ocurre la primera vez que la tarjeta abierta entra en pantalla y su id no está en `S.abiertos`. Usa el mismo
  `IntersectionObserver` que hoy anima las vitrinas (`animarVitrinas` en `js/vistas/tienda.js`), así no se rompe
  nada fuera de la vista.
- Al romperse, se agrega a `S.abiertos` y se guarda (`save()`). Al volver a la tienda ya sale abierta, sin animación.
- Lo que ya es tuyo al aplicar este cambio no se rompe: entra directo a `S.abiertos` sin animación.
- Si al entrar se abren muchas a la vez (alguien que ya era Residente), cada una se rompe al aparecer en pantalla.
- Con `prefers-reduced-motion`: sin rotura; la tarjeta aparece abierta y se marca igual.

### 7.3 Orden en la tienda

- Se mantienen las secciones por espacio (cabeza, ojos, cara…) y la de exclusivos; los chips de espacio filtran
  igual, ahora con todos los accesorios.
- Dentro de cada sección: por etapa y luego por precio. Así lo abierto queda arriba y lo bloqueado debajo, en el
  orden en que se va abriendo.
- La lista "N accesorios más llegarán más adelante" desaparece: ahora están como tarjetas grises.
- El texto sobre la sección de accesorios ("Catálogo de lanzamiento…") se cambia para decir que cada etapa abre
  accesorios nuevos.

### 7.4 Aviso al evolucionar

En Resultados, la línea de evolución ("¡Hemi evolucionó a Interno! Estrena: …") suma cuántos accesorios con precio
y dibujo se abrieron, p. ej. "Se abrieron 6 accesorios en la tienda." Si son 0 (porque los de esa etapa aún no
tienen dibujo), no se dice nada.

_Decisión mía:_

- Hemi también evoluciona fuera de Resultados (XP de misiones y del cofre en el Inicio). El aviso va también en el
  toast de evolución de `gain()` (`js/logica.js`), que sale en todos esos casos.
- Si un examen salta dos etapas, se cuentan los accesorios de todas las etapas pasadas.
- Si la evolución llega por la sincronización con otro dispositivo, no hay aviso: las tarjetas se rompen igual al
  entrar a la tienda.

### 7.5 Poses de la tienda

Todo accesorio con dibujo tiene su pose en `POSE_TIENDA` (la prueba "cada accesorio de la tienda tiene su propia
pose" pasa a pedirlo para los dibujados; los 34 sin dibujo no tienen pose porque no se muestran).

- La melena recibe la suya en el plan de la melena (`2026-12-11-melena-vanidosa-y-espacio-arriba`), que se ejecuta
  antes que este.
- _Decisión mía:_ el afro recibe una pose nueva según su texto del catálogo: Hemi mete la mano en el afro y saca algo
  (un lapicero, un caramelo o una ficha de repaso). Jorge la revisa en las capturas.

## 8. Lo que decide quien lo construya

- La animación exacta de la rotura (pedazos, duración) y de la flotación del "?".
- El gris exacto y el estilo de la tarjeta, dentro del sistema de colores de la app (claro y oscuro).
- El nombre de la función de la regla y dónde vive (`js/reglas.js` o `js/logica.js`).
- Los textos finales, pasados por design:ux-copy.
- Actualizar `SPEC.md` (tienda, datos del estado) y la guía (`js/vistas/ayuda.js`, sección "Monedas, tienda y
  botiquín").

## 9. Respuestas de Jorge (14 de diciembre)

- **Etapas por precio:** de acuerdo con la tabla de la sección 5.1; un estudiante nuevo empieza con 9 accesorios
  para comprar y cada etapa abre los suyos.
- **Legendarios del plan de logros:** son la excepción. Se ven desde el primer día con la barra "Te faltan X
  monedas", sin el "?" gris, como dice su diseño (`2026-12-10-logros-legendarios-design.md`, sección 7).
