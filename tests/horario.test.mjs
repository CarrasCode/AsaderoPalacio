import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { closureNotice, scheduleLines, scheduleText } from '../src/js/horario.js'
import { CHURROS, SHOP, shopStatus } from '../src/js/status.js'

const T = (l) => JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url)))
const es = T('es')
const en = T('en')
const h = (open, close) => ({ open: open * 60, close: close * 60 })
const google = (over = {}) => ({ temporarilyClosed: false, weekly: null, special: {}, ...over })
/** Weekly hours from Sunday to Saturday. */
const week = (days) => Array.from({ length: 7 }, (_, d) => days[d] ?? null)
const lines = (rule, g, t = es) => scheduleLines(rule, t.SCHEDULE, g).map((l) => `${l.days}, ${l.open}–${l.close}`)

test('usual hours: the same texts as before, in both languages', () => {
  assert.deepEqual(lines(SHOP, google()), ['Viernes a domingo y festivos, 8:30–16:00'])
  assert.deepEqual(lines(SHOP, google(), en), ['Friday to Sunday and public holidays, 8:30–16:00'])
  assert.deepEqual(lines(CHURROS, google()), ['Sábados, domingos y festivos, 8:30–12:00'])
  assert.deepEqual(lines(CHURROS, google(), en), ['Saturdays, Sundays and public holidays, 8:30–12:00'])
  assert.equal(scheduleText(es.VISITA.HOURS, SHOP, es.SCHEDULE, google()), 'Viernes a domingo y festivos, de 8:30 a 16:00')
  assert.equal(scheduleText(en.VISITA.HOURS, SHOP, en.SCHEDULE, google()), 'Friday to Sunday and public holidays, 8:30 to 16:00')
})

test('the texts follow the weekly hours of Google', () => {
  const later = google({ weekly: week({ 5: h(9, 15), 6: h(9, 15), 0: h(9, 15) }) })
  assert.deepEqual(lines(SHOP, later), ['Viernes a domingo y festivos, 9:00–15:00'])
  assert.deepEqual(lines(CHURROS, later), ['Sábados, domingos y festivos, 9:00–12:00'])

  const extraDay = google({ weekly: week({ 3: h(8.5, 16), 5: h(8.5, 16), 6: h(8.5, 16), 0: h(8.5, 16) }) })
  assert.deepEqual(lines(SHOP, extraDay), ['Miércoles, viernes a domingo y festivos, 8:30–16:00'])

  const saturdayLonger = google({ weekly: week({ 5: h(8.5, 16), 6: h(8.5, 17), 0: h(8.5, 16) }) })
  assert.deepEqual(lines(SHOP, saturdayLonger), ['Viernes, domingos y festivos, 8:30–16:00', 'Sábados, 8:30–17:00'])
  assert.equal(
    scheduleText(es.VISITA.HOURS, SHOP, es.SCHEDULE, saturdayLonger),
    'Viernes, domingos y festivos, de 8:30 a 16:00 · Sábados, de 8:30 a 17:00'
  )

  const noSunday = google({ weekly: week({ 5: h(8.5, 16), 6: h(8.5, 16) }) })
  assert.deepEqual(lines(CHURROS, noSunday), ['Sábados y festivos, 8:30–12:00'])
})

test('the churros text follows the breakfast hours of Google', () => {
  const both = google({ breakfast: week({ 6: h(8, 12), 0: h(8, 12) }) })
  assert.deepEqual(lines(CHURROS, both), ['Sábados, domingos y festivos, 8:30–12:00'])
  const different = google({ breakfast: week({ 6: h(9, 12), 0: h(9, 13) }) })
  assert.deepEqual(lines(CHURROS, different), ['Sábados, 9:00–12:00', 'Domingos y festivos, 9:00–13:00'])
  assert.deepEqual(lines(SHOP, both), ['Viernes a domingo y festivos, 8:30–16:00'])
})

test('holidays open with the usual hours of Google, not with fixed ones', () => {
  const g = google({ weekly: week({ 5: h(9, 15), 6: h(9, 15), 0: h(9, 15) }) })
  // 2027-02-03 is a Wednesday and a local holiday.
  const status = (iso) => shopStatus(new Date(iso), es.STATUS, undefined, undefined, g).text
  assert.equal(status('2027-02-03T08:45:00+01:00'), 'A las 9:00')
  assert.equal(status('2027-02-03T10:00:00+01:00'), 'Hasta las 15:00')
})

const NONE = { yearly: ['12-24', '12-25', '12-31', '01-01'], dates: [] }
const closedDays = (...days) => Object.fromEntries(days.map((d) => [d, null]))
const notice = (day, special, { t = es, closed = NONE, over = {} } = {}) =>
  closureNotice(new Date(`${day}T10:00:00+01:00`), t, undefined, closed, google({ special, ...over }))

test('closure notice: two weeks ahead, then until the last closed day', () => {
  // Fridays to Sundays; the days between are always closed.
  const holidays = closedDays('2027-01-15', '2027-01-16', '2027-01-17', '2027-01-22', '2027-01-23', '2027-01-24')
  assert.equal(notice('2026-12-31', holidays), null)
  assert.equal(notice('2027-01-01', holidays), 'Cerramos del 15 al 24 de enero')
  assert.equal(notice('2027-01-14', holidays, { t: en }), 'We are closed from 15 to 24 January')
  assert.equal(notice('2027-01-15', holidays), 'Cerrado hasta el 24 de enero incluido')
  assert.equal(notice('2027-01-20', holidays, { t: en }), 'Closed until 24 January inclusive')
  assert.equal(notice('2027-01-24', holidays), null) // last day: the status already says it
  assert.equal(notice('2027-01-25', holidays), null)
})

test('closure notice: one day, two months and one-off dates of cerrados.ts', () => {
  assert.equal(notice('2027-01-13', closedDays('2027-01-16')), 'Cerramos el sábado 16 de enero')
  assert.equal(notice('2027-01-13', closedDays('2027-01-16'), { t: en }), 'We are closed on Saturday 16 January')
  const months = closedDays('2027-01-30', '2027-01-31', '2027-02-03', '2027-02-05')
  assert.equal(notice('2027-01-25', months), 'Cerramos del 30 de enero al 5 de febrero')
  assert.equal(notice('2027-01-25', months, { t: en }), 'We are closed from 30 January to 5 February')
  assert.equal(notice('2027-01-13', {}, { closed: { yearly: [], dates: ['2027-01-16'] } }), 'Cerramos el sábado 16 de enero')
})

test('closure notice: an open day in between splits it, and the next one shows', () => {
  const split = closedDays('2027-01-15', '2027-01-17')
  assert.equal(notice('2027-01-14', split), 'Cerramos el viernes 15 de enero')
  assert.equal(notice('2027-01-15', split), 'Cerramos el domingo 17 de enero')
})

test('no closure notice for days that never open, yearly closures or a temporary closure', () => {
  assert.equal(notice('2027-01-13', closedDays('2027-01-18')), null) // a Monday
  assert.equal(notice('2026-12-23', closedDays('2026-12-25', '2027-01-01')), null) // the greeting says it
  assert.equal(notice('2027-01-13', closedDays('2027-01-16'), { over: { temporarilyClosed: true } }), null)
  assert.equal(notice('2027-01-13', {}), null)
})
