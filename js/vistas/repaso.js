// Vista Repaso (#repaso): la lista de repaso del día (hasta REPASO_TOPE preguntas, por prioridad).

// «Modo intenso» (INTENSO_SEGUNDOS por pregunta): se recuerda mientras la app está abierta.
let modoIntenso = false;

function vRepaso() {
  if (Q && Q.mode === 'repaso' && !Q.finished) {
    location.hash = '#banquear';
    return;
  }
  const due = dueList(),
    all = Object.keys(S.srs).length,
    danger = due.filter((q) => S.srs[q.id].danger).length;
  $('#view').innerHTML = `<div class="card" style="max-width:720px;margin:auto"><h1>Repaso espaciado</h1>
 <p>Las preguntas que fallas vuelven al día siguiente. Cada vez que las aciertas aquí, vuelven a los ${REPASO_DIAS.slice(0, -1).join(', ')} y ${REPASO_DIAS.at(-1)} días. Al acertarlas ${REPASO_DIAS.length + 1} veces seguidas, salen del repaso. Cada día repasas hasta ${REPASO_TOPE}, las más importantes primero.</p>
 <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;margin:16px 0">
  <div><div class="stat">${due.length}</div><span class="small mute">para hoy</span></div>
  <div><div class="stat" style="color:var(--bad)">${danger}</div><span class="small mute">errores peligrosos</span></div>
  <div><div class="stat">${all}</div><span class="small mute">en seguimiento</span></div></div>
 ${due.length ? `<label class="chk interruptor"><input type="checkbox" role="switch" id="r-intenso" aria-label="Modo intenso" aria-describedby="r-intenso-ayuda" ${modoIntenso ? 'checked' : ''}><span><b>Modo intenso</b><br><span class="small mute" id="r-intenso-ayuda">${INTENSO_SEGUNDOS} segundos por pregunta. Si no respondes, cuenta como mala.</span></span></label>` : ''}
 <button class="btn" id="rgo" style="width:100%" ${due.length ? '' : 'disabled'}>${due.length ? 'Repasar ahora' : 'Nada pendiente por hoy'}</button><div id="r-aviso"></div>
 ${due.length ? `<h3 class="sec">Pendientes</h3>${due.map((q) => `<div class="mission"><div class="t">${esc(q.enunciado.slice(0, 100))}…<br><span class="tag">${esc(q.curso)}</span>${S.srs[q.id].danger ? '<span class="tag D">Peligroso</span>' : ''}</div></div>`).join('')}` : ''}</div>
 ${tarjetaCuaderno(due.length > 0)}`;
  if (due.length) $('#r-intenso').onchange = (e) => (modoIntenso = e.target.checked);
  $('#rgo').onclick = () => empezarConAviso(due, 'repaso', $('#r-aviso'), { intenso: modoIntenso });
  const repasoCuaderno = listaRepasoCuaderno();
  if (!repasoCuaderno.length) $('#cu-repasar').disabled = true;
  $('#cu-repasar').onclick = () => empezarConAviso(shuffle(repasoCuaderno), 'cuaderno', $('#cu-aviso'));
}

// Tarjeta del Cuaderno de errores, debajo del repaso del día (antes estaba en Ajustes).
// Con repaso pendiente el cuaderno espera: abrirlo llevaría al cartel "Hora de repasar".
function tarjetaCuaderno(pendiente) {
  const n = S.cuaderno.length,
    deBanco = S.cuaderno.filter((e) => e.origen === 'banco').length,
    espera = pendiente ? ' disabled aria-describedby="cu-espera"' : '';
  return `<div class="card" id="cu-card" style="max-width:720px;margin:14px auto 0"><h2>Cuaderno de errores</h2>
 <p class="small mute">Guarda preguntas del banco o de otras fuentes, con tu propia explicación, y repásalas junto con las que fallaste. Solo tú las ves.</p>
 <p><b>${n}</b> pregunta${n === 1 ? '' : 's'} guardada${n === 1 ? '' : 's'}${n ? ` (${deBanco} del banco · ${n - deBanco} externa${n - deBanco === 1 ? '' : 's'})` : ''}</p>
 <div class="row">${pendiente ? `<button class="btn"${espera}>Abrir mi cuaderno</button>` : '<a class="btn" href="#cuaderno" style="text-decoration:none">Abrir mi cuaderno</a>'}<button class="btn alt" id="cu-repasar"${espera}>Repasar cuaderno</button></div>
 ${pendiente ? '<p class="small mute" id="cu-espera">Termina tu repaso de hoy para abrir o repasar el cuaderno.</p>' : ''}<div id="cu-aviso"></div></div>`;
}
