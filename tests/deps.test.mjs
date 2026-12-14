import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (p) => readFileSync(new URL(p, root), 'utf8')
const pkg = JSON.parse(read('package.json'))
const lock = JSON.parse(read('package-lock.json'))
const removed = ['preact', 'photoswipe', '@astrojs/preact']

test('removed dependencies are absent from package.json and both lockfiles', () => {
  const all = { ...pkg.dependencies, ...pkg.devDependencies }
  for (const d of removed) assert.ok(!(d in all), d)
  assert.doesNotMatch(read('pnpm-lock.yaml'), /preact|photoswipe/)
  assert.doesNotMatch(JSON.stringify(lock), /preact|photoswipe/)
})

test('package-lock root dependencies mirror package.json', () => {
  assert.deepEqual(lock.packages[''].dependencies, pkg.dependencies)
  assert.deepEqual(lock.packages[''].devDependencies, pkg.devDependencies)
})

test('single en->es i18n fallback and no preact integration', async () => {
  const { default: cfg } = await import(new URL('astro.config.mjs', root))
  assert.deepEqual(cfg.i18n.fallback, { en: 'es' })
  const src = read('astro.config.mjs')
  assert.equal((src.match(/en:\s*'es'/g) || []).length, 1)
  assert.doesNotMatch(src, /preact/)
})
