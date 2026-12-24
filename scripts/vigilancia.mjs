// Watches the published site and its automation, and tells Telegram when a problem starts and
// when it ends. Run by scripts/web.sh, which passes the result of the hours sync (HORARIO)
// and of the publication (PUBLICAR): "ok" or "fallo".
//
// The page and its certificate are read straight from the web server (DEPLOY_HOST); the
// public address, behind Cloudflare, has to answer without a 5xx error.
//
// Usage: node scripts/vigilancia.mjs <state.json>   (or --test: only sends a test message)
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { request } from 'node:https'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DOMAIN = 'asaderopalacio.es'
const ATTEMPTS = 3
const PAUSE_MS = 20_000
const TIMEOUT_MS = 20_000
const CERTIFICATE_DAYS = 10
/** Failed passes in a row before telling a problem of the automation. */
const PASSES = 3
const AUTOMATION = {
  horario: 'El horario de Google no se sincroniza. La web conserva el último horario.',
  publicar: 'Los últimos cambios no se han podido publicar. La web sigue con la versión anterior.'
}
const RECOVERED = {
  web: 'La web vuelve a funcionar.',
  certificado: 'El certificado ya está renovado.',
  horario: 'El horario de Google vuelve a sincronizarse.',
  publicar: 'Los cambios ya están publicados.'
}

export function originProblem({ status, body }) {
  if (status !== 200) return `La web falla: el servidor responde con el error ${status}.`
  if (!body.includes('Asadero Palacio')) return 'La web falla: el servidor muestra otra página.'
  return null
}

export function certificateProblem({ validTo }, now = new Date()) {
  const days = Math.floor((new Date(validTo) - now) / 86_400_000)
  return days < CERTIFICATE_DAYS ? `El certificado caduca en ${days} días y no se ha renovado.` : null
}

export const publicProblem = ({ status }) =>
  status >= 500 ? `La web no se ve: Cloudflare responde con el error ${status}.` : null

/** Failed passes in a row by key, from the counts before and the results of this pass. */
export const countFailures = (before, results) =>
  Object.fromEntries(Object.keys(AUTOMATION).map((k) => [k, results[k] === 'fallo' ? (before[k] ?? 0) + 1 : 0]))

export const automationProblems = (failures) =>
  Object.fromEntries(Object.entries(AUTOMATION).filter(([k]) => failures[k] >= PASSES))

/** Messages to send: problems that were not in `before` (keys) and the ones that ended. */
export const changes = (before, now) => [
  ...Object.keys(now).filter((k) => !before.includes(k)).map((k) => `🔴 ${now[k]}`),
  ...before.filter((k) => !(k in now)).map((k) => `🟢 ${RECOVERED[k]}`)
]

/** Problem still there after every attempt, or null. Never includes the error (server address). */
export async function withRetries(attempt, problemOf, pause = PAUSE_MS) {
  let problem
  for (let i = 0; i < ATTEMPTS; i++) {
    if (i) await new Promise((done) => setTimeout(done, pause))
    try {
      problem = problemOf(await attempt())
    } catch {
      problem = 'La web no responde.'
    }
    if (!problem) return null
  }
  return problem
}

/** Problems of the site by key. An outage and a certificate warning are told separately. */
export async function siteProblems(read, before, now = new Date(), pause = PAUSE_MS) {
  let page
  const readPage = async () => (page = await read.origin())
  const web = (await withRetries(readPage, originProblem, pause)) ?? (await withRetries(read.public, publicProblem, pause))
  const certificado = page
    ? certificateProblem(page, now)
    : before.includes('certificado') && 'El certificado no se ha podido comprobar.' // unknown: not renewed
  return { ...(web && { web }), ...(certificado && { certificado }) }
}

export async function sendTelegram(text, env, fetch = globalThis.fetch) {
  for (const key of ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID']) if (!env[key]) throw new Error(`Missing ${key}`)
  // The address carries the token: never pass on the original error.
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text })
  }).catch(() => null)
  if (!response?.ok) throw new Error(`Telegram did not accept the message (${response?.status ?? 'no answer'})`)
}

/** The home page as the web server sends it, checking its certificate for the domain. */
const readOrigin = (host) =>
  new Promise((done, fail) => {
    const req = request(
      { host, servername: DOMAIN, headers: { host: DOMAIN }, path: '/', agent: false, signal: AbortSignal.timeout(TIMEOUT_MS) },
      (res) => {
        const validTo = res.socket.getPeerCertificate().valid_to
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => (body += chunk))
        res.on('end', () => done({ status: res.statusCode, body, validTo }))
        res.on('error', fail)
      }
    )
    req.on('error', fail)
    req.end()
  })

const readPublic = () => fetch(`https://${DOMAIN}/`, { signal: AbortSignal.timeout(TIMEOUT_MS) })

/** Saved state; a missing or broken file (power cut) counts as no problems told. */
export function readState(file) {
  try {
    const { told, failures } = JSON.parse(readFileSync(file, 'utf8'))
    if (Array.isArray(told) && failures) return { told, failures }
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('The saved state was not readable: starting again')
  }
  return { told: [], failures: {} }
}

function saveState(file, state) {
  writeFileSync(`${file}.new`, JSON.stringify(state))
  renameSync(`${file}.new`, file)
}

async function main([stateFile], env) {
  if (stateFile === '--test') return sendTelegram('✅ Prueba: la vigilancia de asaderopalacio.es puede avisarte.', env)
  if (!stateFile) throw new Error('Usage: node scripts/vigilancia.mjs <state.json>')
  if (!env.DEPLOY_HOST) throw new Error('Missing DEPLOY_HOST')
  const { told, failures } = readState(stateFile)
  const count = countFailures(failures, { horario: env.HORARIO, publicar: env.PUBLICAR })
  const site = await siteProblems({ origin: () => readOrigin(env.DEPLOY_HOST), public: readPublic }, told)
  const now = { ...site, ...automationProblems(count) }
  const messages = changes(told, now)
  if (messages.length) await sendTelegram(`${messages.join('\n')}\nhttps://${DOMAIN}`, env)
  // Saved only after Telegram accepted it: otherwise the next pass tells it.
  saveState(stateFile, { told: Object.keys(now), failures: count })
  console.log(Object.values(now).join('\n') || 'Everything works')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main(process.argv.slice(2), process.env)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
