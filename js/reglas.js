// Reglas del juego: todos los valores ajustables están aquí (diseño de Jorge, fase 4).

// ---------- Niveles y etapas ----------
// Para pasar del nivel L al L+1 se necesitan 175 × L^1,5 XP, redondeado a múltiplos de 50.
const xpParaSubir = (l) => Math.floor((175 * l ** 1.5) / 50 + 0.5) * 50;
const levelInfo = (xp) => {
  let l = 1,
    r = Math.max(0, xp),
    need = xpParaSubir(1);
  while (r >= need) {
    r -= need;
    l++;
    need = xpParaSubir(l);
  }
  return { l, r, need };
};
// XP acumulada que hace falta para llegar al nivel n.
const xpDelNivel = (n) => {
  let t = 0;
  for (let l = 1; l < n; l++) t += xpParaSubir(l);
  return t;
};
// Las etapas se alcanzan solo por nivel (Jorge, 18 de diciembre de 2026). Sus prendas (PRENDAS_ETAPA) son
// exclusivos gratis y permanentes.
const STAGES = [
  { min: 1, n: 'Cachimbo', prendas: 'solo la mochila de O₂' },
  { min: 8, n: 'Externo', prendas: 'fotocheck y libreta' },
  { min: 20, n: 'Interno', prendas: 'bata blanca corta' },
  { min: 28, n: 'Residente', prendas: 'estetoscopio de residente' },
  { min: 36, n: 'Especialista', prendas: 'bata larga "Dr. Hemi" y birrete' },
  // Secreta: solo con el logro «Jefe de servicio» (js/logica.js: checkLog). Meta y misiones de Especialista
  { min: 40, n: 'Jefe de servicio', prendas: 'bata y credencial de jefe', secreta: true },
];
const ETAPA_JEFE = 5;
const ETAPAS_CON_OJERAS = [2, 3]; // Interno y Residente
// La mochila es de estudiante: desde Interno solo la lleva quien la activa en Ajustes (S.mochila)
const ETAPA_SIN_MOCHILA = 2;
const stageOf = (l) => {
  let i = 0;
  STAGES.forEach((s, k) => {
    if (l >= s.min && (!s.secreta || S.logros.includes('jefeServicio'))) i = k;
  });
  return i;
};

// ---------- Meta diaria de preguntas (sube con la etapa) ----------
//   min  desde aquí Hemi está sano (color normal) y feliz, y el día cuenta para la racha de días.
//   max  por encima: Modo Hierro (rojo intenso), ánimo eufórico y el día cuenta para la racha semanal.
const META = [
  { min: 20, max: 50 }, // Cachimbo
  { min: 40, max: 70 }, // Externo
  { min: 60, max: 90 }, // Interno
  { min: 80, max: 120 }, // Residente
  { min: 100, max: 150 }, // Especialista
];
META.push(META[4]); // Jefe de servicio
const metaActual = () => META[stageOf(levelInfo(S.xp).l)];

// ---------- Exámenes ----------
// Cada banqueo es un examen con nota de 0 a 20. XP = XP del acierto según la dificultad − 5 por error
// (nunca menos de 0) + bonus por nota. Las monedas salen solo del bonus.
// XP por acierto: Muy difícil +35 (Jorge, 4 de diciembre de 2026).
const XP_DIF = { Fácil: 15, Media: 20, Difícil: 30, 'Muy difícil': 35 };
const XP_ERROR = 5;
// El bonus por nota (XP y monedas) se multiplica por el factor promedio de dificultad del examen;
// Muy difícil da el doble que Media (Jorge, 4 de diciembre de 2026).
const FACTOR_DIF = { Fácil: 0.75, Media: 1, Difícil: 1.5, 'Muy difícil': 2 };
const DIFICULTADES = Object.keys(XP_DIF);
// Clase de la etiqueta de cada dificultad (colores en css/estilos.css)
const CLASE_DIF = { Fácil: 'F', Media: 'M', Difícil: 'D', 'Muy difícil': 'MD' };
// Rangos de nota: el límite exacto (5, 10, 14, 17) cuenta en el rango de arriba.
const BONUS_NOTA = [
  { desde: 17, xp: 200, monedas: 15 },
  { desde: 14, xp: 140, monedas: 12 },
  { desde: 10, xp: 80, monedas: 8 },
  { desde: 5, xp: 30, monedas: 3 },
  { desde: 0, xp: 0, monedas: 0 },
];
const MEDULA_ORO_PCT = 10; // logro secreto «Médula de oro»: % extra de XP en cada examen
const BONUS_MIN_PREGUNTAS = 20; // exámenes más cortos no dan bonus ni monedas
const BONUS_NOVEDAD = 0.5; // al menos la mitad de las preguntas no respondidas en los últimos NOVEDAD_DIAS
const NOVEDAD_DIAS = 5;
// "Mis bancos": cada examen de práctica o simulacro queda guardado; el botón "Repetir banco" aparece
// exactamente REPETIR_BANCO_DIAS después de resolverlo.
const REPETIR_BANCO_DIAS = 5;
// Repaso espaciado: una pregunta fallada vuelve al día siguiente; tras cada acierto en el repaso vuelve a
// los 1, 3, 7 y 15 días. Con un acierto más que intervalos (5 seguidos), sale del repaso.
const REPASO_DIAS = [1, 3, 7, 15];
// Cada día se repasan como máximo REPASO_TOPE preguntas, las de mayor prioridad; las demás esperan a mañana.
const REPASO_TOPE = 30;
// Simulacro: segundos por pregunta cuando el estudiante no elige su tiempo; entonces el cronómetro total es
// SIM_SEGUNDOS × las preguntas del examen. 70 s por pregunta (Jorge, 4 de diciembre de 2026): 45 preguntas = 52 min 30 s.
const SIM_SEGUNDOS = 70;
// Gafas anti-Krebs: segundos en una misma pregunta para que se empañen.
const VAHO_SEGUNDOS = 60;
const PALABRAS_LARGA = 40; // desde aquí un enunciado es largo: el monóculo le agranda el ojo a Hemi
// Gorra «Modo Maratón»: preguntas en el día para que gire hacia atrás.
const MARATON_PREGUNTAS = 100;
// «Modo intenso» del repaso: segundos para responder cada pregunta (Jorge, 22 de diciembre de 2026).
const INTENSO_SEGUNDOS = 30;

// ---------- Racha semanal ----------
// Cada 7 días seguidos por encima de tu máximo paga 20 monedas la primera semana y 5 más cada semana
// siguiente, sin tope. Un día por debajo rompe la racha (Hemi se enoja), salvo que tomes sulfato ferroso.
const RACHA_SEMANA_BASE = 20,
  RACHA_SEMANA_PASO = 5;

// ---------- Tienda ----------
// Espacios: se lleva un accesorio por espacio. Catálogo provisional hasta tener el de Jorge.
const ESPACIOS = {
  cabeza: 'Cabeza',
  ojos: 'Ojos',
  cara: 'Cara',
  cuello: 'Cuello',
  cuerpo: 'Cuerpo',
  pies: 'Pies',
  mano: 'Mano',
  muneca: 'Muñecas',
  efecto: 'Efecto',
  acompanante: 'Acompañante',
};
const RAREZAS = ['Básico', 'Común', 'Raro', 'Épico', 'Exclusivo', 'Secreto'];
// No se venden: se ganan con logros o al llegar a una etapa. Los secretos no se ven hasta revelarse (enTienda).
const EXCLUSIVOS = CATALOGO.filter((a) => ['Exclusivo', 'Secreto'].includes(a.rareza));
const accesorio = (id) => CATALOGO.find((a) => a.id === id);
// Prendas que se ganan al llegar a cada etapa (se ponen solas; el birrete, solo si la cabeza está libre).
const PRENDAS_ETAPA = {
  1: ['fotocheck', 'libreta'],
  2: ['bataInterno'],
  3: ['estetoscopio'],
  4: ['bataLarga', 'birrete'],
};
// Nivel en que aparece cada fase de grieta (1–4) del "?" en la tienda, según la etapa que abre el objeto:
// empieza en la etapa anterior y llega a la fase 4 un nivel antes de abrirse.
const GRIETAS = { 1: [1, 3, 5, 7], 2: [8, 12, 16, 19], 3: [20, 23, 25, 27], 4: [28, 31, 33, 35] };
const CONSUMIBLES = [
  {
    id: 'guardia',
    n: 'Certificado de guardia',
    c: 68,
    unidades: 1,
    d: 'Día de guardia, día perdonado: Hemi no se pone pálido por 1 día. Máximo 2 por semana.',
  },
  {
    id: 'sulfato',
    n: 'Sulfato ferroso (1 pastilla)',
    c: 128,
    unidades: 1,
    d: 'Una pastilla al día durante 3 días seguidos (3 pastillas): al tercer día Hemi recupera su color normal. Cada día que tomas una, tu racha semanal queda a salvo.',
  },
];
const GUARDIA_MAX_SEMANA = 2;
const SULFATO_DIAS = 3;
// Regalo de bienvenida: cada usuario empieza con 5 pastillas de sulfato ferroso en el botiquín (una sola
// vez, aunque reinicie su progreso). Las siguientes se compran en la Tienda.
const REGALO_BIENVENIDA = { sulfato: 5 };

// ---------- Misiones diarias por etapa (dan XP) ----------
// Jorge, 9 de diciembre de 2026. g: meta · r: XP · ok: aciertos que pide el repaso · min: preguntas mínimas
// del examen · sim: solo simulacro · debil: incluir tu especialidad más débil. La meta de "meta" es el mínimo
// diario de la etapa (META). Cada misión da 5 XP más que en la etapa anterior; el cofre, 10 más.
// El orden de las claves es el orden en pantalla.
const MISIONES = [
  {
    meta: { r: 40 },
    aciertos: { g: 7, r: 30 },
    racha: { g: 5, r: 30 },
    esp: { g: 2, r: 20 },
    repaso: { g: 3, ok: 0, r: 30 },
    cofre: 60,
  },
  {
    meta: { r: 45 },
    aciertos: { g: 16, r: 35 },
    racha: { g: 7, r: 35 },
    esp: { g: 3, r: 25 },
    repaso: { g: 5, ok: 3, r: 35 },
    cofre: 70,
  },
  {
    meta: { r: 50 },
    aciertos: { g: 27, r: 40 },
    racha: { g: 10, r: 40 },
    esp: { g: 4, r: 30 },
    repaso: { g: 8, ok: 5, r: 40 },
    dificiles: { g: 5, r: 40 },
    cofre: 80,
  },
  {
    meta: { r: 55 },
    nota: { g: 13, min: 30, r: 45 },
    racha: { g: 12, r: 45 },
    esp: { g: 5, r: 35 },
    repaso: { g: 10, ok: 7, r: 45 },
    dificiles: { g: 8, r: 45 },
    cofre: 90,
  },
  {
    meta: { r: 60 },
    nota: { g: 15, min: 40, sim: true, r: 50 },
    racha: { g: 15, r: 50 },
    esp: { g: 5, r: 40, debil: true },
    repaso: { g: 12, ok: 10, r: 50 },
    dificiles: { g: 12, r: 50 },
    cofre: 100,
  },
];
MISIONES.push(MISIONES[4]); // Jefe de servicio

// ---------- Logros ----------
const LOGRO_ESPECIALIDAD = 20; // preguntas reales para que una especialidad del banco cuente en los logros
const HEMOSTASIA_PENDIENTES = 20;
// progreso() → [va, meta, unidad] para la barra de Progreso y la tarjeta bloqueada de la tienda. Un logro sin f() se
// gana cuando va llega a la meta (cumplido, en js/logica.js).
const marcado = (id) => () => S.marcas.includes(id);
const LOG = [
  {
    id: 'primerLatido',
    n: 'Primer latido',
    d: 'Termina tu primer examen',
    f: () => S.examenes >= 1,
    monedas: 30,
  },
  {
    id: 'aprobado',
    n: 'Aprobado',
    d: 'Saca 11 o más en un examen de 20+ preguntas',
    f: () => S.mejorNota20 >= 11,
    monedas: 30,
  },
  {
    id: 'sato2',
    n: 'SatO₂ 100 %',
    d: 'Saca 20/20 en un examen de 20+ preguntas',
    f: () => S.mejorNota20 >= 20,
    item: 'corona',
  },
  {
    id: 'sinHemolisis',
    n: 'Sin hemólisis',
    d: '5 exámenes seguidos (de 20+ preguntas) con 14 o más',
    f: () => S.seguidos14 >= 5,
    progreso: () => [S.seguidos14, 5, 'exámenes'], // [va, meta, unidad] para la tarjeta bloqueada de la tienda
    item: 'lentesEsp',
    monedas: 50,
  },
  {
    id: 'medula',
    n: 'Médula activa',
    d: '1 000 preguntas respondidas',
    progreso: () => [S.total, 1000, 'preguntas'],
    monedas: 100,
  },
  {
    id: 'hematopoyesis',
    n: 'Hematopoyesis',
    d: '5 000 preguntas respondidas',
    f: () => S.total >= 5000,
    progreso: () => [S.total, 5000, 'preguntas'], // [va, meta, unidad] para la tarjeta bloqueada de la tienda
    item: 'medallaPlata',
  },
  {
    id: 'diezMil',
    n: 'Diez mil glóbulos',
    d: '10 000 preguntas respondidas',
    f: () => S.total >= 10000,
    progreso: () => [S.total, 10000, 'preguntas'], // [va, meta, unidad] para la tarjeta bloqueada de la tienda
    item: 'medallaOro',
    monedas: 200,
  },
  {
    id: 'bancoSangre',
    n: 'Banco de sangre',
    d: '18 000 preguntas respondidas',
    f: () => S.total >= 18000,
    progreso: () => [S.total, 18000, 'preguntas'], // [va, meta, unidad] para la tarjeta bloqueada de la tienda
    item: ['medallaPlatino', 'caraMewing'],
    equipa: true, // Hemi se pone sus premios al ganarlo
    video: 'video/banco-sangre.mp4', // se celebra a pantalla completa (js/vistas/celebracion.js), sin el aviso chico
    describe: 'Hemi celebra con cara de mewing',
    foto: 'img/logros/banco-sangre.webp',
    alt: 'Hemi con la medalla de platino y cara de mewing',
    monedas: 300,
  },
  {
    id: 'sideroblasto',
    n: 'Sideroblasto',
    d: 'Tu primer día en Modo Hierro (por encima de tu máximo)',
    f: () => S.diasHierro >= 1,
    item: 'aura',
  },
  {
    id: 'oxigenado',
    n: 'Oxigenado',
    d: '4 semanas seguidas de racha semanal',
    f: () => S.rachaSem.semanas >= 4,
    progreso: () => [S.rachaSem.semanas, 4, 'semanas'], // [va, meta, unidad] para la tarjeta bloqueada de la tienda
    item: 'bandana',
  },
  {
    id: 'epo',
    n: 'Eritropoyetina',
    d: '30 días seguidos cumpliendo tu mínimo',
    f: () => S.streak >= 30,
    progreso: () => [streakNow(), 30, 'días'],
    monedas: 150,
  },
  {
    id: 'vidaMedia',
    n: 'Vida media: 120 días',
    d: '120 días seguidos cumpliendo tu mínimo',
    f: () => S.streak >= 120,
    progreso: () => [streakNow(), 120, 'días'], // racha viva: si se cortó, la grieta se cierra
    item: 'capa',
  },
  {
    id: 'ferritina',
    n: 'Ferritina (Hierro de reserva)',
    d: '240 días seguidos cumpliendo tu mínimo',
    f: () => S.streak >= 240,
    progreso: () => [streakNow(), 240, 'días'], // racha viva: si se cortó, la grieta se cierra
    item: 'escudoFerritina',
    equipa: true,
    escenas: [1, 2, 3, 4].map((n) => `img/logros/escudo-ferritina-${n}.webp`), // como `video`, con ilustraciones
    describe: 'Hemi adelanta el escudo de ferritina y bloquea un ataque',
    foto: 'img/logros/escudo-ferritina-4.webp',
    alt: 'Hemi con el escudo de ferritina y el pulgar arriba',
  },
  {
    id: 'celulaMadre',
    n: 'Célula madre',
    d: '300 días seguidos cumpliendo tu mínimo',
    f: () => S.streak >= 300,
    progreso: () => [streakNow(), 300, 'días'], // racha viva: si se cortó, la grieta se cierra
    item: 'haloCelulaMadre',
    equipa: true,
    escenas: [1, 2, 3, 4].map((n) => `img/logros/celula-madre-${n}.webp`),
    describe: 'Hemi descubre el halo de célula madre sobre su cabeza y salta de alegría',
    foto: 'img/logros/celula-madre-4.webp',
    alt: 'Hemi con el halo de célula madre y los brazos abiertos',
  },
  {
    id: 'transfusion',
    n: 'Transfusión exitosa',
    d: 'Lleva a Hemi de blanco a rojo normal',
    f: () => S.transfusiones >= 1,
    monedas: 50,
  },
  {
    id: 'ritmoSinusal',
    n: 'Ritmo sinusal',
    d: '7 días seguidos cumpliendo tu mínimo',
    f: () => S.streak >= 7,
    progreso: () => [streakNow(), 7, 'días'],
    monedas: 50,
  },
  {
    id: 'cicloCircadiano',
    n: 'Ciclo circadiano',
    d: 'Abre el cofre de misiones 7 días seguidos',
    progreso: () => [S.cofreRacha.ultimo >= addDays(today(), -1) ? S.cofreRacha.dias : 0, 7, 'días'],
    monedas: 70,
  },
  {
    id: 'primeraGuardia',
    n: 'Primera guardia',
    d: 'Responde 100 preguntas en un mismo día',
    progreso: () => [Math.max(0, ...Object.values(S.dias)), 100, 'preguntas'],
    monedas: 60,
  },
  {
    id: 'policitemia',
    n: 'Policitemia vera',
    d: '25 000 preguntas respondidas',
    progreso: () => [S.total, 25000, 'preguntas'],
    item: 'pulserasHierro',
    monedas: 400,
  },
  {
    id: 'rce',
    n: 'RCE',
    d: 'Después de sacar menos de 10 en un examen de 20+ preguntas, saca 14 o más en el siguiente',
    f: marcado('rce'),
    monedas: 50,
  },
  {
    id: 'saturacion',
    n: 'Saturación sostenida',
    d: 'Saca 17 o más en 10 exámenes de 20+ preguntas (no tienen que ser seguidos)',
    progreso: () => [S.examenes17, 10, 'exámenes'],
    monedas: 150,
  },
  {
    id: 'manoCirujano',
    n: 'Mano de cirujano',
    d: 'Saca 16 o más en un examen de 20+ preguntas, todas Difícil o Muy difícil',
    f: marcado('manoCirujano'),
    item: 'bisturiDorado',
  },
  {
    id: 'simulacroFuego',
    n: 'Simulacro de fuego',
    d: `Saca 14 o más en un simulacro de 100+ preguntas, con ${SIM_SEGUNDOS} segundos por pregunta o menos`,
    f: marcado('simulacroFuego'),
    item: 'diplomaEnrollado',
    monedas: 200,
  },
  {
    id: 'interconsulta',
    n: 'Interconsulta',
    d: `Responde al menos ${LOGRO_ESPECIALIDAD} preguntas de cada especialidad del banco`,
    progreso: () => {
      const cs = cursosDelBanco();
      return [cs.filter((c) => S.course[c]?.n >= LOGRO_ESPECIALIDAD).length, cs.length, 'especialidades'];
    },
    monedas: 100,
  },
  {
    id: 'rotacion',
    n: 'Rotación completa',
    d: 'Saca 14 o más en un examen de 20+ preguntas de una sola especialidad, en cada especialidad del banco',
    progreso: () => {
      const cs = cursosDelBanco();
      return [cs.filter((c) => S.rotacionCursos.includes(c)).length, cs.length, 'especialidades'];
    },
    monedas: 250,
  },
  {
    id: 'hemograma',
    n: 'Hemograma normal',
    d: '60 % de aciertos o más en todas las especialidades con 50+ respondidas (mínimo 4)',
    progreso: () => {
      const cs = Object.values(S.course).filter((c) => c.n >= 50);
      return [cs.filter((c) => c.ok / c.n >= 0.6).length, Math.max(4, cs.length), 'especialidades'];
    },
    monedas: 100,
  },
  {
    id: 'memoria',
    n: 'Memoria inmunológica',
    d: `Domina 50 preguntas del repaso: acierta cada una ${REPASO_DIAS.length + 1} veces seguidas`,
    progreso: () => [S.dominadas, 50, 'preguntas'],
    monedas: 80,
  },
  {
    id: 'hemostasia',
    n: 'Hemostasia',
    d: `Deja tu repaso del día en cero después de tener ${HEMOSTASIA_PENDIENTES} o más pendientes`,
    f: marcado('hemostasia'),
    monedas: 60,
  },
  {
    id: 'ojoClinico',
    n: 'Ojo clínico',
    d: '25 respuestas seguidas marcadas «Seguro», todas correctas',
    progreso: () => [S.rachaSeguro, 25, 'respuestas'],
    monedas: 80,
  },
  {
    id: 'pasarela',
    n: 'Pasarela del hospital',
    d: 'Lleva puesto a la vez algo en cabeza, ojos, cara, cuello, cuerpo, pies y mano',
    progreso: () => {
      const puestos = new Set(S.equip.map((id) => accesorio(id)?.espacio));
      const ropa = Object.keys(ESPACIOS).filter((e) => !['efecto', 'muneca', 'acompanante'].includes(e));
      return [ropa.filter((e) => puestos.has(e)).length, ropa.length, 'espacios'];
    },
    monedas: 80,
  },
  {
    id: 'maduracion',
    n: 'Maduración completa',
    d: `Llega a la etapa ${STAGES[4].n}`,
    progreso: () => [levelInfo(S.xp).l, STAGES[4].min, 'niveles'],
    monedas: 300,
  },
  // Investigador: en Progreso sale una sola tarjeta por serie. Es lo único que premia preguntas externas
  ...[
    ['I', 25, 50],
    ['II', 55, 75],
    ['III', 85, 100],
    ['IV', 115, 125],
    ['V', 145, 150],
  ].map(([rango, meta, monedas], i) => ({
    id: 'investigador' + (i + 1),
    n: 'Investigador ' + rango,
    d: `Anota en tu cuaderno ${meta} preguntas de otras fuentes, con opciones A a D y tu explicación`,
    progreso: () => [externasCompletas(), meta, 'preguntas'],
    serie: 'investigador',
    monedas,
  })),
  // Secretos (25 de diciembre de 2026): ocultos, con su `pista`, hasta completar los normales. `premio` es lo que dan
  // además de monedas y accesorios.
  {
    id: 'tetramero',
    n: 'Tetrámero perfecto',
    d: 'Saca 19 o más en un simulacro de 100+ preguntas',
    secreto: true,
    pista: 'Cuatro cadenas, cuatro hierros, casi ningún error.',
    f: marcado('tetramero'),
    item: 'coronaHemoglobina',
    equipa: true,
    monedas: 2000,
  },
  {
    id: 'megacariocito',
    n: 'Megacariocito',
    d: '365 días seguidos cumpliendo tu mínimo',
    secreto: true,
    pista: 'Lo que vive un glóbulo rojo, por tres.',
    f: () => S.streak >= 365,
    progreso: () => [streakNow(), 365, 'días'],
    item: 'plaqui',
    equipa: true,
    monedas: 3000,
  },
  {
    id: 'jefeServicio',
    n: 'Jefe de servicio',
    d: `Llega al nivel ${STAGES[ETAPA_JEFE].min}`,
    secreto: true,
    pista: 'Después del especialista, todavía hay alguien que manda.',
    progreso: () => [levelInfo(S.xp).l, STAGES[ETAPA_JEFE].min, 'niveles'],
    item: ['bataJefe', 'credencialJefe'],
    equipa: true,
    premio: `la etapa ${STAGES[ETAPA_JEFE].n}`,
    monedas: 2000,
  },
  {
    id: 'medulaOro',
    n: 'Médula de oro',
    d: '50 000 preguntas respondidas',
    secreto: true,
    pista: 'La médula nunca deja de producir.',
    progreso: () => [S.total, 50000, 'preguntas'],
    premio: `+${MEDULA_ORO_PCT} % de XP en cada examen`,
    monedas: 2500,
  },
  {
    id: 'leyenda',
    n: 'Leyenda de la hemoglobina',
    d: 'Gana los otros 4 logros secretos',
    secreto: true,
    pista: 'Solo para quien lo tiene todo.',
    progreso: () => {
      const otros = LOG.filter((l) => l.secreto && l.id !== 'leyenda');
      return [otros.filter((l) => S.logros.includes(l.id)).length, otros.length, 'logros secretos'];
    },
    premio: 'el Modo Leyenda',
    monedas: 5000,
  },
];
// Los que hay que completar para revelar los secretos; de una serie (Investigador) cuenta solo el primer rango.
const LOGROS_NORMALES = LOG.filter(
  (l) => !l.secreto && (!l.serie || l === LOG.find((x) => x.serie === l.serie)),
);

// Tocar a Hemi en Inicio (js/reacciones.js). Con más clics seguidos que su paciencia se enoja hasta que respondes
// `perdona` preguntas. La frase de enojo es de Jorge
const TOQUES = {
  paciencia: 8,
  olvida: 10, // segundos sin tocarlo para que la cuenta vuelva a cero
  perdona: 5,
  enojado: 'Ya basta, ponte a banquear mejor',
  contento: '¡Eso! Así me gusta.',
};
