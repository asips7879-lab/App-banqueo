// Supabase falso para las pruebas de cuentas (fase 5). Responde las mismas rutas HTTP que usa js/nube.js
// (auth y REST) y aplica las mismas reglas que supabase/esquema.sql: cada usuario solo lee y cambia su
// fila de "progreso". Se conecta a un contexto del navegador; varios contextos (dispositivos) comparten
// la misma nube.
'use strict';

const crypto = require('crypto');

const URL_NUBE = 'https://hemi-prueba.supabase.co';
const CLAVE = 'sb_publishable_prueba';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
};

class NubeFalsa {
  constructor({ confirmar = false, duracion = 3600 } = {}) {
    this.confirmar = confirmar; // ¿hay que confirmar el correo para entrar?
    this.duracion = duracion; // segundos de vida del token
    this.vence = null; // si se fija (segundos epoch), es el vencimiento de los tokens nuevos
    this.usuarios = []; // { id, email, password, user_metadata, confirmado }
    this.filas = new Map(); // user_id → { user_id, datos, rev }
    this.tokens = new Map(); // access_token → user_id
    this.renovar = new Map(); // refresh_token → user_id
    this.correos = []; // { tipo: 'signup' | 'recovery', email, enlace }
    this.pedidos = []; // "MÉTODO /ruta" de cada pedido
    this.caida = false; // true: sin conexión
  }

  async conectar(contexto) {
    await contexto.route(URL_NUBE + '/**', (route) => this.atender(route));
  }

  // Crea una cuenta ya confirmada (y opcionalmente su progreso en la nube) sin pasar por la app.
  crearUsuario(email, password = 'clave-segura-1', { usuario = 'Estudiante', datos } = {}) {
    const u = { id: crypto.randomUUID(), email, password, user_metadata: { usuario }, confirmado: true };
    this.usuarios.push(u);
    if (datos) this.filas.set(u.id, { user_id: u.id, datos, rev: 1 });
    return u;
  }
  usuario(email) {
    return this.usuarios.find((u) => u.email === email);
  }
  fila(email) {
    const u = this.usuario(email);
    return u && this.filas.get(u.id);
  }

  sesion(u) {
    const access_token = 'at-' + crypto.randomUUID();
    const refresh_token = 'rt-' + crypto.randomUUID();
    this.tokens.set(access_token, u.id);
    this.renovar.set(refresh_token, u.id);
    return {
      access_token,
      refresh_token,
      token_type: 'bearer',
      expires_in: this.duracion,
      expires_at: this.vence || Math.floor(Date.now() / 1000) + this.duracion,
      user: this.publico(u),
    };
  }
  publico(u) {
    return { id: u.id, email: u.email, user_metadata: u.user_metadata };
  }
  enlace(redirect, sesion, tipo) {
    const p = new URLSearchParams({
      access_token: sesion.access_token,
      refresh_token: sesion.refresh_token,
      expires_in: String(sesion.expires_in),
      expires_at: String(sesion.expires_at),
      token_type: 'bearer',
      type: tipo,
    });
    return `${redirect}#${p}`;
  }
  // Revoca todas las sesiones de una cuenta (como si se hubiera cerrado en otro lado).
  revocar(email) {
    const u = this.usuario(email);
    for (const m of [this.tokens, this.renovar]) for (const [k, v] of m) if (v === u.id) m.delete(k);
  }

  async atender(route) {
    const req = route.request();
    const url = new URL(req.url());
    const metodo = req.method();
    if (metodo === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    if (this.caida) return route.abort('internetdisconnected');
    this.pedidos.push(`${metodo} ${url.pathname}${url.search}`);
    const json = (status, cuerpo) =>
      route.fulfill({
        status,
        headers: { ...CORS, 'Content-Type': 'application/json' },
        body: cuerpo === undefined ? '' : JSON.stringify(cuerpo),
      });
    if (req.headers()['apikey'] !== CLAVE) return json(401, { message: 'Invalid API key' });
    let cuerpo = {};
    try {
      cuerpo = JSON.parse(req.postData() || '{}');
    } catch (e) {}
    const bearer = (req.headers()['authorization'] || '').replace(/^Bearer /, '');
    const uid = this.tokens.get(bearer);
    const ruta = url.pathname;
    const filtro = (k) => (url.searchParams.get(k) || '').replace(/^eq\./, '');

    // ---------- Auth ----------
    if (ruta === '/auth/v1/signup' && metodo === 'POST') {
      if (!cuerpo.password || cuerpo.password.length < 6)
        return json(422, {
          code: 422,
          error_code: 'weak_password',
          msg: 'Password should be at least 6 characters.',
        });
      const existe = this.usuario(cuerpo.email);
      if (existe) {
        if (this.confirmar) return json(200, { id: crypto.randomUUID(), email: cuerpo.email }); // no revela nada
        return json(422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' });
      }
      const u = {
        id: crypto.randomUUID(),
        email: cuerpo.email,
        password: cuerpo.password,
        user_metadata: cuerpo.data || {},
        confirmado: !this.confirmar,
      };
      this.usuarios.push(u);
      if (!this.confirmar) return json(200, this.sesion(u));
      this.correos.push({
        tipo: 'signup',
        email: u.email,
        enlace: () => {
          u.confirmado = true;
          return this.enlace(url.searchParams.get('redirect_to'), this.sesion(u), 'signup');
        },
      });
      return json(200, { ...this.publico(u), confirmation_sent_at: new Date().toISOString() });
    }
    if (ruta === '/auth/v1/token' && metodo === 'POST') {
      if (url.searchParams.get('grant_type') === 'password') {
        const u = this.usuarios.find((x) => x.email === cuerpo.email && x.password === cuerpo.password);
        if (!u)
          return json(400, {
            code: 400,
            error_code: 'invalid_credentials',
            msg: 'Invalid login credentials',
          });
        if (!u.confirmado)
          return json(400, { code: 400, error_code: 'email_not_confirmed', msg: 'Email not confirmed' });
        return json(200, this.sesion(u));
      }
      const id = this.renovar.get(cuerpo.refresh_token);
      const u = this.usuarios.find((x) => x.id === id);
      if (!u)
        return json(400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
      this.renovar.delete(cuerpo.refresh_token);
      return json(200, this.sesion(u));
    }
    if (ruta === '/auth/v1/user') {
      const u = this.usuarios.find((x) => x.id === uid);
      if (!u) return json(401, { code: 401, error_code: 'bad_jwt', msg: 'invalid JWT' });
      if (metodo === 'PUT') {
        if (cuerpo.password === u.password)
          return json(422, {
            code: 422,
            error_code: 'same_password',
            msg: 'New password should be different',
          });
        u.password = cuerpo.password;
      }
      return json(200, this.publico(u));
    }
    if (ruta === '/auth/v1/logout') {
      if (uid) this.tokens.delete(bearer);
      return json(204);
    }
    if (ruta === '/auth/v1/recover' && metodo === 'POST') {
      const u = this.usuario(cuerpo.email);
      if (u)
        this.correos.push({
          tipo: 'recovery',
          email: u.email,
          enlace: () => this.enlace(url.searchParams.get('redirect_to'), this.sesion(u), 'recovery'),
        });
      return json(200, {});
    }

    // ---------- REST (con las reglas de supabase/esquema.sql) ----------
    if (!uid) return json(401, { code: 'PGRST301', message: 'JWT expired or invalid' });
    if (ruta === '/rest/v1/progreso') {
      if (metodo === 'GET') {
        const f = this.filas.get(filtro('user_id'));
        return json(200, f && f.user_id === uid ? [{ datos: f.datos, rev: f.rev }] : []);
      }
      if (metodo === 'POST') {
        if (cuerpo.user_id !== uid)
          return json(403, { code: '42501', message: 'new row violates row-level security policy' });
        if (this.filas.has(uid)) return json(409, { code: '23505', message: 'duplicate key value' });
        this.filas.set(uid, { user_id: uid, datos: cuerpo.datos, rev: cuerpo.rev || 1 });
        return json(201);
      }
      if (metodo === 'PATCH') {
        const f = this.filas.get(filtro('user_id'));
        if (!f || f.user_id !== uid || String(f.rev) !== filtro('rev')) return json(200, []);
        Object.assign(f, cuerpo);
        return json(200, [f]);
      }
    }
    if (ruta === '/rest/v1/rpc/borrar_mi_cuenta' && metodo === 'POST') {
      this.usuarios = this.usuarios.filter((x) => x.id !== uid);
      this.filas.delete(uid);
      return json(204);
    }
    return json(404, { message: 'ruta desconocida en la nube falsa: ' + ruta });
  }
}

module.exports = { NubeFalsa, URL_NUBE, CLAVE };
