// Vista Progreso (#progreso): estadísticas, aciertos por especialidad y logros.

function vProgreso() {
  const cs = Object.entries(S.course).sort((a, b) => b[1].n - a[1].n);
  $('#view').innerHTML =
    `<h1>Progreso</h1><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))">
 ${[
   [S.total, 'respondidas'],
   [S.total ? Math.round((S.ok / S.total) * 100) + '%' : '—', 'aciertos totales'],
   [S.bestRun, 'mejor racha de aciertos'],
   [streakNow(), 'días de racha'],
   [S.examenes, 'exámenes terminados'],
   [S.mejorNota20 ? Math.round(S.mejorNota20 * 10) / 10 : '—', 'mejor nota (20+ preguntas)'],
   [Object.keys(S.ans).length, 'preguntas distintas en tu memoria'],
   [S.canjes.length, 'premios canjeados'],
 ]
   .map(
     ([v, l]) => `<div class="card"><div class="stat">${v}</div><span class="small mute">${l}</span></div>`,
   )
   .join('')}</div>
 <div class="grid" style="margin-top:14px"><div class="card"><h2>Aciertos por especialidad</h2>${
   cs.length
     ? cs
         .map(([c, v]) => {
           const p = Math.round((v.ok / v.n) * 100);
           return `<div class="hbar"><span class="small"><b>${esc(c)}</b><br><span class="mute">${v.n} resp.</span></span><div class="bar"><i style="width:${p}%;background:${p >= 70 ? 'var(--ok)' : p >= 50 ? 'var(--gold)' : 'var(--bad)'}"></i></div><span>${p}%</span></div>`;
         })
         .join('')
     : '<p class="mute">Aún no hay datos. Banquea unas preguntas y aquí verás tus fortalezas y debilidades.</p>'
 }</div>
 <div class="card"><h2>Logros</h2>${LOG.filter((l) => !l.serie || l === LOG.find((x) => x.serie === l.serie))
   .map(tarjetaLogro)
   .join('')}</div></div>`;
}

// Un logro: lo que pide, su premio y, si se cuenta, cuánto va. Los de una serie (Investigador) comparten tarjeta: el
// rango más alto ganado y el avance hacia el siguiente.
function tarjetaLogro(l) {
  const rangos = l.serie ? LOG.filter((x) => x.serie === l.serie) : [l],
    ganado = rangos.findLast((x) => S.logros.includes(x.id)),
    falta = rangos.find((x) => !S.logros.includes(x.id));
  let [va, meta, unidad] = (falta || (l.serie && ganado) || {}).progreso?.() || [];
  if (!falta) va = meta; // toda la serie ganada: barra llena
  const avance =
    meta === undefined
      ? ''
      : meta
        ? `<div class="bar"><i style="width:${Math.min(100, Math.floor((va / meta) * 100))}%"></i></div><span class="small mute">${miles(Math.min(va, meta))} / ${miles(meta)} ${unidad}${ganado && falta ? ` para ${falta.n} · ${premioDeLogro(falta)}` : ''}</span>`
        : `<br><span class="small mute">Se podrá ganar cuando el banco tenga especialidades con ${LOGRO_ESPECIALIDAD} preguntas o más.</span>`;
  return `<div class="logro ${ganado ? 'got' : ''}"><div class="ic">${ganado ? '★' : '·'}</div><div class="t"><b>${(ganado || falta).n}</b><br><span class="small mute">${(ganado || falta).d}${ganado ? '' : ' · ' + premioDeLogro(falta)}</span>${avance}</div></div>`;
}
// 12340 → "12 340"
const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');

const premioDeLogro = (l) =>
  [
    l.monedas ? `+${l.monedas} monedas` : '',
    ...itemsDe(l).map((id) => `${accesorio(id).n} (exclusivo${DIBUJO_ACC[id] ? '' : ', en el taller'})`),
  ]
    .filter(Boolean)
    .join(' y ');
