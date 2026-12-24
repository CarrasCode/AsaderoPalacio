// Turns a Google Business Profile location (Business Information API v1, fields
// regularHours, specialHours, moreHours and openInfo) into src/data/horario-google.ts, the data the
// live status uses. On any error the previous file is kept.
//
// Usage: node scripts/google-hours.mjs <location.json> [output file]
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
const OUTPUT = fileURLToPath(new URL('../src/data/horario-google.ts', import.meta.url))

/** Google omits zero values, so 00:00 arrives as {}. */
const minutes = (t) => (t ? (t.hours ?? 0) * 60 + (t.minutes ?? 0) : NaN)

function hours(period, where) {
  const open = minutes(period.openTime)
  const close = minutes(period.closeTime)
  if (!(open >= 0 && open < close && close <= 24 * 60)) throw new Error(`Google sent invalid hours for ${where}`)
  return { open, close }
}

function isoDate({ year, month, day } = {}) {
  const pad = (n, l) => String(n).padStart(l, '0')
  const ymd = `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
  const d = new Date(`${ymd}T00:00:00Z`)
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== ymd) throw new Error(`Google sent an invalid date (${ymd})`)
  return ymd
}

/** Google periods → 7 days from Sunday (null = no hours that day). */
function week(periods) {
  const days = Array(7).fill(null)
  for (const p of periods) {
    const day = DAYS.indexOf(p.openDay)
    if (day < 0) throw new Error(`Google sent an unknown day (${p.openDay})`)
    if (p.closeDay !== p.openDay) throw new Error(`Google sent overnight hours for ${p.openDay}`)
    if (days[day]) throw new Error(`Google sent more than one period for ${p.openDay}`)
    days[day] = hours(p, p.openDay)
  }
  return days
}

/** Google location → { temporarilyClosed, weekly, special: by date, breakfast: weekly or null }. */
export function convert(location) {
  const periods = location?.regularHours?.periods
  if (!periods?.length) throw new Error('Google sent no regular hours')

  const weekly = week(periods)
  const breakfast = location.moreHours?.find((m) => m.hoursTypeId === 'BREAKFAST')?.periods

  const special = new Map()
  for (const p of location.specialHours?.specialHourPeriods ?? []) {
    const ymd = isoDate(p.startDate)
    if (special.has(ymd)) throw new Error(`Google sent more than one period for ${ymd}`)
    if (!p.closed && p.endDate && isoDate(p.endDate) !== ymd) throw new Error(`Google sent overnight hours for ${ymd}`)
    special.set(ymd, p.closed ? null : hours(p, ymd))
  }

  return {
    temporarilyClosed: location.openInfo?.status === 'CLOSED_TEMPORARILY',
    weekly,
    special: Object.fromEntries([...special].sort(([a], [b]) => a.localeCompare(b))),
    breakfast: breakfast?.length ? week(breakfast) : null
  }
}

const render = (data) => `${HEADER}export const HORARIO_GOOGLE: HorarioGoogle = ${JSON.stringify(data, null, 2)}\n`

const HEADER = `/**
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

`

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output = OUTPUT] = process.argv.slice(2)
  try {
    if (!input) throw new Error('Usage: node scripts/google-hours.mjs <location.json> [output file]')
    const next = render(convert(JSON.parse(readFileSync(input, 'utf8'))))
    if (existsSync(output) && readFileSync(output, 'utf8') === next) {
      console.log('Opening hours unchanged')
    } else {
      writeFileSync(output, next)
      console.log('Opening hours updated')
    }
  } catch (error) {
    console.error(`${error.message}: opening hours not changed`)
    process.exitCode = 1
  }
}
