// Vista Banquear (#banquear): armar el banqueo, responder (práctica, simulacro y repaso) y resultados.

// "No repetir preguntas": se recuerda mientras la app está abierta.
let filtroNoRepetir = false;

// Tiempo del simulacro elegido por el estudiante (casillas de horas y minutos; vacío cuenta como 0).
// Devuelve { seg } (null si no eligió tiempo) o { error, campo } con el id de la casilla que corregir.
function tiempoElegido(h, min) {
  const [hh, mm] = [Number(h), Number(min)]; // Number('') es 0
  const mal = (x, tope) => !Number.isInteger(x) || x < 0 || x > tope;
  if (mal(hh, 9)) return { error: 'Las horas van de 0 a 9', campo: 'f-h' };
  if (mal(mm, 59)) return { error: 'Los minutos van de 0 a 59', campo: 'f-min' };
  return { seg: hh * 3600 + mm * 60 || null };
}

function vBanquear() {
  if (Q && !Q.finished) return renderQuiz();
  if (Q && Q.finished) return renderResults();
  const qs = allQ(),
    cursos = [...new Set(qs.map((q) => q.curso))].sort();
  $('#view').innerHTML = `<div class="card" style="max-width:720px;margin:auto"><h1>Pruébate</h1>
 <p class="mute">Elige qué quieres practicar. ${qs.length} preguntas en el banco.</p>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))">
  <div><label for="f-ex">Examen</label><select id="f-ex"><option value="">Todos</option><option>ENAM</option><option>RM</option><option>EsSalud</option></select></div>
  <div><label for="f-cu">Especialidad</label><select id="f-cu"><option value="">Todas</option>${cursos.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>
  <div><label for="f-di">Dificultad</label><select id="f-di"><option value="">Todas</option>${DIFICULTADES.map((d) => `<option>${d}</option>`).join('')}</select></div>
  <div><label for="f-st">Estado</label><select id="f-st"><option value="">Todas</option><option value="vistas">Ya respondidas (memoria)</option><option value="bad">Falladas alguna vez</option></select></div>
  <div><label for="f-n">Cantidad de preguntas</label><input id="f-n" type="number" min="1" step="1" value="10" inputmode="numeric" aria-describedby="f-n-ayuda"></div>
  <div><label for="f-mo">Modo</label><select id="f-mo"><option value="practica">Práctica (explicación al instante)</option><option value="simulacro">Simulacro (cronometrado)</option></select></div>
 </div>
 <fieldset id="f-reloj" class="f-reloj" hidden><legend>Tiempo (opcional)</legend>
  <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
   <div><label for="f-h">Horas</label><input id="f-h" aria-describedby="f-tiempo" type="number" min="0" max="9" step="1" inputmode="numeric"></div>
   <div><label for="f-min">Minutos</label><input id="f-min" aria-describedby="f-tiempo" type="number" min="0" max="59" step="1" inputmode="numeric"></div></div>
  <p class="small sim-tiempo" id="f-tiempo"></p></fieldset>
 <div class="row" style="margin:12px 0 4px"><button type="button" class="btn alt toggle" id="f-nuevas" aria-pressed="${filtroNoRepetir}">No repetir preguntas</button>
  <span class="small mute">Solo preguntas que nunca has respondido en la app.</span></div>
 <p class="small mute" id="f-n-ayuda">Escribe cuántas quieres: la nota siempre es sobre 20, sean 10, 20 o 50 preguntas.</p>
 <p class="small mute" id="f-count"></p>
 <button class="btn" id="go" style="width:100%">Empezar</button></div>
 <div class="card" id="memoria" style="max-width:720px;margin:14px auto 0"></div>
 <div class="card" id="bancos" style="max-width:720px;margin:14px auto 0"></div>`;
  // Filtros de examen, curso y dificultad (sin el estado).
  const base = () => {
    const ex = $('#f-ex').value,
      cu = $('#f-cu').value,
      di = $('#f-di').value;
    return qs.filter(
      (q) =>
        (!ex || (q.examen || []).includes(ex)) && (!cu || q.curso === cu) && (!di || q.dificultad === di),
    );
  };
  const vista = (q) => !!S.ans[q.id];
  const fallada = (q) => S.ans[q.id] && S.ans[q.id].ok < S.ans[q.id].n;
  const porEstado = (st) =>
    base().filter((q) =>
      st === 'nuevas' ? !vista(q) : st === 'vistas' ? vista(q) : st === 'bad' ? fallada(q) : true,
    );
  const pool = () => porEstado(filtroNoRepetir ? 'nuevas' : $('#f-st').value);
  // Cantidad escrita por la persona: si pide más de las que hay con esos filtros, se usan todas.
  // Texto que no es un número (p. ej. "2e" o "-"): el navegador da value '' y badInput; cuenta como no válido.
  const casilla = (id) => ($(id).validity.badInput ? NaN : $(id).value);
  const leerTiempo = () => tiempoElegido(casilla('#f-h'), casilla('#f-min'));
  const empezar = (lista) => {
    const n = Math.floor(Number($('#f-n').value));
    if (!(n >= 1)) {
      $('#f-n').focus();
      return toast('Escribe cuántas preguntas quieres (1 o más)');
    }
    const modo = $('#f-mo').value,
      t = modo === 'simulacro' ? leerTiempo() : {};
    if (t.error) {
      $('#' + t.campo).focus();
      return toast(t.error);
    }
    if (n > lista.length) toast(`Hay ${lista.length} preguntas con esos filtros: van todas`);
    const elegidas = shuffle(lista).slice(0, n);
    // Memoria arma otra cantidad que la línea de tiempo: el aviso de la misión se repite al empezar.
    if (modo === 'simulacro' && simNoCuentaHoy(elegidas.filter((q) => !q.externa).length, t.seg))
      toast(`Este simulacro no cuenta para la misión: pasa de ${SIM_SEGUNDOS} s por pregunta`);
    startQuiz(elegidas, modo, { segundos: t.seg });
  };
  // Simulacro: el tiempo elegido o, si no hay, SIM_SEGUNDOS por cada pregunta que tendrá el examen.
  const tiempo = () => {
    const sim = $('#f-mo').value === 'simulacro',
      pedidas = Math.floor(Number($('#f-n').value)),
      n = Math.min(pedidas, pool().length),
      { seg, error, campo } = leerTiempo(),
      preguntas = `${n} pregunta${n === 1 ? '' : 's'}`;
    $('#f-reloj').hidden = !sim;
    if (!sim) return;
    for (const c of ['f-h', 'f-min']) $('#' + c).setAttribute('aria-invalid', c === campo);
    $('#f-tiempo').innerHTML = error
      ? `⚠ ${error}`
      : seg
        ? `⏱ <b>${duracion(seg)}</b>` +
          (n >= 1 ? ` para ${preguntas} ≈ ${duracion(Math.max(1, Math.round(seg / n)))} por pregunta` : '') +
          (simNoCuentaHoy(n, seg)
            ? // en minutos enteros, que es lo que aceptan las casillas (46 min 40 s → 46 min)
              `<br>No cuenta para la misión de simulacro: elige ${duracion(Math.floor((n * SIM_SEGUNDOS) / 60) * 60)} o menos`
            : '')
        : `⏱ Si no eliges tiempo: ${SIM_SEGUNDOS} s por pregunta` +
          (n >= 1 ? ` → <b>${preguntas} = ${duracion(n * SIM_SEGUNDOS)}</b>` : '');
  };
  const upd = () => {
    $('#f-nuevas').setAttribute('aria-pressed', filtroNoRepetir);
    $('#f-st').disabled = filtroNoRepetir;
    if (filtroNoRepetir) $('#f-st').value = '';
    const n = pool().length;
    $('#f-count').textContent = filtroNoRepetir
      ? `${n} preguntas nuevas coinciden`
      : `${n} preguntas coinciden`;
    $('#go').disabled = !n;
    tiempo();
    const [vistas, falladas, nuevas] = ['vistas', 'bad', 'nuevas'].map((st) => porEstado(st).length);
    $('#memoria').innerHTML = `<h2>Memoria</h2>
  <p class="small mute">Las preguntas que ya rendiste quedan guardadas: vuelve a hacer las que fallaste o repásalas todas. (Con los filtros de arriba.)</p>
  <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center;margin:12px 0">
   <div><div class="stat">${vistas}</div><span class="small mute">respondidas</span></div>
   <div><div class="stat" style="color:var(--bad)">${falladas}</div><span class="small mute">falladas alguna vez</span></div>
   <div><div class="stat">${nuevas}</div><span class="small mute">nuevas por ver</span></div></div>
  <div class="row"><button class="btn" id="mem-bad" ${falladas ? '' : 'disabled'}>Rehacer las falladas</button><button class="btn alt" id="mem-todas" ${vistas ? '' : 'disabled'}>Repasar las respondidas</button></div>`;
    $('#mem-bad').onclick = () => empezar(porEstado('bad'));
    $('#mem-todas').onclick = () => empezar(porEstado('vistas'));
  };
  ['f-ex', 'f-cu', 'f-di', 'f-st'].forEach((id) => ($('#' + id).onchange = upd));
  $('#f-mo').onchange = tiempo;
  $('#f-n').oninput = $('#f-h').oninput = $('#f-min').oninput = tiempo;
  $('#f-nuevas').onclick = () => {
    filtroNoRepetir = !filtroNoRepetir;
    upd();
  };
  upd();
  $('#go').onclick = () => empezar(pool());
  const pintarBancos = (cuantos) => {
    $('#bancos').innerHTML = misBancosHtml(cuantos);
    document.querySelectorAll('[data-repetir]').forEach(
      (b) =>
        (b.onclick = () => {
          const banco = S.bancos.find((x) => x.id === b.dataset.repetir);
          const preguntas = banco.ids.map((id) => qs.find((q) => q.id === id)).filter(Boolean);
          startQuiz(shuffle(preguntas), banco.modo, { banco: banco.id, segundos: banco.segundos });
        }),
    );
    const mas = $('#bancos-mas');
    if (mas) mas.onclick = () => pintarBancos(cuantos + 10);
  };
  pintarBancos(10);
}

// "Mis bancos": los exámenes resueltos; el botón "Repetir banco" aparece 5 días después de resolver cada uno.
function misBancosHtml(cuantos = 10) {
  const existe = new Set(allQ().map((q) => q.id)),
    ahora = Date.now();
  const todos = S.bancos.filter((b) => b.ids.some((id) => existe.has(id))),
    lista = todos.slice(0, cuantos);
  // Preguntas borradas del banco: no se repiten, así que tampoco cuentan para el tiempo al repetir.
  const faltan = (b) => b.ids.filter((id) => !existe.has(id)).length;
  const cuando = (ms) => {
    const d = new Date(ms);
    return `${fmt(d)} a las ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  return `<h2>Mis bancos</h2>
 <p class="small mute">Cada examen de práctica o simulacro que terminas queda guardado. El botón “Repetir banco” aparece ${REPETIR_BANCO_DIAS} días después de resolverlo.</p>
 ${
   lista.length
     ? lista
         .map(
           (
             b,
           ) => `<div class="mission banco" data-banco="${b.id}"><div class="t"><b>${b.total} pregunta${b.total === 1 ? '' : 's'}</b>${faltan(b) ? ` (${faltan(b)} ya no ${faltan(b) === 1 ? 'está' : 'están'} en el banco)` : ''} · ${esc(b.cursos.join(', '))}<br><span class="small mute">${b.modo === 'simulacro' ? `Simulacro · ${duracion(b.segundos || (b.ids.length - faltan(b)) * SIM_SEGUNDOS)}` : 'Práctica'} · nota ${b.nota} · resuelto el ${b.fecha}${b.veces > 1 ? ` · ${b.veces} veces` : ''}</span></div>
  ${ahora >= repetibleDesde(b) ? `<button class="btn mini" data-repetir="${b.id}">Repetir banco</button>` : `<span class="small mute espera">Podrás repetirlo el ${cuando(repetibleDesde(b))}</span>`}</div>`,
         )
         .join('')
     : '<p class="mute">Todavía no terminas ningún examen.</p>'
 }${todos.length > cuantos ? '<button class="btn alt" id="bancos-mas">Ver más</button>' : ''}`;
}
function startQuiz(list, mode, opciones = {}) {
  if (!list.length) return;
  if (Q) clearInterval(Q.tick);
  Q = {
    list,
    mode,
    i: 0,
    sel: null,
    conf: 'dudo',
    shown: false,
    res: [],
    // para el bonus: preguntas de esta sesión ya respondidas en los últimos NOVEDAD_DIAS
    recientes: list.filter(
      (q) => !q.externa && S.ans[q.id] && S.ans[q.id].ts > Date.now() - NOVEDAD_DIAS * 864e5,
    ).length,
    banco: opciones.banco || null, // si es una repetición desde "Mis bancos"
    segundos: (mode === 'simulacro' && opciones.segundos) || null, // tiempo elegido (null: SIM_SEGUNDOS por pregunta)
    desde: Date.now(), // cuándo apareció la pregunta actual
    intenso: !!opciones.intenso, // repaso en «Modo intenso»: el tiempo es por pregunta, no del total
    finished: false,
  };
  if (mode === 'simulacro' || Q.intenso) {
    Q.end = Date.now() + (Q.intenso ? INTENSO_SEGUNDOS : Q.segundos || list.length * SIM_SEGUNDOS) * 1000;
    Q.tick = setInterval(() => {
      const t = $('#timer');
      // pausa mientras se ve el video de un logro o, en modo intenso, la explicación
      if (!t || $('#celebra') || Q.shown) return;
      const left = Math.max(0, Q.end - Date.now());
      t.textContent = clock(left);
      if (Q.intenso) t.classList.toggle('apura', left <= 10e3);
      if (!left) Q.intenso ? tiempoAgotado() : finishQuiz();
    }, 1000);
  }
  location.hash = '#banquear';
  route();
}
// Empieza una sesión. Si hay otra a medias, primero pide confirmación dentro del elemento `aviso`
// (lo ya respondido queda guardado; solo se pierden las preguntas que faltaban).
function empezarConAviso(lista, modo, aviso, opciones) {
  if (!Q || Q.finished) return startQuiz(lista, modo, opciones);
  aviso.innerHTML = `<div class="aviso" role="alert"><p><b>Tienes un banqueo a medias</b> (${Q.res.length} de ${Q.list.length} respondidas). Si empiezas otro, ese se cierra y se califica con lo que ya respondiste.</p>
 <div class="row"><button class="btn mini" data-aviso="si">Cerrarlo y empezar</button><a class="btn alt mini" href="#banquear" style="text-decoration:none">Volver a mi banqueo</a></div></div>`;
  aviso.querySelector('[data-aviso="si"]').onclick = () => {
    clearInterval(Q.tick);
    cerrarExamen();
    Q = null;
    startQuiz(lista, modo, opciones);
  };
}
function renderQuiz() {
  const q = Q.list[Q.i],
    sim = Q.mode === 'simulacro',
    dc = CLASE_DIF[q.dificultad] || 'M';
  $('#view').innerHTML = `<div class="card" style="max-width:780px;margin:auto">
 <div class="row" style="justify-content:space-between"><div class="row" style="gap:8px"><span class="mini-hemi">${hemiAhora({ animo: 'pensando', cls: 'vivo', pose: { ctx: { pregunta: (Date.now() - Q.desde) / 1000, examen: true, recoge: !Q.i, larga: q.enunciado.trim().split(/\s+/).length >= PALABRAS_LARGA } } })}</span><b>${{ repaso: 'Repaso', simulacro: 'Simulacro', cuaderno: 'Cuaderno' }[Q.mode] || 'Práctica'} · ${Q.i + 1}/${Q.list.length}</b></div>
 ${sim || Q.intenso ? `<span class="pill" id="timer">${clock(Math.max(0, Q.end - Date.now()))}</span>` : ''}
 <button class="btn alt" id="quit" style="min-height:38px;padding:6px 12px">Terminar</button></div>
 <div class="bar" style="margin:10px 0"><i style="width:${(Q.i / Q.list.length) * 100}%"></i></div>
 <span class="tag">${esc(q.curso)}</span><span class="tag ${dc}">${esc(q.dificultad)}</span>${(q.examen || []).map((e) => `<span class="tag">${esc(e)}</span>`).join('')}${S.srs[q.id] && S.srs[q.id].danger ? '<span class="tag D">Error peligroso</span>' : ''}
 <div class="q">${esc(q.enunciado)}</div>
 <div id="opts">${LET.filter((l) => q.opciones[l])
   .map((l) => `<button class="opt" data-l="${l}"><b>${l}</b><span>${esc(q.opciones[l])}</span></button>`)
   .join('')}</div>
 <div class="row" style="justify-content:space-between;margin-top:6px" id="ctl">
  <div class="conf" role="group" aria-label="Confianza"><button data-c="dudo" class="on">Dudo</button><button data-c="seguro">Seguro</button></div>
  <button class="btn" id="ok" disabled>${sim ? 'Responder' : 'Confirmar'}</button></div>
 <div id="fb"></div><p class="kbd hide-s">Atajos: A–E o 1–5 para elegir · S para “Seguro” · Enter para confirmar / siguiente</p></div>`;
  Q.sel = null;
  Q.conf = 'dudo';
  Q.shown = false;
  document.querySelectorAll('.opt').forEach((b) => (b.onclick = () => pick(b.dataset.l)));
  document.querySelectorAll('.conf button').forEach((b) => (b.onclick = () => setConf(b.dataset.c)));
  $('#ok').onclick = doConfirm;
  $('#quit').onclick = finishQuiz;
  // Ya respondida (se fue a otra pantalla y volvió): se ve la respuesta, no se contesta de nuevo.
  if (Q.res.length > Q.i) mostrarRespuesta();
}
function pick(l) {
  if (Q.shown || !Q.list[Q.i].opciones[l]) return;
  Q.sel = l;
  document.querySelectorAll('.opt').forEach((b) => b.classList.toggle('sel', b.dataset.l === l));
  $('#ok').disabled = false;
}
function setConf(c) {
  if (Q.shown) return;
  Q.conf = c;
  document.querySelectorAll('.conf button').forEach((b) => b.classList.toggle('on', b.dataset.c === c));
}
function doConfirm() {
  // Un toque a «Confirmar» justo al acabarse el tiempo no se salta la explicación
  if (Q.shown) return Date.now() < Q.espera ? undefined : next();
  if (Q.sel) calificar();
}
// Modo intenso: vale la opción marcada aunque no se confirmara; sin ninguna, cuenta como mala. conf: null
// distingue «no respondió» y evita que quede como error peligroso.
function tiempoAgotado() {
  if (!Q.sel) Q.conf = null;
  Q.espera = Date.now() + 700;
  toast('Se acabó el tiempo');
  calificar();
}
function calificar() {
  const q = Q.list[Q.i],
    ok = Q.sel === q.correcta;
  Q.empano = Date.now() - Q.desde >= VAHO_SEGUNDOS * 1000; // las gafas anti-Krebs se limpian al responder
  // Las preguntas externas del cuaderno no dan monedas ni XP, ni cuentan en estadísticas o repaso.
  if (!q.externa) {
    record(q, Q.sel, Q.conf, Q.mode);
    if (S.dias[today()] === MARATON_PREGUNTAS) Q.giro = Q.i; // aquí gira la gorra «Modo Maratón»
  }
  Q.res.push({ q, sel: Q.sel, ok, conf: Q.conf });
  if (Q.mode === 'simulacro') return next();
  mostrarRespuesta(true);
}
// Pinta la respuesta y la explicación de la pregunta actual (ya registrada en Q.res). recien: la acaba de responder.
function mostrarRespuesta(recien) {
  const { q, sel, ok, conf } = Q.res[Q.i];
  Q.shown = true;
  document.querySelectorAll('.opt').forEach((b) => {
    if (b.dataset.l === q.correcta) b.classList.add('ok');
    else if (b.dataset.l === sel) b.classList.add('bad');
  });
  document.querySelector('.mini-hemi .krebs-vaho')?.remove();
  document.querySelector('.mini-hemi .monoculo-larga')?.classList.remove('monoculo-larga');
  // Con los lentes de profesor, fallar una fácil merece la mirada de la tienda; con el visor, rebota la X
  const sospecha =
    !ok &&
    q.dificultad === 'Fácil' &&
    S.equip.includes('lentesProfesorAnatomia') &&
    !S.equip.includes('escudoAntiPreguntasTrampa') &&
    POSE_TIENDA.lentesProfesorAnatomia;
  $('#fb').innerHTML = fbHtml(q, ok, conf, {
    ...sospecha,
    ctx: {
      limpia: Q.empano,
      saca: recien && ok && ['Difícil', 'Muy difícil'].includes(q.dificultad), // el bisturí dorado
      gira: Q.giro === Q.i,
      examen: true,
      rebota: recien && !ok,
      curita: !ok && (recien ? 'pone' : 'puesta'), // Plaqui
      fiesta: recien && ok && !q.externa && S.run % 5 === 0,
    },
  });
  $('#ok').disabled = false;
  $('#ok').textContent = Q.i + 1 < Q.list.length ? 'Siguiente' : 'Ver resultados';
  document.querySelector('.conf').style.visibility = 'hidden';
  header();
  $('#fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
// conf: null → se acabó el tiempo sin responder (modo intenso).
// conHemi: pose de la mascota que reacciona (al responder; en la revisión de resultados no sale).
function fbHtml(q, ok, conf, conHemi) {
  const e = entradaDe(q),
    nota = e && e.nota,
    peligro = !ok && conf === 'seguro' && !q.externa;
  const mia = nota ? `<div class="mia"><b>Tu explicación</b><div>${esc(nota)}</div></div>` : '';
  const oficial = q.externa
    ? nota
      ? ''
      : '<div class="mute">Todavía no tiene explicación.</div>'
    : nota
      ? `<div class="oficial"><b>Explicación de la app</b><div>${esc(q.explicacion)}</div></div>`
      : `<div>${esc(q.explicacion)}</div>`;
  const hemi = conHemi
    ? `<div class="fb-hemi">${hemiAhora({ animo: ok ? 'feliz' : 'serio', cls: ok ? 'hop vivo' : 'vivo', pose: conHemi })}</div>`
    : '';
  return `<div class="fb ${ok ? 'ok' : 'bad'}">${hemi}<h3>${ok ? '¡Correcto!' : (conf ? 'Incorrecto' : 'Se acabó el tiempo') + ' · la respuesta es ' + q.correcta}${peligro ? ' · error peligroso, irá primero a tu repaso' : ''}</h3>
 ${mia}${oficial}${q.perla ? `<div class="perla">Perla: ${esc(q.perla)}</div>` : ''}${q.fuente ? `<p class="small mute" style="margin:8px 0 0">Fuente: ${esc(q.fuente)}</p>` : ''}</div>`;
}
function next() {
  if (Q.i + 1 < Q.list.length) {
    Q.i++;
    Q.desde = Date.now();
    if (Q.intenso) Q.end = Date.now() + INTENSO_SEGUNDOS * 1000;
    renderQuiz();
  } else finishQuiz();
}
function finishQuiz() {
  if (!Q) return;
  clearInterval(Q.tick);
  if (!Q.res.length) {
    Q = null;
    return route();
  }
  cerrarExamen();
  Q.finished = true;
  location.hash = '#banquear';
  route();
}
function renderResults() {
  const r = Q.resultado || resultadoExamen(Q),
    n = Q.res.length,
    pct = Math.round((r.aciertos / n) * 100),
    alRepaso = Q.res.filter((x) => !x.ok && !x.q.externa).length,
    monedasLogros = r.monedasLogros || 0;
  // Celebra si subió de nivel; si no, reacciona a la nota. En la evolución a Especialista aparece el birrete.
  const animoR = r.subio || r.evoluciono >= 0 ? 'celebrando' : reaccionNota(r.notaExacta);
  const extra = r.evoluciono === 4 ? ['birrete'] : [];
  const charco = n >= 40 && S.equip.includes('botasJebe'); // salta con los dos pies, aunque el ánimo levante uno
  const DIPLOMA = 'diplomaEnrollado';
  // Con el terno puesto y la mano libre, se acomoda la solapa desde 17
  const luce =
    r.notaExacta >= 17 &&
    !charco &&
    S.equip.includes('ternoSustentacion') &&
    !S.equip.some((id) => id !== DIPLOMA && ocupaIzquierda(id)) &&
    POSE_TIENDA.ternoSustentacion;
  // El diploma se abre desde 14; si toca la solapa, esta vez no lo lleva (los dos usan ese brazo)
  const equip = luce ? S.equip.filter((id) => id !== DIPLOMA) : S.equip;
  // La mancha de café crece hasta el tercer examen del día y Hemi se sorprende antes de reaccionar a su nota
  const susto = S.equip.includes('bataManchadaCafe') && vaAMisBancos(Q) && examenesHoy() <= 3;
  const evo =
    r.evoluciono >= 0
      ? `<p class="evo">¡${esc(S.name)} evolucionó a <b>${STAGES[r.evoluciono].n}</b>! ${r.evoluciono === ETAPA_JEFE && !DIBUJO_ACC.bataJefe ? 'Su bata y su credencial todavía están en el taller.' : `Estrena: ${STAGES[r.evoluciono].prendas}.`}${r.evoluciono === ETAPA_SIN_MOCHILA ? ' Ya no necesita la mochila. Si la extrañas, actívala en Ajustes.' : ''}${avisoTienda(r.abrieron) && ' ' + avisoTienda(r.abrieron)}</p>`
      : r.subio
        ? `<p class="evo">¡Subiste a nivel ${r.nivel}!</p>`
        : '';
  $('#view').innerHTML = `<div class="card" style="max-width:780px;margin:auto">
 <div class="row" style="gap:18px"><div style="width:150px" class="res-hemi${r.evoluciono >= 0 ? ' evoluciona' : ''}">${hemiAhora({ animo: animoR, equip, extra, cls: 'hop vivo', pose: { ...luce, ...(charco && { piernas: 'quieto' }), ...(susto && { asombro: [examenesHoy()] }), ctx: { aprobo: r.notaExacta >= 11, despliega: r.notaExacta >= 14 && !charco, charco, gira: Q.giro >= 0, suelta: true, escribe: vaAMisBancos(Q) } } })}</div>
 <div><h1>${r.aciertos}/${n} correctas · ${pct}%</h1>
 <p class="nota">Nota: <b>${r.nota}</b> / 20${r.sinResponder ? ` <span class="small mute">(${r.sinResponder} sin responder)</span>` : ''}</p>
 <p class="mute" id="ganado">+${r.xp} XP · +${r.monedas + monedasLogros} monedas${monedasLogros ? ` (incluye +${monedasLogros} por logros)` : ''}${alRepaso ? ' · ' + alRepaso + ' preguntas pasan a tu repaso' : ''}</p>
 <p class="small mute" id="desglose">Aciertos y errores: +${r.xpBase} XP · Bonus por nota: +${r.bonusXp} XP y ${r.monedas} monedas.${r.medulaXp ? ` Médula de oro: +${r.medulaXp} XP.` : ''}${r.motivo ? ' ' + r.motivo : ''}</p>
 ${evo}
 <div class="row"><button class="btn" id="again">Nuevo banqueo</button><a class="btn alt" href="#inicio" style="text-decoration:none">Ver misiones</a></div></div></div>
 <h2 class="sec">Revisión</h2><div id="revision">${Q.res
   .map(
     (
       x,
       i,
     ) => `<div class="rev-item"><details ${!x.ok && Q.mode === 'simulacro' ? 'open' : ''}><summary><b style="color:${x.ok ? 'var(--ok)' : 'var(--bad)'}">${x.ok ? '✓' : '✗'}</b> ${i + 1}. ${esc(x.q.enunciado.slice(0, 90))}${x.q.enunciado.length > 90 ? '…' : ''}</summary>
 <p class="small">Tu respuesta: <b>${x.sel || 'sin responder'}</b> · Correcta: <b>${x.q.correcta}) ${esc(x.q.opciones[x.q.correcta])}</b></p><div class="rev-fb">${fbHtml(x.q, x.ok, x.conf)}</div></details>
 <div class="cu-panel" data-i="${i}">${panelCuaderno(x)}</div></div>`,
   )
   .join('')}</div></div>`;
  $('#again').onclick = () => {
    Q = null;
    route();
  };
  $('#revision').onclick = (ev) => accionCuadernoEnResultados(ev);
}

// Estado del cuaderno bajo cada pregunta de la revisión.
function panelCuaderno(r) {
  const e = entradaDe(r.q);
  if (!e) return '<button class="btn alt mini" data-cu="agregar">¿Agregar al cuaderno de errores?</button>';
  return `<p class="small cu-ok">✓ En tu cuaderno de errores${e.nota ? ' · con tu explicación' : ''}</p>
 <button class="btn alt mini" data-cu="editar">${e.nota ? 'Editar mi explicación' : 'Añadir premisa extra'}</button>`;
}

// Botones del cuaderno en la revisión: agregar → ¿premisa extra? → editar y guardar.
function accionCuadernoEnResultados(ev) {
  const b = ev.target.closest('button[data-cu], button[data-nota]');
  if (!b) return;
  const panel = b.closest('.cu-panel'),
    r = Q.res[+panel.dataset.i];
  const repintar = () => {
    panel.innerHTML = panelCuaderno(r);
    panel.closest('.rev-item').querySelector('.rev-fb').innerHTML = fbHtml(r.q, r.ok, r.conf);
  };
  const accion = b.dataset.cu || b.dataset.nota;
  if (accion === 'agregar') {
    agregarAlCuaderno(r.q, { miRespuesta: r.sel, acerto: r.ok });
    toast('Agregada a tu cuaderno de errores');
    panel.innerHTML = `<p class="small cu-ok">✓ Agregada a tu cuaderno de errores</p>
 <p class="small" style="margin:6px 0"><b>¿Quieres añadir alguna premisa extra a la explicación?</b></p>
 <div class="row"><button class="btn mini" data-cu="editar">Sí, editarla</button><button class="btn alt mini" data-cu="listo">No, dejar la explicación de la app</button></div>`;
  } else if (accion === 'editar') {
    panel.innerHTML = htmlEditorNota(entradaDe(r.q));
    panel.querySelector('textarea').focus();
  } else if (accion === 'guardar') {
    guardarNota(entradaDe(r.q), panel.querySelector('textarea').value);
    toast('Tu explicación quedó guardada');
    repintar();
  } else {
    repintar(); // "listo" o "cancelar": queda guardada con la explicación que ya tenía
  }
}
