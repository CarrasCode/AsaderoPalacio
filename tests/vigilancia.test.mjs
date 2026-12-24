import { test } from 'node:test'
import assert from 'node:assert/strict'
import { changes, originProblem, publicProblem, sendTelegram, syncProblem, withRetries } from '../scripts/vigilancia.mjs'

const NOW = new Date('2027-01-10T12:00:00Z')
const page = { status: 200, body: '<title>Asadero Palacio</title>', validTo: 'Mar 1 00:00:00 2027 GMT' }

test('the server must answer the real page with a certificate that is not about to expire', () => {
  assert.equal(originProblem(page, NOW), null)
  assert.match(originProblem({ ...page, status: 502 }, NOW), /502/)
  assert.match(originProblem({ ...page, body: 'Welcome to nginx' }, NOW), /otra página/)
  assert.match(originProblem({ ...page, validTo: 'Jan 15 00:00:00 2027 GMT' }, NOW), /certificado caduca en 4 días/)
})

test('Cloudflare challenging the monitor is not an outage, a 5xx is', () => {
  assert.equal(publicProblem({ status: 200 }), null)
  assert.equal(publicProblem({ status: 403 }), null)
  assert.match(publicProblem({ status: 522 }), /522/)
})

test('the hours sync is reported after two failures in a row, not after one', () => {
  const runs = (...c) => c.map((conclusion) => ({ conclusion }))
  assert.equal(syncProblem(runs('success', 'failure', 'failure')), null)
  assert.equal(syncProblem(runs('failure', 'success')), null)
  assert.match(syncProblem(runs('failure', 'failure', 'success')), /horario/)
  assert.equal(syncProblem(runs('cancelled', 'failure')), null)
  assert.equal(syncProblem([]), null)
})

test('each problem is told once when it starts and once when it ends', () => {
  assert.deepEqual(changes([], { web: 'caída' }), ['🔴 caída'])
  assert.deepEqual(changes(['web'], { web: 'caída' }), [])
  assert.deepEqual(changes(['web'], {}), ['🟢 La web vuelve a funcionar.'])
  assert.deepEqual(changes(['web'], { horario: 'falla' }), ['🔴 falla', '🟢 La web vuelve a funcionar.'])
  assert.deepEqual(changes([], {}), [])
})

test('a single failed attempt is retried; a persistent one is an outage', async () => {
  const answers = [new Error('timeout'), page]
  const attempt = async () => {
    const a = answers.shift()
    if (a instanceof Error) throw a
    return a
  }
  assert.equal(await withRetries(attempt, (r) => originProblem(r, NOW), 0), null)
  let calls = 0
  const down = async () => { calls++; throw new Error('connect 203.0.113.7:443') }
  const problem = await withRetries(down, () => null, 0)
  assert.equal(calls, 3)
  assert.match(problem, /no responde/)
  assert.doesNotMatch(problem, /203\.0\.113\.7/)
})

test('Telegram errors carry no token', async () => {
  const env = { TELEGRAM_BOT_TOKEN: '123:secret', TELEGRAM_CHAT_ID: '42' }
  const calls = []
  await sendTelegram('hola', env, async (url, o) => { calls.push([url, JSON.parse(o.body)]); return new Response('{}') })
  assert.deepEqual(calls, [['https://api.telegram.org/bot123:secret/sendMessage', { chat_id: '42', text: 'hola' }]])
  for (const fetch of [async () => new Response('{}', { status: 401 }), async (url) => { throw new Error(url) }]) {
    await assert.rejects(sendTelegram('hola', env, fetch), (e) => !/secret/.test(e.message + (e.cause ?? '')))
  }
  await assert.rejects(sendTelegram('hola', {}, null), /Missing TELEGRAM_BOT_TOKEN/)
})
