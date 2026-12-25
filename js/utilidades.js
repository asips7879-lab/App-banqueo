// Utilidades generales: selección de elementos, escape de HTML, fechas locales (YYYY-MM-DD),
// barajado, formato del cronómetro y avisos (toasts).

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => fmt(new Date());
const addDays = (s, n) => {
  const d = new Date(s + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return fmt(d);
};
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const clock = (ms) => {
  const s = Math.ceil(ms / 1000),
    h = Math.floor(s / 3600);
  return h ? `${h}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : Math.floor(s / 60) + ':' + pad(s % 60);
};
// Duración legible: 3150 → "52 min 30 s", 4200 → "1 h 10 min".
const duracion = (seg) =>
  [
    [Math.floor(seg / 3600), 'h'],
    [Math.floor((seg % 3600) / 60), 'min'],
    [seg % 60, 's'],
  ]
    .filter(([n]) => n)
    .map(([n, u]) => `${n} ${u}`)
    .join(' ') || '0 s';
function toast(m) {
  // Con el video de un logro abierto, el aviso espera a que se cierre (detrás no se ve ni se lee)
  const celebra = $('#celebra');
  if (celebra) return celebra.addEventListener('close', () => toast(m), { once: true });
  const d = document.createElement('div');
  d.className = 'toast';
  d.textContent = m;
  $('#toasts').appendChild(d);
  setTimeout(() => d.remove(), Math.max(3200, m.length * 60)); // uno largo da tiempo de leerlo
}

// ['a', 'b', 'c'] → "a, b y c"
const enLista = (cosas) => new Intl.ListFormat('es').format(cosas);
// 12340 → "12 340"
const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
// Quien pidió «reducir movimiento» en su aparato.
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Identificador único corto: prefijo + tiempo + azar (p. ej. "clz3k9a4f2q").
const nuevoId = (prefijo) => prefijo + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
