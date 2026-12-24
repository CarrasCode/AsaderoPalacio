// Watches the published site and the Google hours sync, and tells Telegram when a problem
// starts and when it ends. Run by .github/workflows/vigilancia.yml.
//
// Cloudflare challenges GitHub's servers (403), so the page is read straight from the web
// server (DEPLOY_HOST) and the public address only has to answer without a 5xx error.
//
// Usage: node scripts/vigilancia.mjs <state.json>   (or --test: only sends a test message)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { request } from 'node:https'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DOMAIN = 'asaderopalacio.es'
const ATTEMPTS = 3
const PAUSE_MS = 20_000
const TIMEOUT_MS = 20_000
const CERTIFICATE_DAYS = 10
// GitHub disables the scheduled tasks of a public repository after 60 days without activity.
const INACTIVITY_DAYS = 60
const INACTIVITY_WARNING = 10
const RECOVERED = {
  web: 'La web vuelve a funcionar.',
  certificado: 'El certificado ya está renovado.',
  horario: 'El horario de Google vuelve a sincronizarse.',
  actividad: 'El repositorio vuelve a tener actividad.'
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

/**
 * `runs`: finished runs of the sync, newest first; null when GitHub did not answer. It takes
 * two failed runs to tell the problem and a good one to end it.
 */
export function syncProblem(runs, told = false) {
  const failed = (runs ?? []).slice(0, 2).map((r) => r.conclusion !== 'success')
  const problem = told ? failed[0] !== false : failed.length > 1 && failed.every(Boolean)
  return problem ? 'El horario de Google no se sincroniza (dos fallos seguidos). La web conserva el último horario.' : null
}

/** `lastCommit`: date of the newest commit, or null when GitHub did not answer. */
export function activityProblem(lastCommit, now = new Date(), told = false) {
  if (!lastCommit) return told ? 'GitHub parará pronto las tareas automáticas.' : null
  const left = INACTIVITY_DAYS - Math.floor((now - new Date(lastCommit)) / 86_400_000)
  if (left > INACTIVITY_WARNING) return null
  const when = left > 0 ? `en ${left} ${left === 1 ? 'día' : 'días'}` : 'en cualquier momento'
  return `GitHub parará ${when} la sincronización del horario y esta vigilancia, por falta de actividad en el repositorio. Hace falta publicar algún cambio.`
}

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

/** Answer of the GitHub API about this repository, or null (with a log line) when it fails. */
async function readGitHub(path, { GITHUB_REPOSITORY, GITHUB_TOKEN }) {
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${path}`, {
      headers: { authorization: `Bearer ${GITHUB_TOKEN}` },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    if (!response.ok) throw new Error(`status ${response.status}`)
    return await response.json()
  } catch (error) {
    console.error(`GitHub did not answer ${path} (${error.message})`)
    return null
  }
}

async function main([stateFile], env) {
  if (stateFile === '--test') return sendTelegram('✅ Prueba: la vigilancia de asaderopalacio.es puede avisarte.', env)
  if (!stateFile) throw new Error('Usage: node scripts/vigilancia.mjs <state.json>')
  if (!env.DEPLOY_HOST) throw new Error('Missing DEPLOY_HOST')
  const before = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : []
  const site = await siteProblems({ origin: () => readOrigin(env.DEPLOY_HOST), public: readPublic }, before)
  const runs = await readGitHub('actions/workflows/horario.yml/runs?status=completed&per_page=2', env)
  const horario = syncProblem(runs?.workflow_runs ?? null, before.includes('horario'))
  const commits = await readGitHub('commits?sha=main&per_page=1', env)
  const actividad = activityProblem(commits?.[0]?.commit.committer.date, new Date(), before.includes('actividad'))
  const now = { ...site, ...(horario && { horario }), ...(actividad && { actividad }) }
  const messages = changes(before, now)
  if (messages.length) await sendTelegram(`${messages.join('\n')}\nhttps://${DOMAIN}`, env)
  // Saved only after Telegram accepted it: otherwise the next run tries again.
  writeFileSync(stateFile, JSON.stringify(Object.keys(now)))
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
