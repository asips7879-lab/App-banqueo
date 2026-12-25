// Vista Tienda (#tienda): premios personales, accesorios por espacio, exclusivos de logros y botiquín.

function vTienda() {
  const li = levelInfo(S.xp),
    st = stageOf(li.l);
  // Sin animaciones no hay despegue: lo recién abierto sale abierto y queda marcado como visto.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const nuevos = CATALOGO.filter(porAbrir).map((a) => a.id);
    if (nuevos.length) {
      S.abiertos.push(...nuevos);
      save();
    }
  }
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
 <p class="small mute">Cada etapa de Hemi abre accesorios nuevos. Hemi lleva uno por espacio; los días son lo que tarda un estudiante regular (60 preguntas al día) en juntar las monedas.</p>
 <div class="chips" role="group" aria-label="Espacio">${['', ...Object.keys(ESPACIOS)]
   .filter((e) => !e || CATALOGO.some((a) => a.espacio === e && enTienda(a)))
   .map(
     (e) =>
       `<button class="chip" data-espacio="${e}" aria-pressed="${tiendaEspacio === e}">${e ? ESPACIOS[e] : 'Todos'}</button>`,
   )
   .join('')}</div>
 ${Object.keys(ESPACIOS)
   .filter((e) => !tiendaEspacio || e === tiendaEspacio)
   .map((e) => {
     const venta = CATALOGO.filter((a) => a.c && a.espacio === e).sort(ordenTienda);
     return venta.length
       ? `<h3 class="sec">${ESPACIOS[e]}</h3><div class="shop">${venta.map(tarjetaAccesorio).join('')}</div>`
       : '';
   })
   .join('')}
 <h2 class="sec">Exclusivos</h2>
 <p class="small mute">No se venden: se ganan con logros o al llegar a una etapa.</p>
 <div class="shop">${EXCLUSIVOS.filter((a) => enTienda(a) && (!tiendaEspacio || a.espacio === tiendaEspacio))
   .sort(ordenTienda)
   .map(tarjetaAccesorio)
   .join('')}</div>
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
        if (!comprarAccesorio(b.dataset.acc)) return;
        toast(S.name + ' estrena ' + accesorio(b.dataset.acc).n.toLowerCase());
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

// En la tienda, cada Hemi se mueve solo mientras su tarjeta se ve en pantalla (así no pesa en el celular), y
// cada tarjeta recién abierta se despega la primera vez que su vitrina se ve casi entera.
let vitrinas = null,
  despegues = null;
function animarVitrinas() {
  if (vitrinas) vitrinas.disconnect();
  if (despegues) despegues.disconnect();
  const hemis = document.querySelectorAll('.item svg.mascot'),
    porAbrirse = document.querySelectorAll('.item.por-abrir');
  if (!('IntersectionObserver' in window)) {
    hemis.forEach((s) => s.classList.add('vivo'));
    return porAbrirse.forEach(despegar);
  }
  vitrinas = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => e.target.classList.toggle('vivo', e.isIntersecting)),
    { rootMargin: '60px' },
  );
  hemis.forEach((s) => vitrinas.observe(s));
  // Se mira la vitrina y no la tarjeta: en una pantalla baja (celular acostado) la tarjeta nunca cabe al 60 %
  despegues = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        despegues.unobserve(e.target);
        despegar(e.target.closest('.item'));
      }),
    { threshold: 0.6 },
  );
  porAbrirse.forEach((t) => despegues.observe(t.querySelector('.vitrina')));
}

// El tejido de una tarjeta recién abierta se despega (≈ 1,3 s) con los cuadros de img/grietas/. Se marca como
// visto antes de animar: si la app se cierra a medias, no vuelve a despegarse.
async function despegar(t) {
  S.abiertos.push(t.dataset.item);
  save();
  const capa = t.querySelector('.despegue'),
    cuadros = [...capa.querySelectorAll('img')].reverse(), // grieta-4, despegue-1 … despegue-6
    T = 1300,
    o = (ms) => ms / T;
  // Espera los cuadros; si uno no carga o la red se cuelga, a los 2 s anima igual (nunca queda tapada).
  await Promise.race([
    Promise.all(cuadros.map((i) => i.decode().catch(() => {}))),
    new Promise((r) => setTimeout(r, 2000)),
  ]);
  // Con el primer cuadro el accesorio ya está detrás del tejido y se ve por el agujero (mientras tiembla, no).
  setTimeout(() => t.classList.add('despegando'), 300);
  capa.animate(
    [0, 3, -3, 2.5, -2.5, 1.5, -1, 0].map((g) => ({ transform: `rotate(${g}deg)` })),
    300,
  );
  capa
    .querySelector('.pregunta')
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  // Paso k (300 + 120·(k−1) ms): despegue-k aparece de golpe debajo y el cuadro anterior se desvanece encima.
  let ultima;
  cuadros.forEach((img, i) => {
    const entra = i ? 300 + 120 * (i - 1) : 0,
      sale = 300 + 120 * i,
      fin = i < 6 ? sale + 120 : T;
    ultima = img.animate(
      [
        { opacity: i ? 0 : 1, offset: 0 },
        { opacity: i ? 0 : 1, offset: o(entra) },
        { opacity: 1, offset: o(entra) },
        { opacity: 1, offset: o(sale) },
        { opacity: 0, offset: o(fin) },
        { opacity: 0, offset: 1 },
      ],
      { duration: T, fill: 'forwards' },
    );
  });
  await t
    .querySelector('.rotulo')
    .animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: o(1020) }, { opacity: 0 }], {
      duration: 1100,
      fill: 'forwards',
    }).finished;
  t.classList.remove('por-abrir', 'despegando');
  t.querySelectorAll(':scope > :not(.vitrina)').forEach((e) =>
    e.animate([{ opacity: 0 }, { opacity: 1 }], 200),
  );
  await ultima.finished;
  capa.remove();
  t.querySelector('.rotulo').remove();
}

// Espacio elegido en la tienda ('' = todos); se recuerda mientras la app está abierta.
let tiendaEspacio = '';
const CLASE_RAREZA = {
  Básico: 'basico',
  Común: 'comun',
  Raro: 'raro',
  Épico: 'epico',
  Exclusivo: 'exclusivo',
  Secreto: 'secreto',
};

// En cada sección: por la etapa que lo abre y luego por precio; los premios de logro (sin etapa), al final.
const ordenTienda = (a, b) => (a.etapa ?? 5) - (b.etapa ?? 5) || (a.c || 0) - (b.c || 0);

// Tarjeta de un accesorio: Hemi con el accesorio, nombre, rareza, textos del catálogo y su botón.
function tarjetaAccesorio(a) {
  const b = bloqueo(a);
  if (b) return tarjetaBloqueada(a, b);
  const abrir = porAbrir(a);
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
  return `<div class="card item${abrir ? ' por-abrir' : ''}" data-item="${a.id}"><div class="vitrina vitrina-${CLASE_RAREZA[a.rareza]}">${hemiAhora({ animo: pose.animo || 'sonriente', salud: 'normal', equip: [a.id], pose, cls: 'tienda', leyenda: false })}${abrir ? despegueHtml(a) : ''}</div>
  <h3>${esc(a.n)}</h3><span class="rareza rareza-${CLASE_RAREZA[a.rareza]}">${a.rareza}</span>
  <p class="small item-texto">${esc(a.texto)}</p>${boton}
  ${a.dias && !own ? `<p class="small mute" style="margin:6px 0 0">≈ ${a.dias.regular} días de banqueo</p>` : ''}
  <details class="small hace"><summary>Qué hace</summary>${esc(a.hace)}</details></div>`;
}

// Lo que tapa una tarjeta recién abierta hasta que se despega (despegar): los cuadros, de abajo hacia arriba, el "?"
// y, donde va el nombre, los textos que tenía cerrada con "¡Se abre!" al final.
function despegueHtml(a) {
  const logro = LOG.find((l) => itemsDe(l).includes(a.id));
  const [cuando, meta] = textosCerrada(
    a.etapa == null
      ? { motivo: 'logro', logro: logro.id }
      : { motivo: a.c ? 'etapa' : 'prenda', etapa: a.etapa },
  );
  return `<div class="despegue" aria-hidden="true">${[6, 5, 4, 3, 2, 1]
    .map((k) => `<img src="img/grietas/despegue-${k}.webp" alt="" loading="lazy">`)
    .join('')}<img src="img/grietas/grieta-4.webp" alt="" loading="lazy"><span class="pregunta">?</span></div>
  <div class="rotulo" aria-hidden="true"><p class="cuando">${cuando}</p><p class="meta">${esc(meta)}</p><p class="falta">¡Se abre!</p></div>`;
}

// Tarjeta de un accesorio que aún no se abre: disco de tejido con "?", agrietado según su fase, y cuándo se abre.
// Sin nombre, precio ni Hemi: es sorpresa hasta que se despega.
function tarjetaBloqueada(a, b) {
  const [cuando, meta, falta] = textosCerrada(b);
  return `<div class="card item bloqueado" data-item="${a.id}"><div class="vitrina"><span class="disco" style="background-image:url(img/grietas/grieta-${b.fase}.webp)"></span><span class="pregunta" aria-hidden="true">?</span></div>
  <span class="solo-lector">Accesorio bloqueado.</span><p class="cuando">${cuando}</p><p class="meta">${esc(meta)}</p>${falta ? `<p class="falta">${falta}</p>` : ''}</div>`;
}
// Textos de una tarjeta cerrada según su bloqueo: [cuándo se abre, etapa o logro, cuánto falta].
function textosCerrada(b) {
  const nivel = (e) => `${STAGES[e].n} · nivel ${STAGES[e].min}`,
    faltan = (n) => (n === 1 ? 'Falta 1 nivel' : `Faltan ${n} niveles`);
  return b.motivo === 'etapa'
    ? ['Se abre en', nivel(b.etapa), faltan(b.faltan)]
    : b.motivo === 'prenda'
      ? ['Llega gratis en', nivel(b.etapa), faltan(b.faltan)]
      : b.motivo === 'taller'
        ? [
            'Todavía en el taller',
            b.tuyo
              ? 'Ya es tuyo: llega pronto'
              : b.logro
                ? `Premio del logro «${LOG.find((l) => l.id === b.logro).n}»`
                : 'Llega pronto',
            '',
          ]
        : [
            'Se gana con el logro',
            `«${LOG.find((l) => l.id === b.logro).n}»`,
            b.meta ? `Vas ${b.va} de ${b.meta} ${b.unidad}` : '',
          ];
}
