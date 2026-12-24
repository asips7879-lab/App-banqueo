# Los 17 logros normales: diseño (fase A)

**Fecha:** 24 de diciembre de 2026. **Fuente:** el [encargo](2026-12-10-logros-legendarios-encargo.md) (secciones 1 y 2) y
su [diseño](2026-12-10-logros-legendarios-design.md) (secciones 3 y 5). Donde difieran, manda este documento.

**Por qué.** Entre los primeros logros y los de 5 a 10 meses hay poco por ganar. Estos 17 premian constancia, dominio y
variedad durante todo el camino.

## Decidido por Jorge (24 de diciembre)

- «Policitemia vera» (25 000 preguntas) da 400 monedas y las **Pulseras de hierro**: dos pulseras de joyería, una en cada
  muñeca, adornadas con moléculas de hierro. La medalla de platino se queda en «Banco de sangre».
- Jorge manda las ilustraciones del bisturí dorado, el diploma enrollado y las pulseras. Mientras tanto salen «Todavía en el
  taller»; quien gane el logro ya los tiene y se destapan solos cuando llegue el dibujo.
- «Simulacro de fuego» cuenta solo con 70 s por pregunta o menos, como la misión de simulacro.
- Investigador va en 5 rangos (25, 55, 85, 115 y 145) y en una sola tarjeta. Secretos y legendarios quedan para después.

## Decisiones de Claude (se pueden corregir)

- Las pulseras ocupan el espacio «Mano»: no se combinan con el bisturí ni con el café.
- «Examen de 20+» aquí es práctica o simulacro; el repaso y el cuaderno no cuentan.
- Los logros de un momento (RCE, Mano de cirujano, Simulacro de fuego, Hemostasia) quedan anotados en `S.marcas`.
- Se guarda menos que en el diseño de diciembre: `mejorRachaSeguro` sobra (los logros se revisan tras cada respuesta) y
  `mejorSim100`, `mejorStreak` y `maletinSemana` son de las fases siguientes.
- «Hemograma normal»: la barra cuenta las especialidades con 50+ respondidas y 60 % o más, sobre 4 o sobre todas las que
  tengan 50+ si son más.
- «Interconsulta» y «Rotación completa» no se pueden ganar hasta que el banco tenga alguna especialidad con 20 preguntas
  reales; la tarjeta lo dice.
- Si se ganan más de 3 logros de golpe (una partida vieja al actualizar), sale un solo aviso con todos.

## Enfoques

- **Elegido:** entradas en `LOG`, contadores en `S` con su regla en `FUSIONES`. Es lo que la app ya usa.
- **Descartado:** calcular todo del historial (`S.bancos`) sin contadores: no guarda la confianza ni lo dominado, y el
  estudiante puede borrar bancos.
- **Descartado:** un sistema de logros aparte: más código sin ganancia.
