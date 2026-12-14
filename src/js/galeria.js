// Galería (S7): pinned horizontal strip on wide screens and the <dialog> lightbox.
// - Pinned (≥901px wide, ≥560px tall, no reduced motion): the section gets the height
//   the strip needs; CSS scroll-driven animations move it (rAF fallback otherwise).
// - Otherwise the strip is an automatic carousel (src/js/carrusel.js); without JS it is
//   a plain swipe rail with scroll-snap.
import { initCarousel } from './carrusel.js'

const SDA = Boolean(window.CSS?.supports?.('animation-timeline: view()'))
const K = 0.5 // px of vertical scroll per px of horizontal travel: keeps the pinned stretch short

const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m))

function initPin(gal, carousel) {
  const pin = gal.querySelector('.gal-pin')
  const track = gal.querySelector('[data-gal-track]')
  const bar = gal.querySelector('.gal-progress span')
  const header = document.getElementById('top')
  const mqPin = matchMedia('(min-width: 901px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)')
  const topH = () => (header ? header.offsetHeight - 1 : 0)
  let dist = 0
  let raf = 0

  function tick() {
    raf = 0
    if (SDA || !gal.classList.contains('is-pinned') || !dist) return
    const p = Math.min(1, Math.max(0, (topH() - gal.getBoundingClientRect().top) / (dist * K)))
    track.style.transform = `translateX(${-p * dist}px)`
    bar.style.transform = `scaleX(${p})`
  }

  function layout() {
    // Switch carousel mode first: its slide widths change what the strip measures.
    carousel.setMode(!mqPin.matches)
    if (mqPin.matches) {
      gal.classList.add('is-pinned')
      dist = Math.max(0, track.offsetWidth - pin.clientWidth)
      track.style.setProperty('--dist', `${dist}px`)
      gal.style.height = `${pin.offsetHeight + dist * K}px`
    } else {
      gal.classList.remove('is-pinned')
      gal.style.height = ''
      track.style.transform = ''
      bar.style.transform = ''
      track.style.removeProperty('--dist')
      dist = 0
    }
    tick()
  }

  if (!SDA) addEventListener('scroll', () => (raf ||= requestAnimationFrame(tick)), { passive: true })
  addEventListener('resize', layout)
  mqPin.addEventListener('change', layout)
  layout()

  // Keyboard: focusing a photo in the pinned strip scrolls the page to where it is visible.
  track.addEventListener('focusin', (e) => {
    if (!gal.classList.contains('is-pinned') || !dist) return
    const li = e.target.closest('li')
    if (!li) return
    const want = Math.min(dist, Math.max(0, li.offsetLeft - (pin.clientWidth - li.offsetWidth) / 2))
    const galTop = gal.getBoundingClientRect().top + scrollY - topH()
    scrollTo({ top: galTop + want * K, behavior: 'instant' })
  })
}

function initLightbox(gal) {
  const lb = gal.querySelector('[data-lb]')
  if (!lb || typeof lb.showModal !== 'function') return
  const t = JSON.parse(lb.dataset.i18n ?? '{}')
  const img = lb.querySelector('[data-lb-img]')
  const cap = lb.querySelector('[data-lb-cap]')
  const count = lb.querySelector('[data-lb-count]')
  const buttons = [...gal.querySelectorAll('.gal-open')]
  let cur = 0

  function show() {
    const thumb = buttons[cur].querySelector('img')
    img.src = thumb.currentSrc || thumb.src
    img.alt = thumb.alt
    cap.textContent = buttons[cur].closest('figure').querySelector('figcaption').textContent.replace(/\s+/g, ' ').trim()
    count.textContent = fill(t.COUNT ?? '{n} / {total}', { n: cur + 1, total: buttons.length })
  }
  const step = (d) => {
    cur = (cur + d + buttons.length) % buttons.length
    show()
  }

  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      cur = i
      show()
      lb.showModal()
    })
  )
  lb.querySelector('[data-lb-prev]').addEventListener('click', () => step(-1))
  lb.querySelector('[data-lb-next]').addEventListener('click', () => step(1))
  lb.querySelector('[data-lb-close]').addEventListener('click', () => lb.close())
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(-1)
    if (e.key === 'ArrowRight') step(1)
  })
  // Click on the backdrop closes.
  lb.addEventListener('click', (e) => {
    if (e.target === lb) lb.close()
  })
  // Escape closes natively; focus always returns to the current photo's thumbnail.
  lb.addEventListener('close', () => buttons[cur].focus())
}

document.querySelectorAll('[data-gal]').forEach((gal) => {
  initPin(gal, initCarousel(gal))
  initLightbox(gal)
})
