/**
 * Horario de la ficha de Google. Lo rellena scripts/google-hours.mjs al publicar la web.
 * En el repositorio se queda vacío: no lo edites ni guardes aquí datos de Google (sus
 * normas solo permiten conservarlos temporalmente).
 *
 * - weekly: horario de cada día, de domingo a sábado, en minutos desde medianoche
 *   (null = cerrado). Si weekly entero es null, se usa el horario de src/js/status.js.
 * - special: días especiales por fecha (null = cerrado). Mandan sobre weekly y sobre
 *   festivos.ts, pero nunca abren un día de cerrados.ts.
 * - breakfast: horario de «Desayuno» de la ficha, que es el de los churros (null = el de
 *   src/js/status.js).
 */
export type Horas = { open: number; close: number } | null
export type HorarioGoogle = {
  temporarilyClosed: boolean
  weekly: Horas[] | null
  special: Record<string, Horas>
  breakfast?: Horas[] | null
}

export const HORARIO_GOOGLE: HorarioGoogle = {
  "temporarilyClosed": false,
  "weekly": null,
  "special": {},
  "breakfast": null
}
