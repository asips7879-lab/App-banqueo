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
  abiertos: [], // accesorios cuyo "?" ya se despegó en la tienda (js/vistas/tienda.js)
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
  // Premios únicos ya pagados ('logro:id', 'semana:fecha' → { monedas }; 'mision:fecha:id' → { xp }): si dos
  // dispositivos pagan el mismo antes de sincronizar, fusionar() lo cobra una sola vez
  pagos: {},
  inventario: { guardia: 0, sulfato: 0 }, // consumibles comprados (o regalados) y sin usar
  regaloBienvenida: false, // ya recibió las pastillas de regalo (REGALO_BIENVENIDA)
  guardias: [], // días con Certificado de guardia
  dosis: [], // días en que se tomó sulfato ferroso
  alta: '', // día en que terminó un tratamiento con sulfato (los días bajos anteriores no cuentan)
  transfusiones: 0, // veces que Hemi pasó de blanco a rojo normal
  saludPrev: '', // última salud vista (para detectar la transfusión)
  mochila: false, // llevar la mochila desde Interno (antes de Interno va siempre)
  colorEsteto: 'rosado', // color del estetoscopio arcoíris
  bancos: [], // "Mis bancos": exámenes resueltos { id, ts, fecha, ids, modo, nota, total, cursos, veces }
  // Contadores de los logros del 24 de diciembre de 2026
  marcas: [], // logros de un solo momento ya cumplidos (rce, manoCirujano…), secretos cumplidos antes de tiempo y 'secretos' (ya revelados)
  cofreRacha: { ultimo: '', dias: 0 }, // días seguidos abriendo el cofre de misiones
  ultimaNota20: null, // nota del último examen de 20+ (práctica o simulacro)
  examenes17: 0, // exámenes de 20+ con 17 o más
  rotacionCursos: [], // especialidades con 14 o más en un examen de 20+ solo de ella
  dominadas: 0, // preguntas que salieron del repaso por acertarlas todas las veces
  pendientesRecord: 0, // máximo de pendientes desde la última vez que llegaron a cero
  rachaSeguro: 0, // respuestas «Seguro» y correctas seguidas
  leyendaActiva: true, // Modo Leyenda encendido (solo vale con el logro «Leyenda de la hemoglobina»)
  repasoHoy: null, // lista de repaso del día { fecha, ids, hechas, atrasado } (js/logica.js: armarRepasoHoy)
});
let S = def();
const guardarLocal = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
};
// Guarda en el dispositivo y, con cuenta, programa la subida a la nube (js/nube.js).
const save = () => {
  guardarLocal();
  if (typeof nubeCambio === 'function') nubeCambio();
};
// Progreso de alguien que recién empieza, con el regalo de bienvenida.
function progresoNuevo() {
  const p = def();
  for (const [k, n] of Object.entries(REGALO_BIENVENIDA)) p.inventario[k] += n;
  p.regaloBienvenida = true;
  return p;
}

// Banco oficial. Solo el moderador lo cambia (en preguntas.js); los estudiantes no agregan preguntas.
const allQ = () => [...(window.PREGUNTAS || [])];

// Carga un progreso (del navegador o de una copia de seguridad) y completa lo que falte.
// Devuelve true si hubo que adaptarlo desde una versión anterior.
function cargarEstado(guardado) {
  S = Object.assign(def(), guardado);
  const cambio = migrar();
  if (Array.isArray(guardado.abiertos)) return cambio;
  S.abiertos = [...S.owned]; // partida vieja: lo que ya era tuyo entra abierto, sin despegue
  return true;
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
  // Misiones por etapa (9 de diciembre de 2026): el día de hoy, si viene de la versión anterior, pasa a los ids
  // nuevos (las ya reclamadas se respetan) y gana los contadores nuevos.
  const d = S.daily;
  if (d && d.date && d.etapa === undefined) {
    const IDS = { m1: 'meta', m2: 'aciertos', m3: 'racha', m4: 'esp', m5: 'repaso' };
    d.claimed = (d.claimed || []).map((id) => IDS[id] || id);
    Object.assign(d, {
      etapa: stageOf(levelInfo(S.xp).l),
      revOk: 0,
      hardOk: 0,
      nota30: 0,
      notaSim40: 0,
      debil: null,
    });
    cambio = true;
  }
  // Cara de mewing (20 de diciembre de 2026): quien ya tenía «Banco de sangre» la recibe, sin ponérsela.
  if (S.logros.includes('bancoSangre') && !S.owned.includes('caraMewing')) {
    S.owned.push('caraMewing');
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
let regaloRecibido = false; // true si el regalo se entregó al abrir la app (js/app.js avisa)

try {
  const raw = localStorage.getItem(KEY);
  if (raw ? cargarEstado(JSON.parse(raw)) : migrar()) guardarLocal();
} catch (e) {}

let Q = null; // sesión de preguntas activa
