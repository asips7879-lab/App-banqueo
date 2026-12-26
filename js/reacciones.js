// Hemi reacciona al tocarlo en su cuarto (Inicio): cada parte del cuerpo tiene su gesto, y la cara, el ritmo y la fuerza
// dependen de su salud y su ánimo. Con muchos clics seguidos se enoja hasta que banqueas un poco (TOQUES, js/reglas.js).
// Los brazos están en BRAZOS (js/mascota.js) y el movimiento en TOQUES_FLUIDOS (js/movimiento.js).

// Cómo se siente: [cuántas veces más lento, con cuánta fuerza, segundos en llegar al gesto]
const RITMO_TOQUE = {
  jugueton: [1, 1, 0.22],
  hierro: [0.85, 1.25, 0.18],
  palido: [1.45, 0.6, 0.4],
  blanco: [1.85, 0.4, 0.5],
  triste: [1.45, 0.6, 0.4],
  dormido: [1, 1, 0.18],
};
function comoSeSiente(animo, salud) {
  if (animo === 'dormido') return 'dormido';
  if (salud === 'blanco') return 'blanco';
  if (['triste', 'muy_triste'].includes(animo)) return 'triste';
  return RITMO_TOQUE[salud] ? salud : 'jugueton';
}

// Un gesto por parte: brazos, partitura (mueve) y la cara ('ojos boca') de cada estado; si en ese estado cambia algo más,
// va en un objeto. molesto: el gesto de enojo
const ojoTocado = (lado, ojo) => ({
  brazos: 'tapaOjo' + lado,
  mueve: 'ojo' + lado,
  jugueton: `normal_${ojo} triste`,
  hierro: `normal_${ojo} grande`,
  palido: `cansados_${ojo} triste`,
  blanco: `cansados_${ojo} suspiro`,
  triste: `tristes_${ojo} triste`,
  molesto: { brazos: 'cintura', mueve: 'fijo', cara: 'entrecerrados recta' },
});
const mejillaTocada = (lado, otro) => ({
  brazos: 'caidos',
  mueve: 'mejilla' + lado,
  jugueton: 'cerrados ladeada',
  hierro: 'cerrados grande',
  palido: 'dormidos cerrada',
  blanco: { cara: 'dormidos cerrada', mueve: 'mejilla' + otro }, // busca cariño: se arrima al dedo
  triste: 'tristes cerrada',
  molesto: { brazos: 'caidos', mueve: 'voltea', cara: 'indignados indignada' },
});
const pieTocado = (piernas) => ({
  brazos: 'cirujano',
  mueve: 'brinca',
  piernas,
  jugueton: 'brillantes grande',
  hierro: 'brillantes euforia',
  palido: 'cansados sonrisa',
  blanco: { cara: 'cansados suspiro', brazos: 'caidos', mueve: 'tiembla', piernas: 'juntas' },
  triste: 'tristes ladeada',
  molesto: { brazos: 'cintura', mueve: 'zapatea', piernas: 'plantado', cara: 'serios indignada' },
});
const GESTOS_TOQUE = {
  mano: {
    brazos: 'miraMano',
    mueve: 'mira',
    jugueton: 'brillantes asombro1',
    hierro: 'brillantes grande',
    palido: 'cansados asombro0',
    blanco: 'tristes triste',
    triste: 'tristes asombro0',
    molesto: { brazos: 'manotazo', mueve: 'manotazo', cara: 'enojados recta' },
  },
  // la mano de la mochila
  correa: {
    brazos: 'sacudeMano',
    mueve: 'sacude',
    jugueton: 'brillantes asombro0',
    hierro: 'cerrados euforia',
    palido: 'cansados suspiro',
    blanco: { cara: 'cansados suspiro', brazos: 'caidos', mueve: 'agacha' }, // se le suelta
    triste: 'tristes asombro0',
    molesto: { brazos: 'niega', mueve: 'niega', cara: 'serios recta' },
  },
  ojoI: ojoTocado('I', 'i'),
  ojoD: ojoTocado('D', 'd'),
  mejillaI: mejillaTocada('I', 'D'),
  mejillaD: mejillaTocada('D', 'I'),
  boca: {
    brazos: 'tapaBoca',
    mueve: 'boca',
    jugueton: 'brillantes cerrada',
    hierro: 'euforicos cerrada',
    palido: 'cansados cerrada',
    blanco: { cara: 'dormidos bostezo', brazos: 'caidos', mueve: 'bosteza' },
    triste: 'llorosos cerrada',
    molesto: { brazos: 'calla', mueve: 'fijo', cara: 'serios recta' },
  },
  barriga: {
    brazos: 'pecho',
    mueve: 'risa',
    piernas: 'juntas',
    jugueton: 'emocionado risa',
    hierro: 'emocionado euforia',
    palido: 'cansados abierta',
    blanco: { cara: 'cansados cerrada', piernas: 'flojas' },
    triste: 'tristes sonrisa',
    molesto: { brazos: 'cubreBarriga', mueve: 'cubre', cara: 'enojados recta' },
  },
  cabeza: {
    brazos: 'tapaCabeza',
    mueve: 'agacha',
    jugueton: 'arriba asombro0',
    hierro: 'arriba grande',
    palido: 'cansados asombro0',
    blanco: 'tristes suspiro',
    triste: 'tristes asombro0',
    molesto: { brazos: 'cintura', mueve: 'hierve', cara: 'enojados indignada', extra: 'vapor' },
  },
  pieI: pieTocado('pasoI'),
  pieD: pieTocado('paso'),
  mochila: {
    brazos: 'cuidaMochila',
    mueve: 'cuida',
    jugueton: 'sospecha recta',
    hierro: 'sospecha ladeada',
    palido: 'entrecerrados recta',
    blanco: 'tristes recta',
    triste: 'tristes recta',
    molesto: { brazos: 'abrazaMochila', mueve: 'cuida', cara: 'indignados recta' },
  },
  // lo que lleva en la cabeza, solo molesto
  gorro: { molesto: { brazos: 'gorra', mueve: 'acomoda', cara: 'serios recta' } },
};
const SUSTO = { brazos: 'arriba', mueve: 'susto', cara: 'asombro3 asombro2', extra: '' };
// Sin fuerzas, molesto también tiene los ojos caídos
const OJOS_CANSADOS = { palido: 'entrecerrados', blanco: 'cansados' };

// La pose (para hemi()) y la partitura (js/movimiento.js) de una reacción
function reaccionHemi(parte, { animo, salud, molesto, equip }) {
  const siente = comoSeSiente(animo, salud),
    { [siente]: suyo, molesto: enojo, ...gesto } = GESTOS_TOQUE[parte],
    g = molesto
      ? enojo
      : siente === 'dormido'
        ? SUSTO
        : { ...gesto, ...(typeof suyo === 'string' ? { cara: suyo } : suyo) };
  let [ojos, boca] = g.cara.split(' ');
  if (molesto) ojos = OJOS_CANSADOS[siente] || ojos;
  const [lento, fuerza, enlace] = RITMO_TOQUE[siente],
    partitura = aRitmo(TOQUES_FLUIDOS[g.mueve], lento, fuerza);
  // la mano que lleva algo no lo suelta ni lo sacude
  if (equip.some(ocupaIzquierda)) delete partitura.i;
  if (equip.some((id) => DIBUJO_ACC[id]?.capa === 'mano' && !DIBUJO_ACC[id].zurda)) delete partitura.d;
  return {
    pose: {
      brazos: g.brazos,
      piernas: g.piernas || 'quieto',
      ojos,
      boca,
      anim: 'anim-toque',
      ...('extra' in g && { extra: g.extra }),
    },
    partitura: { ...partitura, enlace, tienda: true },
  };
}

// Qué parte es: la mano, la pierna y la mochila, por lo dibujado; en el cuerpo, la más cercana. La mano con que se tapa
// algo cuenta como esa misma parte
const CENTROS = {
  ojoI: [89, 90],
  ojoD: [137, 90],
  mejillaI: [62, 116],
  mejillaD: [163, 114],
  boca: [113, 124],
  barriga: [112, 160],
  cabeza: [118, 46],
};
function parteTocada({ target, clientX, clientY }, svg) {
  const es = (c) => target.closest(c),
    { toca } = svg.dataset;
  if (es('.hemi-brazo-i, .hemi-brazo-escudo, .perfil-brazo')) return toca || 'mano';
  if (es('.hemi-brazo-d')) return toca || 'correa';
  if (es('.hemi-mochila, .hemi-asa')) return 'mochila';
  const r = svg.getBoundingClientRect(),
    { x, y } = new DOMPoint(clientX - r.left, clientY - r.top).matrixTransform(
      svg.querySelector('.hemi-todo').getCTM().inverse(),
    );
  if (es('.hemi-piernas, .suero-zancada')) return x < 118 ? 'pieI' : 'pieD';
  const lejos = ([a, b]) => Math.hypot(x - a, y - b);
  return Object.keys(CENTROS).reduce((a, b) => (lejos(CENTROS[b]) < lejos(CENTROS[a]) ? b : a));
}

// ---------- Paciencia ----------
// El enojo es de este dispositivo, no de la partida: { fecha, van }, cuántas preguntas iban hoy cuando se enojó
const K_ENOJO = 'banqueo-jorg-enojo';
const toquesHemi = { n: 0, ultimo: 0, enojo: null };
try {
  toquesHemi.enojo = JSON.parse(localStorage.getItem(K_ENOJO));
} catch (e) {}
function guardarEnojo(enojo) {
  Object.assign(toquesHemi, { n: 0, enojo });
  try {
    if (enojo) localStorage.setItem(K_ENOJO, JSON.stringify(enojo));
    else localStorage.removeItem(K_ENOJO);
  } catch (e) {}
}
// '' (nada), 'cruzado' (de brazos cruzados), 'serio' (ya banqueaste algo) o 'perdona' (ya se le pasó)
function enojoHemi() {
  const { enojo } = toquesHemi;
  if (enojo?.fecha !== today()) return '';
  const van = (S.dias[today()] || 0) - enojo.van;
  return van < 1 ? 'cruzado' : van < TOQUES.perdona ? 'serio' : 'perdona';
}
const POSE_SERIO = {
  jugueton: { ojos: 'sospecha', boca: 'recta', brazos: 'caidos', piernas: 'quieto' },
  cansado: { ojos: 'cansados', boca: 'recta', brazos: 'caidos', piernas: 'quieto' },
};
const poseSerio = () => POSE_SERIO[OJOS_CANSADOS[salud()] ? 'cansado' : 'jugueton'];

// ---------- En su cuarto ----------
// Otro dibujo de Hemi en el mismo sitio, que sigue el movimiento desde donde iba el anterior
function cambiarHemi(svg, gesto) {
  svg.insertAdjacentHTML('afterend', hemiDeInicio(gesto));
  const nuevo = svg.nextElementSibling;
  nuevo.sigue = svg;
  svg.remove();
  return nuevo;
}
const ponerNube = (anda, texto) =>
  (anda.querySelector('.voz').innerHTML = texto ? `<p class="nube-hemi">${esc(texto)}</p>` : '');

// Deja a medias el gesto (al abrir la app o al tocarlo), o lo termina, y vuelve a su pose
function dejarGesto(anda) {
  if (enojoHemi() === 'serio') ponerNube(anda, '');
  cambiarHemi(anda.querySelector('svg.mascot'));
  anda.ocupado = false;
}

let relojToque = 0;
function tocarHemi(anda, parte) {
  if (viaje) return; // va al Armario
  const ahora = performance.now(),
    atrasado = indignado();
  if (ahora - toquesHemi.ultimo > TOQUES.olvida * 1000) toquesHemi.n = 0;
  toquesHemi.ultimo = ahora;
  let enojo = enojoHemi();
  if (!atrasado && !enojo && ++toquesHemi.n > TOQUES.paciencia) {
    guardarEnojo({ fecha: today(), van: S.dias[today()] || 0 });
    enojo = 'cruzado';
  }
  if (enojo) ponerNube(anda, TOQUES.enojado);
  const { pose, partitura } = reaccionHemi(parte === 'gorro' && !(atrasado || enojo) ? 'cabeza' : parte, {
    animo: animo(),
    salud: salud(),
    molesto: atrasado || !!enojo || animo() === 'enojado',
    equip: S.equip,
  });
  clearTimeout(relojToque);
  detener(anda);
  const svg = cambiarHemi(anda.querySelector('svg.mascot'), pose);
  Object.assign(svg, { partitura, va: 0 });
  svg.dataset.toca = parte;
  relojToque = setTimeout(() => {
    if (!svg.isConnected) return; // el Inicio se volvió a dibujar o va al Armario
    dejarGesto(anda);
    pasear(anda);
  }, partitura.dur * 1000);
}
function enlazarToques(anda) {
  anda.onclick = (e) => {
    const svg = anda.querySelector('svg.mascot');
    if (e.target.closest('.tocar')) tocarHemi(anda, 'barriga');
    else if (e.target.closest('.hemi-inclina')) {
      const parte = parteTocada(e, svg);
      tocarHemi(anda, parte === 'cabeza' && e.target.closest('.hemi-cabeza') ? 'gorro' : parte);
    }
  };
}
