/**
 * Días en los que Asadero Palacio NO abre (ni hay churros).
 *
 * CERRADOS_ANUALES se repite todos los años: no hay que tocarlo al cambiar de año.
 * Estos días mandan sobre todo lo demás: aunque caigan en viernes, sábado o domingo,
 * o aunque estén en la lista de festivos (src/data/festivos.ts), ese día cerramos.
 * El aviso de la web dice "Cerrado · Hoy cerramos" y salta estos días al calcular
 * cuándo volvemos a abrir.
 *
 * Formato: 'MM-DD' (mes-día), por ejemplo '12-24' es el 24 de diciembre.
 */
export const CERRADOS_ANUALES: string[] = [
  '12-24', // Nochebuena
  '12-25', // Navidad
  '12-31', // Nochevieja
  '01-01' // Año Nuevo
]

/**
 * CIERRES PUNTUALES (solo una vez, de un año concreto), por ejemplo vacaciones u obras.
 * Añade cada fecha como texto 'AAAA-MM-DD' (por ejemplo '2027-08-16'), una por línea,
 * y vuelve a publicar la web (npm run build). Puedes borrar las fechas ya pasadas.
 * Normalmente está vacía.
 */
export const CERRADOS_FECHAS: string[] = []
