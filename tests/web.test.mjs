import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

/** Repository copy with fake Google, build and server; `run` makes one pass of web.sh. */
function site(t) {
  const dir = mkdtempSync(join(tmpdir(), 'web-'))
  t.after(() => rmSync(dir, { recursive: true }))
  const repo = join(dir, 'repo')
  const bin = join(dir, 'bin')
  const state = join(dir, 'state')
  for (const d of ['scripts', 'src/data']) mkdirSync(join(repo, d), { recursive: true })
  mkdirSync(bin)
  for (const f of ['scripts/web.sh', 'scripts/google-hours.mjs', 'scripts/closures.mjs', 'src/data/horario-google.ts']) cpSync(join(root, f), join(repo, f))
  const neutral = readFileSync(join(repo, 'src/data/horario-google.ts'))
  // Google answers with the file in GOOGLE; the monitor notes what it was told.
  writeFileSync(join(repo, 'scripts/google-location.mjs'), "import { copyFileSync } from 'node:fs'\ncopyFileSync(process.env.GOOGLE, process.argv[2])\n")
  writeFileSync(join(repo, 'scripts/vigilancia.mjs'), "console.log(`told ${process.env.HORARIO} ${process.env.PUBLICAR}`)\n")
  const command = (name, body) => {
    writeFileSync(join(bin, name), `#!/bin/bash\n${body}\n`)
    chmodSync(join(bin, name), 0o755)
  }
  command('pnpm', `env > ${dir}/build-env; ` + '[ "$1" = install ] && exit 0; [ -z "$BUILD_FAILS" ] || exit 1; mkdir -p dist/_astro; echo a > dist/_astro/a.css; cp src/data/horario-google.ts dist/index.html')
  command('ssh', `[ -z "$SERVER_FAILS" ] || exit 255; rm -rf ${dir}/server; mkdir ${dir}/server; tar -xv -C ${dir}/server > ${dir}/order; echo "$@" > ${dir}/ssh-args; [ -z "$ANSWER_LOST" ] || exit 255`)
  command('curl', `echo "$@" > ${dir}/curl-args; cat > ${dir}/curl-input`)
  const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args])
  git('init', '-q')
  const commit = () => { git('add', 'scripts', 'src'); git('commit', '-q', '--allow-empty', '-m', 'x') }
  commit()

  const location = JSON.parse(readFileSync(join(root, 'tests/fixtures/google-location.json'), 'utf8'))
  const google = join(dir, 'google.json')
  const say = (value) => writeFileSync(google, JSON.stringify(value))
  say(location)
  const run = (env = {}) => {
    // Every job starts from a clean checkout.
    writeFileSync(join(repo, 'src/data/horario-google.ts'), neutral)
    rmSync(join(repo, 'dist'), { recursive: true, force: true })
    const r = spawnSync('bash', [join(repo, 'scripts/web.sh')], {
      encoding: 'utf8',
      env: { PATH: `${bin}:${process.env.PATH}`, STATE: state, GOOGLE: google, DEPLOY_HOST: 'h', DEPLOY_PORT: '1', DEPLOY_USER: 'u', DEPLOY_KEY: 'secret-key', DEPLOY_KNOWN_HOSTS: 'k', ...env }
    })
    return { status: r.status, out: r.stdout, all: r.stdout + r.stderr }
  }
  const server = () => readFileSync(join(dir, 'server/index.html'), 'utf8')
  return { dir, state, location, say, commit, run, server }
}

test('publishes the Google hours once, and again when they or the code change', (t) => {
  const s = site(t)
  const first = s.run()
  assert.equal(first.status, 0)
  assert.match(first.out, /Site published\ntold ok ok/)
  assert.match(s.server(), /"2027-01-15": null/)
  assert.match(s.run().out, /Nothing to publish/)

  s.location.specialHours.specialHourPeriods[1].startDate.day = 22
  s.say(s.location)
  assert.match(s.run().out, /Site published/)
  assert.match(s.server(), /"2027-01-22": null/)

  s.commit()
  assert.match(s.run().out, /Site published/)
  assert.match(s.run().out, /Nothing to publish/)
  assert.match(s.run({ PUBLISH: 'true' }).out, /Site published/)
})

test('without Google the published hours stay, also when the code changes', (t) => {
  const s = site(t)
  s.run()
  const failed = s.run({ GOOGLE: '/missing' })
  assert.equal(failed.status, 1)
  assert.match(failed.out, /Nothing to publish\ntold fallo ok/)
  s.commit()
  assert.match(s.run({ GOOGLE: '/missing' }).out, /Site published\ntold fallo ok/)
  assert.match(s.server(), /"2027-01-15": null/)
  s.say({})
  assert.match(s.run().out, /Nothing to publish\ntold fallo ok/)
  s.say(s.location)
  assert.match(s.run().out, /Nothing to publish\ntold ok ok/)
})

test('a failed build or upload is told and tried again', (t) => {
  const s = site(t)
  for (const fail of ['BUILD_FAILS', 'SERVER_FAILS']) {
    const r = s.run({ [fail]: '1' })
    assert.equal(r.status, 1)
    assert.match(r.out, /told ok fallo/)
  }
  assert.match(s.run().out, /Site published/)
})

test('a failed publication is never forgotten', (t) => {
  const s = site(t)
  s.run()
  // By hand, without changes.
  assert.match(s.run({ PUBLISH: 'true', SERVER_FAILS: '1' }).out, /told ok fallo/)
  assert.match(s.run().out, /Site published/)

  // The new hours arrived although ssh failed, and then Google went back to the old ones.
  const old = structuredClone(s.location)
  s.location.specialHours.specialHourPeriods[1].startDate.day = 22
  s.say(s.location)
  s.run({ ANSWER_LOST: '1' })
  assert.match(s.server(), /"2027-01-22": null/)
  s.say(old)
  assert.match(s.run().out, /Site published/)
  assert.match(s.server(), /"2027-01-15": null/)
})

test('the healthcheck address is not passed in arguments', (t) => {
  const s = site(t)
  s.run({ HEALTHCHECK_URL: 'https://hc-ping.com/secret-id' })
  assert.doesNotMatch(readFileSync(join(s.dir, 'curl-args'), 'utf8'), /secret-id/)
  assert.match(readFileSync(join(s.dir, 'curl-input'), 'utf8'), /url = "https:\/\/hc-ping\.com\/secret-id"/)
})

test('a key left by a killed pass is removed', (t) => {
  const s = site(t)
  const left = mkdtempSync('/dev/shm/asadero-web-')
  s.run()
  assert.equal(existsSync(left), false)
})

test('the deploy key is not printed, passed in arguments or left behind', (t) => {
  const s = site(t)
  assert.doesNotMatch(s.run().all, /secret-key/)
  const args = readFileSync(join(s.dir, 'ssh-args'), 'utf8')
  assert.doesNotMatch(args, /secret-key|StrictHostKeyChecking=no/)
  assert.equal(existsSync(args.match(/-i (\S+)/)[1]), false)
})

test('the build cannot read the credentials', (t) => {
  const s = site(t)
  s.run({ GOOGLE_REFRESH_TOKEN: 'x1', TELEGRAM_BOT_TOKEN: 'x2', HEALTHCHECK_URL: 'http://127.0.0.1:9/x3' })
  assert.doesNotMatch(readFileSync(join(s.dir, 'build-env'), 'utf8'), /secret-key|x1|x2|x3/)
})

test('pages are uploaded after the files they use', (t) => {
  const s = site(t)
  s.run()
  const order = readFileSync(join(s.dir, 'order'), 'utf8').trim().split('\n')
  assert.deepEqual(order, ['./_astro/a.css', './index.html'])
})

test("Google's answer is deleted before 30 days, without publishing emptier hours", (t) => {
  const s = site(t)
  s.run()
  const old = new Date(Date.now() - 30 * 86_400_000)
  utimesSync(join(s.state, 'google-location.json'), old, old)
  assert.match(s.run({ GOOGLE: '/missing' }).out, /Nothing to publish/)
  assert.equal(existsSync(join(s.state, 'google-location.json')), false)

  // Not even for new code or by hand: the site would lose its special days.
  s.commit()
  for (const env of [{}, { PUBLISH: 'true' }]) {
    const r = s.run({ GOOGLE: '/missing', ...env })
    assert.equal(r.status, 1)
    assert.match(r.all, /No opening hours/)
    assert.match(r.out, /told fallo fallo/)
    assert.match(s.server(), /"2027-01-15": null/)
  }
  assert.match(s.run().out, /Site published/)
})

test('hours that could not be uploaded stay pending while Google fails', (t) => {
  const s = site(t)
  s.run()
  s.location.specialHours.specialHourPeriods[1].startDate.day = 22
  s.say(s.location)
  assert.match(s.run({ SERVER_FAILS: '1' }).out, /told ok fallo/)
  assert.match(s.run({ SERVER_FAILS: '1', GOOGLE: '/missing' }).out, /told fallo fallo/)
  assert.match(s.run({ GOOGLE: '/missing' }).out, /Site published/)
  assert.match(s.server(), /"2027-01-22": null/)
})

test('leaves the closed days for the sales dashboard and never breaks the site', (t) => {
  const s = site(t)
  const file = join(s.state, 'cierres/cierres.json')
  assert.equal(s.run().status, 0)
  const first = JSON.parse(readFileSync(file, 'utf8'))
  assert.deepEqual(first.closed, ['2027-01-15', '2027-01-16'])
  assert.equal(statSync(file).mode & 0o777, 0o644)

  // While Google fails the last list stays, with the date it was read; then it expires.
  s.run({ GOOGLE: '/missing' })
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), first)
  const old = new Date(Date.now() - 30 * 86_400_000)
  utimesSync(file, old, old)
  s.run({ GOOGLE: '/missing' })
  assert.equal(existsSync(file), false)

  // A list that cannot be written does not stop the publication.
  rmSync(join(s.state, 'cierres'), { recursive: true })
  writeFileSync(join(s.state, 'cierres'), '')
  s.commit()
  const r = s.run()
  assert.match(r.out, /Site published\ntold ok ok/)
  assert.equal(r.status, 0)
})
