// Fase 5: cuentas y sincronización con un Supabase falso (tests/nube-falsa.js).
'use strict';

const { test, expect, App, HOY, dia, neutro, CLAVE, LOGROS } = require('./ayudantes');
const { NubeFalsa } = require('./nube-falsa');

const CORREO = 'ana@ejemplo.pe';
const CLAVE_OK = 'clave-segura-1';

// Otro dispositivo: un contexto del navegador aparte (su propio almacenamiento) conectado a la misma nube.
async function otroDispositivo(browser, nube, testInfo) {
  const contexto = await browser.newContext({ baseURL: testInfo.project.use.baseURL });
  await contexto.route(/fonts\.(googleapis|gstatic)\.com/, (r) =>
    r.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  );
  await nube.conectar(contexto);
  const page = await contexto.newPage();
  return { contexto, page, app: new App(page) };
}
async function entrar(page, correo = CORREO, clave = CLAVE_OK) {
  await page.fill('#cu-correo', correo);
  await page.fill('#cu-clave', clave);
  await page.locator('#cu-ok').click();
  await expect(page.locator('#nav a').first()).toBeVisible();
}
const sincronizar = (page) => page.evaluate(() => Nube.sincronizar());
const progreso = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), CLAVE);

test.describe('cuentas', () => {
  let nube;
  test.beforeEach(async ({ page }) => {
    nube = new NubeFalsa();
    await nube.conectar(page.context());
  });

  test('sin configurar la nube la app sigue en modo local, sin pedir cuenta', async ({ app, page }) => {
    await app.abrir();
    await expect(page.locator('#nav a')).toHaveCount(6);
    await expect(page.locator('.cuenta')).toHaveCount(0);
  });

  test('con la nube configurada, sin sesión solo se ve la pantalla para entrar', async ({ app, page }) => {
    await app.abrir({ nube: true, vista: 'tienda' });
    await expect(page.locator('h1')).toHaveText('Entra a tu cuenta');
    await expect(page.locator('#nav a')).toHaveCount(0);
    await expect(page.locator('#h-coins')).toBeHidden();
    await page.evaluate(() => (location.hash = '#progreso'));
    await expect(page.locator('h1')).toHaveText('Entra a tu cuenta');
  });

  test('crear cuenta: los datos se revisan antes de enviarlos', async ({ app, page }) => {
    await app.abrir({ nube: true });
    await page.getByRole('link', { name: 'Crea tu cuenta' }).click();
    await expect(page.locator('h1')).toHaveText('Crea tu cuenta');
    const enviar = () => page.locator('#cu-ok').click();
    await enviar();
    await expect(page.locator('#cu-error')).toHaveText('Escribe un nombre de usuario (al menos 2 letras).');
    await page.fill('#cu-usuario', 'Ana');
    await page.fill('#cu-correo', 'ana-sin-arroba');
    await enviar();
    await expect(page.locator('#cu-error')).toHaveText('Escribe un correo válido.');
    await page.fill('#cu-correo', CORREO);
    await page.fill('#cu-clave', 'corta');
    await enviar();
    await expect(page.locator('#cu-error')).toHaveText('La contraseña debe tener al menos 8 caracteres.');
    await page.fill('#cu-clave', CLAVE_OK);
    await page.fill('#cu-clave2', 'otra-clave-9');
    await enviar();
    await expect(page.locator('#cu-error')).toHaveText('Las dos contraseñas no son iguales.');
    await page.fill('#cu-clave2', CLAVE_OK);
    await enviar();
    await expect(page.locator('#cu-error')).toHaveText(
      'Para crear tu cuenta, acepta el aviso de privacidad.',
    );
    await page.locator('.cu-privacidad summary').click();
    await expect(page.locator('.cu-privacidad')).toContainText('Ley N.° 29733');
    expect(nube.usuarios).toHaveLength(0); // nada llegó a la nube
  });

  test('crear una cuenta: entra a la app con el regalo de bienvenida y su progreso queda en la nube', async ({
    app,
    page,
  }) => {
    await app.abrir({ nube: true });
    await page.getByRole('link', { name: 'Crea tu cuenta' }).click();
    await page.fill('#cu-usuario', 'Ana');
    await page.fill('#cu-correo', CORREO);
    await page.fill('#cu-clave', CLAVE_OK);
    await page.fill('#cu-clave2', CLAVE_OK);
    await page.locator('#cu-acepto').check();
    await page.locator('#cu-ok').click();
    await expect(page.locator('#nav a')).toHaveCount(6);
    await expect(app.toasts()).toContainText('Regalo de bienvenida: 5 pastillas');
    await expect.poll(() => nube.fila(CORREO)?.datos.inventario.sulfato).toBe(5);
    expect(nube.usuario(CORREO).user_metadata).toEqual({ usuario: 'Ana' });
    await app.ir('ajustes');
    await expect(page.locator('#tu-cuenta')).toContainText('Ana');
    await expect(page.locator('#tu-cuenta')).toContainText(CORREO);
    await expect(page.locator('#nube-estado')).toContainText('Sincronizado');
  });

  test('con confirmación por correo: avisa, no deja entrar sin confirmar y entra desde el enlace', async ({
    app,
    page,
  }) => {
    nube.confirmar = true;
    await app.abrir({ nube: true });
    await page.getByRole('link', { name: 'Crea tu cuenta' }).click();
    await page.fill('#cu-usuario', 'Ana');
    await page.fill('#cu-correo', CORREO);
    await page.fill('#cu-clave', CLAVE_OK);
    await page.fill('#cu-clave2', CLAVE_OK);
    await page.locator('#cu-acepto').check();
    await page.locator('#cu-ok').click();
    await expect(page.locator('h1')).toHaveText('Revisa tu correo');
    await expect(page.locator('.cuenta')).toContainText(`Te enviamos un correo a ${CORREO}`);
    await page.getByRole('button', { name: 'Ir a entrar' }).click();
    await page.fill('#cu-correo', CORREO);
    await page.fill('#cu-clave', CLAVE_OK);
    await page.locator('#cu-ok').click();
    await expect(page.locator('#cu-error')).toHaveText(
      'Aún no confirmas tu correo: abre el enlace que te enviamos y vuelve a entrar.',
    );
    // El enlace del correo vuelve a la app con la sesión
    const enlace = nube.correos.find((c) => c.tipo === 'signup').enlace();
    expect(enlace).toContain('index.html#access_token=');
    await page.goto(enlace);
    await expect(page.locator('#nav a')).toHaveCount(6);
    await expect(app.toasts()).toContainText('Tu correo quedó confirmado');
    expect(page.url()).toMatch(/#inicio$/); // los tokens no quedan en la dirección
    await expect.poll(() => nube.fila(CORREO)?.datos.regaloBienvenida).toBe(true);
  });

  test('entrar con la contraseña equivocada avisa en español', async ({ app, page }) => {
    nube.crearUsuario(CORREO);
    await app.abrir({ nube: true });
    await page.fill('#cu-correo', CORREO);
    await page.fill('#cu-clave', 'equivocada-1');
    await page.locator('#cu-ok').click();
    await expect(page.locator('#cu-error')).toHaveText('Correo o contraseña incorrectos.');
    await expect(page.locator('#cu-ok')).toBeEnabled();
  });

  test('crear una cuenta con un correo ya registrado avisa', async ({ app, page }) => {
    nube.crearUsuario(CORREO);
    await app.abrir({ nube: true });
    await page.getByRole('link', { name: 'Crea tu cuenta' }).click();
    await page.fill('#cu-usuario', 'Ana');
    await page.fill('#cu-correo', CORREO);
    await page.fill('#cu-clave', CLAVE_OK);
    await page.fill('#cu-clave2', CLAVE_OK);
    await page.locator('#cu-acepto').check();
    await page.locator('#cu-ok').click();
    await expect(page.locator('#cu-error')).toHaveText(
      'Ya existe una cuenta con ese correo. Entra o recupera tu contraseña.',
    );
  });

  test('el progreso se comparte entre el celular y la PC', async ({ app, page, browser }, testInfo) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ coins: 40, regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    await expect(page.locator('#h-coins')).toHaveText('40');
    await app.empezar({ cantidad: 10 });
    await app.responderVarias(3);
    await sincronizar(page);
    expect(nube.fila(CORREO).datos.total).toBe(3);

    const pc = await otroDispositivo(browser, nube, testInfo);
    await pc.app.abrir({ nube: true });
    await entrar(pc.page);
    await expect.poll(async () => (await progreso(pc.page))?.total).toBe(3);
    await pc.app.ir('progreso');
    await expect(pc.page.locator('#view')).toContainText('3');
    await pc.contexto.close();
  });

  test('sin conexión: el progreso se guarda en el dispositivo y se sube al volver internet', async ({
    app,
    page,
  }) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    await sincronizar(page);
    nube.caida = true;
    await app.empezar({ cantidad: 10 });
    await app.responderVarias(2);
    await sincronizar(page);
    expect(nube.fila(CORREO).datos.total || 0).toBe(0);
    expect((await progreso(page)).total).toBe(2);
    await page.locator('#quit').click();
    await app.ir('ajustes');
    await expect(page.locator('#nube-estado')).toContainText('Sin conexión');
    nube.caida = false;
    await page.getByRole('button', { name: 'Sincronizar ahora' }).click();
    await expect(page.locator('#nube-estado')).toContainText('Sincronizado');
    expect(nube.fila(CORREO).datos.total).toBe(2);
  });

  test('cambios hechos sin conexión en dos dispositivos se combinan sin perder nada', async ({
    app,
    page,
    browser,
  }, testInfo) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ coins: 300, regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    const pc = await otroDispositivo(browser, nube, testInfo);
    await pc.app.abrir({ nube: true });
    await entrar(pc.page);
    await sincronizar(page);
    await sincronizar(pc.page);

    nube.caida = true;
    // Celular: responde 3 preguntas
    await app.empezar({ cantidad: 10 });
    await app.responderVarias(3);
    // PC: compra unos lentes (85 monedas) y responde 2
    await pc.app.ir('tienda');
    await pc.page.locator('[data-acc="lentesRatonBiblioteca"]').click();
    await pc.app.empezar({ cantidad: 10 });
    await pc.app.responderVarias(2);
    nube.caida = false;

    await sincronizar(page);
    await sincronizar(pc.page);
    await sincronizar(page);
    const datos = nube.fila(CORREO).datos;
    expect(datos.total).toBe(5); // 3 + 2
    expect(datos.coins).toBe(300 - 85);
    expect(datos.owned).toContain('lentesRatonBiblioteca');
    expect(Object.values(datos.ans).reduce((s, a) => s + a.n, 0)).toBe(5); // intentos de los dos
    // Los dos dispositivos quedan iguales a la nube
    for (const p of [page, pc.page]) {
      const local = await progreso(p);
      expect(local.total).toBe(5);
      expect(local.coins).toBe(215);
    }
    await pc.contexto.close();
  });

  test('un logro ganado en los dos dispositivos sin conexión paga sus monedas una sola vez', async ({
    app,
    page,
    browser,
  }, testInfo) => {
    const logros = LOGROS.filter((l) => l !== 'bancoSangre');
    nube.crearUsuario(CORREO, CLAVE_OK, {
      datos: neutro({ coins: 300, total: 17990, logros, regaloBienvenida: true }),
    });
    await app.abrir({ nube: true });
    await entrar(page);
    const pc = await otroDispositivo(browser, nube, testInfo);
    await pc.app.abrir({ nube: true });
    await entrar(pc.page);
    await sincronizar(page);
    await sincronizar(pc.page);

    nube.caida = true;
    // Los dos llegan a 18 000 preguntas sin conexión y ganan «Banco de sangre» (+300)
    for (const p of [page, pc.page])
      await p.evaluate(() => {
        S.total = 18000;
        checkLog();
        save();
      });
    nube.caida = false;

    await sincronizar(page);
    await sincronizar(pc.page);
    await sincronizar(page);
    const datos = nube.fila(CORREO).datos;
    expect(datos.coins).toBe(600);
    expect(datos.logros.filter((l) => l === 'bancoSangre')).toHaveLength(1);
    for (const p of [page, pc.page]) expect((await progreso(p)).coins).toBe(600);
    await pc.contexto.close();
  });

  test('sincronizar con quien ganó Banco de sangre trae los dos objetos sin monedas dobles', async ({
    app,
    page,
    browser,
  }, testInfo) => {
    const logros = LOGROS.filter((l) => l !== 'bancoSangre');
    nube.crearUsuario(CORREO, CLAVE_OK, {
      datos: neutro({ coins: 100, total: 17990, logros, regaloBienvenida: true }),
    });
    await app.abrir({ nube: true });
    await entrar(page);
    const pc = await otroDispositivo(browser, nube, testInfo);
    await pc.app.abrir({ nube: true });
    await entrar(pc.page);
    // Primero termina la sincronización de entrada: si no, el logro cae sobre un progreso vacío
    await sincronizar(page);
    await sincronizar(pc.page);
    // La PC llega a 18 000 y gana el logro; el celular lo recibe al sincronizar
    await pc.page.evaluate(() => {
      S.total = 18000;
      checkLog();
      save();
    });
    await sincronizar(pc.page);
    await sincronizar(page);
    const s = await progreso(page);
    expect(s.owned).toEqual(expect.arrayContaining(['medallaPlatino', 'caraMewing']));
    expect(s.coins).toBe(400);
    expect(nube.fila(CORREO).datos.coins).toBe(400);
    await expect(page.locator('#celebra')).toHaveCount(0);
    await pc.contexto.close();
  });

  test('una misión reclamada en los dos dispositivos sin conexión da su XP una sola vez', async ({
    app,
    page,
    browser,
  }, testInfo) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ xp: 100, regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    const pc = await otroDispositivo(browser, nube, testInfo);
    await pc.app.abrir({ nube: true });
    await entrar(pc.page);
    await sincronizar(page);
    await sincronizar(pc.page);

    nube.caida = true;
    // Los dos cumplen su meta del día y reclaman la misión (+40 XP)
    for (const p of [page, pc.page]) {
      await p.evaluate(() => {
        S.daily.n = 30;
        route();
      });
      await p.locator('[data-claim="meta"]').click();
    }
    nube.caida = false;

    await sincronizar(page);
    await sincronizar(pc.page);
    await sincronizar(page);
    expect(nube.fila(CORREO).datos.xp).toBe(140);
    for (const p of [page, pc.page]) expect((await progreso(p)).xp).toBe(140);
    await pc.contexto.close();
  });

  test('racha semanal: un dispositivo que cerró ayer sin las preguntas del otro no la rompe', async ({
    app,
    page,
    browser,
  }, testInfo) => {
    // 6 días seguidos por encima del máximo (50), cerrados hasta anteayer
    const dias = Object.fromEntries([-7, -6, -5, -4, -3, -2].map((n) => [dia(n), 300]));
    nube.crearUsuario(CORREO, CLAVE_OK, {
      datos: neutro({
        inicio: dia(-7),
        dias,
        coins: 10,
        rachaSem: { dias: 6, semanas: 0, revisado: dia(-2), rota: '' },
        regaloBienvenida: true,
      }),
    });
    await app.abrir({ nube: true, fecha: dia(-1) });
    await entrar(page);
    const pc = await otroDispositivo(browser, nube, testInfo);
    await pc.app.abrir({ nube: true, fecha: dia(-1) });
    await entrar(pc.page);
    await sincronizar(page);
    await sincronizar(pc.page);

    // Ayer: en el celular responde 300 preguntas (séptimo día) y sube
    await page.evaluate(() => {
      S.dias[today()] = 300;
      save();
    });
    await sincronizar(page);

    // Hoy la PC abre: cierra ayer antes de bajar las preguntas del celular
    await pc.app.cambiarFecha(HOY);
    await pc.page.reload();
    await sincronizar(pc.page);
    await sincronizar(pc.page);
    const r = await pc.page.evaluate(() => ({ racha: S.rachaSem, coins: S.coins }));
    expect(r.racha).toMatchObject({ dias: 7, semanas: 1, revisado: dia(-1) });
    expect(r.racha.rota).not.toBe(HOY);
    expect(r.coins).toBe(30); // la primera semana paga 20
    expect(nube.fila(CORREO).datos.rachaSem).toMatchObject({ dias: 7, semanas: 1 });
    await pc.contexto.close();
  });

  test('dos dispositivos nuevos de la misma cuenta: las pastillas de regalo llegan una sola vez', async ({
    app,
    page,
    browser,
  }, testInfo) => {
    nube.crearUsuario(CORREO, CLAVE_OK); // cuenta sin progreso en la nube
    await app.abrir({ nube: true });
    await entrar(page);
    await sincronizar(page);
    const pc = await otroDispositivo(browser, nube, testInfo);
    await pc.app.abrir({ nube: true });
    await entrar(pc.page);
    await sincronizar(pc.page);

    nube.caida = true;
    for (const p of [page, pc.page])
      await p.evaluate(() => {
        S.total++;
        save();
      });
    nube.caida = false;
    await sincronizar(page);
    await sincronizar(pc.page);
    await sincronizar(page);
    expect(nube.fila(CORREO).datos.inventario.sulfato).toBe(5);
    for (const p of [page, pc.page]) expect((await progreso(p)).inventario.sulfato).toBe(5);
    await pc.contexto.close();
  });

  test('el progreso que ya había en el dispositivo pasa a la cuenta nueva', async ({ app, page }) => {
    await app.abrir({ nube: true, estado: neutro({ xp: 700, coins: 42, total: 30, ok: 20 }) });
    await page.getByRole('link', { name: 'Crea tu cuenta' }).click();
    await page.fill('#cu-usuario', 'Jorge');
    await page.fill('#cu-correo', 'jorge@ejemplo.pe');
    await page.fill('#cu-clave', CLAVE_OK);
    await page.fill('#cu-clave2', CLAVE_OK);
    await page.locator('#cu-acepto').check();
    await page.locator('#cu-ok').click();
    await expect(page.locator('#h-lvl')).toHaveText('Nv 3');
    await expect.poll(() => nube.fila('jorge@ejemplo.pe')?.datos.xp).toBe(700);
    await expect(app.toasts()).not.toContainText('Regalo de bienvenida'); // ya lo tenía
  });

  test('si la cuenta ya tenía progreso, el del dispositivo se suma (sin repetir el regalo)', async ({
    app,
    page,
  }) => {
    nube.crearUsuario(CORREO, CLAVE_OK, {
      datos: neutro({
        xp: 500,
        coins: 50,
        total: 20,
        regaloBienvenida: true,
        inventario: { guardia: 0, sulfato: 5 },
      }),
    });
    await app.abrir({
      nube: true,
      estado: neutro({ xp: 200, coins: 10, total: 8, inventario: { guardia: 0, sulfato: 5 } }),
    });
    await entrar(page);
    await expect.poll(() => nube.fila(CORREO).datos.xp).toBe(700);
    expect(nube.fila(CORREO).datos).toMatchObject({ coins: 60, total: 28, inventario: { sulfato: 5 } });
  });

  test('otra persona en el mismo dispositivo no ve el progreso anterior', async ({ app, page }) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ xp: 900, coins: 77, regaloBienvenida: true }) });
    nube.crearUsuario('luis@ejemplo.pe', CLAVE_OK, { datos: neutro({ coins: 5, regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    await expect(page.locator('#h-coins')).toHaveText('77');
    await app.ir('ajustes');
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page.locator('h1')).toHaveText('Entra a tu cuenta');
    await expect(page.locator('#cu-error')).toHaveText('Cerraste tu sesión.');
    expect(await progreso(page)).toBeNull(); // el progreso de Ana ya no está en el dispositivo
    await entrar(page, 'luis@ejemplo.pe');
    await expect(page.locator('#h-coins')).toHaveText('5');
    expect(nube.fila(CORREO).datos.coins).toBe(77);
  });

  test('cerrar sesión sin conexión avisa que hay progreso sin subir', async ({ app, page }) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    await sincronizar(page);
    nube.caida = true;
    await app.empezar({ cantidad: 10 });
    await app.responderVarias(1);
    await page.locator('#quit').click();
    await app.ir('ajustes');
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page.locator('#nube-salir-c')).toContainText('aún no se subió');
    await expect(page.locator('h1')).toHaveText('Ajustes'); // no salió
  });

  test('recuperar la contraseña: llega el enlace y se crea una nueva', async ({ app, page }) => {
    nube.crearUsuario(CORREO);
    await app.abrir({ nube: true });
    await page.getByRole('link', { name: '¿Olvidaste tu contraseña?' }).click();
    await page.fill('#cu-correo', CORREO);
    await page.locator('#cu-ok').click();
    await expect(page.locator('h1')).toHaveText('Revisa tu correo');
    const enlace = nube.correos.find((c) => c.tipo === 'recovery').enlace();
    await page.goto(enlace);
    await expect(page.locator('h1')).toHaveText('Crea una contraseña nueva');
    await page.fill('#cu-clave', 'clave-nueva-22');
    await page.fill('#cu-clave2', 'clave-nueva-22');
    await page.locator('#cu-ok').click();
    await expect(page.locator('#nav a')).toHaveCount(6);
    await expect(app.toasts()).toContainText('Contraseña guardada');
    expect(nube.usuario(CORREO).password).toBe('clave-nueva-22');
  });

  test('el enlace abre la app de cero: el progreso que llega de la nube no quita el formulario', async ({
    app,
    page,
  }) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ total: 40, regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await page.getByRole('link', { name: '¿Olvidaste tu contraseña?' }).click();
    await page.fill('#cu-correo', CORREO);
    await page.locator('#cu-ok').click();
    await expect(page.locator('h1')).toHaveText('Revisa tu correo');
    const enlace = nube.correos.find((c) => c.tipo === 'recovery').enlace();
    await page.goto('about:blank'); // como al abrirlo desde el correo: la página carga y sincroniza
    await page.goto(enlace);
    await page.fill('#cu-clave', 'clave-nueva-22');
    await expect.poll(async () => (await progreso(page)).total).toBe(40); // ya llegó el progreso
    await expect(page.locator('h1')).toHaveText('Crea una contraseña nueva');
    await expect(page.locator('#cu-clave')).toHaveValue('clave-nueva-22'); // sin perder lo escrito
    await page.fill('#cu-clave2', 'clave-nueva-22');
    await page.locator('#cu-ok').click();
    await expect(page.locator('#nav a')).toHaveCount(6);
    expect(nube.usuario(CORREO).password).toBe('clave-nueva-22');
  });

  test('un enlace vencido del correo lo explica', async ({ app, page }) => {
    await app.abrir({ nube: true });
    const url = page.url().split('#')[0];
    await page.goto(
      `${url}#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired`,
    );
    await expect(page.locator('#cu-error')).toHaveText('El enlace ya venció o ya se usó. Pide uno nuevo.');
  });

  test('la sesión se renueva sola y, si ya no sirve, pide entrar de nuevo', async ({ app, page }) => {
    // El token vence 30 s después de la hora de la prueba: cada sincronización lo renueva
    nube.vence = Math.floor(new Date(`${HOY}T10:00:30-05:00`).getTime() / 1000);
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    await sincronizar(page);
    expect(nube.pedidos.some((p) => p.includes('grant_type=refresh_token'))).toBe(true);
    nube.revocar(CORREO);
    await sincronizar(page);
    await expect(page.locator('h1')).toHaveText('Entra a tu cuenta');
    await expect(page.locator('#cu-error')).toHaveText('Tu sesión terminó. Vuelve a entrar.');
  });

  test('borrar la cuenta borra los datos en la nube y en el dispositivo', async ({ app, page }) => {
    nube.crearUsuario(CORREO, CLAVE_OK, { datos: neutro({ coins: 77, regaloBienvenida: true }) });
    await app.abrir({ nube: true });
    await entrar(page);
    await app.ir('ajustes');
    await page.locator('.cu-borrar summary').click();
    await page.getByRole('button', { name: 'Borrar mi cuenta para siempre' }).click();
    await page.getByRole('button', { name: 'Sí, borrar mi cuenta' }).click();
    await expect(page.locator('#cu-error')).toHaveText('Tu cuenta y tus datos se borraron.');
    expect(nube.usuario(CORREO)).toBeUndefined();
    expect(nube.fila(CORREO)).toBeUndefined();
    expect(await progreso(page)).toBeNull();
  });
});

// La fusión de progreso, directamente (js/fusion.js).
test.describe('fusión de progreso entre dispositivos', () => {
  const fusionar = (page, base, local, remoto) =>
    page.evaluate(([b, l, r]) => fusionar(b, l, r), [base, local, remoto]);

  test('contadores: se suman los avances de los dos lados', async ({ app, page }) => {
    await app.abrir();
    const r = await fusionar(
      page,
      { xp: 100, coins: 50, total: 10, inventario: { sulfato: 5, guardia: 0 } },
      { xp: 160, coins: 20, total: 13, inventario: { sulfato: 4, guardia: 1 } },
      { xp: 130, coins: 70, total: 12, inventario: { sulfato: 5, guardia: 0 } },
    );
    expect(r).toEqual({ xp: 190, coins: 40, total: 15, inventario: { sulfato: 4, guardia: 1 } });
  });

  test('los contadores de los logros nuevos se combinan sin perder nada', async ({ app, page }) => {
    await app.abrir();
    const r = await fusionar(
      page,
      {
        examenes17: 2,
        dominadas: 5,
        marcas: ['rce'],
        rotacionCursos: [],
        cofreRacha: { ultimo: dia(-1), dias: 3 },
      },
      {
        examenes17: 3,
        dominadas: 9,
        marcas: ['rce', 'hemostasia'],
        rotacionCursos: ['Pediatría'],
        cofreRacha: { ultimo: HOY, dias: 4 },
      },
      {
        examenes17: 4,
        dominadas: 6,
        marcas: ['rce', 'manoCirujano'],
        rotacionCursos: ['Cardiología'],
        cofreRacha: { ultimo: HOY, dias: 1 },
      },
    );
    expect(r).toEqual({
      examenes17: 5,
      dominadas: 10,
      marcas: ['rce', 'manoCirujano', 'hemostasia'],
      rotacionCursos: ['Cardiología', 'Pediatría'],
      cofreRacha: { ultimo: HOY, dias: 4 },
    });
    // el otro dispositivo aún no tenía los campos (versión anterior): no se borra nada
    const s = await fusionar(page, {}, { dominadas: 2, marcas: ['rce'] }, { xp: 5 });
    expect(s).toEqual({ dominadas: 2, marcas: ['rce'], xp: 5 });
  });

  test('un premio que ganaron los dos dispositivos antes de sincronizar se paga una sola vez', async ({
    app,
    page,
  }) => {
    await app.abrir();
    // Los dos ganaron «Banco de sangre» (+300); el remoto además ganó 50 en un examen
    const pagos = { 'logro:medula': { monedas: 100 }, 'logro:bancoSangre': { monedas: 300 } };
    const r = await fusionar(
      page,
      { coins: 100, logros: ['medula'], pagos: { 'logro:medula': { monedas: 100 } } },
      { coins: 400, logros: ['medula', 'bancoSangre'], pagos },
      { coins: 450, logros: ['medula', 'bancoSangre'], pagos },
    );
    expect(r).toEqual({ coins: 450, logros: ['medula', 'bancoSangre'], pagos });
    // La misma semana de racha semanal pagada en los dos se cuenta una vez; otra semana, aparte
    const s = await fusionar(
      page,
      { coins: 0, pagos: {} },
      { coins: 45, pagos: { 'semana:2026-11-16': { monedas: 20 }, 'semana:2026-11-23': { monedas: 25 } } },
      { coins: 20, pagos: { 'semana:2026-11-16': { monedas: 20 } } },
    );
    expect(s.coins).toBe(45);
  });

  test('una misión reclamada en los dos dispositivos da su XP una sola vez', async ({ app, page }) => {
    await app.abrir();
    // Los dos reclamaron «Cumple tu meta» (+40 XP); el remoto además ganó 30 XP en un examen
    const pagos = { [`mision:${HOY}:meta`]: { xp: 40 } };
    const r = await fusionar(page, { xp: 100, pagos: {} }, { xp: 140, pagos }, { xp: 170, pagos });
    expect(r).toEqual({ xp: 170, pagos });
  });

  test('racha semanal: si se cerraron días con preguntas que faltaban, vuelve a la que ambos conocían', async ({
    app,
    page,
  }) => {
    await app.abrir();
    const conocida = { dias: 6, semanas: 0, revisado: dia(-2), rota: '' };
    const base = { rachaSem: conocida, dias: { [dia(-2)]: 300 } };
    // El local cerró ayer sin las 300 preguntas que el otro respondió ayer: la racha se rompió por error
    const rota = { dias: 0, semanas: 0, revisado: dia(-1), rota: HOY };
    const r = await fusionar(
      page,
      base,
      { ...base, rachaSem: rota },
      { ...base, dias: { [dia(-2)]: 300, [dia(-1)]: 300 } },
    );
    expect(r.rachaSem).toEqual(conocida); // cerrarDias() rehace ayer con la historia combinada
    // Si el día que cerró no cambió con la fusión, su racha se queda
    const bien = { dias: 7, semanas: 1, revisado: dia(-1), rota: '' };
    const dias = { [dia(-2)]: 300, [dia(-1)]: 300 };
    const s = await fusionar(
      page,
      base,
      { rachaSem: bien, dias },
      { ...base, dias: { [dia(-2)]: 300, [HOY]: 5 } },
    );
    expect(s.rachaSem).toEqual(bien);
  });

  test('respuestas, repaso y días: pregunta por pregunta', async ({ app, page }) => {
    await app.abrir();
    const base = {
      ans: { q1: { n: 1, ok: 1, last: true, ts: 1 } },
      srs: { q2: { box: 1, due: '2026-11-30', danger: false } },
      dias: { [HOY]: 4 },
    };
    const local = {
      ans: { q1: { n: 2, ok: 1, last: false, ts: 5 }, q3: { n: 1, ok: 1, last: true, ts: 6 } },
      srs: { q2: { box: 0, due: '2026-11-25', danger: true } },
      dias: { [HOY]: 6 },
    };
    const remoto = {
      ans: { q1: { n: 3, ok: 3, last: true, ts: 9 } },
      srs: {}, // en el otro dispositivo se graduó
      dias: { [HOY]: 7 },
    };
    expect(await fusionar(page, base, local, remoto)).toEqual({
      ans: { q1: { n: 4, ok: 3, last: true, ts: 9 }, q3: { n: 1, ok: 1, last: true, ts: 6 } },
      srs: { q2: { box: 0, due: '2026-11-25', danger: true } }, // la fallada vuelve al repaso
      dias: { [HOY]: 9 },
    });
  });

  test('listas: se unen y se respeta lo que cada lado quitó', async ({ app, page }) => {
    await app.abrir();
    const r = await fusionar(
      page,
      {
        owned: ['a', 'b'],
        cuaderno: [
          { id: 'c1', nota: '' },
          { id: 'c2', nota: '' },
        ],
      },
      { owned: ['a', 'b', 'c'], cuaderno: [{ id: 'c1', nota: 'mía' }] },
      {
        owned: ['b', 'd'],
        cuaderno: [
          { id: 'c1', nota: '' },
          { id: 'c2', nota: '' },
          { id: 'c3', nota: 'x' },
        ],
      },
    );
    expect(r).toEqual({
      owned: ['b', 'd', 'c'],
      cuaderno: [
        { id: 'c1', nota: 'mía' },
        { id: 'c3', nota: 'x' },
      ],
    });
  });

  test('repaso del día: con la misma fecha se unen las hechas; con otra, gana la más reciente', async ({
    app,
    page,
  }) => {
    await app.abrir();
    const lista = (fecha, hechas, ids = ['f01', 'f02', 'f03']) => ({
      repasoHoy: { fecha, ids, hechas, atrasado: false },
    });
    const misma = await fusionar(
      page,
      lista(HOY, []),
      lista(HOY, ['f01']),
      lista(HOY, ['f02'], ['f02', 'f01']),
    );
    expect(misma.repasoHoy).toEqual({
      fecha: HOY,
      ids: ['f01', 'f02', 'f03'],
      hechas: ['f01', 'f02'],
      atrasado: false,
    });
    const otra = await fusionar(page, {}, lista(dia(-1), ['f01']), lista(HOY, []));
    expect(otra.repasoHoy).toEqual(lista(HOY, []).repasoHoy);
  });

  test('el día de hoy: los contadores nuevos de las misiones', async ({ app, page }) => {
    await app.abrir();
    const d = (extra) => ({
      date: HOY,
      n: 0,
      ok: 0,
      run: 0,
      runHoy: 0,
      courses: [],
      rev: 0,
      revOk: 1,
      hardOk: 1,
      nota30: 0,
      notaSim40: 0,
      claimed: [],
      ...extra,
    });
    const r = await fusionar(
      page,
      { daily: d({}) },
      { daily: d({ revOk: 3, hardOk: 2, nota30: 14, etapa: 1, debil: 'Pediatría' }) },
      { daily: d({ revOk: 2, hardOk: 4, nota30: 16.5, notaSim40: 15, etapa: 2, debil: 'Cardiología' }) },
    );
    expect(r.daily).toMatchObject({
      revOk: 4,
      hardOk: 5,
      nota30: 16.5,
      notaSim40: 15,
      etapa: 1,
      debil: 'Pediatría',
    });
  });

  test('el día de hoy: misiones con los avances de los dos dispositivos', async ({ app, page }) => {
    await app.abrir();
    const dia = (n, ok, extra = {}) => ({
      date: HOY,
      n,
      ok,
      run: 2,
      runHoy: 0,
      courses: [],
      rev: 0,
      claimed: [],
      ...extra,
    });
    const r = await fusionar(
      page,
      { daily: dia(5, 3) },
      { daily: dia(9, 6, { courses: ['Pediatría'], claimed: ['m2'] }) },
      { daily: dia(7, 4, { courses: ['Cardiología'], run: 4 }) },
    );
    expect(r.daily).toMatchObject({
      n: 11,
      ok: 7,
      run: 4,
      courses: ['Cardiología', 'Pediatría'],
      claimed: ['m2'],
    });
  });
});
