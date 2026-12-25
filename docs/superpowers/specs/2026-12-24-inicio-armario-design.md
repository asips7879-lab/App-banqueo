# Inicio vivo y Armario

**Pedido de Jorge (24 de diciembre de 2026).** Que Hemi se sienta una mascota viva y que la barra anime a seguir: la
barra grande arriba, Hemi abajo en el espacio vacío, que reaccione a cada clic y que con clic derecho vaya a un Armario.
Sus dibujos y los bocetos están en `docs/hemi/referencias/inicio-armario/`.

**Estado:** Jorge mandó las imágenes 1 a 6 («Vamos con las 6 primeras imágenes que me pediste, cuando acabes vamos con los
9 siguientes»). Primero va lo que usa esas seis: barra, Hemi abajo caminando, casillero, viaje y Armario. Con las otras
nueve van los fondos de etapa, las reacciones por parte y el enojo; hasta entonces el cuarto lleva un fondo provisional.

## Inicio

**Barra.** Sigue siendo la XP del nivel. Más gruesa y a todo el ancho de la portada, con degradado `#E4A303` → `#FFD41F` y
la punta más clara y brillante. «Banquear ahora» lleva el mismo degradado; los demás botones dorados no cambian. Cada
5 s se asoman 2 o 3 mini Hemis en sitios al azar, por arriba o por abajo, con caras distintas, el color de salud de hoy y
sin accesorios. No se tocan ni tapan texto.

**Hemi abajo.** Pasa de la portada a la tarjeta vacía, con todo lo de hoy (ánimo, accesorios, mirada que sigue al cursor,
nube de repaso atrasado) y el fondo de su etapa. Camina de lado a lado, se detiene y saluda. De perfil solo si todo lo
que lleva tiene dibujo de lado; si no, de frente y mirando hacia donde va. Dormido o agotado no camina. En celular la
tarjeta va justo debajo de la portada.

**Cada clic, una reacción** (`boceto-reacciones`), de cerca de 1 s, que empieza al instante aunque la anterior no haya
terminado. Hemi deja de caminar mientras tanto.

| Parte | Clics 1 a 8 | Si se pasan de 8 (`boceto-enojo`) |
|---|---|---|
| Mano que saluda | La quita y la mira | Aparta el dedo de un manotazo |
| Mano de la mochila | Suelta la correa y la sacude | Dice que no con el dedo |
| Cada ojo | Lo cierra y se lo tapa | Entrecierra los dos y mira fijo |
| Mejilla | Se sonroja y se aparta | Hace puchero y voltea la cara |
| Boca | Se la tapa, sorprendido | «¡Shh!» |
| Barriga | Carcajada | Se la cubre |
| Cabeza | Mira arriba y se la cubre | Le sale humo |
| Pie o pierna | Lo levanta y salta en el otro | Zapatea |
| Mochila o burbujas | La cuida, desconfiado | La abraza |
| Accesorio | Reacciona la parte donde lo lleva y se lo sujeta | Se lo acomoda, molesto |

Triste, cansado o agotado también reacciona y luego vuelve a su ánimo; dormido, se despierta de un susto y se vuelve a
dormir.

**Enojo.** Los clics se cuentan juntos, sin importar la parte; tras 10 s sin tocarlo, el conteo vuelve a cero. En el
noveno hace el gesto de esa parte y queda serio, de brazos cruzados y sin caminar, con la nube «Ya basta, ponte a banquear
mejor» (texto de Jorge). Si lo siguen tocando, repite el gesto y la nube; ya no juega.

- **Se le pasa banqueando:** con 1 a 4 preguntas respondidas desde que se enojó baja los brazos pero sigue serio; con 5
  vuelve a su ánimo y dice «¡Eso! Así me gusta.» una vez. Vale cualquier pregunta: práctica, simulacro, repaso o cuaderno.
- También se le pasa al cambiar el día.
- No toca salud, XP, monedas ni rachas. Se guarda solo en ese dispositivo (como el tema), fuera de la partida.
- Solo se ve en Inicio. Con repasos atrasados sigue indignado por eso aunque se le pase lo de los clics.

## Armario

**Cómo se entra:** clic derecho sobre Hemi, mantenerlo presionado en el celular (medio segundo; si el dedo se mueve, es
desplazamiento) o el botón de percha en la esquina del cuadro. El menú del navegador solo se anula sobre Hemi.

**Camino** (`boceto-teletransportacion`), unos 4 s; un toque lo salta:

1. Aparece el casillero, con el nombre de la mascota, en el lado con más espacio.
2. Se abre y Hemi camina hasta él.
3. Entra, voltea hacia el usuario, se despide y la puerta se cierra.
4. Tiembla, con luz y burbujas de O₂.
5. Destello: el casillero se adelgaza y desaparece.
6. Hemi viaja por un vaso sanguíneo.
7. El casillero aparece en el vestidor y se abre.
8. Hemi sale. Ya es la pantalla Armario.

Enojado también va, con su cara seria.

**Pantalla** (`#armario`, sin pestaña propia: queda marcada Inicio). El vestidor de fondo, con Hemi en grande sobre la
alfombra; el casillero se va cuando él llega ahí. Sus accesorios comprados o ganados van por zona (cabeza, ojos, cara…), en
computadora a la derecha y en celular debajo. Un toque se lo pone o se lo quita, con un giro rápido y brillos. Sin
accesorios, un enlace a la Tienda. La Tienda sigue vendiendo y conserva «Ponérselo». No hay campo nuevo en la partida.

## Imágenes de Jorge

Medidas y zonas libres en `guia-imagenes.webp`. Estilo común: caricatura 2D de colores alegres, luz suave, fondo un poco
desenfocado, sin personajes, letras ni marcas de agua.

| N.º | Imagen | Medida | Cómo |
|---|---|---|---|
| 1 | Vestidor para computadora | 1920 × 1080 | Pared menta, focos cálidos, barra con batas, ventana ovalada, repisas, banco y alfombra turquesa a la izquierda. Tercio derecho solo pared y piso: ahí va la lista de accesorios |
| 2 | Vestidor para celular | 1080 × 1350 | El mismo lugar, con la alfombra al centro |
| 3 | Casillero cerrado | PNG sin fondo, 1400 × 1700 | Ancho, para que quepa Hemi. Placa del nombre **vacía**: la escribe la app |
| 4 | Casillero a medio abrir | Igual | En el mismo sitio exacto del lienzo |
| 5 | Casillero abierto | Igual | Puerta hacia la **derecha** e interior vacío hasta el piso |
| 6 | Vaso sanguíneo por dentro | 1600 × 1600 | Túnel con luz al fondo, centro libre, glóbulos sin cara a los lados |
| 7 a 11 | Fondo de cada etapa | 1080 × 1350 | Piso libre en el tercio de abajo, nada importante en los bordes |
| 12 a 15 | Reacciones (opcionales) | Hemi de cuerpo entero, fondo blanco | Dedo que hunde la mejilla, se frota un ojo, se tapa la boca, salta agarrándose un pie |

- El vestidor va sin espejo (tendría que reflejar a Hemi), sin casillero y sin accesorios de la Tienda (parecerían
  comprados), y sin rojo ni vino detrás de Hemi.
- La puerta va a la derecha para que Hemi, que llega por la izquierda, no pase por delante de ella; si el casillero sale en
  el otro lado, la app lo voltea, y por eso no puede llevar letras.
- Barra, mini Hemis, caminata, las demás reacciones, enojo y destellos se hacen sin imágenes. Mientras no lleguen las otras,
  se usan los dibujos de los bocetos.

## Enfoques

1. **Mover las piezas del Hemi actual (elegido).** Funciona con todos los accesorios, colores y etapas, y ya camina con el
   porta-suero. Las láminas de Jorge se calcan, como en el rediseño.
2. Una imagen o video por reacción: trazo idéntico, pero no llevaría los accesorios puestos y pesaría mucho.

## Reglas

- **Menos movimiento** (`prefers-reduced-motion`): sin mini Hemis ni caminata; cada clic cambia la pose sin animarla y el
  Armario se abre directo.
- **Teclado y lector de pantalla:** la percha es un botón de 44 px; Hemi también se puede tocar con Enter (barriga) y sus
  frases se anuncian.
- Si el Inicio se vuelve a dibujar (reclamar una misión, datos de la nube), Hemi sigue donde estaba.
- Movimiento en `js/movimiento.js` (partituras); en el CSS, solo efectos. Números y frases en `js/reglas.js`.
- Muchas pruebas buscan a Hemi en la portada (`.hero`): se cambia el sitio, no lo que comprueban.
- Se actualizan SPEC (3.3, 3.10, 4) y la guía «?».

## Fuera de alcance

Sonidos, premios por jugar con Hemi y versiones de noche de los fondos.
