# Bigote de morsa sabia: ilustración de Jorge

**Qué y por qué.** Vigésimo quinto accesorio que sale del taller, con las ilustraciones de Jorge
(`docs/hemi/referencias/bigote-morsa/`), del 24 de diciembre de 2026. Boceto aprobado: «Hacer el bigote así».

## Qué se ve

- **Todos los días:** el bigote caído, del tamaño de la guía; se mece cuando Hemi se mueve o salta.
- **El suspiro** (3,2 s): toma aire, cierra los ojos, sopla una nubecita y el bigote se levanta temblando y vuelve a caer.
  Cada 12 a 16 s, según el ánimo. No detiene nada.
- **Tienda:** desde Residente por 468 monedas (precio y textos de siempre); suspira cada 5 s.
- **Movimiento reducido:** quieto y caído.

## Decisiones

- El suspiro se mete en la partitura del ánimo (`conSuspiro`): en la pausa de «sonriente» y al final de las demás; las cortas
  dan dos vueltas antes. Así no corta el saludo ni el salto.
- No suspira al celebrar, enojado, dormido o indignado, ni con otro gesto o con un accesorio que trae su propia escena.
- La mitad derecha es el reflejo de la izquierda: las dos se mueven igual y pesa la mitad.
- La boca se recorta por arriba: al reír se le escapaba un diente por encima del bigote.
- Los lentes van por encima; lo del cuello, por debajo (sus cintas cruzaban las puntas).

## Plan (prueba primero, `tests/morsa.spec.js`)

- [x] Recorte (`docs/hemi/recorte/morsa.py`), dibujo y pose (`js/mascota.js`), suspiro (`js/movimiento.js`), SPEC, README y
  todas las pruebas.
