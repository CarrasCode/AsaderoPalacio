import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { convert } from '../scripts/google-hours.mjs'
import { shopStatus, churrosStatus } from '../src/js/status.js'
import { FESTIVOS } from '../src/data/festivos.ts'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const sample = () => JSON.parse(read('./fixtures/google-location.json'))
const T = (l) => JSON.parse(read(`../src/i18n/${l}.json`)).STATUS
const es = T('es')
const en = T('en')
const NONE = { yearly: [], dates: [] }
const YEARLY = { yearly: ['12-24', '12-25', '12-31', '01-01'], dates: [] }
const s = (iso, google, { t = es, closed = YEARLY } = {}) => {
  const r = shopStatus(new Date(iso), t, FESTIVOS, closed, google)
  return `${r.label} · ${r.text}`
}
const c = (iso, google, { t = es, closed = YEARLY } = {}) => {
  const r = churrosStatus(new Date(iso), t, FESTIVOS, closed, google)
  return [r.label, r.text].filter(Boolean).join(' · ')
}
const h = (open, close) => ({ open: open * 60, close: close * 60 })

test('convert: weekly hours, special dates (sorted) and temporary closure', () => {
  const data = convert(sample())
  assert.deepEqual(data, {
    temporarilyClosed: false,
    weekly: [h(8, 16), null, null, null, null, h(8, 16), h(8, 16.5)],
    special: { '2027-01-15': null, '2027-01-16': null, '2027-01-19': h(9, 14) },
    breakfast: null
  })
  assert.deepEqual(Object.keys(data.special), ['2027-01-15', '2027-01-16', '2027-01-19'])
  assert.equal(convert({ ...sample(), openInfo: { status: 'CLOSED_TEMPORARILY' } }).temporarilyClosed, true)
  assert.deepEqual(convert({ ...sample(), specialHours: undefined }).special, {})
})

test('convert: the breakfast hours of Google are the churros hours', () => {
  const day = (openDay, open, close) => ({ openDay, openTime: { hours: open }, closeDay: openDay, closeTime: { hours: close } })
  const moreHours = [
    { hoursTypeId: 'KITCHEN', periods: [day('FRIDAY', 9, 15)] },
    { hoursTypeId: 'BREAKFAST', periods: [day('SUNDAY', 8, 12), day('SATURDAY', 9, 13)] }
  ]
  assert.deepEqual(convert({ ...sample(), moreHours }).breakfast, [h(8, 12), null, null, null, null, null, h(9, 13)])
  assert.equal(convert({ ...sample(), moreHours: moreHours.slice(0, 1) }).breakfast, null)
  assert.equal(convert({ ...sample(), moreHours: [{ hoursTypeId: 'BREAKFAST' }] }).breakfast, null)
  moreHours[1].periods.push(day('SUNDAY', 13, 14))
  assert.throws(() => convert({ ...sample(), moreHours }), /more than one period for SUNDAY/)
})

test('churros follow the breakfast hours of Google', () => {
  const week = [h(8, 13), null, null, null, null, null, h(9, 12)]
  const g = { temporarilyClosed: false, weekly: null, special: { '2027-01-16': null }, breakfast: week }
  assert.equal(c('2027-01-10T12:30:00+01:00', g), 'Hoy hay churros · Hasta las 13:00')
  assert.equal(c('2027-01-10T08:10:00+01:00', g), 'Hoy hay churros · Desde las 8:30') // never before the shop opens
  assert.equal(c('2027-01-10T14:00:00+01:00', g), 'Próximos churros · El domingo 17 de enero a las 8:30') // the 16th is closed
  assert.equal(c('2027-02-03T10:00:00+01:00', g), 'Hoy hay churros · Hasta las 13:00') // holiday on a Wednesday
  const friday = { ...g, breakfast: [null, null, null, null, null, h(9, 12), null] }
  assert.equal(c('2027-01-14T10:00:00+01:00', friday), 'Próximos churros · Mañana a las 9:00')
})

test('convert rejects data the site cannot show', () => {
  const bad = (edit, re) => { const l = sample(); edit(l); assert.throws(() => convert(l), re) }
  bad((l) => { delete l.regularHours }, /regular hours/)
  bad((l) => { l.regularHours.periods.push(l.regularHours.periods[0]) }, /more than one period/)
  bad((l) => { l.regularHours.periods[0].closeDay = 'SATURDAY' }, /overnight/)
  bad((l) => { l.regularHours.periods[0].closeTime = { hours: 7 } }, /invalid hours/)
  bad((l) => { l.specialHours.specialHourPeriods[2].endDate.day = 20 }, /overnight/)
  bad((l) => { delete l.specialHours.specialHourPeriods[2].closeTime }, /invalid hours/)
  bad((l) => { l.specialHours.specialHourPeriods[0].startDate.day = 32 }, /invalid date/)
})

test('CLI writes the data file, skips it when unchanged and keeps it on error', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hours-'))
  try {
    const out = join(dir, 'horario.ts')
    const run = (file) => {
      const r = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/google-hours.mjs', import.meta.url)), file, out], { encoding: 'utf8' })
      return [r.status, r.stdout, r.stderr]
    }
    const ok = fileURLToPath(new URL('./fixtures/google-location.json', import.meta.url))
    assert.deepEqual(run(ok), [0, 'Opening hours updated\n', ''])
    const written = readFileSync(out, 'utf8')
    assert.match(written, /"2027-01-15": null/)
    assert.deepEqual(run(ok), [0, 'Opening hours unchanged\n', ''])
    const bad = join(dir, 'bad.json')
    writeFileSync(bad, '{}')
    assert.deepEqual(run(bad), [1, '', 'Google sent no regular hours: opening hours not changed\n'])
    assert.equal(readFileSync(out, 'utf8'), written)
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('long holidays say closed and give the full reopening date', () => {
  const special = {}
  for (let d = 8; d <= 31; d++) special[`2027-01-${String(d).padStart(2, '0')}`] = null
  const g = { temporarilyClosed: false, weekly: null, special }
  assert.equal(s('2027-01-07T20:00:00+01:00', g), 'Cerrado · Abrimos el miércoles 3 de febrero (festivo) a las 8:30')
  assert.equal(s('2027-01-08T10:00:00+01:00', g), 'Cerrado · Hoy cerramos · Abrimos el miércoles 3 de febrero (festivo) a las 8:30')
  assert.equal(s('2027-01-08T10:00:00+01:00', g, { t: en }), 'Closed · Closed today · We open Wednesday 3 February (public holiday) at 8:30')
  assert.equal(c('2027-01-08T10:00:00+01:00', g), 'Próximos churros · El miércoles 3 de febrero (festivo) a las 8:30')
  // Seven days away the weekday alone is ambiguous; six days away it is not.
  assert.equal(s('2027-01-27T10:00:00+01:00', g), 'Cerrado · Hoy cerramos · Abrimos el miércoles 3 de febrero (festivo) a las 8:30')
  assert.equal(s('2027-01-28T10:00:00+01:00', g), 'Cerrado · Hoy cerramos · Abrimos el miércoles (festivo) a las 8:30')
})

test('the same works with the dates in cerrados.ts', () => {
  const dates = []
  for (let d = 1; d <= 28; d++) dates.push(`2027-02-${String(d).padStart(2, '0')}`)
  const closed = { yearly: [], dates }
  assert.equal(s('2027-02-05T10:00:00+01:00', { temporarilyClosed: false, weekly: null, special: {} }, { closed }), 'Cerrado · Hoy cerramos · Abrimos el lunes 1 de marzo (festivo) a las 8:30')
})

test('Google hours: weekly, special dates, holidays and closed days', () => {
  const g = convert(sample())
  assert.equal(s('2027-01-09T16:15:00+01:00', g), 'Abierto ahora · Hasta las 16:30')
  assert.equal(s('2027-01-15T10:00:00+01:00', g), 'Cerrado · Hoy cerramos · Abrimos el domingo a las 8:00')
  // An opening on a normal weekday uses its own hours and is not called a holiday.
  assert.equal(s('2027-01-18T10:00:00+01:00', g), 'Cerrado · Abrimos mañana a las 9:00')
  assert.equal(s('2027-01-19T08:30:00+01:00', g), 'Hoy abrimos · A las 9:00')
  assert.equal(s('2027-01-19T14:00:00+01:00', g), 'Cerrado · Abrimos el viernes a las 8:00')
  // Holidays in festivos.ts still open, unless Google closes that date.
  assert.equal(s('2027-02-03T10:00:00+01:00', g), 'Abierto ahora · Hasta las 16:00')
  assert.equal(s('2027-02-03T10:00:00+01:00', { ...g, special: { '2027-02-03': null } }), 'Cerrado · Hoy cerramos · Abrimos el viernes a las 8:00')
  // The days in cerrados.ts always stay closed.
  assert.equal(s('2027-12-24T10:00:00+01:00', { ...g, special: { '2027-12-24': h(8, 14) } }), 'Cerrado · Hoy cerramos · Abrimos el domingo a las 8:00')
})

test('churros follow the shop hours of the day', () => {
  const g = { temporarilyClosed: false, weekly: null, special: { '2027-01-16': null, '2027-01-17': h(10, 16), '2027-01-19': h(8, 16) } }
  assert.equal(c('2027-01-16T09:00:00+01:00', g), 'Próximos churros · Mañana a las 10:00')
  assert.equal(c('2027-01-17T09:00:00+01:00', g), 'Hoy hay churros · Desde las 10:00')
  assert.equal(c('2027-01-19T09:00:00+01:00', g), 'Próximos churros · El sábado a las 8:30')
  // Shop open only after churros time: no churros that day.
  assert.equal(c('2027-01-17T09:00:00+01:00', { ...g, special: { '2027-01-17': h(12, 16) } }), 'Próximos churros · El sábado a las 8:30')
})

test('temporarily closed on Google', () => {
  const g = { temporarilyClosed: true, weekly: null, special: {} }
  assert.equal(s('2027-01-09T10:00:00+01:00', g, { closed: NONE }), 'Cerrado · Temporalmente')
  assert.equal(s('2027-01-09T10:00:00+01:00', g, { t: en }), 'Closed · Temporarily')
  assert.equal(c('2027-01-09T10:00:00+01:00', g), '')
})

test('the repository keeps no Google data: only the neutral default', async () => {
  const source = read('../src/data/horario-google.ts')
  assert.match(source, /HORARIO_GOOGLE: HorarioGoogle = \{\s*"temporarilyClosed": false,\s*"weekly": null,\s*"special": \{\},\s*"breakfast": null\s*\}\s*$/)
})
