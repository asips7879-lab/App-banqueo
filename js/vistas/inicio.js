// Vista Inicio (#inicio): Hemi (salud y ánimo), meta del día, rachas, botiquín y misiones.

const MENSAJES = {
  feliz: (m, n) => `¡Meta cumplida! Llevamos ${n} preguntas hoy.`,
  euforico: () => '¡Estoy a tope! Hoy superaste tu máximo: Modo Hierro.',
  serio: (m, n) => `Hoy llevamos ${n} de ${m.min}. ¿Seguimos?`,
  cansado: (m) => `Me falta oxígeno… Responde ${m.min} preguntas hoy y recupero el color.`,
  agotado: (m) => `Estoy en anemia severa. ${m.min} preguntas hoy y vuelvo al rojo.`,
  triste: () => 'Te extrañé estos días. ¿Banqueamos un poco?',
  muy_triste: () => 'Pensé que no volverías… Hagamos unas preguntas juntos.',
  enojado: () => '¡Se rompió nuestra racha semanal! Empecemos otra hoy.',
  dormido: () => 'Zzz… ¿Banqueando a esta hora? Descansar también cuenta.',
};

function vInicio() {
  const li = levelInfo(S.xp),
    st = stageOf(li.l),
    m = metaActual(),
    d = S.daily,
    n = S.dias[today()] || 0,
    due = dueList().length,
    sal = salud(),
    an = animo(),
    r = S.rachaSem;
  const allDone = MIS.every((x) => d.claimed.includes(x.id));
  const pct = (v) => Math.min(100, (v / m.max) * 100);
  $('#view').innerHTML = `
 <section class="hero">
  <div><div class="small" style="opacity:.85;font-weight:800">${STAGES[st].n} · Nivel ${li.l}</div>
   <h1>${esc(S.name)}</h1><p id="mensaje">${MENSAJES[an](m, n)}</p>
   <div class="bar" aria-label="Experiencia"><i style="width:${(li.r / li.need) * 100}%"></i></div>
   <p class="small">${li.r} / ${li.need} XP para el nivel ${li.l + 1}${st < 4 ? ` · evoluciona a ${STAGES[st + 1].n} en el nivel ${STAGES[st + 1].min}` : ''}</p>
   <p class="salud salud-${sal}">Salud: <b>${NOMBRE_SALUD[sal]}</b></p>
   <div class="row"><a class="btn gold" href="#banquear" style="text-decoration:none">Banquear ahora</a>
   <a class="btn alt" href="#repaso" style="text-decoration:none;color:#fff">Repaso (${due})</a></div></div>
  ${hemiAhora({ cls: 'vivo' })}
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
   ${MIS.map((x) => {
     const g = x.g(m),
       v = Math.min(x.v(d), g),
       done = v >= g,
       cl = d.claimed.includes(x.id);
     return `<div class="mission"><div class="t"><b>${x.t(m)}</b><div class="bar" style="margin-top:6px"><i style="width:${(v / g) * 100}%"></i></div><span class="small mute">${v}/${g} · +${x.r} XP</span></div>
    <button class="btn ${cl ? 'alt' : 'gold'}" data-claim="${x.id}" ${!done || cl ? 'disabled' : ''}>${cl ? 'Hecho' : 'Reclamar'}</button></div>`;
   }).join('')}
   <div class="mission"><div class="t"><b>Cofre del día</b><br><span class="small mute">Completa todas las misiones · +${COFRE_XP} XP</span></div>
   <button class="btn gold" data-claim="all" ${!allDone || d.claimed.includes('all') ? 'disabled' : ''}>${d.claimed.includes('all') ? 'Abierto' : 'Abrir'}</button></div>
  </div>
  <div class="card"><h2>Cómo ganas</h2>
   <p class="small">Cada banqueo es un <b>examen con nota de 0 a 20</b>. Cada acierto da XP según la dificultad (fácil ${Math.round(XP_ACIERTO * FACTOR_DIF['Fácil'])}, media ${XP_ACIERTO}, difícil ${XP_ACIERTO * FACTOR_DIF['Difícil']}) y cada error resta ${XP_ERROR}; un examen nunca resta XP.</p>
   <p class="small">En exámenes de <b>${BONUS_MIN_PREGUNTAS} preguntas o más</b> hay bonus por nota: de 5 a 10, +30 XP y 3 monedas; de 10 a 14, +80 XP y 8 monedas; de 14 a 17, +140 XP y 12 monedas; de 17 a 20, +200 XP y 15 monedas (más si las preguntas son difíciles). Si más de la mitad de las preguntas ya las respondiste en los últimos ${NOVEDAD_DIAS} días, no hay bonus; tus exámenes se pueden repetir desde “Mis bancos” ${REPETIR_BANCO_DIAS} días después.</p>
   <p class="small mute">Si marcas <b>“Seguro”</b> y fallas, la pregunta va primero a tu repaso como <b>error peligroso</b>. Banco disponible: <b>${allQ().length}</b> preguntas.</p>
  </div>
 </div>`;
  document.querySelectorAll('[data-claim]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.claim;
        if (S.daily.claimed.includes(id)) return;
        S.daily.claimed.push(id);
        const xp = id === 'all' ? COFRE_XP : MIS.find((x) => x.id === id).r;
        gain(0, xp);
        toast('+' + xp + ' XP');
        checkLog();
        save();
        route();
      }),
  );
  enlazarBotiquin();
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
