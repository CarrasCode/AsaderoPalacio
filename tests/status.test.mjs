import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shopStatus, churrosStatus, schedule, isClosedDay, SHOP } from '../src/js/status.js'
import { FESTIVOS } from '../src/data/festivos.ts'

const T = (l) => JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url))).STATUS
const es = T('es')
const en = T('en')
// Not the synced hours (src/data/horario-google.ts): they change on their own.
const GOOGLE = { temporarilyClosed: false, weekly: null, special: {} }
const s = (iso, t = es) => { const r = shopStatus(new Date(iso), t, undefined, undefined, GOOGLE); return `${r.label} · ${r.text}` }
const c = (iso, t = es) => {
  const { label, text } = churrosStatus(new Date(iso), t, undefined, undefined, GOOGLE)
  return `${label} · ${text}`
}

test('shop status: weekdays, opening hours and holidays', () => {
  assert.equal(s('2026-12-17T12:00:00+01:00'), 'Cerrado · Abrimos mañana a las 8:30')
  assert.equal(s('2026-12-18T07:00:00+01:00'), 'Hoy abrimos · A las 8:30')
  assert.equal(s('2026-12-18T08:29:00+01:00'), 'Hoy abrimos · A las 8:30')
  assert.equal(s('2026-12-18T08:30:00+01:00'), 'Abierto ahora · Hasta las 16:00')
  assert.equal(s('2026-12-18T16:00:00+01:00'), 'Cerrado · Abrimos mañana a las 8:30')
  assert.equal(s('2026-12-13T17:00:00+01:00'), 'Cerrado · Abrimos el viernes a las 8:30')
  assert.equal(s('2026-12-08T10:00:00+01:00'), 'Abierto ahora · Hasta las 16:00')
  assert.equal(s('2026-12-07T20:00:00+01:00'), 'Cerrado · Abrimos mañana (festivo) a las 8:30')
  assert.equal(s('2026-12-07T20:00:00+01:00', en), 'Closed · We open tomorrow (public holiday) at 8:30')
})

test('shop status uses the Madrid day regardless of process time zone', () => {
  assert.equal(s('2026-12-18T00:05:00+01:00'), 'Hoy abrimos · A las 8:30')
})

test('churros status: weekends and holidays, 8:30-12:00', () => {
  assert.equal(c('2026-12-19T08:29:00+01:00'), 'Hoy hay churros · Desde las 8:30')
  assert.equal(c('2026-12-19T10:00:00+01:00'), 'Hoy hay churros · Hasta las 12:00')
  assert.equal(c('2026-12-19T12:00:00+01:00'), 'Próximos churros · Mañana a las 8:30')
  assert.equal(c('2026-12-07T20:00:00+01:00'), 'Próximos churros · Mañana (festivo) a las 8:30')
  assert.equal(c('2026-12-17T12:00:00+01:00', en), 'Next churros · Saturday at 8:30')
})

// S14: closed every 24, 25 and 31 December and 1 January, even on Friday-Sunday or holidays.
test('shop status: closed on 24, 25, 31 December and 1 January', () => {
  assert.equal(s('2026-12-24T10:00:00+01:00'), 'Cerrado · Hoy cerramos · Abrimos el sábado a las 8:30')
  assert.equal(s('2026-12-25T10:00:00+01:00'), 'Cerrado · Hoy cerramos · Abrimos mañana a las 8:30')
  assert.equal(s('2026-12-25T07:00:00+01:00', en), 'Closed · Closed today · We open tomorrow at 8:30')
  assert.equal(s('2026-12-20T17:00:00+01:00'), 'Cerrado · Abrimos el sábado a las 8:30')
  assert.equal(s('2026-12-26T10:00:00+01:00'), 'Abierto ahora · Hasta las 16:00')
  assert.equal(s('2026-12-31T18:00:00+01:00'), 'Cerrado · Hoy cerramos · Abrimos el sábado a las 8:30')
  assert.equal(s('2027-01-01T09:00:00+01:00'), 'Cerrado · Hoy cerramos · Abrimos mañana a las 8:30')
  assert.equal(s('2027-12-24T10:00:00+01:00'), 'Cerrado · Hoy cerramos · Abrimos el domingo a las 8:30')
  assert.equal(s('2027-12-23T18:00:00+01:00'), 'Cerrado · Abrimos el domingo a las 8:30')
})

test('churros status: closed days are skipped', () => {
  assert.equal(c('2026-12-26T10:00:00+01:00'), 'Hoy hay churros · Hasta las 12:00')
  assert.equal(c('2026-12-25T10:00:00+01:00'), 'Próximos churros · Mañana a las 8:30')
  assert.equal(c('2026-12-20T17:00:00+01:00'), 'Próximos churros · El sábado a las 8:30')
  assert.equal(c('2026-12-24T10:00:00+01:00', en), 'Next churros · Saturday at 8:30')
  assert.equal(c('2026-12-31T18:00:00+01:00'), 'Próximos churros · El sábado a las 8:30')
})

test('one-off closed dates (YYYY-MM-DD) are closed too', () => {
  const closed = { yearly: ['12-24', '12-25', '12-31', '01-01'], dates: ['2026-12-18'] }
  assert.equal(isClosedDay('2026-12-18', closed), true)
  assert.equal(isClosedDay('2027-12-18', closed), false)
  assert.equal(isClosedDay('2030-12-31'), true)
  const r = schedule(SHOP, new Date('2026-12-18T10:00:00+01:00'), FESTIVOS, closed, GOOGLE)
  assert.deepEqual(r, { state: 'closed', today: 'closed', next: { ymd: '2026-12-19', dow: 6, inDays: 1, holiday: false } })
})
