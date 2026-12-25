// Lógica del progreso (fase 4): día nuevo, salud por color, ánimo, rachas, consumibles, repaso pendiente,
// recompensas y logros. record() registra cada respuesta; cerrarExamen() da la XP y las monedas del examen.

const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

// Se llama al abrir la app, en cada cambio de vista y antes de registrar una respuesta.
function ensureDaily() {
  const t = today();
  let cambio = false;
  if (!S.inicio) {
    S.inicio = t;
    cambio = true;
  }
  if (S.ultimaApertura !== t) {
    // días completos sin abrir la app antes de hoy (para la tristeza por inactividad)
    S.ausencia = { fecha: t, dias: S.ultimaApertura ? Math.max(0, diasEntre(S.ultimaApertura, t) - 1) : 0 };
    S.ultimaApertura = t;
    cambio = true;
  }
  if (S.daily.date !== t) {
    // Contadores del día para las misiones. etapa y debil se fijan al empezar el día. run: mejor racha de
    // aciertos de hoy; runHoy: racha en curso, solo de hoy; nota30 / notaSim40: mejor nota exacta en un examen
    // de 30+ preguntas / en un simulacro de 40+.
    S.daily = {
      date: t,
      // Jefe de servicio usa las misiones de Especialista; una pestaña con la versión de antes no conoce la 6.ª
      etapa: Math.min(stageOf(levelInfo(S.xp).l), ETAPA_JEFE - 1),
      n: 0,
      ok: 0,
      run: 0,
      runHoy: 0,
      courses: [],
      rev: 0,
      revOk: 0,
      hardOk: 0,
      nota30: 0,
      notaSim40: 0,
      debil: especialidadDebil(),
      claimed: [],
    };
    cambio = true;
  }
  if (armarRepasoHoy()) cambio = true;
  if (cerrarDias()) cambio = true;
  if (vigilarSalud()) cambio = true;
  if (otorgarPrendas().length) cambio = true;
  if (vigilarPendientes()) cambio = true;
  if (checkLog()) cambio = true; // una partida vieja que ya cumple un logro lo gana al abrir
  if (cambio) save();
}

// Cierra los días pasados (del último revisado hasta ayer) para la racha semanal.
function cerrarDias() {
  const ayer = addDays(today(), -1),
    r = S.rachaSem;
  let f = r.revisado ? addDays(r.revisado, 1) : S.inicio;
  if (!f || f > ayer) return false;
  const m = metaActual();
  for (; f <= ayer; f = addDays(f, 1)) {
    if ((S.dias[f] || 0) > m.max || S.dosis.includes(f)) {
      r.dias++;
      if (r.dias % 7 === 0) {
        r.semanas++;
        const pago = RACHA_SEMANA_BASE + RACHA_SEMANA_PASO * (r.semanas - 1);
        // Al rehacer la racha tras sincronizar, una semana que otro dispositivo ya cobró no se paga otra vez
        if (!S.pagos['semana:' + f]) {
          gain(pago, 0);
          S.pagos['semana:' + f] = { monedas: pago };
          toast(`Racha semanal: semana ${r.semanas} · +${pago} monedas`);
        }
      }
    } else {
      if (r.dias > 0) r.rota = addDays(f, 1); // ese día Hemi está enojado
      r.dias = 0;
      r.semanas = 0;
    }
  }
  r.revisado = ayer;
  checkLog();
  return true;
}

// ---------- Salud (color) ----------
// Días seguidos, hasta ayer, por debajo del mínimo. Los días con guardia no cuentan y un alta
// (fin del tratamiento con sulfato) borra los anteriores. Se cuentan como máximo 3.
function diasBajos() {
  const m = metaActual();
  let n = 0;
  for (let k = 1; k <= 60 && n < 3; k++) {
    const f = addDays(today(), -k);
    if (!S.inicio || f < S.inicio || (S.alta && f < S.alta)) break;
    if (S.guardias.includes(f)) continue;
    if ((S.dias[f] || 0) >= m.min) break;
    n++;
  }
  return n;
}
// 'hierro' (por encima del máximo, hoy o ayer), 'normal', 'palido' (1–2 días bajos) o 'blanco' (3+).
// Si hoy llegas a tu mínimo, Hemi vuelve al rojo al instante.
function salud() {
  const t = today(),
    m = metaActual(),
    hoy = S.dias[t] || 0,
    ayer = S.dias[addDays(t, -1)] || 0;
  if (hoy > m.max || ayer > m.max) return 'hierro';
  if (hoy >= m.min) return 'normal';
  const bajos = diasBajos();
  return bajos === 0 ? 'normal' : bajos <= 2 ? 'palido' : 'blanco';
}
const NOMBRE_SALUD = {
  hierro: 'Modo Hierro',
  normal: 'Rojo normal',
  palido: 'Pálido',
  blanco: 'Blanco (anemia severa)',
};
// Detecta la "transfusión": pasar de blanco a rojo normal.
function vigilarSalud() {
  const s = salud();
  if (s === S.saludPrev) return false;
  if (S.saludPrev === 'blanco' && (s === 'normal' || s === 'hierro')) S.transfusiones++;
  S.saludPrev = s;
  checkLog();
  return true;
}

// ---------- Ánimo ----------
// Prioridad: (celebración y reacción al examen, en los resultados) > tristeza por inactividad >
// racha semanal rota > dormido (de 0 a 5 a. m.) > ánimo por las preguntas de hoy.
function animo() {
  const t = today(),
    m = metaActual(),
    n = S.dias[t] || 0;
  if (S.ausencia.fecha === t && S.ausencia.dias >= 2) {
    // El desfibrilador de rachas reanima a Hemi cuando vuelves tras 2 o más días.
    if (S.equip.includes('desfibriladorRachas')) return 'feliz';
    return S.ausencia.dias >= 3 ? 'muy_triste' : 'triste';
  }
  if (S.rachaSem.rota === t) return 'enojado';
  if (new Date().getHours() < 5) return 'dormido';
  const s = salud();
  // Rojo intenso (Modo Hierro): eufórico; rojo normal: sonriente (o feliz si ya cumplió la meta)
  if (n > m.max || s === 'hierro') return 'euforico';
  if (n >= m.min) return 'feliz';
  return s === 'blanco' ? 'agotado' : s === 'palido' ? 'cansado' : 'sonriente';
}
// Reacción a la nota de un examen.
const reaccionNota = (nota) =>
  nota < 5 ? 'obnubilado' : nota < 10 ? 'serio' : nota < 14 ? 'feliz' : nota < 17 ? 'saltando' : 'celebrando';

// Hemi tal como está ahora (etapa, salud, ánimo, accesorios). `cambios` permite forzar algo.
function hemiAhora(cambios = {}) {
  const nivel = levelInfo(S.xp).l,
    etapa = stageOf(nivel);
  return hemi({
    etapa,
    nivel,
    mochila: etapa < ETAPA_SIN_MOCHILA || S.mochila,
    salud: salud(),
    animo: animo(),
    equip: S.equip,
    leyenda: modoLeyenda(),
    ctx: {
      racha: streakNow(),
      hora: new Date().getHours(),
      color: S.colorEsteto,
      nota: ultimoExamen()?.nota,
      hoy: S.dias[today()] || 0,
      examenes: examenesHoy(),
      brilla: S.bancos.some((b) => b.fecha === today() && b.nota >= 17),
    },
    ...cambios,
  });
}

function streakNow() {
  return S.lastDay === today() || S.lastDay === addDays(today(), -1) ? S.streak : 0;
}
// ---------- Repaso del día ----------
// Se arma al empezar el día: las que tocan hoy o antes (y siguen en el banco), por prioridad, hasta REPASO_TOPE.
// Las que no entran pasan a mañana, así no quedan atrasadas. "atrasado": alguna venció antes de hoy (el primer
// día con esta versión no cuenta: nadie conocía la alarma). Durante el día se completa con las que traiga la
// nube de otro dispositivo (aquí, lo fallado ya vence mañana). Devuelve si cambió algo.
function armarRepasoHoy() {
  const t = today(),
    primera = !S.repasoHoy,
    hoy = !primera && S.repasoHoy.fecha === t ? S.repasoHoy : null,
    banco = allQ(),
    porId = new Map(banco.map((q) => [q.id, q]));
  const nuevas = Object.keys(S.srs).filter(
    (id) => S.srs[id].due <= t && porId.has(id) && !(hoy && hoy.ids.includes(id)),
  );
  if (hoy && !nuevas.length) return false;
  const falladas = (id) => (S.ans[id] ? S.ans[id].n - S.ans[id].ok : 0);
  // preguntas falladas por especialidad y tema (para las "parecidas")
  const clave = (q) => q.curso + '|' + q.tema,
    porTema = new Map();
  for (const q of banco)
    if (q.tema && falladas(q.id) > 0) porTema.set(clave(q), (porTema.get(clave(q)) || 0) + 1);
  const puntos = (id) => {
    const q = porId.get(id),
      parecidas = q.tema ? (porTema.get(clave(q)) || 0) - (falladas(id) > 0 ? 1 : 0) : 0,
      dif = DIFICULTADES.indexOf(q.dificultad);
    return 2 * falladas(id) + parecidas + (dif < 0 ? 1 : dif);
  };
  const vencidas = nuevas
    .map((id) => ({ id, s: S.srs[id], p: puntos(id) }))
    .sort(
      (a, b) =>
        !!b.s.danger - !!a.s.danger ||
        b.p - a.p ||
        (a.s.due < b.s.due ? -1 : a.s.due > b.s.due ? 1 : 0) ||
        (a.id < b.id ? -1 : 1),
    );
  const cupo = Math.max(0, REPASO_TOPE - (hoy ? hoy.ids.length : 0)),
    ids = vencidas.slice(0, cupo).map((x) => x.id);
  for (const x of vencidas.slice(cupo)) x.s.due = addDays(t, 1);
  if (hoy) hoy.ids.push(...ids);
  else S.repasoHoy = { fecha: t, ids, hechas: [], atrasado: !primera && ids.some((id) => S.srs[id].due < t) };
  return true;
}
// Hemi se indigna (en Inicio) si la lista de hoy trae repasos atrasados y aún le queda alguno de esos.
const indignado = () =>
  !!(S.repasoHoy && S.repasoHoy.atrasado && dueList().some((q) => S.srs[q.id].due < S.repasoHoy.fecha));
// Preguntas del repaso de hoy que faltan, en orden de prioridad.
function dueList() {
  const r = S.repasoHoy;
  if (!r) return [];
  const porId = new Map(allQ().map((q) => [q.id, q]));
  return (
    r.ids
      // sin las que otro dispositivo ya repasó (su fecha pasó a otro día)
      .filter((id) => !r.hechas.includes(id) && S.srs[id] && S.srs[id].due <= r.fecha && porId.has(id))
      .map((id) => porId.get(id))
  );
}

// Logro Hemostasia: recuerda el máximo de pendientes hasta que llegan a cero. Devuelve si cambió algo.
function vigilarPendientes() {
  const n = dueList().length,
    antes = S.pendientesRecord;
  // sin nada repasado hoy no hay mérito: las pendientes salieron del banco, o este no cargó
  if (!n && !S.repasoHoy?.hechas.length) return false;
  if (!n && antes >= HEMOSTASIA_PENDIENTES) marcar('hemostasia');
  S.pendientesRecord = n ? Math.max(antes, n) : 0;
  return S.pendientesRecord !== antes;
}

// ---------- Misiones del día ----------
// Especialidad más débil: la de menor % de aciertos entre las que tienen 20+ respondidas y siguen en el banco.
function especialidadDebil() {
  const enBanco = new Set(allQ().map((q) => q.curso));
  const c = Object.entries(S.course)
    .filter(([k, v]) => v.n >= 20 && enBanco.has(k))
    .sort(([ka, a], [kb, b]) => a.ok / a.n - b.ok / b.n || ka.localeCompare(kb, 'es'));
  return c.length ? c[0][0] : null;
}
// Misiones de hoy, de la etapa con la que empezó el día: { id, t (título), txt (progreso), pct, hecho, r (XP) }.
function misionesDelDia() {
  const d = S.daily,
    etapa = d.etapa ?? stageOf(levelInfo(S.xp).l),
    M = MISIONES[etapa],
    qs = allQ();
  const parte = (v, g) => ({ v: Math.min(v || 0, g), g });
  const cuenta = (ps) => ps.map((p) => `${p.v}/${p.g}`);
  const armar = (id, t, partes, txt) => ({
    id,
    t,
    r: M[id].r,
    txt: txt || cuenta(partes).join(' · '),
    pct: (partes.reduce((s, p) => s + (p.g ? p.v / p.g : 1), 0) / partes.length) * 100,
    hecho: partes.every((p) => p.v >= p.g),
  });
  const s = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`; // "1 pregunta", "3 preguntas"
  const lista = [];
  for (const id of Object.keys(M)) {
    const x = M[id];
    if (id === 'meta') {
      const g = META[etapa].min;
      lista.push(armar(id, `Cumple tu meta: ${g} preguntas`, [parte(d.n, g)]));
    } else if (id === 'aciertos') lista.push(armar(id, `Acierta ${x.g} preguntas`, [parte(d.ok, x.g)]));
    else if (id === 'nota') {
      const v = (x.sim ? d.notaSim40 : d.nota30) || 0,
        tipo = x.sim ? 'simulacro' : 'examen';
      lista.push(
        armar(
          id,
          `Saca ${x.g} o más en un ${tipo} de ${x.min}+ preguntas${x.sim ? ` (máx. ${SIM_SEGUNDOS} s por pregunta)` : ''}`,
          [{ v: v >= x.g ? 1 : 0, g: 1 }],
          v
            ? `Mejor nota de hoy: ${Math.floor(v * 10) / 10}`
            : `Aún sin ${tipo} de ${x.min}+${x.sim ? ' que cuente' : ''}`,
        ),
      );
    } else if (id === 'racha')
      lista.push(armar(id, `Encadena ${x.g} aciertos seguidos`, [parte(d.run, x.g)]));
    else if (id === 'esp') {
      const g = Math.min(x.g, new Set(qs.map((q) => q.curso)).size),
        debil = x.debil ? d.debil : null,
        partes = [parte(d.courses.length, g)];
      if (!debil)
        lista.push(armar(id, `Banquea ${s(g, 'especialidad', 'especialidades distintas')}`, partes));
      else {
        const incluida = d.courses.includes(debil);
        partes.push({ v: incluida ? 1 : 0, g: 1 });
        lista.push(
          armar(
            id,
            `Banquea ${s(g, 'especialidad', 'especialidades distintas')}, incluida ${debil}`,
            partes,
            `${partes[0].v}/${g} · ${debil}: ${incluida ? 'hecha' : 'falta'}`,
          ),
        );
      }
    } else if (id === 'repaso') {
      // con menos pendientes que la meta, la meta baja (y los aciertos pedidos, en proporción)
      const n = Math.min(x.g, (S.repasoHoy ? S.repasoHoy.hechas.length : 0) + dueList().length),
        ok = Math.ceil((n * x.ok) / x.g),
        partes = [parte(d.rev, n)];
      if (ok) partes.push(parte(d.revOk, ok));
      const t = !n
        ? 'Repasa tus pendientes (hoy no tienes)'
        : ok
          ? `Repasa ${s(n, 'pendiente', 'pendientes')} y acierta ${ok}`
          : `Repasa ${s(n, 'pregunta pendiente', 'preguntas pendientes')}`;
      const txt = cuenta(partes);
      if (ok) txt[1] += ' aciertos';
      lista.push(armar(id, t, partes, txt.join(' · ')));
    } else if (id === 'dificiles') {
      const g = Math.min(
        x.g,
        qs.filter((q) => q.dificultad === 'Difícil' || q.dificultad === 'Muy difícil').length,
      );
      lista.push(
        armar(
          id,
          `Acierta ${s(g, 'pregunta difícil o muy difícil', 'preguntas difíciles o muy difíciles')}`,
          [parte(d.hardOk, g)],
        ),
      );
    }
  }
  return lista;
}
// Se abrió el cofre de hoy: suma a la racha si el último fue ayer.
function sumarCofre() {
  const { ultimo, dias } = S.cofreRacha,
    hoy = S.daily.date;
  S.cofreRacha = { ultimo: hoy, dias: ultimo === addDays(hoy, -1) ? dias + 1 : 1 };
}
const cofreDelDia = () => MISIONES[S.daily.etapa ?? stageOf(levelInfo(S.xp).l)].cofre;

// ---------- Recompensas y logros ----------
// Suma monedas y XP. Avisa si sube de nivel o evoluciona, y lo devuelve.
// Accesorios con precio y dibujo que se abren en la tienda al pasar de la etapa `desde` a la `hasta`.
const nuevosEnTienda = (desde, hasta) =>
  CATALOGO.filter((a) => a.c && DIBUJO_ACC[a.id] && a.etapa > desde && a.etapa <= hasta).length;
const avisoTienda = (n) =>
  !n ? '' : n === 1 ? 'Se abrió 1 accesorio en la tienda.' : `Se abrieron ${n} accesorios en la tienda.`;
function gain(c, x) {
  const antes = levelInfo(S.xp).l;
  S.coins += c;
  S.xp += x;
  const despues = levelInfo(S.xp).l;
  const r = {
    subio: despues > antes,
    nivel: despues,
    evoluciono: stageOf(despues) > stageOf(antes) ? stageOf(despues) : -1,
    abrieron: nuevosEnTienda(stageOf(antes), stageOf(despues)),
  };
  if (r.subio) {
    toast('¡Subiste a nivel ' + despues + '!');
    if (r.evoluciono >= 0) {
      const aviso = avisoTienda(r.abrieron);
      toast('¡' + S.name + ' evolucionó a ' + STAGES[r.evoluciono].n + '!' + (aviso && ' ' + aviso));
      otorgarPrendas();
    }
  }
  return r;
}
// Accesorios que da un logro (uno o varios).
const itemsDe = (l) => [].concat(l.item || []);
// Especialidades del banco que cuentan para los logros: las que tienen LOGRO_ESPECIALIDAD preguntas reales o más.
function cursosDelBanco() {
  const n = {};
  for (const q of allQ()) if (!q.ejemplo) n[q.curso] = (n[q.curso] || 0) + 1;
  return Object.keys(n).filter((c) => n[c] >= LOGRO_ESPECIALIDAD);
}
const marcar = (id) => {
  if (!S.marcas.includes(id)) S.marcas.push(id);
};
// Sin f(), se gana al llegar a la meta (una meta 0 no se puede cumplir todavía).
function cumplido(l) {
  if (l.f) return l.f();
  const [va, meta] = l.progreso();
  return meta > 0 && va >= meta;
}
const secretosRevelados = () => S.marcas.includes('secretos');
// S.leyendaActiva solo existe al usar el interruptor: la copia de seguridad no debe delatar el modo
const modoLeyenda = () => S.leyendaActiva !== false && S.logros.includes('leyenda');
// Da los logros cumplidos que faltan. Devuelve si cambió algo.
function checkLog() {
  const antes = S.logros.length,
    etapa = stageOf(levelInfo(S.xp).l),
    avisos = [];
  LOG.forEach((l) => {
    if (S.logros.includes(l.id) || !(cumplido(l) || S.marcas.includes(l.id))) return;
    // Un secreto cumplido antes de revelarse queda anotado: vale aunque la racha se corte después
    if (l.secreto && !secretosRevelados()) return marcar(l.id);
    S.logros.push(l.id);
    const premio = [];
    if (l.monedas) {
      gain(l.monedas, 0);
      S.pagos['logro:' + l.id] = { monedas: l.monedas };
      premio.push(`+${miles(l.monedas)} monedas`);
    }
    for (const id of itemsDe(l))
      if (!S.owned.includes(id)) {
        S.owned.push(id);
        premio.push(accesorio(id).n + (DIBUJO_ACC[id] ? '' : ' aún en el taller'));
      }
    if (l.premio) premio.push(l.premio);
    if (l.equipa)
      itemsDe(l)
        .filter((id) => DIBUJO_ACC[id])
        .forEach(equipar);
    if (l.foto) celebrar(l, premio);
    else avisos.push({ l, premio });
  });
  const entre = (premio) => (premio.length ? ` (${enLista(premio)})` : '');
  if (avisos.length > 3) {
    // una partida vieja que ya cumplía varios: un solo aviso, para no tapar la pantalla
    const monedas = avisos.reduce((t, { l }) => t + (l.monedas || 0), 0),
      cosas = avisos.flatMap(({ l, premio }) => premio.slice(l.monedas ? 1 : 0));
    toast(
      `Ganaste ${avisos.length} logros: ${avisos.map(({ l }) => l.n).join(', ')}` +
        entre([...(monedas ? [`+${miles(monedas)} monedas`] : []), ...cosas]),
    );
  } else for (const { l, premio } of avisos) toast('Logro: ' + l.n + entre(premio));
  if (stageOf(levelInfo(S.xp).l) > etapa) toast(`¡${S.name} evolucionó a ${STAGES[ETAPA_JEFE].n}!`);
  if (!secretosRevelados() && LOGROS_NORMALES.every((l) => S.logros.includes(l.id))) {
    marcar('secretos');
    toast(`¡Se revelaron ${LOG.filter((l) => l.secreto).length} logros secretos! Míralos en Progreso.`);
    checkLog(); // los que ya cumplía
    return true;
  }
  return S.logros.length > antes;
}

// ---------- Accesorios y consumibles ----------
// Da las prendas de la etapa actual y de las anteriores que falten, y se las pone (reemplazan lo que haya en
// su espacio; el birrete solo se pone si la cabeza está libre). Devuelve las nuevas.
function otorgarPrendas() {
  const etapa = stageOf(levelInfo(S.xp).l),
    nuevas = [];
  for (let e = 1; e <= etapa; e++)
    for (const id of PRENDAS_ETAPA[e] || [])
      if (!S.owned.includes(id)) {
        S.owned.push(id);
        nuevas.push(id);
      }
  for (const id of nuevas) {
    const espacio = accesorio(id).espacio,
      ocupado = S.equip.some((x) => accesorio(x) && accesorio(x).espacio === espacio);
    if (id === 'birrete' && ocupado) continue;
    equipar(id);
  }
  return nuevas;
}
// Un accesorio por espacio: ponerse uno quita el que había en ese espacio.
function equipar(id) {
  const espacio = accesorio(id).espacio;
  S.equip = S.equip.filter((x) => !accesorio(x) || accesorio(x).espacio !== espacio).concat(id);
}
function alternarAccesorio(id) {
  if (S.equip.includes(id)) S.equip = S.equip.filter((x) => x !== id);
  else equipar(id);
  save();
}
// El siguiente color del estetoscopio arcoíris (Tienda y Armario)
function cambiarColorEsteto() {
  const colores = Object.keys(ESTETO_COLORES);
  S.colorEsteto = colores[(colores.indexOf(S.colorEsteto) + 1) % colores.length];
  save();
}
// Por qué un accesorio aún no se puede comprar (null si se puede o ya es tuyo) y en qué fase de grieta va su "?".
function bloqueo(a) {
  const tuyo = S.owned.includes(a.id),
    l = LOG.find((x) => itemsDe(x).includes(a.id));
  // Premio de logro sin dibujo: si ya lo ganó, es suyo y se destapa cuando llegue
  if (l && !DIBUJO_ACC[a.id]) return { motivo: 'taller', fase: 0, logro: l.id, tuyo };
  if (tuyo) return null;
  const nivel = levelInfo(S.xp).l;
  const porEtapa = (motivo, etapa) =>
    nivel >= STAGES[etapa].min
      ? null
      : {
          motivo,
          etapa,
          faltan: STAGES[etapa].min - nivel,
          fase: GRIETAS[etapa].filter((n) => n <= nivel).length,
        };
  if (a.c) return DIBUJO_ACC[a.id] ? porEtapa('etapa', a.etapa) : { motivo: 'taller', fase: 0 };
  if (a.etapa) return porEtapa('prenda', a.etapa);
  if (!l) return null;
  const p = l.progreso && l.progreso();
  if (!p) return { motivo: 'logro', logro: l.id, fase: 0 };
  return {
    motivo: 'logro',
    logro: l.id,
    fase: Math.min(4, Math.floor((5 * p[0]) / p[1])),
    va: p[0],
    meta: p[1],
    unidad: p[2],
  };
}
// Los premios secretos no se ven en la tienda hasta que se revelan sus logros.
const enTienda = (a) => a.rareza !== 'Secreto' || secretosRevelados();
// Abierto pero su "?" aún no se despegó en la tienda (lo de Cachimbo nunca fue "?").
const porAbrir = (a) => !bloqueo(a) && !S.abiertos.includes(a.id) && !(a.c && a.etapa === 0);
// Compra y se pone un accesorio; se niega sin cambiar nada si está bloqueado, ya es tuyo o no alcanza.
function comprarAccesorio(id) {
  const a = accesorio(id);
  if (!a || !a.c || bloqueo(a) || S.owned.includes(id) || S.coins < a.c) return false;
  S.coins -= a.c;
  S.owned.push(id);
  alternarAccesorio(id); // guarda
  return true;
}
function comprarConsumible(id) {
  const c = CONSUMIBLES.find((x) => x.id === id);
  if (!c || S.coins < c.c) return false;
  S.coins -= c.c;
  S.inventario[id] += c.unidades;
  save();
  return true;
}
const guardiasEstaSemana = () => S.guardias.filter((f) => f >= addDays(today(), -6)).length;
const puedeUsarGuardia = () =>
  S.inventario.guardia > 0 && !S.guardias.includes(today()) && guardiasEstaSemana() < GUARDIA_MAX_SEMANA;
function usarGuardia() {
  if (!puedeUsarGuardia()) return false;
  S.inventario.guardia--;
  S.guardias.push(today());
  toast('Certificado de guardia: hoy Hemi no se enferma');
  save();
  return true;
}
const puedeTomarSulfato = () => S.inventario.sulfato > 0 && !S.dosis.includes(today());
// Días seguidos de tratamiento, terminando hoy.
function diasDeTratamiento() {
  let n = 0;
  while (S.dosis.includes(addDays(today(), -n))) n++;
  return n;
}
function tomarSulfato() {
  if (!puedeTomarSulfato()) return false;
  S.inventario.sulfato--;
  S.dosis.push(today());
  const dias = diasDeTratamiento();
  if (dias >= SULFATO_DIAS && dias % SULFATO_DIAS === 0) {
    S.alta = today();
    toast('Tratamiento completo: ' + S.name + ' recupera su color');
  } else
    toast(
      `Sulfato ferroso: día ${dias % SULFATO_DIAS} de ${SULFATO_DIAS}. La racha semanal de hoy está a salvo.${S.inventario.sulfato ? '' : ' Para seguir el tratamiento mañana necesitas otra pastilla.'}`,
    );
  vigilarSalud();
  save();
  return true;
}

// ---------- Respuestas y exámenes ----------
// Registra una respuesta: estadísticas, historial del día, memoria, repaso y rachas. No da XP:
// la XP y las monedas se calculan al cerrar el examen.
function record(q, sel, conf, mode) {
  ensureDaily();
  const d = S.daily,
    ok = sel === q.correcta,
    t = today(),
    m = metaActual();
  S.total++;
  d.n++;
  S.dias[t] = (S.dias[t] || 0) + 1;
  const c = S.course[q.curso] || (S.course[q.curso] = { n: 0, ok: 0 });
  c.n++;
  if (!d.courses.includes(q.curso)) d.courses.push(q.curso);
  const a = S.ans[q.id] || { n: 0, ok: 0 };
  a.n++;
  a.last = ok;
  a.ts = Date.now(); // memoria: cuándo se respondió por última vez
  S.ans[q.id] = a;
  S.rachaSeguro = ok && conf === 'seguro' ? S.rachaSeguro + 1 : 0;
  if (ok) {
    S.ok++;
    d.ok++;
    c.ok++;
    a.ok++;
    S.run++;
    S.bestRun = Math.max(S.bestRun, S.run);
    d.runHoy = (d.runHoy || 0) + 1; // la racha de ayer no cuenta para la misión de hoy
    d.run = Math.max(d.run, d.runHoy);
    if (q.dificultad === 'Difícil' || q.dificultad === 'Muy difícil') {
      S.hardOk++;
      d.hardOk = (d.hardOk || 0) + 1;
    }
  } else {
    S.run = 0;
    d.runHoy = 0;
  }
  const s = S.srs[q.id];
  if (mode === 'repaso' && s) {
    d.rev++;
    if (ok) {
      d.revOk = (d.revOk || 0) + 1;
      s.box++; // aciertos seguidos en el repaso
      if (s.box > REPASO_DIAS.length) {
        delete S.srs[q.id];
        S.dominadas++;
      } else {
        s.due = addDays(t, REPASO_DIAS[s.box - 1]);
        s.danger = false;
      }
    } else {
      s.box = 0;
      s.due = addDays(t, 1);
      s.danger = s.danger || conf === 'seguro';
    }
  } else if (!ok) {
    // Fallada fuera del repaso: vuelve mañana desde cero (no entra a la lista de hoy), sin perder una marca de
    // error peligroso anterior.
    S.srs[q.id] = { box: 0, due: addDays(t, 1), danger: !!(s && s.danger) || conf === 'seguro' };
  }
  const rh = S.repasoHoy;
  if (mode === 'repaso' && rh && rh.ids.includes(q.id) && !rh.hechas.includes(q.id)) rh.hechas.push(q.id);
  vigilarPendientes();
  if (d.n === m.min) {
    if (S.lastDay === addDays(t, -1)) S.streak++;
    else if (S.lastDay !== t) S.streak = 1;
    S.lastDay = t;
    toast('Meta cumplida · racha: ' + S.streak + ' día' + (S.streak > 1 ? 's' : ''));
  }
  if (d.n === m.max + 1) {
    S.diasHierro++;
    toast('¡Modo Hierro! Superaste tu máximo de hoy');
  }
  S.lastAct = t;
  vigilarSalud();
  checkLog();
  save();
}

// Nota, XP y monedas de un examen (la sesión Q). No cambia nada.
function resultadoExamen(q) {
  const banco = q.list.filter((x) => !x.externa),
    respondidas = q.res.filter((r) => !r.q.externa),
    aciertos = q.res.filter((r) => r.ok).length;
  const notaExacta = (20 * aciertos) / q.list.length; // las no respondidas bajan la nota
  let xpBase = 0;
  respondidas.forEach((r) => {
    xpBase += r.ok ? XP_DIF[r.q.dificultad] || XP_DIF.Media : -XP_ERROR;
  });
  xpBase = Math.max(0, xpBase); // un examen nunca resta XP
  const factor = banco.length
    ? banco.reduce((t, x) => t + (FACTOR_DIF[x.dificultad] || 1), 0) / banco.length
    : 1;
  const rango = BONUS_NOTA.find((b) => notaExacta >= b.desde);
  let motivo = '';
  if (banco.length < BONUS_MIN_PREGUNTAS)
    motivo = `El bonus por nota y las monedas se dan en exámenes de ${BONUS_MIN_PREGUNTAS} preguntas o más.`;
  else if ((q.recientes || 0) > banco.length * (1 - BONUS_NOVEDAD))
    motivo = `Ya respondiste la mayoría de estas preguntas en los últimos ${NOVEDAD_DIAS} días: esta vez no hay bonus ni monedas.`;
  const bonusXp = motivo ? 0 : Math.round(rango.xp * factor),
    monedas = motivo ? 0 : Math.round(rango.monedas * factor),
    medulaXp = S.logros.includes('medulaOro') ? Math.floor(((xpBase + bonusXp) * MEDULA_ORO_PCT) / 100) : 0;
  return {
    aciertos,
    errores: q.res.length - aciertos,
    sinResponder: q.list.length - q.res.length,
    total: q.list.length,
    nota: Math.round(notaExacta * 10) / 10,
    notaExacta,
    xpBase,
    bonusXp,
    medulaXp,
    xp: xpBase + bonusXp + medulaXp,
    monedas,
    motivo,
  };
}

// Lo que un examen de 20+ (práctica o simulacro) suma a los logros.
function anotarExamen(q, nota) {
  const banco = q.list.filter((x) => !x.externa),
    curso = banco[0].curso;
  if (S.ultimaNota20 !== null && S.ultimaNota20 < 10 && nota >= 14) marcar('rce');
  S.ultimaNota20 = nota;
  if (nota >= 17) S.examenes17++;
  if (nota >= 16 && banco.every((x) => x.dificultad === 'Difícil' || x.dificultad === 'Muy difícil'))
    marcar('manoCirujano');
  if (nota >= 14 && banco.every((x) => x.curso === curso) && !S.rotacionCursos.includes(curso))
    S.rotacionCursos.push(curso);
  if (
    nota >= 14 &&
    q.mode === 'simulacro' &&
    banco.length >= 100 &&
    cuentaParaMisionSim(banco.length, q.segundos)
  )
    marcar('simulacroFuego');
  if (nota >= 19 && q.mode === 'simulacro' && banco.length >= 100) marcar('tetramero');
}

// Cierra el examen en curso: da la XP y las monedas, y actualiza los logros. Devuelve el resultado.
function cerrarExamen() {
  if (!Q || Q.cerrado || !Q.res.length) return null;
  Q.cerrado = true;
  const r = resultadoExamen(Q);
  const logrosAntes = S.logros.length;
  const subida = gain(r.monedas, r.xp);
  S.examenes++;
  const n = Q.list.filter((x) => !x.externa).length,
    d = S.daily;
  if (n >= BONUS_MIN_PREGUNTAS) {
    S.mejorNota20 = Math.max(S.mejorNota20, r.notaExacta);
    S.seguidos14 = r.notaExacta >= 14 ? S.seguidos14 + 1 : 0;
  }
  // notas del día para las misiones de Residente y Especialista (práctica, simulacro o banco repetido)
  if (Q.mode === 'practica' || Q.mode === 'simulacro') {
    if (n >= BONUS_MIN_PREGUNTAS) anotarExamen(Q, r.notaExacta);
    if (n >= 30) d.nota30 = Math.max(d.nota30 || 0, r.notaExacta);
    if (Q.mode === 'simulacro' && n >= 40 && cuentaParaMisionSim(n, Q.segundos))
      d.notaSim40 = Math.max(d.notaSim40 || 0, r.notaExacta);
  }
  guardarBanco(r);
  checkLog();
  const nuevos = S.logros.slice(logrosAntes).map((id) => LOG.find((l) => l.id === id));
  Q.resultado = {
    ...r,
    ...subida,
    ...(nuevos.some((l) => l.id === 'jefeServicio') && { evoluciono: ETAPA_JEFE }),
    logros: nuevos,
    monedasLogros: nuevos.reduce((t, l) => t + (l.monedas || 0), 0),
  };
  save();
  return Q.resultado;
}

// Misión de simulacro (Jorge, 21 de diciembre de 2026): cuenta si el tiempo es de SIM_SEGUNDOS por pregunta o menos;
// sin tiempo elegido ya lo es. Así nadie la cumple dándose horas para 40 preguntas.
const cuentaParaMisionSim = (n, segundos) => !segundos || segundos <= n * SIM_SEGUNDOS;
// Para avisar en Pruébate: hoy toca la misión de simulacro, aún no está cumplida y este no contaría.
const simNoCuentaHoy = (n, segundos) => {
  const m = MISIONES[S.daily.etapa ?? stageOf(levelInfo(S.xp).l)].nota;
  return !!m?.sim && (S.daily.notaSim40 || 0) < m.g && n >= m.min && !cuentaParaMisionSim(n, segundos);
};

// ---------- Mis bancos ----------
// Los exámenes que se guardan en Mis bancos: práctica y simulacro con preguntas del banco (el repaso no)
const vaAMisBancos = (q) => ['practica', 'simulacro'].includes(q.mode) && q.list.some((x) => !x.externa);
// El más reciente. Va por hora y no por orden: al repetir un banco, este conserva su sitio en la lista
const ultimoExamen = () => S.bancos.reduce((u, b) => (!u || (b.ts || 0) > (u.ts || 0) ? b : u), null);
const examenesHoy = () => S.bancos.filter((b) => b.fecha === today()).length;
// Guarda el examen (solo práctica y simulacro) para poder repetirlo; si era una repetición, la actualiza.
function guardarBanco(r) {
  const banco = Q.list.filter((x) => !x.externa);
  if (!vaAMisBancos(Q)) return;
  const existente = Q.banco && S.bancos.find((b) => b.id === Q.banco);
  if (existente) {
    Object.assign(existente, {
      ts: Date.now(),
      fecha: today(),
      nota: r.nota,
      veces: (existente.veces || 1) + 1,
    });
    return;
  }
  S.bancos.unshift({
    id: nuevoId('b'),
    ts: Date.now(),
    fecha: today(),
    ids: banco.map((x) => x.id),
    modo: Q.mode,
    nota: r.nota,
    total: banco.length,
    cursos: [...new Set(banco.map((x) => x.curso))],
    veces: 1,
    ...(Q.segundos ? { segundos: Q.segundos } : {}), // tiempo elegido del simulacro
  });
}
// Momento (ms) desde el que se puede repetir un banco.
const repetibleDesde = (b) => b.ts + REPETIR_BANCO_DIAS * 864e5;
