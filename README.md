# Banqueo JorG

App web para banquear preguntas médicas tipo examen (**ENAM**, **Residentado Médico** y **EsSalud**), con mecánicas de juego para mantener el estudio diario: Hemi, una mascota glóbulo rojo que crece contigo, monedas, misiones diarias, logros, racha de días, repaso espaciado y una tienda de premios.

La especificación completa (reglas, formato de preguntas, decisiones y plan de trabajo) está en [`SPEC.md`](SPEC.md).

Cada banqueo es un examen con nota de 0 a 20. La XP depende de la dificultad y de la nota, y las monedas salen del bonus por nota, de la racha semanal y de los logros. Hemi cambia de color según cuántas preguntas haces cada día, de ánimo según lo que pasa, y de ropa al subir de etapa (Cachimbo, Externo, Interno, Residente, Especialista). Las referencias de su diseño están en `docs/hemi/` y el catálogo de la tienda, en `js/catalogo.js`. En Inicio, el botón **?** junto a Hemi abre una guía con dibujos que explica cómo funciona todo.

## Cómo abrirla

- **Con doble clic.** Abre `index.html` en el navegador. No necesita internet salvo para la tipografía.
- **En línea.** El [artifact de claude.ai](https://claude.ai/artifact/TzeajyYpZ1y7GojFfmJZYL) (privado para el dueño) es una vista previa de una versión anterior, sin cuentas: el artifact no puede conectarse a Supabase.
- **Con servidor local** (necesita [Node.js](https://nodejs.org) 18 o superior):

  ```bash
  npm run dev
  ```

  Después abre http://localhost:8080.

**Cuentas (fase 5).** `js/config.js` ya está conectado al proyecto de Supabase **banqueo-jorg** (São Paulo): la app pide crear una cuenta o entrar, y el progreso de cada estudiante se guarda en la nube: lo ve igual en su celular y en su PC, funciona sin conexión y se sincroniza al volver internet. La guía para crear el proyecto y conectarlo está en [`supabase/LEEME.md`](supabase/LEEME.md).

Mientras `js/config.js` esté vacío, la app funciona en **modo local**: el progreso se guarda solo en ese navegador (`localStorage`) y cada navegador, y también el artifact, lleva el suyo. Para pasarlo de uno a otro, usa **Ajustes → Copia de seguridad**.

## Tenerla en tu PC

Clona el repositorio en una carpeta nueva, por ejemplo `D:\app-banqueo`:

```bash
git clone https://github.com/asips7879-lab/App-banqueo.git D:\app-banqueo
```

También puedes usar [GitHub Desktop](https://desktop.github.com): *File → Clone repository*.

Para traer los cambios nuevos:

```bash
git pull
```

La carpeta antigua `D:\App de banqueo JorG\` tiene la misma versión 1. Puedes guardarla como respaldo.

## Estructura

```
index.html            estructura de la página y lista de scripts
css/estilos.css       estilos
js/                   código de la app (reglas, estado, mascota, vistas…)
preguntas.js          banco de preguntas (window.PREGUNTAS = [...]), con plantilla al inicio
img/peinados/         peinados de Hemi recortados de docs/hemi/referencias/ (se rehacen con docs/hemi/recorte/)
SPEC.md               especificación y plan de trabajo
supabase/             esquema de la base de datos y guía para conectar las cuentas
scripts/servidor.js   servidor local para `npm run dev`
scripts/validar.js    validador del banco (`npm run validar`)
tests/                pruebas automáticas (Playwright)
wrangler.jsonc        qué se publica en Cloudflare (solo la app)
package.json          scripts de desarrollo (la app no tiene dependencias)
```

El detalle de cada archivo de `js/` está en la sección 4 de `SPEC.md`.

## Agregar preguntas

Las preguntas oficiales van en `preguntas.js`. Al inicio del archivo hay una **plantilla**: cópiala, pégala justo antes del `];` final y rellénala. Cada pregunta va entre `{ }` y termina con una coma.

- `dificultad`: exactamente `"Fácil"`, `"Media"`, `"Difícil"` o `"Muy difícil"`, con tilde.
- `curso`: la **especialidad** (en la app se muestra como "Especialidad"). Escríbela siempre igual (por ejemplo, siempre `"Pediatría"` con tilde): el filtro agrupa por el texto exacto.
- `correcta`: la letra de la clave, en mayúscula. Tiene que ser una de las opciones.
- `explicacion`: puedes dejarla vacía (`""`) y pedirle a Claude que la redacte.

Después de editar, revisa el formato:

```bash
npm run validar
```

El validador muestra cuántas preguntas hay por curso y dificultad. También avisa de los errores típicos y dice dónde están: una tilde faltante, una coma olvidada, una clave que no existe, un id repetido o un curso escrito de dos formas.

Solo el moderador agrega preguntas al banco. Los estudiantes tienen su **Cuaderno de errores** (en **Repaso**). Ahí guardan preguntas del banco, desde la revisión al terminar un banqueo, o preguntas externas, siempre con su propia explicación, y las repasan junto con las que fallaron. Esas preguntas nunca entran al banco oficial.

## Pruebas

Las pruebas recorren la app en un navegador real, tanto con servidor local (`http://`) como abriendo el archivo directamente (`file://`). Revisan las reglas del juego (monedas, XP, misiones, racha, repaso, logros, tienda y ajustes) y responden **todas** las preguntas de `preguntas.js`.

La primera vez en tu PC:

```bash
npm install
```

```bash
npx playwright install chromium
```

Para correrlas:

```bash
npm test
```

El resultado final debe decir `passed` sin ningún `failed`. Si una prueba falla, el mensaje indica qué esperaba y qué encontró.

Para revisar el diseño a ojo:

```bash
npm run capturas
```

Las imágenes se guardan en `tests/capturas/`: cada vista a 390 px y a 1280 px, el modo oscuro y las etapas de la mascota.
