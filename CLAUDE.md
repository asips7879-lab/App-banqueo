Usa siempre la skill banqueo-dev antes de tocar código, y banco-preguntas para las preguntas. Los ajustes pequeños siguen el flujo corto de banqueo-dev; las funciones nuevas, el flujo completo de este archivo.

Vas a trabajar en mi app de banqueo (bancos de preguntas con nota sobre 20, XP, monedas y tienda de accesorios; mascota Hemi, un glóbulo rojo). Responde siempre en español, corto y claro.

## Cómo está hecha (no lo cambies sin avisarme)
- HTML, CSS y JavaScript puros. Sin frameworks ni dependencias nuevas. index.html debe seguir abriéndose con doble clic.
- Pantallas en js/vistas/, estilos en css/estilos.css, Hemi y accesorios en js/mascota.js (SVG), preguntas en preguntas.js.
- Cuentas y progreso: Supabase directo desde el navegador, proyecto "banqueo-jorg", tabla progreso con RLS.
- 829 pruebas con Playwright, Prettier, Node solo para desarrollo.
- Meta: que funcione en celular (Android y iPhone), web y computadora, como PWA instalable.

## Flujo para cada función nueva (en este orden)
1. Usa la skill superpowers:brainstorming antes de tocar código. Pregúntame lo que falte.
2. Usa superpowers:writing-plans para armar el plan en pasos.
3. Ejecuta con superpowers:executing-plans (o superpowers:subagent-driven-development si los pasos son independientes).
4. Usa superpowers:test-driven-development: prueba primero, sobre todo en nota sobre 20, XP y monedas.
5. Si algo falla, superpowers:systematic-debugging antes de proponer arreglos.
6. Antes de decir "terminado", superpowers:verification-before-completion: corre las 829 pruebas y muéstrame el resultado.
7. En funciones grandes, superpowers:requesting-code-review al final.

## Diseño
- Aspecto de las pantallas: frontend-design (si está instalada). Hemi necesita estilo propio, no plantilla.
- Textos (mensajes de Hemi, aciertos y fallos, errores, botones): design:ux-copy.
- Cada pantalla nueva o cambiada: design:design-critique y design:accessibility-review (contraste, tamaño de botones y letra; se estudia muchas horas seguidas).
- Colores, tamaños y estilos repetidos de Hemi: design:design-system.
- El Hemi de diciembre de 2026 (cuerpo, guantes, caras) y su movimiento fluido valen para todos los accesorios, los de hoy y los que vengan: se dibujan a la medida de ese cuerpo y su pose lleva partitura en `js/movimiento.js` (`POSES_FLUIDAS`); en el CSS solo van efectos (brillos, chispas, gotas). Lo vigila `tests/hemi.spec.js`.

## Supabase
- Antes de tocar tablas, RLS o funciones: supabase:supabase y supabase:supabase-postgres-best-practices. Al terminar, corre los advisors de seguridad.
- RLS en toda tabla nueva. Políticas de UPDATE con USING y WITH CHECK. Nunca la clave service_role en el navegador.
- Hoy monedas y XP se calculan en el navegador, así que un usuario podría darse puntos a sí mismo. Si propones rankings entre estudiantes o venta de monedas/contenido, avísame antes: ahí habría que calcularlo en el servidor.

## Código mínimo
- Usa ponytail en nivel lite al escribir código. Reutiliza lo que ya hay y lo que trae el navegador.
- Si ponytail y las pruebas chocan, ganan las pruebas en nota, XP, monedas y seguridad.
- Al cerrar una función grande: /ponytail-review. Una vez por semana o antes de publicar: /ponytail-audit.

## Solo cuando haga falta
- skill-creator: para crear una skill propia que redacte preguntas con formato fijo (enunciado, alternativas, clave, explicación).
- pdf, docx, xlsx: para importar bancos de preguntas a preguntas.js; valida con el validador que ya existe.
- dataviz: gráficos de progreso por curso o tema.
- Chrome o el navegador integrado: para abrir la app y comprobar que se ve y funciona.

## No uses
- Plugin Mobile App Design (iOS): empuja el diseño hacia iPhone nativo.
- Plugin Productivity.
