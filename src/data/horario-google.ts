/**
 * Horario de la ficha de Google. ARCHIVO GENERADO por scripts/google-hours.mjs: no lo
 * edites a mano, los cambios se pierden en la siguiente sincronización.
 *
 * - weekly: horario de cada día, de domingo a sábado, en minutos desde medianoche
 *   (null = cerrado). Si weekly entero es null, se usa el horario de src/js/status.js.
 * - special: días especiales por fecha (null = cerrado). Mandan sobre weekly y sobre
 *   festivos.ts, pero nunca abren un día de cerrados.ts.
 */
export type Horas = { open: number; close: number } | null
export type HorarioGoogle = {
  temporarilyClosed: boolean
  weekly: Horas[] | null
  special: Record<string, Horas>
}

export const HORARIO_GOOGLE: HorarioGoogle = {
  "temporarilyClosed": false,
  "weekly": null,
  "special": {}
}
