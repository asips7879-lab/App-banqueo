// Vista Inicio (#inicio): Hemi (salud y ánimo), meta del día, rachas, botiquín y misiones.

const MENSAJES = {
  feliz: (m, n) => `¡Meta cumplida! Llevamos ${n} preguntas hoy.`,
  euforico: (m, n) =>
    n > m.max
      ? '¡Estoy a tope! Hoy superaste tu máximo: Modo Hierro.'
      : `¡Sigo con la energía del Modo Hierro! Hoy llevamos ${n} de ${m.min}.`,
  sonriente: (m, n) =>
    n
      ? `¡Vamos bien! Hoy llevamos ${n} de ${m.min}. ¿Seguimos?`
      : `¡Hola! Hoy toca banquear: la meta es ${m.min} preguntas. ¿Empezamos?`,
  serio: (m, n) => `Hoy llevamos ${n} de ${m.min}. ¿Seguimos?`,
  cansado: (m) => `Me falta oxígeno… Responde ${m.min} preguntas hoy y recupero el color.`,
  agotado: (m) => `Estoy en anemia severa. ${m.min} preguntas hoy y vuelvo al rojo.`,
  triste: () => 'Te extrañé estos días. ¿Banqueamos un poco?',
  muy_triste: () => 'Pensé que no volverías… Hagamos unas preguntas juntos.',
  enojado: () => '¡Se rompió nuestra racha semanal! Empecemos otra hoy.',
  dormido: () => 'Zzz… ¿Banqueando a esta hora? Descansar también cuenta.',
};

// Con repasos atrasados (Hemi indignado), el mensaje suma lo que ya le pasaba.
const MENSAJES_REPASO = {
  cansado: 'Me falta oxígeno… y tus repasos se acumularon.',
  agotado: 'Estoy en anemia severa… y tus repasos se acumularon.',
  triste: 'Te extrañé estos días… y tus repasos se acumularon.',
  muy_triste: 'Pensé que no volverías… y tus repasos se acumularon.',
};

// Al abrir la app, Hemi hace los gestos de hasta dos accesorios, uno tras otro (gestosInicio, js/mascota.js). Si el
// Inicio se vuelve a dibujar entretanto (llegan los datos de la nube), sigue donde iba.
let primerInicio = null;

const tituloLeyenda = () => (modoLeyenda() ? ' <span class="titulo-leyenda">Leyenda</span>' : '');

function vInicio() {
  primerInicio ??= performance.now();
  const saludo = Math.round(performance.now() - primerInicio);
  const li = levelInfo(S.xp),
    st = stageOf(li.l),
    m = metaActual(),
    d = S.daily,
    n = S.dias[today()] || 0,
    due = dueList().length,
    sal = salud(),
    an = animo(),
    enojo = indignado(),
    r = S.rachaSem,
    sigue = STAGES[st + 1],
    evoluciona = sigue && (!sigue.secreta || secretosRevelados());
  const gestos =
    enojo || matchMedia('(prefers-reduced-motion: reduce)').matches
      ? []
      : gestosInicio(an, S.equip, streakNow());
  // El gesto que toca a los `ms` de abrir la app y cuánto lleva
  const gestoEn = (ms) => {
    for (const g of gestos) {
      if (ms < g.ms) return { ...g, va: ms };
      ms -= g.ms;
    }
  };
  const hemiEn = (ms) => {
    const pose = gestoEn(ms)?.pose;
    return hemiAhora({
      cls: 'vivo mira',
      ...(pose ? { pose, animo: pose.animo || an } : { pose: poseInicio(an, S.equip) }),
    });
  };
  const seguirGesto = (svg, ms) => {
    const g = gestoEn(ms);
    if (!g) return;
    svg.va = g.va;
    svg.getAnimations({ subtree: true }).forEach((a) => (a.currentTime += g.va));
    setTimeout(() => {
      if (!svg.isConnected) return;
      const fin = ms + g.ms - g.va;
      svg.insertAdjacentHTML('afterend', hemiEn(fin));
      const nuevo = svg.nextElementSibling;
      nuevo.sigue = svg;
      svg.remove();
      seguirGesto(nuevo, fin);
    }, g.ms - g.va);
  };
  const mis = misionesDelDia(),
    cofre = cofreDelDia(),
    allDone = mis.every((x) => d.claimed.includes(x.id));
  const pct = (v) => Math.min(100, (v / m.max) * 100);
  $('#view').innerHTML = `
 <section class="hero">
  <button type="button" class="ayuda-btn" id="ayuda-btn" aria-label="¿Cómo funciona la app?" title="¿Cómo funciona la app?">?</button>
  <button type="button" class="ayuda-btn" id="tema-btn"></button>
  <div><div class="small" style="opacity:.85;font-weight:800">${STAGES[st].n} · Nivel ${li.l}</div>
   <h1>${esc(S.name)}${tituloLeyenda()}</h1><p id="mensaje">${enojo ? MENSAJES_REPASO[an] || 'Tienes repasos atrasados. ¡Ponte al día!' : MENSAJES[an](m, n)}</p>
   <div class="bar" aria-label="Experiencia"><i style="width:${(li.r / li.need) * 100}%"></i></div>
   <p class="small">${li.r} / ${li.need} XP para el nivel ${li.l + 1}${evoluciona ? ` · evoluciona a ${sigue.n} en el nivel ${sigue.min}` : ''}</p>
   <p class="salud salud-${sal}">Salud: <b>${NOMBRE_SALUD[sal]}</b></p>
   <div class="row"><a class="btn gold" href="#banquear" style="text-decoration:none">Banquear ahora</a>
   <a class="btn alt" href="#repaso" style="text-decoration:none">Repaso (${due})</a></div></div>
  ${enojo ? `<div class="hemi-zona"><p class="nube-hemi">Ey ¿Por qué no estás repasando???</p>${hemiAhora({ cls: 'vivo mira', indignado: true })}</div>` : hemiEn(saludo)}
 </section>
 <div class="grid">
  <div class="card" id="meta"><h2>Meta de hoy</h2>
   <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center">
    <div><div class="stat">${n}</div><span class="small mute">respondidas</span></div>
    <div><div class="stat">${m.min}</div><span class="small mute">mínimo</span></div>
    <div><div class="stat">${m.max}</div><span class="small mute">máximo</span></div></div>
   <div class="meta-barra" aria-label="Preguntas de hoy"><i style="width:${pct(n)}%"></i><span style="left:${pct(m.min)}%"></span></div>
   <p class="small mute">Con <b>${m.min}</b> preguntas Hemi está sano y suma un día a tu racha. Con más de <b>${m.max}</b> entra en <b>Modo Hierro</b> y el día cuenta para la racha semanal. La meta sube con cada etapa.</p>
   <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;text-align:center;margin-top:10px">
    <div><div class="stat">${streakNow()}</div><span class="small mute">días de racha</span></div>
    <div><div class="stat" id="racha-semanal">${r.dias % 7}/7</div><span class="small mute">racha semanal · ${r.semanas} semana${r.semanas === 1 ? '' : 's'}</span></div></div>
   <p class="small mute">Al completar la semana ganas <b>${RACHA_SEMANA_BASE + RACHA_SEMANA_PASO * r.semanas}</b> monedas; cada semana seguida paga 5 más.</p>
   ${botiquinHtml()}
  </div>
  <div class="card"><h2>Misiones de hoy</h2>
   ${mis
     .map((x) => {
       const cl = d.claimed.includes(x.id);
       return `<div class="mission"><div class="t"><b>${esc(x.t)}</b><div class="bar" style="margin-top:6px"><i style="width:${x.pct}%"></i></div><span class="small mute">${esc(x.txt)} · +${x.r} XP</span></div>
    <button class="btn ${cl ? 'alt' : 'gold'}" data-claim="${x.id}" ${!x.hecho || cl ? 'disabled' : ''}>${cl ? 'Hecho' : 'Reclamar'}</button></div>`;
     })
     .join('')}
   <div class="mission"><div class="t"><b>Cofre del día</b><br><span class="small mute">Completa todas las misiones · +${cofre} XP</span></div>
   <button class="btn gold" data-claim="all" ${!allDone || d.claimed.includes('all') ? 'disabled' : ''}>${d.claimed.includes('all') ? 'Abierto' : 'Abrir'}</button></div>
  </div>
  <div class="card espacio-libre" aria-hidden="true"></div>
 </div>`;
  document.querySelectorAll('[data-claim]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.claim,
          m = mis.find((x) => x.id === id);
        if (S.daily.claimed.includes(id) || (id === 'all' ? !allDone : !m || !m.hecho)) return;
        S.daily.claimed.push(id);
        const xp = id === 'all' ? cofre : m.r;
        gain(0, xp);
        if (id === 'all') sumarCofre();
        S.pagos['mision:' + S.daily.date + ':' + id] = { xp };
        toast('+' + xp + ' XP');
        checkLog();
        save();
        route();
      }),
  );
  enlazarBotiquin();
  if (gestos.length) seguirGesto($('.hero svg.mascot'), saludo);
  $('#ayuda-btn').onclick = abrirAyuda;
  $('#tema-btn').onclick = cambiarTema;
  pintarBotonTema();
}

// Tema claro u oscuro: es de este dispositivo, no de la partida (index.html lo pone al cargar).
const temaOscuro = () => document.documentElement.dataset.theme === 'dark';
function cambiarTema() {
  const tema = temaOscuro() ? 'light' : 'dark';
  document.documentElement.dataset.theme = tema;
  try {
    localStorage.setItem('banqueo-jorg-tema', tema);
  } catch (e) {}
  pintarBotonTema();
}
// Luna para pasar a oscuro, sol para volver a claro.
function pintarBotonTema() {
  const b = $('#tema-btn'),
    dibujo = temaOscuro()
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'
      : '<path d="M20 14A8.5 8.5 0 0110 4a8.5 8.5 0 1010 10z"/>';
  b.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dibujo}</svg>`;
  b.title = temaOscuro() ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
  b.setAttribute('aria-label', b.title);
}

// Consumibles que tienes, con su botón para usarlos (también se muestra en la Tienda).
function botiquinHtml(titulo = 'Botiquín') {
  const { guardia, sulfato } = S.inventario,
    guardiaHoy = S.guardias.includes(today()),
    dosisHoy = S.dosis.includes(today()),
    tratamiento = diasDeTratamiento();
  if (!guardia && !sulfato && !guardiaHoy && !dosisHoy) return '';
  return `<div class="botiquin"><h3 class="sec">${titulo}</h3>
  ${guardia || guardiaHoy ? `<div class="row"><span>Certificado de guardia × ${guardia}</span><button class="btn mini" data-usar="guardia" ${puedeUsarGuardia() ? '' : 'disabled'}>${guardiaHoy ? 'Usado hoy' : 'Usar hoy'}</button></div>` : ''}
  ${sulfato || dosisHoy ? `<div class="row" style="margin-top:6px"><span>Sulfato ferroso: ${sulfato} ${sulfato === 1 ? 'pastilla' : 'pastillas'}${tratamiento ? ` · tratamiento: día ${((tratamiento - 1) % SULFATO_DIAS) + 1} de ${SULFATO_DIAS}` : ''}</span><button class="btn mini" data-usar="sulfato" ${puedeTomarSulfato() ? '' : 'disabled'}>${dosisHoy ? 'Tomada hoy' : 'Tomar pastilla'}</button></div>` : ''}</div>`;
}
function enlazarBotiquin() {
  document.querySelectorAll('[data-usar]').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.usar === 'guardia') usarGuardia();
        else tomarSulfato();
        route();
      }),
  );
}
