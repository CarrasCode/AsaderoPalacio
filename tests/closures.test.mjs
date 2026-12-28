import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { closures } from '../scripts/closures.mjs'

const sample = () => JSON.parse(readFileSync(new URL('./fixtures/google-location.json', import.meta.url), 'utf8'))
const now = new Date('2026-12-28T10:20:00Z')

test('lists open weekdays from Monday and special days by date', () => {
  const location = sample()
  location.regularHours.periods = ['SUNDAY', 'FRIDAY', 'SATURDAY'].map((day) => ({ openDay: day, closeDay: day, openTime: { hours: 8 }, closeTime: { hours: 16 } }))
  assert.deepEqual(closures(location, now), {
    schema_version: 1,
    read_at: '2026-12-28T10:20:00.000Z',
    temporarily_closed: false,
    open_weekdays: [5, 6, 7],
    open: ['2027-01-19'],
    closed: ['2027-01-15', '2027-01-16']
  })
})

test('works without special days and tells a temporary closure', () => {
  const location = sample()
  delete location.specialHours
  location.openInfo = { status: 'CLOSED_TEMPORARILY' }
  const r = closures(location, now)
  assert.deepEqual([r.open, r.closed, r.temporarily_closed], [[], [], true])
})
