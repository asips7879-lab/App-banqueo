// Ayudantes compartidos por las pruebas.
//
// - `app.abrir({ estado, fecha, banco, vista, reloj })` abre la app con un progreso
//   guardado, una fecha simulada y el banco de prueba (o el real con banco: null).
// - Cualquier error en la consola de la página hace fallar la prueba.
// - La tipografía de Google se reemplaza por una hoja vacía (salvo en las capturas)
//   para que las pruebas funcionen sin internet.
'use strict';

const base = require('@playwright/test');
const { BANCO, porId } = require('./banco-prueba');
const { URL_NUBE, CLAVE: CLAVE_NUBE } = require('./nube-falsa');

const CLAVE = 'banqueo-jorg-v1';
const HOY = '2026-11-24';
// Los normales; los secretos van en tests/logros-secretos.spec.js
const LOGROS = [
  'primerLatido',
  'aprobado',
  'sato2',
  'sinHemolisis',
  'medula',
  'hematopoyesis',
  'diezMil',
  'sideroblasto',
  'oxigenado',
  'epo',
  'vidaMedia',
  'transfusion',
  'bancoSangre',
  'ferritina',
  'celulaMadre',
  // 24 de diciembre de 2026 (tests/logros.spec.js)
  'ritmoSinusal',
  'cicloCircadiano',
  'primeraGuardia',
  'policitemia',
  'rce',
  'saturacion',
  'manoCirujano',
  'simulacroFuego',
  'interconsulta',
  'rotacion',
  'hemograma',
  'memoria',
  'hemostasia',
  'ojoClinico',
  'pasarela',
  'maduracion',
  'investigador1',
  'investigador2',
  'investigador3',
  'investigador4',
  'investigador5',
];
// XP por acierto según la dificultad (20 × factor) y por error.
const XP_DIF = { Fácil: 15, Media: 20, Difícil: 30, 'Muy difícil': 35 };
const XP_ERROR = 5;
// Hora de las pruebas (10:00 en Lima) en milisegundos, para sembrar respuestas "recientes".
const AHORA = new Date('2026-11-24T10:00:00-05:00').getTime();

// Banco grande para probar el bonus por nota (exige 20 preguntas o más): 'g01'…'gNN'.
function bancoGrande(n = 24, dificultad = 'Media') {
  return Array.from({ length: n }, (_, i) => {
    const id = 'g' + String(i + 1).padStart(2, '0');
    return {
      id,
      examen: ['ENAM'],
      curso: i % 2 ? 'Cardiología' : 'Pediatría',
      tema: 'T',
      dificultad,
      enunciado: `[${id}] Pregunta del banco grande número ${i + 1}, con texto suficiente para la revisión de resultados.`,
      opciones: { A: 'Opción A', B: 'Opción B', C: 'Opción C', D: 'Opción D' },
      correcta: 'B',
      explicacion: `Explicación de ${id}.`,
    };
  });
}

// dia(-1) → ayer, dia(3) → dentro de 3 días (formato YYYY-MM-DD).
function dia(n, desde = HOY) {
  const d = new Date(`${desde}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Progreso con los logros ya obtenidos, para que sus monedas no alteren las cuentas. Falta uno que ninguna prueba
// cumple sin querer (25 preguntas externas): con todos se revelarían los secretos.
const neutro = (extra = {}) => ({ logros: LOGROS.filter((l) => l !== 'investigador1'), ...extra });

class App {
  constructor(page) {
    this.page = page;
    this.banco = BANCO;
  }

  // nube: true conecta la app al Supabase falso de tests/nube-falsa.js (fase 5)
  async abrir({ estado, fecha = HOY, banco = BANCO, vista = 'inicio', reloj = false, nube = false } = {}) {
    const { page } = this;
    this.banco = banco;
    const momento = new Date(`${fecha}T10:00:00-05:00`);
    // reloj: true controla también los temporizadores (para el cronómetro del simulacro).
    if (reloj) {
      // Los cuadros de Hemi (js/movimiento.js) siguen con el reloj real: simular 60 por segundo haría lentísimo runFor
      await page.addInitScript(() => (window.cuadroReal = window.requestAnimationFrame));
      await page.clock.install({ time: momento });
      await page.addInitScript(() => (window.requestAnimationFrame = window.cuadroReal));
    } else await page.clock.setFixedTime(momento);
    await page.addInitScript(
      ({ banco, nube }) => {
        // Sin nube: true, la app corre en modo local (no toca el Supabase real de js/config.js)
        window.NUBE_CONFIG = nube || { url: '', clave: '' };
        if (banco)
          Object.defineProperty(window, 'PREGUNTAS', { configurable: true, get: () => banco, set: () => {} });
      },
      { banco, nube: nube ? { url: URL_NUBE, clave: CLAVE_NUBE } : null },
    );
    // El progreso se siembra desde otra página del mismo origen (cualquier archivo estático sirve), antes de
    // abrir la app. No desde addInitScript: en file://, si ese script toca localStorage, Chromium a veces le
    // da a la página recargada un almacenamiento vacío y la prueba pierde lo que acababa de guardar.
    // Un progreso sembrado es el de alguien que ya recibió el regalo de bienvenida, salvo que la prueba diga
    // regaloBienvenida: false.
    if (estado) {
      await page.goto('css/estilos.css');
      await page.evaluate(
        ([k, v]) => localStorage.setItem(k, v),
        [CLAVE, JSON.stringify({ regaloBienvenida: true, ...estado })],
      );
    }
    await page.goto(`index.html#${vista}`);
    await base.expect(page.locator('#view')).not.toBeEmpty();
  }

  // 'light' o 'dark': como si se hubiera elegido con el botón del Inicio, desde cualquier vista.
  async tema(tema) {
    await this.page.evaluate((t) => (document.documentElement.dataset.theme = t), tema);
  }

  async cambiarFecha(fecha) {
    await this.page.clock.setFixedTime(new Date(`${fecha}T10:00:00-05:00`));
  }

  async ir(vista) {
    await this.page.locator(`#nav a[href="#${vista}"]`).click();
    await base.expect(this.page.locator(`#nav a.on[href="#${vista}"]`)).toBeVisible();
  }

  // Progreso guardado en localStorage (null si la app aún no guardó nada).
  estado() {
    return this.page.evaluate((k) => JSON.parse(localStorage.getItem(k)), CLAVE);
  }

  toasts() {
    return this.page.locator('#toasts');
  }

  // Arma un banqueo con los filtros indicados y lo empieza.
  // cantidad: un número (se escribe en el campo) o 'todas'; filtro: 'vistas' | 'bad'; modo: 'practica' | 'simulacro'
  async empezar({ examen, curso, dificultad, filtro, cantidad, modo, horas, minutos } = {}) {
    const { page } = this;
    if (!/#banquear$/.test(page.url())) await this.ir('banquear');
    const nuevo = page.locator('#again');
    if (await nuevo.isVisible()) await nuevo.click();
    const elegir = async (sel, valor) => {
      if (valor !== undefined) await page.selectOption(sel, String(valor));
    };
    await elegir('#f-ex', examen);
    await elegir('#f-cu', curso);
    await elegir('#f-di', dificultad);
    await elegir('#f-st', filtro);
    if (cantidad !== undefined) await page.fill('#f-n', String(cantidad === 'todas' ? 9999 : cantidad));
    await elegir('#f-mo', modo);
    if (horas !== undefined) await page.fill('#f-h', String(horas));
    if (minutos !== undefined) await page.fill('#f-min', String(minutos));
    await page.locator('#go').click();
    await base.expect(page.locator('.q')).toBeVisible();
  }

  // La pregunta que está en pantalla.
  async preguntaActual() {
    const texto = (await this.page.locator('.q').textContent()).trim();
    const m = texto.match(/^\[([a-z]\d+)\]/);
    if (this.banco && m) return this.banco.find((q) => q.id === m[1]) || porId(m[1]);
    // Pregunta externa del Cuaderno de errores
    const externa = ((await this.estado())?.cuaderno || []).find(
      (e) => e.origen === 'externa' && e.pregunta.enunciado.trim() === texto,
    );
    if (externa) return { ...externa.pregunta, externa: true };
    const reales = await this.page.evaluate(() => window.PREGUNTAS);
    return reales.find((q) => q.enunciado.trim() === texto);
  }

  // Responde la pregunta en pantalla (acertando o fallando) y devuelve cuál era.
  async responder({ acertar = true, seguro = false, teclado = false } = {}) {
    const { page } = this;
    const q = await this.preguntaActual();
    const letra = acertar ? q.correcta : Object.keys(q.opciones).find((l) => l !== q.correcta);
    if (teclado) {
      await page.keyboard.press(letra.toLowerCase());
      if (seguro) await page.keyboard.press('s');
      await page.keyboard.press('Enter');
    } else {
      await page.locator(`.opt[data-l="${letra}"]`).click();
      if (seguro) await page.locator('.conf button[data-c="seguro"]').click();
      await page.locator('#ok').click();
    }
    return q;
  }

  // Pasa a la siguiente pregunta (o a los resultados) en práctica y repaso.
  async siguiente() {
    await this.page.locator('#ok').click();
  }

  // Responde n preguntas seguidas en práctica o repaso.
  async responderVarias(n, opciones) {
    const hechas = [];
    for (let i = 0; i < n; i++) {
      hechas.push(await this.responder(opciones));
      await this.siguiente();
    }
    return hechas;
  }
}

const test = base.test.extend({
  vigilarConsola: [
    async ({ page }, use, testInfo) => {
      const errores = [];
      page.on('console', (m) => {
        // Las respuestas de error de la nube (401, 400…) y la falta de conexión son parte de las pruebas
        const deLaNube =
          /^Failed to load resource/.test(m.text()) && (m.location().url || '').startsWith(URL_NUBE);
        if (m.type() === 'error' && !deLaNube) errores.push(m.text());
      });
      page.on('pageerror', (e) => errores.push(e.message));
      if (testInfo.project.name !== 'capturas') {
        await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) =>
          r.fulfill({ status: 200, contentType: 'text/css', body: '' }),
        );
      }
      await use();
      base.expect(errores, 'La página no debe mostrar errores en la consola').toEqual([]);
    },
    { auto: true },
  ],
  app: async ({ page }, use) => {
    await use(new App(page));
  },
});

// Entradas del Cuaderno de errores para sembrar en el progreso.
function entradaBanco(qid, extra = {}) {
  const q = porId(qid);
  return {
    id: `c-${qid}`,
    origen: 'banco',
    qid,
    pregunta: {
      curso: q.curso,
      tema: q.tema,
      dificultad: q.dificultad,
      enunciado: q.enunciado,
      opciones: { ...q.opciones },
      correcta: q.correcta,
      explicacion: q.explicacion,
      perla: q.perla || '',
      fuente: q.fuente || '',
    },
    nota: '',
    fecha: HOY,
    archivada: false,
    ...extra,
  };
}

function entradaExterna(extra = {}) {
  return {
    id: 'c-ext1',
    origen: 'externa',
    pregunta: {
      curso: 'Neurología',
      tema: 'Cefaleas',
      dificultad: 'Media',
      enunciado: 'Pregunta externa sobre el tratamiento de la migraña',
      opciones: { A: 'Triptanes', B: 'Opioides', C: 'Ergotamina diaria', D: 'Paracetamol' },
      correcta: 'A',
      perla: '',
      fuente: 'Simulacro externo',
    },
    nota: 'Los triptanes abortan la crisis.',
    fecha: HOY,
    archivada: false,
    ...extra,
  };
}

// Deja al Hemi de `donde` en el segundo `s`: lo que mueve js/movimiento.js y las animaciones del css que empiezan con
// `prefijo`. El reloj ya no lo mueve
const hemiEn = (page, donde, s, prefijo) =>
  page.locator(donde).evaluate(
    (svg, [s, prefijo]) => {
      window.mueveHemi ||= moverHemi;
      moverHemi = () => {};
      mueveHemi(armarHemi(svg), s);
      for (const a of svg.getAnimations({ subtree: true }))
        if (a.animationName.startsWith(prefijo)) {
          a.pause();
          a.currentTime = s * 1000;
        }
    },
    [s, prefijo],
  );

module.exports = {
  hemiEn,
  XP_DIF,
  XP_ERROR,
  AHORA,
  bancoGrande,
  test,
  expect: base.expect,
  App,
  BANCO,
  porId,
  CLAVE,
  HOY,
  LOGROS,
  dia,
  neutro,
  entradaBanco,
  entradaExterna,
};
