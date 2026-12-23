import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  INTERVAL,
  RESUME,
  DURATION,
  nextIndex,
  indexFromScroll,
  shouldAutoplay,
  easeInOut,
  autoplayStep,
  hintState
} from '../src/js/carrusel.js'

const read = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8')

// S7: on mobile/tablet the gallery is an automatic carousel without buttons; the person
// swipes to go forward or back, dots show the current photo over the photo.
const playing = {
  carousel: true,
  reduced: false,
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

test('autoplay slides smoothly: ~850 ms ease-in-out from rest to rest', () => {
  assert.ok(DURATION >= 800 && DURATION <= 900, `DURATION ${DURATION}`)
  assert.equal(easeInOut(0), 0)
  assert.equal(easeInOut(1), 1)
  assert.equal(easeInOut(0.5), 0.5)
  // slow start and slow end, symmetric, never going back
  assert.ok(easeInOut(0.1) < 0.02)
  assert.ok(easeInOut(0.9) > 0.98)
  for (const p of [0.1, 0.25, 0.4]) assert.ok(Math.abs(easeInOut(p) + easeInOut(1 - p) - 1) < 1e-9)
  let prev = 0
  for (let p = 0.05; p <= 1; p += 0.05) {
    assert.ok(easeInOut(p) >= prev)
    prev = easeInOut(p)
  }
  assert.equal(easeInOut(-1), 0)
  assert.equal(easeInOut(2), 1)
})

test('from the last photo autoplay keeps sliding forward onto a copy of the first', () => {
  assert.deepEqual(autoplayStep(0, 12), { slot: 1, index: 1, wrap: false })
  assert.deepEqual(autoplayStep(10, 12), { slot: 11, index: 11, wrap: false })
  assert.deepEqual(autoplayStep(11, 12), { slot: 12, index: 0, wrap: true })
})

test('carousel has no arrow or pause buttons, only dots that indicate', () => {
  const astro = read('components/Galeria.astro')
  assert.doesNotMatch(astro, /data-car-(prev|next|toggle|ctrl)|gal-btn|gal-ctrl/)
  const dots = astro.match(/<div[^>]*data-car-dots[^>]*>/)?.[0] ?? ''
  assert.match(dots, /aria-hidden='true'/)
  // hidden without JS: the plain swipe rail needs no indicator
  assert.match(dots, /\shidden[\s>]/)
  const dotsBlock = astro.slice(astro.indexOf(dots), astro.indexOf('</div>', astro.indexOf(dots)))
  assert.doesNotMatch(dotsBlock, /<button/)
  const js = read('js/carrusel.js')
  assert.doesNotMatch(js, /data-car-(prev|next|toggle|ctrl)/)
})

test('dots sit over the photo and never take taps or swipes from it', () => {
  const css = read('styles/galeria.css')
  assert.doesNotMatch(css, /\.gal-btn|\.gal-ctrl|\.gal-toggle/)
  const rule = css.match(/\.gal-dots\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /position:\s*absolute/)
  assert.match(rule, /pointer-events:\s*none/)
  assert.match(rule, /background:\s*var\(--tinta-\d+\)/)
})

test('carousel rail hides its scrollbar and never scrolls vertically', () => {
  const css = read('styles/galeria.css')
  const rule = css.match(/\.gal\.is-carousel \.gal-viewport\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /scrollbar-width:\s*none/)
  assert.match(rule, /overflow-y:\s*(hidden|clip)/)
  assert.match(css, /\.gal\.is-carousel \.gal-viewport::-webkit-scrollbar\s*\{[^}]*display:\s*none/)
})

// S7 (L31): on mobile/tablet tapping a photo does not open the lightbox; the person just swipes.
test('carousel photos are not buttons and never open the lightbox', () => {
  const astro = read('components/Galeria.astro')
  const track = astro.slice(astro.indexOf('data-gal-track'), astro.indexOf('</ul>'))
  assert.doesNotMatch(track, /<button|aria-haspopup|role=/)
  // photo buttons exist only in the pinned desktop strip, and only buttons open the lightbox
  const js = readFileSync(new URL('../src/js/galeria.js', import.meta.url), 'utf8')
  assert.match(js, /setPhotoButtons\(\s*mqPin\.matches\s*\)/)
  assert.match(js, /closest\('button\.gal-open'\)/)
  assert.doesNotMatch(js, /querySelectorAll\('\.gal-open'\)/)
  // zoom cursor only where a photo opens the lightbox
  const css = read('styles/galeria.css')
  for (const [, sel] of css.matchAll(/([^{}]+)\{[^}]*cursor:\s*zoom-in/g)) {
    assert.match(sel, /\.is-pinned|button\.gal-open/, sel.trim())
  }
})

test('swipe hints sit at both sides of the photo, decorative only', () => {
  const astro = read('components/Galeria.astro')
  const box = astro.match(/<div[^>]*data-car-hints[^>]*>/)?.[0] ?? ''
  assert.match(box, /aria-hidden='true'/)
  assert.match(box, /\shidden[\s>]/) // without JS there is no carousel
  const block = astro.slice(astro.indexOf(box), astro.indexOf('</div>', astro.indexOf(box)))
  assert.match(block, /data-car-hint='prev'/)
  assert.match(block, /data-car-hint='next'/)
  assert.doesNotMatch(block, /<button|tabindex/)
  const css = read('styles/galeria.css')
  const rule = css.match(/\.gal-hint\s*\{([^}]*)\}/)?.[1] ?? ''
  assert.match(rule, /position:\s*absolute/)
  assert.match(rule, /pointer-events:\s*none/)
  assert.match(rule, /background:\s*var\(--tinta-\d+\)/)
  // the rail itself is the one keyboard stop in the carousel (arrow keys scroll it)
  const vp = astro.match(/<div[^>]*class='gal-viewport'[^>]*>/)?.[0] ?? ''
  assert.match(vp, /tabindex='0'/)
  assert.match(vp, /aria-label=/)
})

test('hints show only where a swipe can go: no back on the first photo, no forward on the last', () => {
  assert.deepEqual(hintState(0, 12), { prev: false, next: true })
  assert.deepEqual(hintState(5, 12), { prev: true, next: true })
  assert.deepEqual(hintState(11, 12), { prev: true, next: false })
  assert.deepEqual(hintState(0, 1), { prev: false, next: false })
})

// PageSpeed / axe aria-allowed-role: role="group" is not allowed on <li>. The photos stay a
// native list, which already announces the position ("1 of 12").
test('carousel keeps the photos as a native list, without role overrides', () => {
  assert.match(read('components/Galeria.astro'), /<ul class='gal-track' role='list'/)
  assert.doesNotMatch(read('js/carrusel.js'), /setAttribute\(\s*'role'/)
})

test('carousel strings exist in Spanish and English and unused control strings are gone', () => {
  const es = JSON.parse(read('i18n/es.json')).GALERIA
  const en = JSON.parse(read('i18n/en.json')).GALERIA
  assert.equal(es.CAROUSEL, 'carrusel')
  assert.equal(es.LIVE, 'Foto {n} de {total}: {title}')
  assert.equal(en.CAROUSEL, 'carousel')
  assert.equal(en.LIVE, 'Photo {n} of {total}: {title}')
  for (const key of ['PAUSE', 'PLAY', 'GOTO', 'DOTS', 'SLIDE', 'SLIDE_LABEL']) {
    assert.equal(es[key], undefined, `es ${key}`)
    assert.equal(en[key], undefined, `en ${key}`)
  }
  // the lightbox still uses its prev/next labels
  assert.equal(es.PREV, 'Foto anterior')
  assert.equal(en.NEXT, 'Next photo')
  // the asador photo caption is just its title (L31)
  assert.equal(es.PHOTOS.asador.TITLE, 'El asador')
  assert.equal(es.PHOTOS.asador.NOTE, '')
  assert.equal(en.PHOTOS.asador.TITLE, 'The rotisserie')
  assert.equal(en.PHOTOS.asador.NOTE, '')
  assert.equal(es.RAIL, 'Fotos de la galería')
  assert.equal(en.RAIL, 'Gallery photos')
})
