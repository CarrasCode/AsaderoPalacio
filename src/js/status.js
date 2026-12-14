// Live opening status, computed in the browser with Spanish local time (Europe/Madrid),
// so a static build stays correct. Pure functions: pass a Date (defaults to now), the
// translated strings (i18n STATUS object) and, optionally, a holiday list for tests.
// Closed days (src/data/cerrados.ts: 24, 25, 31 Dec and 1 Jan every year, plus one-off
// dates) override both the weekly days and the holidays (S14).
import { FESTIVOS } from '../data/festivos.ts'
import { CERRADOS_ANUALES, CERRADOS_FECHAS } from '../data/cerrados.ts'

const CLOSED = { yearly: CERRADOS_ANUALES, dates: CERRADOS_FECHAS }

/** Asadero: Friday, Saturday, Sunday and holidays, 8:00–16:00 (minutes since midnight). */
export const SHOP = { days: [5, 6, 0], open: 8 * 60, close: 16 * 60 }
/** Churros y chocolate: Saturday, Sunday and holidays, 8:00–12:00. */
export const CHURROS = { days: [6, 0], open: 8 * 60, close: 12 * 60 }

let formatter
function madridFormatter() {
  formatter ??= new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  })
  return formatter
}

const dayOfWeek = (ymd) => new Date(`${ymd}T00:00:00Z`).getUTCDay()

function addDays(ymd, n) {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Date, weekday (0 = Sunday) and minutes since midnight in Madrid for an instant. */
export function madridNow(date = new Date()) {
  const p = {}
  for (const { type, value } of madridFormatter().formatToParts(date)) p[type] = value
  const ymd = `${p.year}-${p.month}-${p.day}`
  return { ymd, dow: dayOfWeek(ymd), min: (Number(p.hour) % 24) * 60 + Number(p.minute) }
}

export const isHoliday = (ymd, holidays = FESTIVOS) => holidays.includes(ymd)

/** True on a closed day ('MM-DD' every year or a one-off 'YYYY-MM-DD'). */
export const isClosedDay = (ymd, closed = CLOSED) =>
  closed.yearly.includes(ymd.slice(5)) || closed.dates.includes(ymd)

/**
 * State of a weekly rule at an instant:
 * { state: 'open' } | { state: 'later' } (opens today) |
 * { state: 'closed', today: 'closed' | undefined, next: { ymd, dow, inDays, holiday } }
 * (next opening day; today === 'closed' when today is a closed day).
 */
export function schedule(rule, date = new Date(), holidays = FESTIVOS, closed = CLOSED) {
  const { ymd, dow, min } = madridNow(date)
  const opensOn = (d, w) =>
    (rule.days.includes(w) || holidays.includes(d)) && !isClosedDay(d, closed)
  if (opensOn(ymd, dow)) {
    if (min >= rule.open && min < rule.close) return { state: 'open' }
    if (min < rule.open) return { state: 'later' }
  }
  const today = isClosedDay(ymd, closed) ? 'closed' : undefined
  for (let i = 1; i <= 14; i++) {
    const d = addDays(ymd, i)
    const w = dayOfWeek(d)
    if (opensOn(d, w)) {
      return { state: 'closed', today, next: { ymd: d, dow: w, inDays: i, holiday: !rule.days.includes(w) } }
    }
  }
  return { state: 'closed', today, next: null }
}

export const hhmm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '')

function dayPhrase(next, t) {
  const day = next.inDays === 1 ? t.TOMORROW : fill(t.ON_DAY, { day: t.DAYS[next.dow] })
  return next.holiday ? fill(t.HOLIDAY, { day }) : day
}

/** Hero status: { state, label, text } with the shop hours. */
export function shopStatus(date, t, holidays = FESTIVOS) {
  const s = schedule(SHOP, date, holidays)
  const v = { open: hhmm(SHOP.open), close: hhmm(SHOP.close) }
  if (s.state === 'open') return { state: s.state, label: t.OPEN_LABEL, text: fill(t.OPEN_TEXT, v) }
  if (s.state === 'later') return { state: s.state, label: t.LATER_LABEL, text: fill(t.LATER_TEXT, v) }
  if (!s.next) return { state: s.state, label: t.FALLBACK_LABEL, text: t.FALLBACK_TEXT }
  const closedText = s.today === 'closed' ? t.CLOSED_TODAY_TEXT : t.CLOSED_TEXT
  return { state: s.state, label: t.CLOSED_LABEL, text: fill(closedText, { ...v, day: dayPhrase(s.next, t) }) }
}

/** Churros line: { state, text }. */
export function churrosStatus(date, t, holidays = FESTIVOS) {
  const s = schedule(CHURROS, date, holidays)
  const v = { open: hhmm(CHURROS.open), close: hhmm(CHURROS.close) }
  if (s.state === 'open') return { state: s.state, text: fill(t.CHURROS_OPEN, v) }
  if (s.state === 'later') return { state: s.state, text: fill(t.CHURROS_LATER, v) }
  if (!s.next) return { state: s.state, text: '' }
  return { state: s.state, text: fill(t.CHURROS_NEXT, { ...v, day: dayPhrase(s.next, t) }) }
}
