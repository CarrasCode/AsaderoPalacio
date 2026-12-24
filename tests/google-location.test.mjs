import { test } from 'node:test'
import assert from 'node:assert/strict'
import { downloadLocation } from '../scripts/google-location.mjs'

const env = {
  GOOGLE_CLIENT_ID: 'id',
  GOOGLE_CLIENT_SECRET: 'top-secret',
  GOOGLE_REFRESH_TOKEN: 'refresh-secret',
  GOOGLE_LOCATION: 'locations/123'
}
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status })
/** Fake fetch: answers in order and records the calls. */
const fake = (...replies) => {
  const calls = []
  const fetch = async (url, options = {}) => {
    calls.push({ url: String(url), ...options })
    return replies.shift()
  }
  return { fetch, calls }
}

test('reads the location with a fresh access token and never writes to Google', async () => {
  const location = { name: 'locations/123', regularHours: { periods: [] } }
  const { fetch, calls } = fake(reply({ access_token: 'abc' }), reply(location))
  assert.deepEqual(await downloadLocation(env, fetch), location)
  assert.equal(calls.length, 2)
  assert.equal(calls[0].url, 'https://oauth2.googleapis.com/token')
  assert.deepEqual(Object.fromEntries(calls[0].body), {
    client_id: 'id',
    client_secret: 'top-secret',
    refresh_token: 'refresh-secret',
    grant_type: 'refresh_token'
  })
  const url = new URL(calls[1].url)
  assert.equal(url.origin + url.pathname, 'https://mybusinessbusinessinformation.googleapis.com/v1/locations/123')
  assert.equal(url.searchParams.get('readMask'), 'name,regularHours,specialHours,moreHours,openInfo')
  assert.equal(calls[1].method ?? 'GET', 'GET')
  assert.equal(calls[1].headers.authorization, 'Bearer abc')
})

test('errors say what to do and carry no secrets', async () => {
  const fails = async (e, re, ...replies) =>
    assert.rejects(downloadLocation(e, fake(...replies).fetch), (error) => {
      assert.match(error.message, re)
      assert.doesNotMatch(error.message, /secret/)
      return true
    })
  await fails({ ...env, GOOGLE_REFRESH_TOKEN: '' }, /Missing GOOGLE_REFRESH_TOKEN/)
  await fails({ ...env, GOOGLE_LOCATION: '../accounts' }, /GOOGLE_LOCATION must look like/)
  await fails(env, /invalid_grant.*google-auth\.mjs/, reply({ error: 'invalid_grant' }, 400))
  await fails(env, /403.*PERMISSION_DENIED/, reply({ access_token: 'abc' }), reply({ error: { status: 'PERMISSION_DENIED' } }, 403))
  // A cut or empty listing is an error, never an empty timetable.
  await fails(env, /JSON/, reply({ access_token: 'abc' }), new Response('{"name":', { status: 200 }))
  await fails(env, /502/, reply({ access_token: 'abc' }), new Response('<html>', { status: 502 }))
})
