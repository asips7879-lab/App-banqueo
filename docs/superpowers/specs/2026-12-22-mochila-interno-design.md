# La mochila se deja al llegar a Interno

**Qué y por qué.** Pedido de Jorge (22 de diciembre de 2026): la mochila es de Cachimbo y Externo; al llegar a Interno
(nivel 20) Hemi deja de usarla, pero quien quiera puede volver a llevarla.

## Qué se ve

- **Cachimbo y Externo:** siempre con mochila. No hay opción.
- **Desde Interno:** sin mochila ni correa en todas las pantallas. Las burbujas siguen flotando a su lado. La mano que
  sujetaba la correa cuelga abierta, o lleva su objeto.
- **Opción:** Ajustes → «Tu mascota» → interruptor «Llevar la mochila», solo desde Interno y apagado al inicio.
- **Al evolucionar a Interno:** en Resultados, «Ya no necesita la mochila. Si la extrañas, actívala en Ajustes.»
- **Partidas que ya están en Interno o más:** la mochila desaparece al actualizar.

## Opciones (Jorge eligió la A)

- **A. Quedan las burbujas:** la salud se sigue viendo por el color del cuerpo y por el O₂ o CO₂.
- **B. Se van también:** más limpio, pero la salud queda solo en el color.

## Límites

- No cambian precios, XP, monedas ni etapas. La partícula «Fe» del Modo Hierro está en la mochila: sin ella no sale (los
  gránulos del cuerpo sí).
- Se hace sobre el cuerpo actual; el rediseño (PR 28) no está aprobado.

## Plan (prueba primero, `tests/mochila.spec.js`)

- [x] `js/reglas.js`: `ETAPA_SIN_MOCHILA = 2`. `js/estado.js`: `S.mochila = false`. Fusión: basta la regla general (gana
  el dispositivo que la cambió; si la cambiaron los dos, el que sincroniza); con prueba.
- [x] `js/mascota.js`: `hemi({ mochila })`, por defecto según la etapa. `js/logica.js`: `hemiAhora` suma `S.mochila`.
- [x] `js/vistas/ajustes.js` y `js/vistas/banquear.js`: interruptor y aviso. El interruptor de «Modo intenso» se reutiliza
  (`.intenso` pasa a `.interruptor`).
- [x] Casos borde: partida vieja sin el campo, copia restaurada, peinado de imagen, objeto en la mano, mochila guardada
  en una partida que vuelve a Cachimbo.
- [x] SPEC y todas las pruebas.
