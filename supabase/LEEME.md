# Conectar Banqueo JorG a Supabase (fase 5)

Con estos pasos la app pide cuenta para entrar y guarda el progreso de cada estudiante en la nube, para que lo vea en su celular y en su PC. Si `js/config.js` queda vacío, la app funciona como antes (modo local, sin cuentas).

## Estado (1 de diciembre de 2026)

- **Hecho por Claude:** proyecto **banqueo-jorg** en **São Paulo (sa-east-1)**, organización "App banqueo", plan gratuito. Esquema de `esquema.sql` aplicado y reglas comprobadas dentro de la base de datos (cada estudiante solo ve y cambia lo suyo; sin sesión no se accede; borrar la cuenta borra solo la propia). `js/config.js` ya tiene su dirección y su clave pública. Pasos 1, 2 y 5 listos.
- **Falta (lo haces tú en el panel de Supabase):** el paso 3 (URL de la app y largo de la contraseña) y, antes de publicar, el paso 4 (correo propio).
- El proyecto antiguo **"App banqueo"** (Virginia, Estados Unidos) quedó vacío y la app no lo usa. Puedes borrarlo desde su **Project Settings → General → Delete project**, o dejarlo; el plan gratuito permite dos proyectos activos.

## 1. Crear el proyecto

1. Entra a [supabase.com](https://supabase.com) y crea una cuenta (puede ser con tu GitHub).
2. **New project**:
   - Nombre: `banqueo-jorg`.
   - Contraseña de la base de datos: una larga; guárdala en un lugar seguro (la app no la usa).
   - Región: **South America (São Paulo)**, la más cercana al Perú.
3. Espera uno o dos minutos a que el proyecto esté listo.

## 2. Crear la tabla y sus reglas

1. Menú izquierdo → **SQL Editor** → **New query**.
2. Pega todo el contenido de [`esquema.sql`](esquema.sql) y pulsa **Run**. Debe decir "Success".

Esto crea la tabla `progreso` (una fila por estudiante) con reglas que impiden que alguien lea o cambie el progreso de otra persona, y la función para que cada quien pueda borrar su cuenta.

## 3. Configurar el inicio de sesión

**Authentication → Sign In / Providers → Email**:
- Email: activado.
- **Confirm email**: activado. Así, quien crea una cuenta tiene que confirmar que el correo es suyo.
- Largo mínimo de la contraseña: **8**.

**Authentication → URL Configuration**:
- **Site URL**: la dirección donde quedará publicada la app (fase 7), por ejemplo `https://banqueo-jorg.pages.dev`.
- **Redirect URLs**: agrega esa misma dirección y `http://127.0.0.1:8080` (para probar con `npm run dev`).

Los enlaces de los correos (confirmar la cuenta y crear una contraseña nueva) llevan a esas direcciones. Por eso, con la app abierta con doble clic (`file://`) se puede entrar y crear la cuenta, pero esos enlaces solo funcionan en la app publicada o con `npm run dev`.

## 4. Correo para los estudiantes (necesario antes de publicar)

El correo que trae Supabase es solo para pruebas: envía unos 2 correos por hora y solo a las direcciones de tu propia organización. Para que los estudiantes reciban la confirmación y la recuperación de contraseña hace falta un servicio de correo propio (SMTP), por ejemplo Brevo o Resend (ambos tienen plan gratuito):

1. Crea la cuenta en el servicio y verifica el dominio o el remitente que te pidan.
2. En Supabase: **Authentication → Emails → SMTP Settings** → activa **Custom SMTP** y copia el servidor, el puerto, el usuario y la contraseña que te da el servicio.
3. Desactiva el "seguimiento de enlaces" (link tracking) en el servicio de correo, para que no cambie los enlaces de confirmación.

Con el SMTP propio también puedes poner los correos en español (**Authentication → Emails → Templates**):

- **Confirm signup**: asunto "Confirma tu cuenta de Banqueo JorG"; cuerpo:
  `<h2>¡Hola!</h2><p>Confirma tu correo para empezar a banquear con Hemi:</p><p><a href="{{ .ConfirmationURL }}">Confirmar mi cuenta</a></p><p>Si no creaste una cuenta, ignora este correo.</p>`
- **Reset password**: asunto "Crea una contraseña nueva"; cuerpo:
  `<h2>¿Olvidaste tu contraseña?</h2><p>Crea una nueva desde este enlace:</p><p><a href="{{ .ConfirmationURL }}">Crear contraseña nueva</a></p><p>Si no lo pediste, ignora este correo.</p>`

## 5. Conectar la app

**Project Settings → API Keys** (o **Data API**):
- **Project URL**: algo como `https://abcdefgh.supabase.co`.
- **Publishable key** (empieza con `sb_publishable_`) o, en proyectos antiguos, la **anon public**.

Pégalas en [`js/config.js`](../js/config.js):

```js
window.NUBE_CONFIG = window.NUBE_CONFIG || {
  url: 'https://abcdefgh.supabase.co',
  clave: 'sb_publishable_…',
};
```

Esa clave es pública a propósito y puede ir en el repositorio: lo que protege los datos son las reglas del paso 2. **Nunca** pongas en la app la clave **secret** ni la **service_role**.

## Bueno saber (plan gratuito)

- Hasta 50 000 usuarios activos al mes y 500 MB de base de datos: de sobra para empezar.
- Si el proyecto pasa 7 días sin actividad, Supabase lo pausa y avisa por correo; se reactiva desde el panel. Con estudiantes usando la app a diario no pasa.
- Revisa los límites vigentes en [supabase.com/pricing](https://supabase.com/pricing) antes de publicar.
