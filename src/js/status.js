// Live opening status, computed in the browser with Spanish local time (Europe/Madrid),
// so a static build stays correct. Pure functions: pass a Date (defaults to now), the
// translated strings (i18n STATUS object) and, optionally, a holiday list for tests.
// Closed days (src/data/cerrados.ts: 24, 25, 31 Dec and 1 Jan every year, plus one-off
// dates) override both the weekly days and the holidays (S14). The hours synced from the
// Google Business Profile (src/data/horario-google.ts) replace the weekly rule and, for
// special dates, the holidays; they never open a closed day. Texts: src/js/horario.js.
import { FESTIVOS } from '../data/festivos.ts'
import { CERRADOS_ANUALES, CERRADOS_FECHAS } from '../data/cerrados.ts'
import { HORARIO_GOOGLE } from '../data/horario-google.ts'

export const CLOSED = { yearly: CERRADOS_ANUALES, dates: CERRADOS_FECHAS }

/** Asadero: Friday, Saturday, Sunday and holidays, 8:30–16:00 (minutes since midnight). */
export const SHOP = { days: [5, 6, 0], open: 8 * 60 + 30, close: 16 * 60 }
/** Churros y chocolate, without Google's breakfast hours: Saturday, Sunday and holidays, 8:30–12:00. */
export const CHURROS = { days: [6, 0], open: 8 * 60 + 30, close: 12 * 60 }

/** How far ahead to look for the next opening day (long holidays). */
const MAX_DAYS = 366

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

export const dayOfWeek = (ymd) => new Date(`${ymd}T00:00:00Z`).getUTCDay()

export function addDays(ymd, n) {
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

/** The hours of most days of a week, or null without any. */
function mostCommon(week) {
  const count = new Map()
  for (const hours of week ?? []) {
    if (!hours) continue
    const key = `${hours.open}-${hours.close}`
    count.set(key, { hours, days: (count.get(key)?.days ?? 0) + 1 })
  }
  return [...count.values()].sort((a, b) => b.days - a.days)[0]?.hours ?? null
}

/** Hours shared by most opening days (holidays use them): Google's when synced, SHOP otherwise. */
export const usualHours = (google = HORARIO_GOOGLE) =>
  mostCommon(google.weekly) ?? { open: SHOP.open, close: SHOP.close }

/**
 * Churros hours of a weekday, and of a holiday that has none: the breakfast hours of Google
 * when synced, CHURROS otherwise; only while the shop (`shop` hours) is open.
 */
export function churrosHours(dow, holiday, shop, google = HORARIO_GOOGLE) {
  const day = google.breakfast ? google.breakfast[dow] : CHURROS.days.includes(dow) ? CHURROS : null
  const hours = day ?? (holiday ? mostCommon(google.breakfast) ?? CHURROS : null)
  if (!hours || !shop) return null
  const open = Math.max(hours.open, shop.open)
  const close = Math.min(hours.close, shop.close)
  return open < close ? { open, close } : null
}

/** Shop hours of a date, { open, close }, or null when it does not open. */
function shopHours(ymd, holidays, closed, google) {
  if (google.temporarilyClosed || isClosedDay(ymd, closed)) return null
  if (ymd in google.special) return google.special[ymd]
  const dow = dayOfWeek(ymd)
  const usual = usualHours(google)
  const weekly = google.weekly ? google.weekly[dow] : SHOP.days.includes(dow) ? usual : null
  return weekly ?? (holidays.includes(ymd) ? usual : null)
}

/** Hours of a rule (SHOP or CHURROS) on a date; churros only while the shop is open. */
export function hoursOn(rule, ymd, holidays = FESTIVOS, closed = CLOSED, google = HORARIO_GOOGLE) {
  const shop = shopHours(ymd, holidays, closed, google)
  if (rule === SHOP || !shop) return shop
  return churrosHours(dayOfWeek(ymd), holidays.includes(ymd), shop, google)
}

/**
 * State of a rule at an instant:
 * { state: 'open' } | { state: 'later' } (opens today) |
 * { state: 'closed', today: 'closed' | undefined, next: { ymd, dow, inDays, holiday } }
 * (next opening day; today === 'closed' when today is a closed day).
 */
export function schedule(rule, date = new Date(), holidays = FESTIVOS, closed = CLOSED, google = HORARIO_GOOGLE) {
  const { ymd, min } = madridNow(date)
  const now = hoursOn(rule, ymd, holidays, closed, google)
  if (now) {
    if (min >= now.open && min < now.close) return { state: 'open' }
    if (min < now.open) return { state: 'later' }
  }
  const today = isClosedDay(ymd, closed) || google.special[ymd] === null ? 'closed' : undefined
  for (let i = 1; i <= MAX_DAYS; i++) {
    const d = addDays(ymd, i)
    if (hoursOn(rule, d, holidays, closed, google)) {
      const w = dayOfWeek(d)
      const week = rule === SHOP ? google.weekly : google.breakfast
      const usualDay = week ? week[w] !== null : rule.days.includes(w)
      return { state: 'closed', today, next: { ymd: d, dow: w, inDays: i, holiday: holidays.includes(d) && !usualDay } }
    }
  }
  return { state: 'closed', today, next: null }
}

export const hhmm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '')

function dayPhrase(next, t) {
  const [, month, dayOfMonth] = next.ymd.split('-').map(Number)
  const name = t.DAYS[next.dow]
  let day = fill(t.ON_DAY, { day: name })
  if (next.inDays === 1) day = t.TOMORROW
  // A week or more away the weekday alone would read as this week's.
  else if (next.inDays >= 7) day = fill(t.ON_DATE, { day: name, date: dayOfMonth, month: t.MONTHS[month - 1] })
  return next.holiday ? fill(t.HOLIDAY, { day }) : day
}

/** Rule state plus the hours to show: today's when it opens today, else the next day's. */
function current(rule, date, holidays, closed, google) {
  const s = schedule(rule, date, holidays, closed, google)
  const ymd = s.state === 'closed' ? s.next?.ymd : madridNow(date).ymd
  const hours = ymd && hoursOn(rule, ymd, holidays, closed, google)
  return { s, v: hours ? { open: hhmm(hours.open), close: hhmm(hours.close) } : {} }
}

/** Hero status: { state, label, text } with the shop hours. */
export function shopStatus(date, t, holidays, closed, google) {
  const { s, v } = current(SHOP, date, holidays, closed, google)
  if (s.state === 'open') return { state: s.state, label: t.OPEN_LABEL, text: fill(t.OPEN_TEXT, v) }
  if (s.state === 'later') return { state: s.state, label: t.LATER_LABEL, text: fill(t.LATER_TEXT, v) }
  if (!s.next) return { state: s.state, label: t.CLOSED_LABEL, text: t.CLOSED_TEMPORARILY_TEXT }
  const closedText = s.today === 'closed' ? t.CLOSED_TODAY_TEXT : t.CLOSED_TEXT
  return { state: s.state, label: t.CLOSED_LABEL, text: fill(closedText, { ...v, day: dayPhrase(s.next, t) }) }
}

/** Churros status, like the hero one: { state, label, text }; empty text when there is no next day. */
export function churrosStatus(date, t, holidays, closed, google) {
  const { s, v } = current(CHURROS, date, holidays, closed, google)
  if (s.state === 'open') return { state: s.state, label: t.CHURROS_TODAY_LABEL, text: fill(t.CHURROS_OPEN, v) }
  if (s.state === 'later') return { state: s.state, label: t.CHURROS_TODAY_LABEL, text: fill(t.CHURROS_LATER, v) }
  if (!s.next) return { state: s.state, label: '', text: '' }
  const text = fill(t.CHURROS_NEXT, { ...v, day: dayPhrase(s.next, t) })
  return { state: s.state, label: t.CHURROS_NEXT_LABEL, text: text[0].toUpperCase() + text.slice(1) }
}
