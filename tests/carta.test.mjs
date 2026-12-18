import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { classify } from '../src/js/carta.js'
import { productos } from '../src/data/products.ts'

const read = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8')
const dish = (es) => {
  const p = productos.find((x) => x.name.es === es)
  assert.ok(p, `dish ${es}`)
  return p
}
const visible = (sel) =>
  productos.filter((p) => classify(p, sel) !== 'hide').map((p) => p.name.es)

// S6 (L31): the owner's allergen corrections.
test('Caracoles contain gluten (bread) and Muslo relleno sulfites (wine), keeping the rest', () => {
  assert.deepEqual(dish('Caracoles').alergenos, ['Pescado', 'Sulfitos', 'Moluscos', 'Frutos de cascara', 'Gluten'])
  assert.deepEqual(dish('Muslo relleno').alergenos, ['Lacteos', 'Sulfitos'])
})

// S6 (L31, "Mostrar con asterisco"): a dish that CONTAINS a selected allergen is hidden;
// one with only TRACES of it stays visible, marked with "*".
test('classify: contains → hide, only traces → traces, otherwise ok', () => {
  const d = { alergenos: ['Lacteos'], trazas: ['Gluten'] }
  assert.equal(classify(d, []), 'ok')
  assert.equal(classify(d, ['Huevos']), 'ok')
  assert.equal(classify(d, ['Gluten']), 'traces')
  assert.equal(classify(d, ['Lacteos']), 'hide')
  // containing one selected allergen wins over traces of another
  assert.equal(classify(d, ['Gluten', 'Lacteos']), 'hide')
  // dishes without allergen data are always shown
  assert.equal(classify({}, ['Gluten']), 'ok')
})

test('Gluten selected: both potato dishes stay with "*", gluten dishes are hidden', () => {
  const sel = ['Gluten']
  assert.equal(classify(dish('Patatas asadas'), sel), 'traces')
  assert.equal(classify(dish('Patatas fritas'), sel), 'traces')
  for (const name of ['Croquetas', 'Caracoles', 'Salmorejo', 'Empanadillas argentinas']) {
    assert.equal(classify(dish(name), sel), 'hide', name)
  }
  assert.equal(classify(dish('Pollo asado'), sel), 'ok')
  assert.deepEqual(visible(sel), [
    'Pollo asado',
    'Patatas asadas',
    'Patatas fritas',
    'Muslo relleno',
    'Paella',
    'Ensalada mixta',
    'Alioli'
  ])
})

test('Sulfitos selected: Muslo relleno is hidden', () => {
  assert.equal(classify(dish('Muslo relleno'), ['Sulfitos']), 'hide')
  assert.deepEqual(visible(['Sulfitos']), ['Pollo asado', 'Patatas asadas', 'Patatas fritas', 'Croquetas', 'Paella', 'Alioli'])
})

test('filter strings: short result and asterisk note in both languages', () => {
  const es = JSON.parse(read('i18n/es.json')).CARTA
  const en = JSON.parse(read('i18n/en.json')).CARTA
  assert.equal(es.RESULT, 'Mostrando {count} platos sin {list}.')
  assert.equal(es.RESULT_TRACES, 'Puede contener trazas.')
  assert.equal(en.RESULT, 'Showing {count} dishes without {list}.')
  assert.equal(en.RESULT_TRACES, 'May contain traces.')
  // L33: traces are said once, so there is no second trace note string.
  assert.equal(es.TRACE_NOTE, undefined)
  assert.equal(en.TRACE_NOTE, undefined)
})

// S5 (L31): "especias naturales" instead of "hierbas naturales" (EN "natural spices").
test('wording says natural spices, never herbs', () => {
  const es = JSON.parse(read('i18n/es.json'))
  const en = JSON.parse(read('i18n/en.json'))
  assert.equal(es.HERO__TITLE_EM, 'especias naturales')
  assert.equal(en.HERO__TITLE_EM, 'natural spices')
  assert.match(es.PAGE__DESC, /especias naturales/)
  assert.match(en.PAGE__DESC, /natural spices/)
  assert.match(dish('Pollo asado').description.es, /especias naturales/)
  assert.match(dish('Pollo asado').description.en, /natural spices/)
  for (const src of [read('i18n/es.json'), read('i18n/en.json'), read('data/products.ts')]) {
    assert.doesNotMatch(src, /hierbas|herbs/i)
  }
})

test('each dish renders its contains and traces lists apart, with a hidden "*"', () => {
  const astro = read('components/Carta.astro')
  assert.match(astro, /data-a=\{/)
  assert.match(astro, /data-t=\{/)
  assert.match(astro, /class='carta-star'[^>]*aria-hidden='true'[^>]*hidden/)
})

// L33: "Lo de las trazas repetidas que salga solo una vez si" — the dish's own traces
// line is the one that gets marked; no extra note repeats it.
test('traces are shown once: the traces line is marked, no separate note', () => {
  const astro = read('components/Carta.astro')
  assert.match(astro, /class='carta-traces'[^>]*data-carta-traces/)
  assert.doesNotMatch(astro, /data-carta-note/)
  assert.doesNotMatch(read('js/carta.js'), /TRACE_NOTE|data-carta-note/)
})
