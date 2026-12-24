// Downloads the opening hours of the business listing (Business Information API v1) as JSON,
// ready for google-hours.mjs. Read-only: it only sends GET requests to the listing.
//
// Usage: node scripts/google-location.mjs <output.json>
// Needs GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN (see google-auth.mjs)
// and GOOGLE_LOCATION ("locations/<number>") in the environment.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FIELDS = 'name,regularHours,specialHours,moreHours,openInfo'
const TIMEOUT_MS = 30_000

export async function downloadLocation(env, fetch = globalThis.fetch) {
  for (const key of ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REFRESH_TOKEN', 'GOOGLE_LOCATION']) {
    if (!env[key]) throw new Error(`Missing ${key}`)
  }
  if (!/^locations\/\d+$/.test(env.GOOGLE_LOCATION)) throw new Error('GOOGLE_LOCATION must look like locations/123')

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token'
    })
  })
  const token = await tokenResponse.json().catch(() => ({}))
  if (!tokenResponse.ok || !token.access_token) {
    const hint = token.error === 'invalid_grant' ? ': permission revoked or expired, run scripts/google-auth.mjs again' : ''
    throw new Error(`Google refused the credentials (${tokenResponse.status} ${token.error ?? 'no token'})${hint}`)
  }

  const response = await fetch(
    `https://mybusinessbusinessinformation.googleapis.com/v1/${env.GOOGLE_LOCATION}?readMask=${FIELDS}`,
    { headers: { authorization: `Bearer ${token.access_token}` }, signal: AbortSignal.timeout(TIMEOUT_MS) }
  )
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}))
    throw new Error(`Google did not send the listing (${response.status} ${error?.status ?? ''})`)
  }
  return response.json()
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [output] = process.argv.slice(2)
  try {
    if (!output) throw new Error('Usage: node scripts/google-location.mjs <output.json>')
    writeFileSync(output, JSON.stringify(await downloadLocation(process.env)))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
