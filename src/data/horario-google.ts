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
  "weekly": [
    {
      "open": 510,
      "close": 960
    },
    null,
    null,
    null,
    null,
    {
      "open": 510,
      "close": 960
    },
    {
      "open": 510,
      "close": 960
    }
  ],
  "special": {
    "2026-10-12": {
      "open": 480,
      "close": 960
    },
    "2026-11-01": {
      "open": 510,
      "close": 960
    },
    "2026-11-02": {
      "open": 510,
      "close": 1020
    },
    "2026-12-06": {
      "open": 510,
      "close": 960
    },
    "2026-12-07": {
      "open": 480,
      "close": 960
    },
    "2026-12-08": {
      "open": 510,
      "close": 1020
    },
    "2026-12-25": null,
    "2026-12-26": {
      "open": 510,
      "close": 960
    },
    "2027-01-01": null,
    "2027-01-06": {
      "open": 480,
      "close": 960
    }
  }
}
