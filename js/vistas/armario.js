// Vista Armario (#armario): Hemi se prueba lo que ya es suyo. Desde el Inicio llega por un casillero que lo
// teletransporta (irAlArmario); las imágenes son de Jorge (img/armario/).

function vArmario() {
  const mios = CATALOGO.filter((a) => S.owned.includes(a.id) && DIBUJO_ACC[a.id]);
  const zonas = Object.entries(ESPACIOS)
    .map(([e, nombre]) => [nombre, mios.filter((a) => a.espacio === e)])
    .filter(([, l]) => l.length);
  $('#view').innerHTML = `<div class="armario-cabeza"><h1 tabindex="-1">Armario</h1>
  <a class="btn alt" href="#inicio">Volver al Inicio</a></div>
 <div class="armario">
  <div class="vestidor"><div class="anda">${hemiDeInicio()}</div></div>
  <div class="ropero card">${
    mios.length
      ? `<p class="small mute">Toca algo para que ${esc(S.name)} se lo ponga o se lo quite. Lleva uno por zona.</p>` +
        zonas
          .map(
            ([nombre, l]) =>
              `<h2>${nombre}</h2><div class="perchero">${l.map(prendaHtml).join('')}</div>${
                l.some((a) => a.id === 'estetoscopioArcoiris')
                  ? `<button type="button" class="btn alt mini" data-color>Color: ${S.colorEsteto}</button>`
                  : ''
              }`,
          )
          .join('') +
        '<p><a class="btn alt" href="#tienda">Conseguir más en la Tienda</a></p>'
      : `<p>${esc(S.name)} todavía no tiene accesorios. Consíguele el primero.</p><a class="btn gold" href="#tienda">Ir a la Tienda</a>`
  }</div></div>`;
  document.querySelectorAll('.prenda').forEach(
    (b) =>
      (b.onclick = () => {
        alternarAccesorio(b.dataset.prenda);
        document
          .querySelectorAll('.prenda')
          .forEach((x) => x.setAttribute('aria-pressed', S.equip.includes(x.dataset.prenda)));
        cambiarse();
      }),
  );
  const color = $('[data-color]');
  if (color)
    color.onclick = () => {
      cambiarColorEsteto();
      color.textContent = 'Color: ' + S.colorEsteto;
      $('[data-prenda="estetoscopioArcoiris"] svg').outerHTML = miniatura(accesorio('estetoscopioArcoiris'));
      cambiarse();
    };
}
const miniatura = (a) => {
  const pose = POSE_TIENDA[a.id] || {};
  return hemiAhora({
    animo: pose.animo || 'sonriente',
    salud: 'normal',
    equip: [a.id],
    pose,
    leyenda: false,
  });
};
const prendaHtml = (a) =>
  `<button type="button" class="prenda" data-prenda="${a.id}" aria-pressed="${S.equip.includes(a.id)}"><span aria-hidden="true">${miniatura(a)}</span>${esc(a.n)}</button>`;

// Giro rápido con brillos: a la mitad ya lleva lo nuevo
async function cambiarse() {
  const anda = $('.vestidor .anda');
  const gira = (de, a, duration, easing) =>
    anda.firstElementChild.animate([{ scale: `${de} 1` }, { scale: `${a} 1` }], { duration, easing })
      .finished;
  if (!sinMovimiento()) await gira(1, 0, 130, 'ease-in');
  anda.innerHTML = hemiDeInicio();
  if (sinMovimiento()) return;
  gira(0, 1, 260, 'cubic-bezier(0.34, 1.56, 0.64, 1)');
  const brillos = document.createElement('div');
  brillos.className = 'brillos';
  brillos.innerHTML = Array.from({ length: 8 }, (_, i) => `<i style="--n:${i}">✦</i>`).join('');
  brillos.onanimationend = () => brillos.remove();
  anda.append(brillos);
}

// ---------- El viaje ----------
const CASILLERO = ['cerrado', 'puerta', 'abierto'];
let viaje = null; // función que lo salta, mientras dura
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// Casillero en el lugar `en` del cuarto (0 a 1, como el de Hemi). Hemi va entre el fondo abierto y la puerta.
function ponerCasillero(anda, en, alReves) {
  const parte = (clase, dentro) => {
    const e = document.createElement('div');
    e.className = `casillero ${clase}${alReves ? ' al-reves' : ''}`;
    e.style.setProperty('--en', en);
    e.innerHTML = dentro;
    return e;
  };
  const img = (n) => `<img src="img/armario/casillero-${n}.webp" alt="" data-estado="${n}">`;
  const nombre = `<span class="placa" style="--letras:${Math.max(5, S.name.length)}">${esc(S.name)}</span>`;
  const fondo = parte('fondo', img('abierto')),
    puerta = parte('puerta', img('puerta') + img('cerrado') + nombre);
  anda.before(fondo);
  anda.after(puerta);
  const partes = [fondo, puerta];
  return {
    // cerrado, puerta (a medio abrir) o abierto
    estado: (e) => partes.forEach((p) => (p.dataset.estado = e)),
    anima: (cuadros, o) =>
      Promise.all(partes.map((p) => p.animate(cuadros, { fill: 'both', ...o }).finished)),
    quitar: () => partes.forEach((p) => p.remove()),
    centro() {
      const r = puerta.getBoundingClientRect();
      return [r.left + r.width * (alReves ? 0.63 : 0.37), r.top + r.height * 0.5];
    },
    async mover(...estados) {
      for (const e of estados) {
        this.estado(e);
        await espera(110);
      }
    },
  };
}
const APARECE = [
  { transform: 'scale(0.05, 1.15)', opacity: 0 },
  { transform: 'scale(1.06, 0.97)', opacity: 1, offset: 0.7 },
  { transform: 'none', opacity: 1 },
];
const SE_VA = [
  { transform: 'none', opacity: 1 },
  { transform: 'scale(1.12, 0.95)', opacity: 1, offset: 0.3 },
  { transform: 'scale(0.04, 1.15)', opacity: 0 },
];
// Dentro del casillero, Hemi va un poco más atrás: más arriba y más chico
const ADENTRO = 'translateY(-15%) scale(0.78)';
function pasaHemi(anda, a, duration = 380) {
  const svg = anda.querySelector('svg'),
    de = svg.style.transform || 'none';
  svg.style.transformOrigin = '50% 91%'; // los pies
  svg.style.transform = a;
  svg.classList.toggle('adentro', !!a);
  return svg.animate(
    [{ transform: de }, { transform: 'translateY(-20%) scale(0.9)' }, { transform: a || 'none' }],
    { duration, easing: 'ease-in-out' },
  ).finished;
}

// En el Inicio: aparece el casillero, Hemi camina hasta él, entra, se despide y desaparecen
async function seVa(anda, capa) {
  const izquierda = dondeEsta(anda) > 0.5;
  await Promise.race([
    Promise.all(
      [...CASILLERO.map((n) => 'casillero-' + n), 'vaso'].map((n) => {
        const i = new Image();
        i.src = `img/armario/${n}.webp`;
        return i.decode().catch(() => {});
      }),
    ),
    espera(1500),
  ]);
  if (capa.fin) return;
  const c = ponerCasillero(anda, izquierda ? 0 : 1, izquierda);
  c.estado('cerrado');
  await c.anima(APARECE, { duration: 380, easing: 'ease-out' });
  await c.mover('puerta', 'abierto');
  await caminar(anda, izquierda ? 0 : 1, 130);
  await pasaHemi(anda, ADENTRO);
  await espera(1100); // se despide
  await c.mover('puerta');
  if (capa.fin) return;
  c.estado('cerrado');
  anda.style.visibility = 'hidden'; // lo que lleva en la mano puede ser más ancho que el casillero
  const [x, y] = c.centro();
  capa.style.setProperty('--x', x + 'px');
  capa.style.setProperty('--y', y + 'px');
  capa.insertAdjacentHTML('afterbegin', `<span class="energia">${'<i>O₂</i>'.repeat(6)}</span>`);
  await c.anima(
    [0, -2, 2, -2.5, 2.5, -3, 3, -3, 3, 0].map((g) => ({
      transform: `translateX(${g}px) rotate(${g / 2}deg)`,
    })),
    { duration: 800 },
  );
  capa.insertAdjacentHTML('beforeend', '<span class="fogonazo"></span>');
  await c.anima(SE_VA, { duration: 320, easing: 'ease-in' });
  // Y vuela por el vaso sanguíneo
  capa.querySelector('.energia').remove();
  capa.insertAdjacentHTML(
    'afterbegin',
    `<span class="vaso"><span class="tunel"></span><span class="vuela">${hemiAhora({ animo: 'euforico', pose: { brazos: 'arriba', piernas: 'correr' }, cls: 'vivo' })}</span></span>`,
  );
  await espera(1700);
}
// En el Armario: sale por el casillero y camina a la alfombra
async function llega(anda) {
  const en = +getComputedStyle(anda).getPropertyValue('--entra'),
    c = ponerCasillero(anda, en, false);
  anda.style.setProperty('--lugar', en);
  c.estado('cerrado');
  pasaHemi(anda, ADENTRO, 0);
  anda.style.visibility = 'hidden'; // el casillero aparece traslúcido
  await c.anima(APARECE, { duration: 380, easing: 'ease-out' });
  anda.style.visibility = '';
  await c.mover('puerta', 'abierto');
  await pasaHemi(anda, '');
  await caminar(anda, +getComputedStyle(anda).getPropertyValue('--alfombra'), 130);
  anda.style.removeProperty('--lugar');
  await c.anima(SE_VA, { duration: 320, easing: 'ease-in' });
  c.quitar();
}

async function irAlArmario() {
  const anda = $('.cuarto .anda');
  if (viaje || !anda) return;
  if (sinMovimiento()) return void (location.hash = 'armario');
  clearTimeout(esperaAlarma); // el cartel de repaso espera a que llegue
  detener(anda);
  const svg = anda.querySelector('svg.mascot');
  if ('va' in svg) svg.outerHTML = hemiDeInicio(); // deja a medias el gesto con que abre la app
  anda.parentElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  const capa = document.createElement('button');
  capa.type = 'button';
  capa.className = 'viaje';
  capa.setAttribute('aria-label', 'Saltar la animación');
  capa.innerHTML = '<span class="pista">Toca para saltar</span>';
  const saltado = new Promise((r) => (viaje = r)).then(() => (capa.fin = true));
  capa.onclick = viaje;
  capa.oncontextmenu = (e) => e.preventDefault(); // el del mismo gesto que la llamó
  capa.onkeydown = (e) => e.key === 'Escape' && viaje();
  document.body.append(capa);
  capa.focus({ preventScroll: true });
  const falla = (e) => capa.fin || console.error(e); // si algo falla, igual llega
  addEventListener('hashchange', viaje);
  await Promise.race([seVa(anda, capa).catch(falla), saltado]);
  removeEventListener('hashchange', viaje);
  if (vistaActual() === 'inicio') {
    const pintado = new Promise((r) => addEventListener('hashchange', r, { once: true }));
    location.hash = 'armario';
    await pintado;
    addEventListener('hashchange', viaje);
    capa.querySelector('.vaso')?.remove();
    const suyo = $('.vestidor .anda');
    if (!capa.fin && suyo && !$('#alarma')?.open) await Promise.race([llega(suyo).catch(falla), saltado]);
    if (capa.fin && vistaActual() === 'armario') vArmario();
    removeEventListener('hashchange', viaje);
    $('.armario-cabeza h1')?.focus({ preventScroll: true });
  }
  capa.remove();
  viaje = null;
}

// Clic derecho sobre Hemi o, en pantallas táctiles, mantenerlo presionado
function enlazarArmario(cuarto) {
  $('#armario-btn').onclick = irAlArmario;
  const esHemi = (e) => e.target.closest('.hemi-inclina');
  cuarto.oncontextmenu = (e) => {
    if (!esHemi(e)) return;
    e.preventDefault();
    irAlArmario();
  };
  let reloj, x, y;
  cuarto.onpointerdown = (e) => {
    if (e.pointerType === 'mouse' || !esHemi(e)) return;
    [x, y] = [e.clientX, e.clientY];
    reloj = setTimeout(irAlArmario, 500);
  };
  cuarto.onpointermove = (e) => Math.hypot(e.clientX - x, e.clientY - y) > 10 && clearTimeout(reloj);
  cuarto.onpointerup = cuarto.onpointercancel = () => clearTimeout(reloj);
}
