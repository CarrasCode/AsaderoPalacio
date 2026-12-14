import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { INTERVAL, RESUME, nextIndex, indexFromScroll, shouldAutoplay } from '../src/js/carrusel.js'

const read = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8')

// S7: on mobile/tablet the gallery is an automatic carousel.
const playing = {
  carousel: true,
  reduced: false,
  paused: false,
  inView: true,
  docVisible: true,
  lightbox: false,
  pointerDown: false,
  focused: false,
  hovered: false
}

test('carousel advances about every 4 s and waits ~6 s after the user touches it', () => {
  assert.equal(INTERVAL, 4000)
  assert.equal(RESUME, 6000)
})

test('next index wraps from the last photo to the first and back', () => {
  assert.equal(nextIndex(0, 12), 1)
  assert.equal(nextIndex(10, 12), 11)
  assert.equal(nextIndex(11, 12), 0)
  assert.equal(nextIndex(0, 12, -1), 11)
  assert.equal(nextIndex(5, 12, -1), 4)
})

test('active photo follows the scroll position of the rail', () => {
  assert.equal(indexFromScroll(0, 390, 12), 0)
  assert.equal(indexFromScroll(390 * 3, 390, 12), 3)
  assert.equal(indexFromScroll(390 * 3 + 150, 390, 12), 3)
  assert.equal(indexFromScroll(390 * 3 + 250, 390, 12), 4)
  assert.equal(indexFromScroll(390 * 20, 390, 12), 11)
  assert.equal(indexFromScroll(-40, 390, 12), 0)
  assert.equal(indexFromScroll(500, 0, 12), 0)
})

test('autoplay runs only while nothing stops it', () => {
  assert.equal(shouldAutoplay(playing), true)
  for (const [key, value] of [
    ['carousel', false],
    ['reduced', true],
    ['paused', true],
    ['inView', false],
    ['docVisible', false],
    ['lightbox', true],
    ['pointerDown', true],
    ['focused', true],
    ['hovered', true]
  ]) {
    assert.equal(shouldAutoplay({ ...playing, [key]: value }), false, `${key}=${value} must stop autoplay`)
  }
})

test('carousel controls are hidden without JS and the rail scrollbar is hidden in carousel mode', () => {
  const ctrl = read('components/Galeria.astro').match(/<div[^>]*data-car-ctrl[^>]*>/)?.[0] ?? ''
  assert.match(ctrl, /\shidden[\s>]/)
  const css = read('styles/galeria.css')
  const rule = css.match(/\.gal\.is-carousel \.gal-viewport\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /scrollbar-width:\s*none/)
  assert.match(rule, /overflow-y:\s*(hidden|clip)/)
  assert.match(css, /\.gal\.is-carousel \.gal-viewport::-webkit-scrollbar\s*\{[^}]*display:\s*none/)
})

test('carousel strings exist in Spanish and English', () => {
  const es = JSON.parse(read('i18n/es.json')).GALERIA
  const en = JSON.parse(read('i18n/en.json')).GALERIA
  assert.equal(es.PAUSE, 'Pausar galería')
  assert.equal(es.PLAY, 'Reproducir galería')
  assert.equal(es.GOTO, 'Ir a la foto {n} de {total}')
  assert.equal(es.CAROUSEL, 'carrusel')
  assert.equal(en.PAUSE, 'Pause gallery')
  assert.equal(en.PLAY, 'Play gallery')
  assert.equal(en.GOTO, 'Go to photo {n} of {total}')
  assert.equal(en.CAROUSEL, 'carousel')
})
