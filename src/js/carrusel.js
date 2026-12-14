// Galería carousel (S7): whenever the desktop pinned strip does not apply (mobile, tablet,
// short screens, reduced motion) the photo rail becomes an automatic carousel.
// - One photo per view, native swipe + scroll-snap; the active photo follows the scroll.
// - Advances every INTERVAL ms in a loop while nothing stops it (shouldAutoplay): it stops
//   off screen (<50% visible), with the tab hidden, while the lightbox is open, while a
//   finger/mouse is down, with keyboard focus inside, on mouse hover, when the user paused
//   it, and always with prefers-reduced-motion (then the pause/play button is hidden too).
// - After a swipe, arrow or dot it waits RESUME ms before advancing again.
// - WAI-ARIA carousel: the section gets aria-roledescription, slides are labelled groups,
//   a polite live region announces only user-initiated changes (off while rotating).
// Without JS the controls stay [hidden] and the gallery is the plain swipe rail.

export const INTERVAL = 4000
export const RESUME = 6000

/** Index `step` photos away from `i`, wrapping around `n` photos. */
export const nextIndex = (i, n, step = 1) => (((i + step) % n) + n) % n

/** Photo shown by a rail scrolled to `left` when every slide is `width` wide. */
export function indexFromScroll(left, width, n) {
  if (!(width > 0) || n < 1) return 0
  return Math.min(n - 1, Math.max(0, Math.round(left / width)))
}

/** True only when the carousel may advance on its own. */
export const shouldAutoplay = (s) =>
  Boolean(
    s.carousel &&
      !s.reduced &&
      !s.paused &&
      s.inView &&
      s.docVisible &&
      !s.lightbox &&
      !s.pointerDown &&
      !s.focused &&
      !s.hovered
  )

const fill = (str, v) => str.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m))

/** Wires the carousel; returns setMode(on), which galeria.js calls before measuring the pinned strip. */
export function initCarousel(gal) {
  const viewport = gal.querySelector('.gal-viewport')
  const track = gal.querySelector('[data-gal-track]')
  const ctrl = gal.querySelector('[data-car-ctrl]')
  const live = gal.querySelector('[data-car-live]')
  if (!viewport || !track || !ctrl || !live) return { setMode() {} }
  const t = JSON.parse(ctrl.dataset.i18n ?? '{}')
  const slides = [...track.children]
  const dots = [...ctrl.querySelectorAll('[data-car-dots] button')]
  const toggle = ctrl.querySelector('[data-car-toggle]')
  const lb = gal.querySelector('[data-lb]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const n = slides.length

  const s = {
    carousel: false,
    reduced: reduce.matches,
    paused: false,
    inView: false,
    docVisible: !document.hidden,
    lightbox: false,
    pointerDown: false,
    focused: false,
    hovered: false
  }
  let index = 0
  let timer = 0
  let settleTimer = 0
  let holdUntil = 0
  let moving = false // a scroll we started (autoplay, arrows, dots, resize), not a swipe

  const slideWidth = () => viewport.clientWidth
  const behavior = () => (reduce.matches ? 'instant' : 'smooth')

  function paint() {
    dots.forEach((d, k) => (k === index ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')))
  }

  function sync() {
    clearTimeout(timer)
    timer = 0
    const on = shouldAutoplay(s)
    if (!on) live.setAttribute('aria-live', 'polite')
    if (on) timer = setTimeout(tick, Math.max(INTERVAL, holdUntil - Date.now()))
  }

  function set(key, value) {
    if (s[key] === value) return
    s[key] = value
    sync()
  }

  function hold() {
    holdUntil = Date.now() + RESUME
    sync()
  }

  function announce() {
    const title = slides[index]?.querySelector('figcaption b')?.textContent ?? ''
    live.setAttribute('aria-live', 'polite')
    live.textContent = fill(t.LIVE ?? '{n} / {total}', { n: index + 1, total: n, title })
  }

  function scrollToIndex(i, how) {
    const left = i * slideWidth()
    moving = Math.abs(viewport.scrollLeft - left) >= 1
    viewport.scrollTo({ left, behavior: how })
  }

  function goTo(i, user) {
    index = i
    paint()
    scrollToIndex(i, behavior())
    if (user) {
      announce()
      hold()
    }
  }

  function tick() {
    timer = 0
    if (!shouldAutoplay(s)) return
    live.setAttribute('aria-live', 'off')
    goTo(nextIndex(index, n), false)
    sync()
  }

  function settle() {
    if (moving) {
      moving = false
      return
    }
    const j = indexFromScroll(viewport.scrollLeft, slideWidth(), n)
    if (j !== index) {
      index = j
      paint()
      announce()
    }
    hold()
  }

  function updateToggle() {
    toggle.setAttribute('aria-label', s.paused ? t.PLAY : t.PAUSE)
    toggle.classList.toggle('is-paused', s.paused)
  }

  function labelSlides(on) {
    track.setAttribute('role', on ? 'none' : 'list')
    slides.forEach((li, k) => {
      if (on) {
        li.setAttribute('role', 'group')
        li.setAttribute('aria-roledescription', t.SLIDE)
        li.setAttribute('aria-label', fill(t.SLIDE_LABEL, { n: k + 1, total: n }))
      } else {
        li.removeAttribute('role')
        li.removeAttribute('aria-roledescription')
        li.removeAttribute('aria-label')
      }
    })
  }

  function setMode(on) {
    if (on === s.carousel) {
      // Same mode (resize): keep the current photo aligned to the new width.
      if (on) scrollToIndex(index, 'instant')
      return
    }
    s.carousel = on
    gal.classList.toggle('is-carousel', on)
    ctrl.hidden = !on
    labelSlides(on)
    if (on) {
      gal.setAttribute('aria-roledescription', t.CAROUSEL)
      index = indexFromScroll(viewport.scrollLeft, slideWidth(), n)
      paint()
    } else {
      gal.removeAttribute('aria-roledescription')
    }
    sync()
  }

  // Controls
  ctrl.querySelector('[data-car-prev]').addEventListener('click', () => goTo(nextIndex(index, n, -1), true))
  ctrl.querySelector('[data-car-next]').addEventListener('click', () => goTo(nextIndex(index, n, 1), true))
  dots.forEach((d, k) => d.addEventListener('click', () => goTo(k, true)))
  toggle.addEventListener('click', () => {
    s.paused = !s.paused
    holdUntil = 0
    updateToggle()
    sync()
  })
  updateToggle()
  toggle.hidden = s.reduced
  reduce.addEventListener('change', () => {
    toggle.hidden = reduce.matches
    set('reduced', reduce.matches)
  })

  // Manual swipes: the dots follow the scroll; when it settles, announce and wait.
  viewport.addEventListener(
    'scroll',
    () => {
      if (!s.carousel) return
      if (!moving) {
        const j = indexFromScroll(viewport.scrollLeft, slideWidth(), n)
        if (j !== index) {
          index = j
          paint()
        }
      }
      clearTimeout(settleTimer)
      settleTimer = setTimeout(settle, 150)
    },
    { passive: true }
  )

  // Finger or mouse down on the photos: stop; resume RESUME ms after release.
  viewport.addEventListener('pointerdown', () => {
    moving = false
    set('pointerDown', true)
  })
  const release = () => {
    if (!s.pointerDown) return
    s.pointerDown = false
    hold()
  }
  addEventListener('pointerup', release)
  addEventListener('pointercancel', release)

  // Mouse hover over the photos (fine pointers only).
  viewport.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && set('hovered', true))
  viewport.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && set('hovered', false))

  // Keyboard focus inside (not on the pause/play button itself, so pressing Play works).
  const updateFocus = () => {
    const a = document.activeElement
    let visible = false
    try {
      visible = Boolean(a?.matches(':focus-visible'))
    } catch {}
    set('focused', Boolean(a && a !== toggle && visible && (viewport.contains(a) || ctrl.contains(a))))
  }
  for (const el of [viewport, ctrl]) {
    el.addEventListener('focusin', updateFocus)
    el.addEventListener('focusout', () => setTimeout(updateFocus))
  }

  // Off screen and hidden tab.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => set('inView', e.isIntersecting && e.intersectionRatio >= 0.5), {
      threshold: [0, 0.5, 1]
    }).observe(viewport)
  }
  document.addEventListener('visibilitychange', () => set('docVisible', !document.hidden))

  // Lightbox open: stop; after closing wait RESUME ms.
  if (lb) {
    new MutationObserver(() => {
      s.lightbox = lb.open
      if (!lb.open) hold()
      else sync()
    }).observe(lb, { attributes: true, attributeFilter: ['open'] })
  }

  return { setMode }
}
