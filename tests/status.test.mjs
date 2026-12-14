import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shopStatus, churrosStatus } from '../src/js/status.js'

const T = (l) => JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url))).STATUS
const es = T('es')
const en = T('en')
const s = (iso, t = es) => { const r = shopStatus(new Date(iso), t); return `${r.label} · ${r.text}` }
const c = (iso, t = es) => churrosStatus(new Date(iso), t).text

test('shop status: weekdays, opening hours and holidays', () => {
  assert.equal(s('2026-12-17T12:00:00+01:00'), 'Cerrado · Abrimos mañana a las 8:00')
  assert.equal(s('2026-12-18T07:00:00+01:00'), 'Hoy abrimos · A las 8:00')
  assert.equal(s('2026-12-18T08:00:00+01:00'), 'Abierto ahora · Hasta las 16:00')
  assert.equal(s('2026-12-18T16:00:00+01:00'), 'Cerrado · Abrimos mañana a las 8:00')
  assert.equal(s('2026-12-20T17:00:00+01:00'), 'Cerrado · Abrimos el viernes a las 8:00')
  assert.equal(s('2026-12-08T10:00:00+01:00'), 'Abierto ahora · Hasta las 16:00')
  assert.equal(s('2026-12-07T20:00:00+01:00'), 'Cerrado · Abrimos mañana (festivo) a las 8:00')
  assert.equal(s('2026-12-07T20:00:00+01:00', en), 'Closed · We open tomorrow (public holiday) at 8:00')
})

test('shop status uses the Madrid day regardless of process time zone', () => {
  assert.equal(s('2026-12-18T00:05:00+01:00'), 'Hoy abrimos · A las 8:00')
})

test('churros status: weekends and holidays, 8:00-12:00', () => {
  assert.equal(c('2026-12-19T10:00:00+01:00'), 'Hoy hay churros hasta las 12:00')
  assert.equal(c('2026-12-19T12:00:00+01:00'), 'Próximos churros: mañana a las 8:00')
  assert.equal(c('2026-12-20T17:00:00+01:00'), 'Próximos churros: el viernes (festivo) a las 8:00')
  assert.equal(c('2026-12-17T12:00:00+01:00', en), 'Next churros: Saturday at 8:00')
})
