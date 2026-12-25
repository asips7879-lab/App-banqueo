// Vista Ajustes (#ajustes): cuenta, nombre de la mascota, copia de seguridad y reinicio.

function vAjustes() {
  const desdeInterno = stageOf(levelInfo(S.xp).l) >= ETAPA_SIN_MOCHILA,
    conLeyenda = S.logros.includes('leyenda');
  $('#view').innerHTML = `<h1>Ajustes</h1>${tarjetaCuenta()}<div class="grid">
 <form class="card" id="fname"><h2>Tu mascota</h2><label for="mn">Nombre</label><input id="mn" value="${esc(S.name)}" maxlength="20"><button class="btn" style="margin-top:10px">Guardar</button>${desdeInterno ? `<label class="chk interruptor" style="margin:18px 0 0"><input type="checkbox" role="switch" id="mochila" aria-label="Llevar la mochila" aria-describedby="mochila-ayuda" ${S.mochila ? 'checked' : ''}><span><b>Llevar la mochila</b><br><span class="small mute" id="mochila-ayuda">Desde Interno ya no la necesita. Se guarda al instante.</span></span></label>` : ''}${conLeyenda ? `<label class="chk interruptor" style="margin:18px 0 0"><input type="checkbox" role="switch" id="leyenda" aria-label="Modo Leyenda" aria-describedby="leyenda-ayuda" ${modoLeyenda() ? 'checked' : ''}><span><b>Modo Leyenda</b><br><span class="small mute" id="leyenda-ayuda">Contorno dorado y el título «Leyenda». Se guarda al instante.</span></span></label>` : ''}</form>
 <div class="card"><h2>Copia de seguridad</h2><p class="small mute">${Nube.sesion() ? 'Tu progreso se guarda en tu cuenta y en este dispositivo. Esta copia es un respaldo extra: guárdala donde quieras y pégala abajo para restaurarla.' : 'Tu progreso vive en este navegador. Copia este texto para guardarlo o pasarlo a otro dispositivo, y pégalo abajo para restaurarlo.'}</p>
  <textarea id="bk" readonly>${esc(JSON.stringify(S))}</textarea><button class="btn alt" id="cp" style="margin-top:8px">Copiar</button>
  <label for="imp" style="margin-top:12px">Restaurar</label><textarea id="imp" placeholder="Pega aquí tu copia"></textarea><button class="btn" id="doimp" style="margin-top:8px">Restaurar progreso</button></div></div>
 <div class="card" style="margin-top:14px"><h2>Zona peligrosa</h2><button class="btn red" id="rst">Borrar todo mi progreso</button><div id="rstc"></div></div>`;
  $('#fname').onsubmit = (e) => {
    e.preventDefault();
    S.name = $('#mn').value.trim() || 'Hemi';
    save();
    toast('Ahora se llama ' + S.name);
  };
  if (desdeInterno)
    $('#mochila').onchange = (e) => {
      S.mochila = e.target.checked;
      save();
      toast(S.name + (S.mochila ? ' vuelve a llevar la mochila' : ' deja la mochila'));
    };
  if (conLeyenda)
    $('#leyenda').onchange = (e) => {
      S.leyendaActiva = e.target.checked;
      save();
      const cuenta = $('#tu-cuenta .titulo-cuenta');
      if (cuenta) cuenta.innerHTML = tituloLeyenda();
      toast('Modo Leyenda ' + (S.leyendaActiva ? 'encendido' : 'apagado'));
    };
  const copy = (txt) => {
    try {
      navigator.clipboard.writeText(txt).then(
        () => toast('Copiado'),
        () => toast('Selecciona y copia manualmente'),
      );
    } catch (e) {
      toast('Selecciona y copia manualmente');
    }
  };
  $('#cp').onclick = () => copy($('#bk').value);
  $('#doimp').onclick = () => {
    try {
      const o = JSON.parse($('#imp').value);
      if (typeof o !== 'object' || o.xp === undefined) throw 0;
      cargarEstado(o);
      save();
      toast('Progreso restaurado');
      route();
    } catch (e) {
      toast('Ese texto no es una copia válida');
    }
  };
  enlazarCuenta();
  $('#rst').onclick = () => {
    $('#rstc').innerHTML =
      '<p>Se perderán nivel, monedas, misiones, repaso y lo que tengas en el botiquín (el regalo de bienvenida no se repite). Tu cuaderno de errores se conserva. ¿Seguro?</p><button class="btn red" id="rsy">Sí, borrar</button>';
    $('#rsy').onclick = () => {
      const cuaderno = S.cuaderno;
      S = def();
      S.cuaderno = cuaderno;
      S.regaloBienvenida = true; // el regalo es uno por usuario
      guardarEnojo(null);
      save();
      toast('Progreso reiniciado');
      location.hash = '#inicio';
      route();
    };
  };
}

// Tarjeta "Tu cuenta" (fase 5): estado de la sincronización, cerrar sesión y borrar la cuenta.
function tarjetaCuenta() {
  const s = Nube.sesion();
  if (!s) return '';
  const u = s.usuario || {};
  return `<div class="card cuenta-ajustes" id="tu-cuenta"><h2>Tu cuenta</h2>
  <p><b>${esc(u.nombre || 'Sin nombre')}</b><span class="titulo-cuenta">${tituloLeyenda()}</span> · <span class="mute">${esc(u.correo || '')}</span></p>
  <p class="small" id="nube-estado" aria-live="polite">${esc(Nube.estado())}</p>
  <div class="row"><button class="btn alt" id="nube-sync">Sincronizar ahora</button><button class="btn alt" id="nube-salir">Cerrar sesión</button></div>
  <div id="nube-salir-c"></div>
  <details class="cu-borrar"><summary>Borrar mi cuenta</summary>
   <p class="small">Se borran tu cuenta y todo tu progreso, en la nube y en este dispositivo. No se puede deshacer.</p>
   <button class="btn red" id="nube-borrar">Borrar mi cuenta para siempre</button><div id="nube-borrar-c"></div></details></div>`;
}
function enlazarCuenta() {
  if (!$('#tu-cuenta')) return;
  $('#nube-sync').onclick = async () => {
    await Nube.sincronizar();
    route();
  };
  const salir = async () => {
    await Nube.salir();
    vCuenta('entrar', 'Cerraste tu sesión.', 'ok');
  };
  $('#nube-salir').onclick = async () => {
    if (Nube.hayCambios()) await Nube.sincronizar();
    if (!Nube.hayCambios()) return salir();
    $('#nube-salir-c').innerHTML =
      '<p class="small">Hay progreso que aún no se subió a tu cuenta (¿sin conexión?). Si sales ahora, se pierde.</p><button class="btn red" id="nube-salir-si">Salir igual</button>';
    $('#nube-salir-si').onclick = salir;
  };
  $('#nube-borrar').onclick = () => {
    $('#nube-borrar-c').innerHTML =
      '<p class="small"><b>¿Seguro?</b> Esto no se puede deshacer.</p><button class="btn red" id="nube-borrar-si">Sí, borrar mi cuenta</button>';
    $('#nube-borrar-si').onclick = async () => {
      try {
        await Nube.borrarCuenta();
        vCuenta('entrar', 'Tu cuenta y tus datos se borraron.', 'ok');
      } catch (e) {
        toast(Nube.mensaje(e));
      }
    };
  };
}
