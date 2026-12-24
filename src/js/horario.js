// Opening hours texts built from the same data as the live status (src/js/status.js), so
// they follow the Google listing: the usual schedule (built with the page) and the notice of
// the next closure (computed in the browser, with the Madrid date). Pure functions.
import { FESTIVOS } from '../data/festivos.ts'
import { HORARIO_GOOGLE } from '../data/horario-google.ts'
import { CLOSED, SHOP, addDays, dayOfWeek, fill, hhmm, hoursOn, isClosedDay, madridNow, usualHours } from './status.js'

const WEEK = [1, 2, 3, 4, 5, 6, 0]
const HOLIDAY = 'holiday'

/** Hours of a rule on a usual weekday (0 = Sunday) or HOLIDAY; null when it does not open. */
function hoursOf(rule, day, google) {
  const week = google.weekly ?? Array.from({ length: 7 }, (_, d) => (SHOP.days.includes(d) ? SHOP : null))
  const shop = day === HOLIDAY ? usualHours(google) : week[day]
  if (rule === SHOP || !shop) return shop
  if (day !== HOLIDAY && !rule.days.includes(day)) return null
  const open = Math.max(rule.open, shop.open)
  const close = Math.min(rule.close, shop.close)
  return open < close ? { open, close } : null
}

/** 'Viernes a domingo y festivos': three or more days in a row become a range. */
function daysPhrase(days, t) {
  const runs = []
  for (const day of days.filter((d) => d !== HOLIDAY)) {
    const last = runs.at(-1)
    if (last && WEEK.indexOf(day) === WEEK.indexOf(last.at(-1)) + 1) last.push(day)
    else runs.push([day])
  }
  const parts = runs.flatMap((run) =>
    run.length > 2 ? fill(t.RANGE, { from: t.DAYS[run[0]], to: t.DAYS[run.at(-1)] }) : run.map((d) => t.DAYS_PLURAL[d])
  )
  if (days.includes(HOLIDAY)) parts.push(t.HOLIDAYS)
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(', ')}${t.AND}${parts.at(-1)}` : parts[0]
  return text[0].toUpperCase() + text.slice(1)
}

/** Usual schedule of a rule: one { days, open, close } per different hours. `t` is i18n SCHEDULE. */
export function scheduleLines(rule, t, google = HORARIO_GOOGLE) {
  const groups = new Map()
  for (const day of [...WEEK, HOLIDAY]) {
    const hours = hoursOf(rule, day, google)
    if (!hours) continue
    const key = `${hours.open}-${hours.close}`
    if (!groups.has(key)) groups.set(key, { days: [], open: hhmm(hours.open), close: hhmm(hours.close) })
    groups.get(key).days.push(day)
  }
  return [...groups.values()].map((g) => ({ ...g, days: daysPhrase(g.days, t) }))
}

/** The schedule in one line, with a template like '{days}, {open}–{close}'. */
export const scheduleText = (template, rule, t, google) =>
  scheduleLines(rule, t, google).map((line) => fill(template, line)).join(' · ')

/** How many days ahead a closure is announced. */
const NOTICE_DAYS = 14
const MAX_DAYS = 366
const ALWAYS = { yearly: [], dates: [] }

/**
 * Notice of the next closure, or null: closed dates of Google or CERRADOS_FECHAS that are
 * usually open. The yearly closures are left to the Christmas greeting. Days that never open
 * do not split a closure; on its last day the live status is enough.
 */
export function closureNotice(date, t, holidays = FESTIVOS, closed = CLOSED, google = HORARIO_GOOGLE) {
  if (google.temporarilyClosed) return null
  const today = madridNow(date).ymd
  const isOpen = (ymd) => hoursOn(SHOP, ymd, holidays, closed, google) !== null
  const usuallyOpen = (ymd) => hoursOn(SHOP, ymd, holidays, ALWAYS, { ...google, special: {} }) !== null
  const announced = (ymd) =>
    !isClosedDay(ymd, { ...closed, dates: [] }) && (closed.dates.includes(ymd) || google.special[ymd] === null)

  // A closure that began before today.
  let first = today
  for (let d = today, i = 0; i < MAX_DAYS && !isOpen(d); i++, d = addDays(d, -1)) if (announced(d)) first = d

  const limit = addDays(today, NOTICE_DAYS)
  for (let start = first; start <= limit; start = addDays(start, 1)) {
    if (!announced(start)) continue
    let end = start
    let matters = false
    let d = start
    for (let i = 0; i < MAX_DAYS && !isOpen(d); i++, d = addDays(d, 1)) {
      if (!announced(d)) continue
      end = d
      matters ||= usuallyOpen(d)
    }
    if (matters && end > today) return noticeText(start, end, today, t)
    start = d
  }
  return null
}

function noticeText(start, end, today, { NOTICE, STATUS }) {
  const parts = (ymd) => ({ date: Number(ymd.slice(8)), month: STATUS.MONTHS[Number(ymd.slice(5, 7)) - 1] })
  const from = parts(start)
  const to = parts(end)
  if (start <= today) return fill(NOTICE.UNTIL, to)
  if (start === end) return fill(NOTICE.ONE_DAY, { ...to, day: STATUS.DAYS[dayOfWeek(end)] })
  const sameMonth = start.slice(0, 7) === end.slice(0, 7)
  return fill(sameMonth ? NOTICE.SAME_MONTH : NOTICE.TWO_MONTHS, {
    from: from.date,
    fromMonth: from.month,
    to: to.date,
    toMonth: to.month
  })
}
