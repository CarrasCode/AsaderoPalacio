import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { automationProblems, certificateProblem, changes, countFailures, originProblem, publicProblem, readState, sendTelegram, siteProblems, withRetries } from '../scripts/vigilancia.mjs'

const NOW = new Date('2027-01-10T12:00:00Z')
const page = { status: 200, body: '<title>Asadero Palacio</title>', validTo: 'Mar 1 00:00:00 2027 GMT' }

test('the server must answer the real page with a certificate that is not about to expire', () => {
  assert.equal(originProblem(page), null)
  assert.equal(certificateProblem(page, NOW), null)
  assert.match(originProblem({ ...page, status: 502 }), /502/)
  assert.match(originProblem({ ...page, body: 'Welcome to nginx' }), /otra página/)
  assert.match(certificateProblem({ ...page, validTo: 'Jan 15 00:00:00 2027 GMT' }, NOW), /certificado caduca en 4 días/)
})

test('Cloudflare challenging the monitor is not an outage, a 5xx is', () => {
  assert.equal(publicProblem({ status: 200 }), null)
  assert.equal(publicProblem({ status: 403 }), null)
  assert.match(publicProblem({ status: 522 }), /522/)
})

test('sync and publication are told after three failed passes in a row, until a good one', () => {
  let count = {}
  const pass = (horario, publicar) => {
    count = countFailures(count, { horario, publicar })
    return Object.keys(automationProblems(count))
  }
  assert.deepEqual(pass('fallo', 'ok'), [])
  assert.deepEqual(pass('fallo', 'ok'), [])
  assert.deepEqual(pass('ok', 'fallo'), []) // the hours start again
  assert.deepEqual(pass('fallo', 'fallo'), [])
  assert.deepEqual(pass('fallo', 'fallo'), ['publicar'])
  assert.deepEqual(pass('fallo', 'fallo'), ['horario', 'publicar'])
  assert.deepEqual(pass('ok', 'fallo'), ['publicar'])
  assert.deepEqual(pass('ok', 'ok'), [])
  assert.deepEqual(changes(['horario', 'publicar'], {}).length, 2)
})

test('a missing or broken state file does not stop the checks', () => {
  const dir = mkdtempSync(join(tmpdir(), 'state-'))
  const file = join(dir, 'state.json')
  const empty = { told: [], failures: {} }
  try {
    assert.deepEqual(readState(file), empty)
    for (const broken of ['', '{"told":["we', '[]', 'null']) {
      writeFileSync(file, broken)
      assert.deepEqual(readState(file), empty)
    }
    writeFileSync(file, '{"told":["web"],"failures":{"horario":2}}')
    assert.deepEqual(readState(file), { told: ['web'], failures: { horario: 2 } })
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('each problem is told once when it starts and once when it ends', () => {
  assert.deepEqual(changes([], { web: 'caída' }), ['🔴 caída'])
  assert.deepEqual(changes(['web'], { web: 'caída' }), [])
  assert.deepEqual(changes(['web'], {}), ['🟢 La web vuelve a funcionar.'])
  assert.deepEqual(changes(['web'], { horario: 'falla' }), ['🔴 falla', '🟢 La web vuelve a funcionar.'])
  assert.deepEqual(changes([], {}), [])
})

test('a certificate warning never hides a later outage', async () => {
  const expiring = { ...page, validTo: 'Jan 15 00:00:00 2027 GMT' }
  const check = (origin, status, before) =>
    siteProblems({ origin: async () => origin ?? Promise.reject(new Error('down')), public: async () => ({ status }) }, before, NOW, 0)
  const warning = await check(expiring, 403, [])
  assert.deepEqual(Object.keys(warning), ['certificado'])
  for (const [origin, status] of [[{ ...expiring, status: 502 }, 502], [expiring, 522], [null, 526]]) {
    const now = await check(origin, status, ['certificado'])
    assert.deepEqual(Object.keys(now).sort(), ['certificado', 'web'])
    assert.equal(changes(['certificado'], now).length, 1)
  }
  assert.deepEqual(changes(['certificado'], await check(page, 200, ['certificado'])), ['🟢 El certificado ya está renovado.'])
})

test('a single failed attempt is retried; a persistent one is an outage', async () => {
  const answers = [new Error('timeout'), page]
  const attempt = async () => {
    const a = answers.shift()
    if (a instanceof Error) throw a
    return a
  }
  assert.equal(await withRetries(attempt, originProblem, 0), null)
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
