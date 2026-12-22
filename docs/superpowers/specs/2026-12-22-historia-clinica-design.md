# Historia clínica de tu racha: ilustración de Jorge

**Qué y por qué.** Decimotercer accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/historia-clinica/`). Muestra algo real del estudiante: la nota de su último examen y sus días
de racha. Aprobado el 22 de diciembre de 2026.

## Qué se ve

- **Tablero** en la mano izquierda, sostenido por debajo (Jorge: el primer brazo parecía dislocado). Con el escudo o el
  termómetro pasa a la derecha, más pequeño.
- **Nota:** la del último examen de práctica o simulacro. Con 11 o más, sello «APROBADO»; con menos, solo la nota, sin
  burla; sin exámenes, «—».
- **Racha:** «7 días», al lado de la llama.
- **Al terminar un examen y en la tienda:** aparece el lapicero, escribe la nota y cae el sello con los brillos. En
  Inicio y lo demás, quieto. Con movimiento reducido, siempre quieto.
- **Tienda:** desde el nivel 8 por 187 monedas (precio de siempre), con el ejemplo de nota 18 y 7 días.

## Opciones para la nota

- **Leerla de «Mis bancos» (elegida):** ya guarda cada examen con su nota y su hora, y ya se une entre dispositivos. No
  hay campo nuevo y las partidas viejas la muestran desde el primer día.
- **Guardar un campo nuevo:** duplicaría el dato.

## Decisiones de quien construye

- El repaso y los exámenes solo con preguntas externas no entran en «Mis bancos»: no cambian el tablero ni lo escriben.
- El sello sigue la nota que se lee (redondeada a un decimal), para que nunca haya un 11 sin sello.
- La nota se escribe corriendo una tapa blanca, no un recorte animado: iOS falla al animar recortes de SVG.
- Los brillos solo van del lado libre; en la mano derecha no salen, porque caerían sobre Hemi.

## Plan (prueba primero, `tests/historia-clinica.spec.js`)

- [x] Recorte (`docs/hemi/recorte/historia.py`), `ultimoExamen()` (`js/logica.js`), dibujo y pose de tienda
  (`js/mascota.js`), animación (`css/estilos.css`), Resultados (`js/vistas/banquear.js`), texto (`js/catalogo.js`),
  SPEC, README y todas las pruebas.
