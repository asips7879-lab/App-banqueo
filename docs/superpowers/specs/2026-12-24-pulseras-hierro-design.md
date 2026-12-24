# Pulseras de hierro (premio de Policitemia vera)

**Para qué:** el premio de las 25 000 preguntas. Jorge mandó tres ilustraciones (`docs/hemi/referencias/pulseras-hierro/`) y pidió hierro dorado con plata, que brillen y que Hemi haga un gesto «como si hubiera adquirido un poder», sin parecer egoísta ni malo.

## Qué hace

- **Dos pulseras**, una en cada muñeca, sobre el puño del guante blanco (los guantes se quedan: son parte del Hemi vigente, aunque en las láminas nuevas no salen). La bola «Fe» queda siempre derecha y sin espejo, como en las láminas.
- **Brillo suave** alrededor de cada una, siempre. Ni el brillo ni el gesto cambian el color de Hemi (indica su salud).
- **Gesto de poder (5 s):** las pulseras se encienden y Hemi se mira las muñecas, sorprendido; cierra los puños y se agacha mientras el brillo crece; se estira con los puños en alto y sale una onda dorada y plateada con moléculas de hierro; termina con un puño en la cintura y el otro en el pecho, ojos abiertos y sonrisa cálida (lámina 3).
- **Dónde:** en la tienda, sin parar; en Inicio, una vez al abrir la app, si está de buen ánimo y con las dos manos libres. Si lleva también el sombrero de chalán, va el gesto de las pulseras. Con «reducir movimiento», quieto en la pose final.
- **Espacio propio, «Muñecas»:** se llevan junto con cualquier objeto en la mano. Pasarela del hospital sigue pidiendo los mismos 7 espacios.

## Cómo

- `docs/hemi/recorte/pulseras.py` → `img/accesorios/pulsera.webp`, `pulsera-fe.webp`, `molecula-hierro.webp`.
- `js/mascota.js`: capa `muneca`, dibujada en cada brazo dentro de `.hemi-mano` (así `js/movimiento.js` la lleva con la mano), brazos `poder`, `POSE_TIENDA.pulserasHierro`, `poseInicio`.
- `js/movimiento.js`: partitura `hierro`; las pulseras no cuentan como objeto en la mano ni se esconden al cambiar de guante; «Fe» gira al revés que la mano.
- `css/estilos.css`: solo brillo, onda y moléculas. Reutiliza `--saludo` y `--veces` del sombrero de chalán.

## Alternativas descartadas

- Espacio «Mano»: no se podrían llevar con el café o la linterna.
- La pulsera entera de la ilustración: en la muñeca mediría un tercio del cuerpo; se usan sus piezas más juntas, como en las láminas 2 y 3.
