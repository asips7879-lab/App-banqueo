# Estetoscopio dorado: ilustración de Jorge

**Qué y por qué.** Otro accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/estetoscopio-dorado/`), del 25 de diciembre de 2026.

## Qué se ve

- **Todos los días:** cuelga de sien a sien con la campana al centro. Cada 6 s la campana da un doble latido y un brillo corre
  por el tubo hasta las olivas.
- **Al abrir la app** (si es uno de los dos últimos accesorios que se puso) **y en la tienda:** Hemi rodea la campana con la
  mano y se escucha tres latidos; con cada uno salen ondas, un corazón y la estela dorada.
- **Con algo en la mano izquierda** solo lo lleva colgado. **Con el porta-suero**, también de perfil.
- **Tienda:** desde Especialista por 1360 monedas (precio y textos de siempre).
- **Movimiento reducido:** colgado y quieto, sin estela ni ondas.

## Decisiones

- Dos piezas de la ilustración: el tubo y la campana grande, que late por detrás de él. El tubo se bajó y abrió un poco para
  no tapar ojos ni boca.
- Mano nueva, `aro` (`MANOS`, `js/mascota.js`): índice y pulgar rodean un disco. Sirve para lo que venga redondo.
- El perfil es el del estetoscopio de residente, en dorado (`ESTETO_PERFIL`).
- El latido es solo visual: los sonidos de los accesorios siguen para una fase posterior.

## Plan (prueba primero, `tests/estetoscopio-dorado.spec.js`)

- [x] Recorte (`docs/hemi/recorte/estetoscopio.py`), dibujo, mano y pose (`js/mascota.js`), gesto (`POSES_FLUIDAS.ausculta`,
  `js/movimiento.js`), latido y estela (`css/estilos.css`), SPEC, README y todas las pruebas.
