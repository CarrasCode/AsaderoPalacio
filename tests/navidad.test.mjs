import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CERRADOS_ANUALES } from '../src/data/cerrados.ts'
import { hasClosuresAhead, isChristmas } from '../src/js/navidad.js'

test('Christmas theme runs from 1 December to 6 January, every year, in Madrid time', () => {
  const cases = [
    ['2026-11-30T22:59:59Z', false], // 30 Nov 23:59 in Madrid
    ['2026-11-30T23:00:00Z', true], // 1 Dec 00:00
    ['2026-12-25T12:00:00Z', true],
    ['2027-01-01T12:00:00Z', true],
    ['2027-01-06T22:59:59Z', true], // 6 Jan 23:59
    ['2027-01-06T23:00:00Z', false], // 7 Jan 00:00
    ['2027-07-15T12:00:00Z', false],
    ['2031-12-01T12:00:00Z', true]
  ]
  for (const [iso, expected] of cases)
    assert.equal(isChristmas(new Date(iso)), expected, iso)
})

test('closing days are announced from 1 December to 1 January only', () => {
  const cases = [
    ['2026-11-30T22:59:59Z', false],
    ['2026-11-30T23:00:00Z', true],
    ['2026-12-31T12:00:00Z', true],
    ['2027-01-01T22:59:59Z', true], // 1 Jan 23:59 in Madrid
    ['2027-01-01T23:00:00Z', false], // 2 Jan 00:00
    ['2027-01-06T12:00:00Z', false]
  ]
  for (const [iso, expected] of cases) {
    assert.equal(hasClosuresAhead(new Date(iso)), expected, iso)
  }
})

test('the greeting announces exactly the yearly closed days, in both languages', () => {
  assert.deepEqual(CERRADOS_ANUALES, ['12-24', '12-25', '12-31', '01-01'])
  const text = (lang) =>
    JSON.parse(
      readFileSync(new URL(`../src/i18n/${lang}.json`, import.meta.url), 'utf8')
    ).XMAS__CLOSED
  assert.equal(
    text('es'),
    'Cerramos el 24, 25 y 31 de diciembre y el 1 de enero.'
  )
  assert.equal(
    text('en'),
    'We are closed on 24, 25 and 31 December and 1 January.'
  )
})
