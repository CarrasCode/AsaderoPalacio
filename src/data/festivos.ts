/**
 * Festivos en los que Asadero Palacio abre (8:30–16:00) y hay churros (8:30–12:00),
 * aunque caigan de lunes a jueves. Incluye los nacionales, los de Andalucía (con los
 * que se trasladan a lunes cuando caen en domingo) y las dos fiestas locales de Dúrcal.
 *
 * Excepción: el 24, 25 y 31 de diciembre y el 1 de enero NO abrimos nunca, aunque sean
 * festivo o caigan en fin de semana. Esos días están en src/data/cerrados.ts y mandan
 * sobre esta lista (aquí pueden seguir apareciendo sin problema).
 *
 * CÓMO ACTUALIZARLO CADA AÑO
 * 1. Calendario de Andalucía del año siguiente: lo publica la Junta en el BOJA
 *    ("Decreto … por el que se determina el calendario de fiestas laborales de la
 *    Comunidad Autónoma de Andalucía para el año …"), normalmente en primavera.
 *    Fíjate en los festivos que caen en domingo y se trasladan al lunes.
 * 2. Fiestas locales de Dúrcal: salen en el BOJA en otoño ("Resolución … por la que se
 *    publica la relación de fiestas locales de la Comunidad Autónoma de Andalucía para
 *    el año …"); busca DÚRCAL en el anexo de la provincia de Granada.
 * 3. Añade cada fecha como texto 'AAAA-MM-DD', una por línea. El orden no importa y
 *    puedes borrar los años ya pasados.
 * 4. Vuelve a publicar la web. El aviso "Abierto ahora / Cerrado" se calcula en el
 *    navegador con la hora de España, así que no hace falta nada más.
 */
export const FESTIVOS: string[] = [
  // 2025 · Decreto 99/2024 (BOJA 100, 24/05/2024)
  //        https://www.juntadeandalucia.es/boja/2024/100/35
  '2025-01-01', // Año Nuevo (cerramos: ver cerrados.ts)
  '2025-01-06', // Epifanía del Señor
  '2025-02-28', // Día de Andalucía
  '2025-04-17', // Jueves Santo
  '2025-04-18', // Viernes Santo
  '2025-05-01', // Fiesta del Trabajo
  '2025-08-15', // Asunción de la Virgen
  '2025-10-13', // Fiesta Nacional de España (el 12 cayó en domingo; trasladada al lunes)
  '2025-11-01', // Todos los Santos
  '2025-12-06', // Día de la Constitución
  '2025-12-08', // Inmaculada Concepción
  '2025-12-25', // Navidad (cerramos: ver cerrados.ts)
  // 2025 · locales de Dúrcal · Resolución de 4/10/2024 (BOJA 198, 10/10/2024)
  //        https://www.juntadeandalucia.es/boja/2024/198/BOJA24-198-00021-51837-01_00308787.pdf
  '2025-02-03', // Fiesta local de Dúrcal
  '2025-08-29', // Fiesta local de Dúrcal (San Ramón)

  // 2026 · Decreto 101/2025 (BOJA 93, 19/05/2025)
  //        https://www.juntadeandalucia.es/boja/2025/93/1
  '2026-01-01', // Año Nuevo (cerramos: ver cerrados.ts)
  '2026-01-06', // Epifanía del Señor
  '2026-02-28', // Día de Andalucía
  '2026-04-02', // Jueves Santo
  '2026-04-03', // Viernes Santo
  '2026-05-01', // Fiesta del Trabajo
  '2026-08-15', // Asunción de la Virgen
  '2026-10-12', // Fiesta Nacional de España
  '2026-11-02', // Todos los Santos (el 1 cayó en domingo; trasladado al lunes)
  '2026-12-07', // Día de la Constitución (el 6 cayó en domingo; trasladado al lunes)
  '2026-12-08', // Inmaculada Concepción
  '2026-12-25', // Navidad (cerramos: ver cerrados.ts)
  // 2026 · locales de Dúrcal · Resolución de 6/10/2025 (BOJA 197, 14/10/2025)
  //        https://www.juntadeandalucia.es/boja/2025/197/28
  '2026-02-03', // Fiesta local de Dúrcal
  '2026-08-31', // Fiesta local de Dúrcal (San Ramón)

  // 2027 · Decreto 84/2026 (BOJA 84, 05/05/2026)
  //        https://www.juntadeandalucia.es/boja/2026/84/1
  '2027-01-01', // Año Nuevo (cerramos: ver cerrados.ts)
  '2027-01-06', // Epifanía del Señor
  '2027-03-01', // Día de Andalucía (el 28 de febrero cae en domingo; trasladado al lunes)
  '2027-03-25', // Jueves Santo
  '2027-03-26', // Viernes Santo
  '2027-05-01', // Fiesta del Trabajo
  '2027-08-16', // Asunción de la Virgen (el 15 cae en domingo; trasladada al lunes)
  '2027-10-12', // Fiesta Nacional de España
  '2027-11-01', // Todos los Santos
  '2027-12-06', // Día de la Constitución
  '2027-12-08', // Inmaculada Concepción
  '2027-12-25', // Navidad (cerramos: ver cerrados.ts)
  // 2027 · locales de Dúrcal · Resolución de 23/10/2026 (BOJA 210, 29/10/2026)
  //        https://www.juntadeandalucia.es/boja/2026/210/25.html
  '2027-02-03', // Fiesta local de Dúrcal
  '2027-08-31', // Fiesta local de Dúrcal (San Ramón)
]
