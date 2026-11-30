// Estado guardado del usuario (localStorage) y sesión de preguntas activa.
// Todo cambio del progreso pasa por save(). En la fase 5 este archivo se conectará a la nube.

const KEY = 'banqueo-jorg-v1';
const def = () => ({
  xp: 0,
  coins: 0,
  name: 'Hemi',
  ans: {},
  srs: {},
  daily: {},
  run: 0,
  bestRun: 0,
  streak: 0,
  lastDay: '',
  lastAct: '',
  owned: [],
  equip: [],
  premios: [
    { id: 'p1', nombre: 'Un episodio de mi serie', costo: 150 },
    { id: 'p2', nombre: 'Mi postre favorito', costo: 300 },
  ],
  canjes: [],
  cuaderno: [], // Cuaderno de errores (ver js/cuaderno.js)
  logros: [],
  total: 0,
  ok: 0,
  hardOk: 0,
  course: {},
  // ---- Fase 4: progreso de Hemi ----
  dias: {}, // historial: { 'YYYY-MM-DD': preguntas respondidas ese día }
  inicio: '', // primer día de uso (los días anteriores no cuentan para la salud)
  ultimaApertura: '', // último día en que se abrió la app
  ausencia: { fecha: '', dias: 0 }, // días seguidos sin abrir la app antes de hoy
  examenes: 0, // exámenes terminados
  mejorNota20: 0, // mejor nota en exámenes de 20+ preguntas
  seguidos14: 0, // exámenes seguidos (de 20+ preguntas) con 14 o más
  diasHierro: 0, // días en que se superó el máximo (Modo Hierro)
  rachaSem: { dias: 0, semanas: 0, revisado: '', rota: '' }, // racha semanal
  inventario: { guardia: 0, sulfato: 0 }, // consumibles comprados (o regalados) y sin usar
  regaloBienvenida: false, // ya recibió las pastillas de regalo (REGALO_BIENVENIDA)
  guardias: [], // días con Certificado de guardia
  dosis: [], // días en que se tomó sulfato ferroso
  alta: '', // día en que terminó un tratamiento con sulfato (los días bajos anteriores no cuentan)
  transfusiones: 0, // veces que Hemi pasó de blanco a rojo normal
  saludPrev: '', // última salud vista (para detectar la transfusión)
  colorEsteto: 'rosado', // color del estetoscopio arcoíris
  bancos: [], // "Mis bancos": exámenes resueltos { id, ts, fecha, ids, modo, nota, total, cursos, veces }
});
let S = def();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
};

// Banco oficial. Solo el moderador lo cambia (en preguntas.js); los estudiantes no agregan preguntas.
const allQ = () => [...(window.PREGUNTAS || [])];

// Carga un progreso (del navegador o de una copia de seguridad) y completa lo que falte.
// Devuelve true si hubo que adaptarlo desde una versión anterior.
function cargarEstado(guardado) {
  S = Object.assign(def(), guardado);
  return migrar();
}

// Adapta progresos guardados con versiones anteriores de la app.
function migrar() {
  let cambio = false;
  if (!Array.isArray(S.cuaderno)) {
    S.cuaderno = [];
    cambio = true;
  }
  // Versión 1: las "preguntas propias" (S.custom) pasan al Cuaderno de errores como preguntas externas.
  if ('custom' in S) {
    for (const q of Array.isArray(S.custom) ? S.custom : []) {
      S.cuaderno.push({
        id: nuevoId('c'),
        origen: 'externa',
        pregunta: {
          curso: q.curso || '',
          tema: q.tema || '',
          dificultad: q.dificultad || 'Media',
          enunciado: q.enunciado || '',
          opciones: { ...(q.opciones || {}) },
          correcta: q.correcta,
          perla: q.perla || '',
          fuente: q.fuente || '',
        },
        nota: q.explicacion || '',
        fecha: today(),
        archivada: false,
      });
    }
    delete S.custom;
    cambio = true;
  }
  // Fase 4: cambian los logros (los antiguos l1…l8 ya no existen) y la corona pasa a ser exclusiva.
  const viejos = (S.logros || []).filter((id) => /^l\d$/.test(id));
  if (viejos.length) {
    S.logros = S.logros.filter((id) => !viejos.includes(id));
    cambio = true;
  }
  for (const k of ['inventario', 'rachaSem', 'ausencia']) S[k] = Object.assign(def()[k], S[k]);
  // Fase 4c: los accesorios provisionales pasan a sus equivalentes del catálogo de Jorge; la medalla al
  // mérito (que no está en el catálogo) se devuelve en monedas.
  const EQUIVALE = {
    lentes: 'lentesRatonBiblioteca',
    mascarilla: 'mascarillaTurno',
    gorro: 'gorroQuirofanoPrimerDia',
  };
  if (S.owned.some((id) => id in EQUIVALE || id === 'medalla')) {
    if (S.owned.includes('medalla')) S.coins += 200;
    S.owned = S.owned.filter((id) => id !== 'medalla').map((id) => EQUIVALE[id] || id);
    S.equip = S.equip.filter((id) => id !== 'medalla').map((id) => EQUIVALE[id] || id);
    cambio = true;
  }
  if ('ocultarPrendas' in S) {
    delete S.ocultarPrendas;
    cambio = true;
  }
  // Regalo de bienvenida: una sola vez por usuario (también a quien ya usaba la app antes del regalo).
  if (!S.regaloBienvenida) {
    for (const [k, n] of Object.entries(REGALO_BIENVENIDA)) S.inventario[k] += n;
    S.regaloBienvenida = true;
    regaloRecibido = true;
    cambio = true;
  }
  return cambio;
}
let regaloRecibido = false; // true si el regalo se entregó al abrir la app (para avisar)

try {
  const raw = localStorage.getItem(KEY);
  if (raw ? cargarEstado(JSON.parse(raw)) : migrar()) save();
} catch (e) {}
if (regaloRecibido)
  toast(`Regalo de bienvenida: ${REGALO_BIENVENIDA.sulfato} pastillas de sulfato ferroso en tu botiquín`);

let Q = null; // sesión de preguntas activa
