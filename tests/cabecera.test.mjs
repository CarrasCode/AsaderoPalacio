import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { imageSize } from 'image-size'

const file = (p) => new URL(`../${p}`, import.meta.url)
const size = (p) => imageSize(readFileSync(file(p)))

test('share image is a 1200x630 JPEG under 200 KB', () => {
  const { width, height, type } = size('public/images/og-pollo-asado.jpg')
  assert.deepEqual([width, height, type], [1200, 630, 'jpg'])
  assert.ok(statSync(file('public/images/og-pollo-asado.jpg')).size <= 200 * 1024)
})

test('every hero srcset candidate has the width it declares', () => {
  const hero = readFileSync(file('src/components/Hero.astro'), 'utf8')
  const sets = [...hero.matchAll(/srcset='([^']+)'/g)].flatMap(([, s]) => s.split(','))
  assert.equal(sets.length, 5)
  for (const candidate of sets) {
    const [url, w] = candidate.trim().split(' ')
    assert.equal(size(`public${decodeURIComponent(url)}`).width, parseInt(w), url)
  }
})

test('alioli is described with milk, garlic and oil; its allergens stay the same', async () => {
  const { productos } = await import('../src/data/products.ts')
  const alioli = productos.find((p) => p.name.es === 'Alioli')
  assert.equal(alioli.description.es, 'Salsa alioli poco picante hecha con leche, ajo y aceite')
  assert.equal(alioli.description.en, 'Mild aioli sauce made with milk, garlic and oil')
  assert.deepEqual(alioli.alergenos, ['Lacteos'])
  assert.equal(alioli.trazas, undefined)
})
