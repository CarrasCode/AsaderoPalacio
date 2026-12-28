// Writes the days the listing says are open or closed for the sales dashboard (AsaderoDashboard),
// which reads this file and never talks to Google. The format is a contract with that repository:
// change schema_version if it changes.
//
// Usage: node scripts/closures.mjs <location.json> <output.json>
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { convert } from './google-hours.mjs'

/** Google location → { open_weekdays: 1 Monday … 7 Sunday, open and closed: special dates }. */
export function closures(location, now = new Date()) {
  const { temporarilyClosed, weekly, special } = convert(location)
  const dates = Object.entries(special)
  return {
    schema_version: 1,
    read_at: now.toISOString(),
    temporarily_closed: temporarilyClosed,
    open_weekdays: weekly.flatMap((hours, day) => (hours ? [day || 7] : [])).sort(),
    open: dates.flatMap(([date, hours]) => (hours ? [date] : [])),
    closed: dates.flatMap(([date, hours]) => (hours ? [] : [date]))
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output] = process.argv.slice(2)
  try {
    if (!input || !output) throw new Error('Usage: node scripts/closures.mjs <location.json> <output.json>')
    const next = JSON.stringify(closures(JSON.parse(readFileSync(input, 'utf8'))))
    mkdirSync(dirname(output), { recursive: true, mode: 0o755 })
    // The dashboard may read at any moment: it always finds a whole file.
    writeFileSync(`${output}.new`, `${next}\n`, { mode: 0o644 })
    renameSync(`${output}.new`, output)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
