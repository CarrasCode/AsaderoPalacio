// One-time Google sign-in for the opening hours sync. Prints a Google link, waits for the
// owner to accept and saves the refresh token outside the repository. Run it again only if
// the permission is revoked. Never prints secrets.
//
// Usage: node scripts/google-auth.mjs
// Reads  ~/.config/asadero/google-oauth.json (desktop OAuth client from Google Cloud)
// Writes ~/.config/asadero/google-token.json
import { createHash, randomBytes } from 'node:crypto'
import { chmodSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { join } from 'node:path'

const DIR = join(homedir(), '.config', 'asadero')
const SCOPE = 'https://www.googleapis.com/auth/business.manage'
const WAIT_MS = 25 * 60 * 1000

const { client_id, client_secret } = JSON.parse(readFileSync(join(DIR, 'google-oauth.json'), 'utf8')).installed
const verifier = randomBytes(32).toString('base64url')
const state = randomBytes(16).toString('base64url')

const server = createServer()
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const redirect_uri = `http://127.0.0.1:${server.address().port}`

console.log(
  `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id,
    redirect_uri,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent select_account',
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256'
  })}`
)

try {
  const code = await new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('nobody accepted in time')), WAIT_MS).unref()
    server.on('request', (req, res) => {
      const params = new URL(req.url, redirect_uri).searchParams
      // Ignore anything that is not the answer to this sign-in (favicon, other pages).
      if (params.get('state') !== state) return res.writeHead(404).end()
      const ok = params.has('code')
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', connection: 'close' })
      res.end(ok ? 'Permiso recibido. Ya puedes cerrar esta pestaña.' : 'No se ha dado el permiso.')
      if (ok) resolve(params.get('code'))
      else reject(new Error(`Google answered "${params.get('error')}"`))
    })
  })

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id,
      client_secret,
      code,
      code_verifier: verifier,
      redirect_uri,
      grant_type: 'authorization_code'
    })
  })
  const token = await res.json()
  if (!res.ok) throw new Error(`Google refused the sign-in (${token.error})`)
  if (!token.refresh_token) throw new Error('Google sent no refresh token')
  if (!token.scope?.split(' ').includes(SCOPE)) throw new Error('the business permission was not granted')

  const file = join(DIR, 'google-token.json')
  writeFileSync(file, JSON.stringify({ refresh_token: token.refresh_token }), { mode: 0o600 })
  chmodSync(file, 0o600)
  console.log(`Permission saved in ${file}`)
} catch (error) {
  console.error(`Sign-in failed: ${error.message}`)
  process.exitCode = 1
} finally {
  server.close()
}
