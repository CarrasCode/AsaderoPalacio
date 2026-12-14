/**
 * Festivos en los que Asadero Palacio abre (8:00–16:00) y hay churros (8:00–12:00),
 * aunque caigan de lunes a jueves.
 *
 * CÓMO ACTUALIZARLO CADA AÑO
 * 1. Busca el calendario de fiestas laborales de Andalucía del año siguiente
 *    (lo publica la Junta en el BOJA, normalmente en otoño) y las dos fiestas
 *    locales de Dúrcal (las aprueba el Ayuntamiento).
 * 2. Añade cada fecha como texto 'AAAA-MM-DD' (por ejemplo '2027-01-06'),
 *    una por línea, dentro de la lista de abajo. El orden no importa.
 * 3. Puedes borrar los años ya pasados.
 * 4. Vuelve a publicar la web (npm run build). El aviso "Abierto ahora / Cerrado"
 *    se calcula en el navegador con la hora de España, así que no hace falta nada más.
 *
 * Los festivos que caen en viernes, sábado o domingo no cambian nada (ya abrimos),
 * pero se pueden dejar en la lista sin problema.
 */
export const FESTIVOS: string[] = [
  // 2025 · nacionales y de Andalucía
  '2025-01-01', // Año Nuevo
  '2025-01-06', // Epifanía del Señor
  '2025-02-28', // Día de Andalucía
  '2025-04-17', // Jueves Santo
  '2025-04-18', // Viernes Santo
  '2025-05-01', // Fiesta del Trabajo
  '2025-08-15', // Asunción de la Virgen
  // TODO (propietario): confirmar si en 2025 el 12 de octubre (domingo) se trasladó al lunes 13.
  '2025-11-01', // Todos los Santos
  '2025-12-06', // Día de la Constitución
  '2025-12-08', // Inmaculada Concepción
  '2025-12-25', // Navidad

  // 2026 · nacionales y de Andalucía
  '2026-01-01', // Año Nuevo
  '2026-01-06', // Epifanía del Señor
  '2026-02-28', // Día de Andalucía
  '2026-04-02', // Jueves Santo
  '2026-04-03', // Viernes Santo
  '2026-05-01', // Fiesta del Trabajo
  '2026-08-15', // Asunción de la Virgen
  '2026-10-12', // Fiesta Nacional de España
  // TODO (propietario): 1 de noviembre y 6 de diciembre caen en domingo; confirmar en el BOJA
  // si se trasladaron al lunes 2 de noviembre y al lunes 7 de diciembre y, si es así, añadirlos.
  '2026-12-08', // Inmaculada Concepción
  '2026-12-25', // Navidad

  // 2027 · fechas fijas nacionales y de Andalucía
  // TODO (propietario): revisar con el calendario oficial de 2027 cuando se publique
  // (28 de febrero y 15 de agosto caen en domingo y podrían trasladarse al lunes).
  '2027-01-01', // Año Nuevo
  '2027-01-06', // Epifanía del Señor
  '2027-03-25', // Jueves Santo
  '2027-03-26', // Viernes Santo
  '2027-05-01', // Fiesta del Trabajo
  '2027-10-12', // Fiesta Nacional de España
  '2027-11-01', // Todos los Santos
  '2027-12-06', // Día de la Constitución
  '2027-12-08', // Inmaculada Concepción
  '2027-12-25', // Navidad

  // TODO (propietario): añadir las dos fiestas locales de Dúrcal de cada año.
]
