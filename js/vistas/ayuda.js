// Guía de la app (botón "?" del Inicio): cómo funciona Banqueo JorG, contado por Hemi, con dibujos.
// Los números salen de js/reglas.js, así la guía nunca queda desactualizada.

// Prendas que lleva Hemi en cada etapa (las mismas que se ganan al evolucionar).
function prendasDeEtapa(etapa) {
  let puestas = [];
  for (let e = 1; e <= etapa; e++)
    for (const id of PRENDAS_ETAPA[e] || []) {
      const espacio = accesorio(id).espacio;
      puestas = puestas.filter((x) => accesorio(x).espacio !== espacio).concat(id);
    }
  return puestas;
}

function guiaHtml() {
  const m = metaActual(),
    sulfato = CONSUMIBLES.find((c) => c.id === 'sulfato'),
    guardia = CONSUMIBLES.find((c) => c.id === 'guardia'),
    bonus = [...BONUS_NOTA].sort((a, b) => a.desde - b.desde).filter((b) => b.xp > 0);
  const dibujo = (o, texto) =>
    `<figure class="gu-hemi">${hemi({ ...o, cls: 'vivo' })}<figcaption>${texto}</figcaption></figure>`;
  const seccion = (num, titulo, cuerpo, ilustracion = '') =>
    `<section class="gu-sec"><div class="gu-texto"><h3><span class="gu-num">${num}</span>${titulo}</h3>${cuerpo}</div>${ilustracion}</section>`;
  return `<div class="gu-cabecera">
   <div class="gu-saludo">${hemi({ animo: 'sonriente', cls: 'vivo' })}</div>
   <div><h2 id="ayuda-titulo">¿Cómo funciona Banqueo JorG?</h2>
    <p>¡Hola! Soy <b>${esc(S.name)}</b>, un glóbulo rojo con muchas ganas de que apruebes. Te cuento en un minuto cómo crecemos juntos.</p></div>
   <button type="button" class="gu-cerrar" data-cerrar aria-label="Cerrar la guía">×</button>
  </div>
  <div class="gu-cuerpo">
  ${seccion(
    1,
    'Pruébate y gana XP',
    `<p>Cada banqueo es un <b>examen con nota de 0 a 20</b>. No importa si eliges 10, 20 o 50 preguntas: la nota siempre es sobre 20.</p>
     <p>Cada acierto te da experiencia (XP) según qué tan difícil es la pregunta:</p>
     <div class="gu-chips">${DIFICULTADES.map((d) => `<span class="tag ${CLASE_DIF[d]}">${d} +${XP_DIF[d]} XP</span>`).join('')}</div>
     <p class="small">Cada error resta ${XP_ERROR} XP, pero tranquilo: <b>un examen nunca te quita XP</b>. En el simulacro eliges cuánto tiempo tienes; si no lo eliges, el cronómetro te da <b>${SIM_SEGUNDOS} segundos por cada pregunta</b>: con 45 preguntas tienes ${duracion(45 * SIM_SEGUNDOS)}.</p>`,
    dibujo({ animo: 'pensando' }, 'Pensando la respuesta…'),
  )}
  ${seccion(
    2,
    'Bonus por buena nota',
    `<p>En exámenes de <b>${BONUS_MIN_PREGUNTAS} preguntas o más</b>, tu nota te da un premio extra:</p>
     <table class="gu-tabla"><thead><tr><th>Nota</th><th>XP extra</th><th>Monedas</th></tr></thead><tbody>
     ${bonus
       .map(
         (b, i) =>
           `<tr><td>${b.desde} a ${bonus[i + 1] ? bonus[i + 1].desde : 20}</td><td>+${b.xp}</td><td><i class="coin"></i> ${b.monedas}</td></tr>`,
       )
       .join('')}</tbody></table>
     <p class="small">Si las preguntas son difíciles, el bonus crece (con todas Muy difícil, es el doble). Para que valga, más de la mitad de las preguntas tienen que ser nuevas (no respondidas en los últimos ${NOVEDAD_DIAS} días). Tus exámenes quedan en <b>Mis bancos</b> y puedes repetirlos ${REPETIR_BANCO_DIAS} días después.</p>`,
    dibujo({ animo: 'celebrando' }, '¡Sacaste 18!'),
  )}
  ${seccion(
    3,
    'Mi color es tu constancia',
    `<p>Cada día tienes una meta: <b>${m.min} preguntas</b> como mínimo y <b>${m.max}</b> como máximo (sube con cada etapa).</p>
     <div class="gu-colores">
      ${dibujo({ salud: 'normal', animo: 'sonriente' }, '<b>Rojo normal</b><br>cumples tu mínimo')}
      ${dibujo({ salud: 'hierro', animo: 'euforico' }, '<b>Modo Hierro</b><br>superas el máximo')}
      ${dibujo({ salud: 'palido', animo: 'cansado' }, '<b>Pálido</b><br>1 o 2 días sin meta')}
      ${dibujo({ salud: 'blanco', animo: 'agotado' }, '<b>Blanco</b><br>3 días o más')}
     </div>
     <p class="small">¿Me ves pálido? Llega hoy a tu mínimo y vuelvo al rojo al instante.</p>`,
  )}
  ${seccion(
    4,
    'Rachas y misiones',
    `<p><b>Racha de días:</b> suma uno cada día que llegas a tu mínimo.</p>
     <p><b>Racha semanal:</b> 7 días seguidos por encima de tu máximo te dan <b>${RACHA_SEMANA_BASE} monedas</b>, y cada semana seguida paga ${RACHA_SEMANA_PASO} más, sin tope.</p>
     <p><b>Misiones del día:</b> son retos que dan XP y crecen con tu etapa. Complétalas todas y abre el cofre: +${MISIONES[0].cofre} XP en ${STAGES[0].n}, hasta +${MISIONES[4].cofre} XP en ${STAGES[4].n}.</p>`,
    dibujo({ animo: 'euforico', salud: 'hierro' }, '¡Racha encendida!'),
  )}
  ${seccion(
    5,
    'Crezco contigo',
    `<p>Con la XP subes de nivel, y en algunos niveles evoluciono y estreno ropa:</p>
     <div class="gu-etapas">${STAGES.filter((s) => !s.secreta)
       .map((s, i) =>
         dibujo({ etapa: i, equip: prendasDeEtapa(i), animo: 'feliz' }, `<b>${s.n}</b><br>nivel ${s.min}`),
       )
       .join('')}</div>`,
  )}
  ${seccion(
    6,
    'Monedas, tienda y botiquín',
    `<p>Con tus monedas compras <b>accesorios</b> para mí (gorros, lentes, batas…) y también <b>premios para ti</b>, que tú mismo eliges en la Tienda.</p>
     <p>Me los pruebas en mi <b>Armario</b>: toca la percha de mi cuarto, en Inicio, o hazme clic derecho (en el celular, mantenme presionado).</p>
     <p>Y puedes <b>llevarme a caminar</b>: inclina el celular hacia donde quieras que vaya, o mantén presionado un lado de mi cuarto. En la computadora también valen las flechas ← y →.</p>
     <p>En mi cuarto también puedes <b>tocarme</b>: cada parte de mi cuerpo reacciona distinto, según cómo me sienta. Eso sí, si te pasas de ${TOQUES.paciencia} toques seguidos me enojo, y se me pasa cuando respondes ${TOQUES.perdona} preguntas.</p>
     <p>Cada vez que evoluciono se abren accesorios nuevos. Los que aún no te tocan salen como un <b>“?”</b> que se agrieta mientras subes de nivel; cuando llegas, se abre y ya lo puedes comprar.</p>
     <p>En el <b>botiquín</b> guardas:</p>
     <ul class="gu-lista">
      <li><b>Sulfato ferroso</b> (<i class="coin"></i> ${sulfato.c} cada pastilla): una al día por ${SULFATO_DIAS} días me devuelve el color, y cada día que la tomas salva tu racha semanal. ¡Empiezas con ${REGALO_BIENVENIDA.sulfato} de regalo!</li>
      <li><b>${guardia.n}</b> (<i class="coin"></i> ${guardia.c}): ese día no me enfermo aunque no llegues a la meta (máximo ${GUARDIA_MAX_SEMANA} por semana).</li>
     </ul>`,
    dibujo({ animo: 'feliz', equip: ['gorroEquipoHemi', 'cafeGuardia'] }, 'Estrenando gorro'),
  )}
  ${seccion(
    7,
    'Repaso y errores peligrosos',
    `<p>Las preguntas que fallas vuelven en el <b>Repaso</b> al día siguiente, y después en los días justos para que no se te olviden. Cada día repasas hasta ${REPASO_TOPE}, las más importantes primero.</p>
     <p>¿Quieres presión de examen? Activa el <b>Modo intenso</b> antes de empezar: ${INTENSO_SEGUNDOS} segundos por pregunta y, si no respondes, cuenta como mala.</p>
     <p>Si marcaste <b>“Seguro”</b> y fallaste, es un <b>error peligroso</b>: esos van primero, porque son los que más cuestan en el examen real.</p>`,
    dibujo({ animo: 'serio' }, 'Ojo con esa…'),
  )}
  ${seccion(
    8,
    'Tu cuaderno de errores',
    `<p>En <b>Repaso → Cuaderno de errores</b> guardas las preguntas que quieres recordar, con <b>tu propia explicación</b>. También puedes anotar preguntas de otros simulacros y repasarlas junto con tus falladas.</p>`,
    dibujo({ animo: 'pensando', equip: ['libreta'] }, 'Anotando…'),
  )}
  </div>
  <div class="gu-pie"><span class="small mute">Banco disponible: <b>${allQ().length}</b> preguntas.</span>
   <button type="button" class="btn" data-cerrar>¡Entendido, a banquear!</button></div>`;
}

function abrirAyuda() {
  let d = document.getElementById('ayuda');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'ayuda';
    d.className = 'ayuda';
    d.setAttribute('aria-labelledby', 'ayuda-titulo');
    // Un clic fuera del cuadro también la cierra
    d.addEventListener('click', (e) => {
      if (e.target === d) d.close();
    });
    document.body.appendChild(d);
  }
  d.innerHTML = guiaHtml();
  d.querySelectorAll('[data-cerrar]').forEach((b) => (b.onclick = () => d.close()));
  d.showModal();
  d.scrollTop = 0;
}
