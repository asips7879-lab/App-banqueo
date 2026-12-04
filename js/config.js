// Conexión a la nube (Supabase, fase 5). La guía para llenarlo está en supabase/LEEME.md.
//   url:   la "Project URL" del proyecto (https://xxxx.supabase.co)
//   clave: la clave pública del proyecto ("publishable" o "anon"). Es pública a propósito: lo que protege
//          los datos son las reglas de la base de datos (supabase/esquema.sql), no esta clave.
// Si se deja vacío, la app funciona en modo local: sin cuentas, guardando solo en este navegador.
// Proyecto "banqueo-jorg" (São Paulo, sa-east-1), creado el 1 de diciembre de 2026.
window.NUBE_CONFIG = window.NUBE_CONFIG || {
  url: 'https://ufcchvkdzfkhqedezoee.supabase.co',
  clave: 'sb_publishable_cTfnrPbykjRv8WAE9BjLag_j1QQohmK',
};
