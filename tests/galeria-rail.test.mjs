import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(`../src/styles/${p}`, import.meta.url), 'utf8')

// Regression: on mobile/tablet the first vertical swipe that started on the gallery
// was swallowed by the photo rail. Reveal's translateY made the rail 8px taller than
// its box, and overflow-x:auto turns overflow-y into auto, so the rail scrolled vertically.
test('gallery swipe rail only scrolls horizontally', () => {
  const rule = read('galeria.css').match(/\.gal-viewport\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /overflow-x:\s*auto/)
  assert.match(rule, /overflow-y:\s*(hidden|clip)/)
})

test('gallery photos reveal without a vertical shift', () => {
  assert.match(read('motion.css'), /\.js \.gal-track \.rv\s*\{[^}]*transform:\s*none/)
})
