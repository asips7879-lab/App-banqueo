// Vista Tienda (#tienda): premios personales, accesorios por espacio, exclusivos de logros y botiquín.

function vTienda() {
  const li = levelInfo(S.xp),
    st = stageOf(li.l);
  $('#view').innerHTML =
    `<h1>Tienda</h1><p class="mute">Tienes <b><i class="coin"></i> ${S.coins}</b> monedas.</p>
 <h2 class="sec">Mis premios</h2><p class="small mute">Premios reales que tú defines y te das al canjearlos.</p>
 <div class="grid">${S.premios
   .map(
     (
       p,
     ) => `<div class="card"><h3>${esc(p.nombre)}</h3><p class="row"><i class="coin"></i><b>${p.costo}</b></p>
  <div class="row"><button class="btn gold" data-buy="${p.id}" ${S.coins < p.costo ? 'disabled' : ''}>Canjear</button><button class="btn alt" data-del="${p.id}">Quitar</button></div></div>`,
   )
   .join('')}
  <form class="card" id="padd"><h3>Nuevo premio</h3><label for="pn">Nombre</label><input id="pn" required placeholder="Ej.: Salida al cine">
  <label for="pc" style="margin-top:8px">Costo en monedas</label><input id="pc" type="number" min="1" required value="200"><button class="btn" style="margin-top:10px">Agregar</button></form></div>
 ${
   S.canjes.length
     ? `<h3 class="sec">Historial de canjes</h3>${S.canjes
         .slice(-10)
         .reverse()
         .map((c) => `<div class="small">${c.fecha} · ${esc(c.nombre)} · ${c.costo}</div>`)
         .join('')}`
     : ''
 }
 <h2 class="sec">Accesorios para ${esc(S.name)}</h2>
 <p class="small mute">Catálogo de lanzamiento. Se lleva un accesorio por espacio; los días son lo que tarda en juntar las monedas un estudiante regular (60 preguntas al día).</p>
 <div class="chips" role="group" aria-label="Espacio">${['', ...Object.keys(ESPACIOS)]
   .filter((e) => !e || CATALOGO.some((a) => a.espacio === e && (a.c ? a.fase === 'lanzamiento' : true)))
   .map(
     (e) =>
       `<button class="chip" data-espacio="${e}" aria-pressed="${tiendaEspacio === e}">${e ? ESPACIOS[e] : 'Todos'}</button>`,
   )
   .join('')}</div>
 ${Object.keys(ESPACIOS)
   .filter((e) => !tiendaEspacio || e === tiendaEspacio)
   .map((e) => {
     const venta = ACC.filter((a) => a.espacio === e);
     return venta.length
       ? `<h3 class="sec">${ESPACIOS[e]}</h3><div class="shop">${venta.map(tarjetaAccesorio).join('')}</div>`
       : '';
   })
   .join('')}
 <h2 class="sec">Exclusivos</h2>
 <p class="small mute">No se venden: se ganan con logros o al llegar a una etapa.</p>
 <div class="shop">${EXCLUSIVOS.filter((a) => !tiendaEspacio || a.espacio === tiendaEspacio)
   .map(tarjetaAccesorio)
   .join('')}</div>
 <details class="card" style="margin-top:14px"><summary><b>${PROXIMAMENTE.length} accesorios más llegarán más adelante</b></summary>
  <p class="small mute">${Object.keys(ESPACIOS)
    .map((e) => [e, PROXIMAMENTE.filter((a) => a.espacio === e)])
    .filter(([, l]) => l.length)
    .map(([e, l]) => `<b>${ESPACIOS[e]}:</b> ${l.map((a) => esc(a.n)).join(', ')}`)
    .join('<br>')}</p></details>
 <h2 class="sec">Botiquín</h2>
 <div class="grid">${CONSUMIBLES.map(
   (
     c,
   ) => `<div class="card"><h3>${c.n}</h3><p class="small mute">${c.d}</p><p class="small">Tienes: <b>${S.inventario[c.id]}</b></p>
  <button class="btn gold" data-cons="${c.id}" ${S.coins < c.c ? 'disabled' : ''}><i class="coin"></i> ${c.c}</button></div>`,
 ).join('')}</div>
 ${botiquinHtml('Usar ahora')}
 <div id="confirmBox"></div>`;
  document.querySelectorAll('[data-buy]').forEach(
    (b) =>
      (b.onclick = () => {
        const p = S.premios.find((x) => x.id === b.dataset.buy);
        $('#confirmBox').innerHTML =
          `<div class="card" style="position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:10;width:min(92vw,380px);box-shadow:0 20px 60px rgba(0,0,0,.35)"><h3>¿Canjear “${esc(p.nombre)}” por ${p.costo} monedas?</h3><div class="row"><button class="btn gold" id="cy">Sí, canjear</button><button class="btn alt" id="cn">Cancelar</button></div></div>`;
        $('#cn').onclick = () => ($('#confirmBox').innerHTML = '');
        $('#cy').onclick = () => {
          S.coins -= p.costo;
          S.canjes.push({ nombre: p.nombre, costo: p.costo, fecha: today() });
          save();
          toast('¡Disfruta: ' + p.nombre + '!');
          route();
        };
      }),
  );
  document.querySelectorAll('[data-del]').forEach(
    (b) =>
      (b.onclick = () => {
        S.premios = S.premios.filter((x) => x.id !== b.dataset.del);
        save();
        route();
      }),
  );
  $('#padd').onsubmit = (e) => {
    e.preventDefault();
    const nombre = $('#pn').value.trim();
    if (!nombre) {
      toast('Escribe un nombre para el premio');
      return;
    }
    S.premios.push({
      id: 'p' + Date.now(),
      nombre,
      costo: Math.max(1, +$('#pc').value),
    });
    save();
    route();
  };
  document.querySelectorAll('[data-acc]').forEach(
    (b) =>
      (b.onclick = () => {
        const a = ACC.find((x) => x.id === b.dataset.acc);
        if (S.coins < a.c) return;
        S.coins -= a.c;
        S.owned.push(a.id);
        alternarAccesorio(a.id);
        toast(S.name + ' estrena ' + a.n.toLowerCase());
        route();
      }),
  );
  document.querySelectorAll('[data-eq]').forEach(
    (b) =>
      (b.onclick = () => {
        alternarAccesorio(b.dataset.eq);
        route();
      }),
  );
  document.querySelectorAll('[data-espacio]').forEach(
    (b) =>
      (b.onclick = () => {
        tiendaEspacio = b.dataset.espacio;
        route();
      }),
  );
  document.querySelectorAll('[data-color]').forEach(
    (b) =>
      (b.onclick = () => {
        const colores = Object.keys(ESTETO_COLORES);
        S.colorEsteto = colores[(colores.indexOf(S.colorEsteto) + 1) % colores.length];
        save();
        route();
      }),
  );
  document.querySelectorAll('[data-cons]').forEach(
    (b) =>
      (b.onclick = () => {
        const c = CONSUMIBLES.find((x) => x.id === b.dataset.cons);
        if (comprarConsumible(c.id)) toast('Compraste: ' + c.n);
        route();
      }),
  );
  enlazarBotiquin();
  animarVitrinas();
}

// En la tienda, cada Hemi se mueve solo mientras su tarjeta se ve en pantalla (así no pesa en el celular).
let vitrinas = null;
function animarVitrinas() {
  if (vitrinas) vitrinas.disconnect();
  const hemis = document.querySelectorAll('.item svg.mascot');
  if (!('IntersectionObserver' in window)) return hemis.forEach((s) => s.classList.add('vivo'));
  vitrinas = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => e.target.classList.toggle('vivo', e.isIntersecting)),
    { rootMargin: '60px' },
  );
  hemis.forEach((s) => vitrinas.observe(s));
}

// Espacio elegido en la tienda ('' = todos); se recuerda mientras la app está abierta.
let tiendaEspacio = '';
const CLASE_RAREZA = {
  Básico: 'basico',
  Común: 'comun',
  Raro: 'raro',
  Épico: 'epico',
  Exclusivo: 'exclusivo',
};

// Tarjeta de un accesorio: Hemi con el accesorio, nombre, rareza, textos del catálogo y su botón.
function tarjetaAccesorio(a) {
  const own = S.owned.includes(a.id),
    on = S.equip.includes(a.id),
    exclusivo = !a.c;
  const boton = own
    ? `<button class="btn ${on ? '' : 'alt'}" data-eq="${a.id}">${on ? 'Puesto' : 'Ponérselo'}</button>${
        a.id === 'estetoscopioArcoiris'
          ? `<button class="btn alt mini" data-color style="margin-top:6px">Color: ${S.colorEsteto}</button>`
          : ''
      }`
    : exclusivo
      ? `<p class="small mute" style="margin:0">${esc(a.obtiene)}</p>`
      : `<button class="btn gold" data-acc="${a.id}" ${S.coins < a.c ? 'disabled' : ''}><i class="coin"></i> ${a.c}</button>`;
  const pose = POSE_TIENDA[a.id] || {};
  return `<div class="card item ${exclusivo && !own ? 'bloqueado' : ''}" data-item="${a.id}"><div class="vitrina vitrina-${CLASE_RAREZA[a.rareza]}">${hemiAhora({ animo: pose.animo || 'sonriente', salud: 'normal', equip: [a.id], pose, cls: 'tienda' })}</div>
  <h3>${esc(a.n)}</h3><span class="rareza rareza-${CLASE_RAREZA[a.rareza]}">${a.rareza}</span>
  <p class="small item-texto">${esc(a.texto)}</p>${boton}
  ${a.dias && !own ? `<p class="small mute" style="margin:6px 0 0">≈ ${a.dias.regular} días de banqueo</p>` : ''}
  <details class="small hace"><summary>Qué hace</summary>${esc(a.hace)}</details></div>`;
}
