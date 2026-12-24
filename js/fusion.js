// Fusión del progreso entre dispositivos (fase 5).
//
// Si el celular y la PC cambiaron el progreso sin conexión, al sincronizar se combinan los dos cambios
// partiendo de la última versión que ambos conocían (la "base"), sin perder lo hecho en ninguno:
// - contadores (XP, monedas, preguntas, aciertos…): se suman los dos avances;
// - respuestas, repaso, cursos y días: pregunta por pregunta, curso por curso, día por día;
// - listas (accesorios, logros, cuaderno, bancos, premios, canjes…): se unen, respetando lo que cada
//   lado quitó;
// - premios únicos (`pagos`: un logro, una semana de racha, una misión) que pagaron los dos lados: se
//   cobran una vez;
// - racha semanal: si un lado cerró días sin las preguntas que respondió el otro, se rehace;
// - lo demás (racha de hoy, nombre, accesorios puestos…): queda lo del dispositivo que sincroniza.
//
// fusionar(base, local, remoto) no cambia sus argumentos y devuelve el progreso combinado.

// Firma estable de un valor (las claves de los objetos se ordenan) para comparar versiones.
const firma = (v) =>
  JSON.stringify(v === undefined ? null : v, (k, x) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(
          Object.keys(x)
            .sort()
            .map((c) => [c, x[c]]),
        )
      : x,
  );
const num = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);
// Suma de los dos avances respecto de la base.
const suma3 = (b, l, r) => Math.max(0, num(r) + num(l) - num(b));

// Objeto { id: valor } en 3 vías: si solo un lado cambió una entrada, gana ese lado; si cambiaron los dos,
// decide f(base, local, remoto). Si un lado la borró y el otro la cambió, se queda la cambiada.
function mapa3(b, l, r, f) {
  b = b || {};
  l = l || {};
  r = r || {};
  const out = {};
  for (const id of new Set([...Object.keys(r), ...Object.keys(l), ...Object.keys(b)])) {
    const eb = b[id],
      el = l[id],
      er = r[id];
    let v;
    if (firma(el) === firma(eb)) v = er;
    else if (firma(er) === firma(eb)) v = el;
    else if (el === undefined) v = er;
    else if (er === undefined) v = el;
    else v = f(eb, el, er);
    if (v !== undefined) out[id] = v;
  }
  return out;
}

// Lista de objetos identificados por clave(x): se unen; el orden es el del remoto y luego lo nuevo local.
function lista3(b, l, r, clave = (x) => x.id) {
  b = b || [];
  l = l || [];
  r = r || [];
  const m = (xs) => Object.fromEntries(xs.map((x) => [clave(x), x]));
  const fus = mapa3(m(b), m(l), m(r), (eb, el) => el);
  const orden = [...r, ...l].map(clave).filter((id, i, a) => a.indexOf(id) === i && id in fus);
  return orden.map((id) => fus[id]);
}

// Conjunto de valores simples (ids de accesorios, logros, fechas…).
function conjunto3(b, l, r) {
  b = b || [];
  l = l || [];
  r = r || [];
  const quitados = b.filter((x) => !l.includes(x));
  const nuevos = l.filter((x) => !b.includes(x));
  return [...r, ...nuevos].filter((x, i, a) => a.indexOf(x) === i && !quitados.includes(x));
}

// Respuesta a una pregunta: intentos y aciertos sumados; la última respuesta es la más reciente.
const fusionRespuesta = (b, l, r) => {
  b = b || {};
  const ultima = num(l.ts) >= num(r.ts) ? l : r;
  return { ...ultima, n: suma3(b.n, l.n, r.n), ok: suma3(b.ok, l.ok, r.ok) };
};
// Repaso de una pregunta: queda la fecha más próxima (repasar antes nunca hace daño) y el "peligroso"
// si cualquiera lo marcó.
const fusionRepaso = (b, l, r) => {
  const antes = (l.due || '') <= (r.due || '') ? l : r;
  return { ...antes, danger: !!(l.danger || r.danger) };
};
// Progreso del día (misiones): si es el mismo día se suman los avances (las notas: la mejor; etapa y
// especialidad más débil: las locales); si no, queda el día más reciente.
function fusionDia(b, l, r) {
  l = l || {};
  r = r || {};
  if (l.date !== r.date) return (l.date || '') > (r.date || '') ? l : r;
  b = b && b.date === l.date ? b : {};
  return {
    ...l,
    n: suma3(b.n, l.n, r.n),
    ok: suma3(b.ok, l.ok, r.ok),
    rev: suma3(b.rev, l.rev, r.rev),
    revOk: suma3(b.revOk, l.revOk, r.revOk),
    hardOk: suma3(b.hardOk, l.hardOk, r.hardOk),
    nota30: Math.max(num(l.nota30), num(r.nota30)),
    notaSim40: Math.max(num(l.notaSim40), num(r.notaSim40)),
    run: Math.max(num(l.run), num(r.run)),
    courses: conjunto3(b.courses, l.courses, r.courses),
    claimed: conjunto3(b.claimed, l.claimed, r.claimed),
  };
}

// Repaso del día: con la misma fecha queda la lista local y se unen las hechas; si no, la más reciente.
function fusionRepasoHoy(b, l, r) {
  if (!l || !r) return l || r;
  if (l.fecha !== r.fecha) return l.fecha > r.fecha ? l : r;
  return { ...l, hechas: [...new Set([...(l.hechas || []), ...(r.hechas || [])])] };
}

// Racha del cofre: la más reciente; con la misma fecha, la más larga.
const fusionCofre = (b, l, r) =>
  !r || l.ultimo > r.ultimo || (l.ultimo === r.ultimo && l.dias > r.dias) ? l : r;

const FUSIONES = {
  inventario: (b, l, r) => mapa3(b, l, r, suma3),
  dias: (b, l, r) => mapa3(b, l, r, suma3),
  course: (b, l, r) =>
    mapa3(b, l, r, (eb, el, er) => ({
      n: suma3(eb && eb.n, el.n, er.n),
      ok: suma3(eb && eb.ok, el.ok, er.ok),
    })),
  ans: (b, l, r) => mapa3(b, l, r, fusionRespuesta),
  srs: (b, l, r) => mapa3(b, l, r, fusionRepaso),
  daily: fusionDia,
  repasoHoy: fusionRepasoHoy,
  cofreRacha: fusionCofre,
  cuaderno: lista3,
  bancos: lista3,
  premios: lista3,
  canjes: (b, l, r) => lista3(b, l, r, firma),
  owned: conjunto3,
  abiertos: conjunto3,
  logros: conjunto3,
  marcas: conjunto3,
  rotacionCursos: conjunto3,
  pagos: (b, l, r) => mapa3(b, l, r, (eb, el) => el),
  guardias: conjunto3,
  dosis: conjunto3,
  bestRun: (b, l, r) => Math.max(num(l), num(r)),
  mejorNota20: (b, l, r) => Math.max(num(l), num(r)),
  regaloBienvenida: (b, l, r) => !!(l || r),
  inicio: (b, l, r) => [l, r].filter(Boolean).sort()[0] || '',
};
for (const k of [
  'xp',
  'coins',
  'total',
  'ok',
  'hardOk',
  'examenes',
  'examenes17',
  'dominadas',
  'diasHierro',
  'transfusiones',
])
  FUSIONES[k] = suma3;

function fusionar(base, local, remoto) {
  base = base || {};
  local = local || {};
  remoto = remoto || {};
  const out = {};
  for (const k of new Set([...Object.keys(remoto), ...Object.keys(local)])) {
    const b = base[k],
      l = local[k],
      r = remoto[k];
    if (firma(l) === firma(b)) out[k] = r;
    else if (firma(r) === firma(b)) out[k] = l;
    else out[k] = FUSIONES[k] ? FUSIONES[k](b, l, r) : l;
    if (out[k] === undefined) delete out[k];
  }
  // Un premio único (logro, semana de racha, misión) que pagaron los dos dispositivos se cobra una sola vez
  const bp = base.pagos || {},
    lp = local.pagos || {},
    rp = remoto.pagos || {};
  const dobles = Object.keys(lp).filter((k) => k in rp && !(k in bp));
  for (const [k, c] of [
    ['coins', 'monedas'],
    ['xp', 'xp'],
  ]) {
    const doble = dobles.reduce((t, p) => t + num(lp[p][c]), 0);
    if (doble) out[k] = Math.max(0, suma3(base[k], local[k], remoto[k]) - doble);
  }
  // La racha semanal sale de los días ya cerrados. Si la que queda cerró días cuyas preguntas cambiaron al
  // fusionar (un dispositivo los cerró sin lo que respondió el otro), vuelve a la que ambos conocían y
  // cerrarDias() rehace esos días con la historia combinada.
  const rb = base.rachaSem,
    rs = out.rachaSem;
  if (rb && rb.revisado && rs && rs.revisado > rb.revisado) {
    const suya = rs === local.rachaSem ? local : remoto;
    const cambio = (f) =>
      num((suya.dias || {})[f]) !== num((out.dias || {})[f]) ||
      (suya.dosis || []).includes(f) !== (out.dosis || []).includes(f);
    for (let f = addDays(rb.revisado, 1); f <= rs.revisado; f = addDays(f, 1))
      if (cambio(f)) {
        out.rachaSem = rb;
        break;
      }
  }
  return out;
}
