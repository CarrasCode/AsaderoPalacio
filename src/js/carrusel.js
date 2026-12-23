// Galería carousel (S7): whenever the desktop pinned strip does not apply (mobile, tablet,
// short screens, reduced motion) the photo rail becomes an automatic carousel with no buttons.
// - One photo per view, native swipe + scroll-snap to go forward or back; the active photo
//   follows the scroll. Dots over the bottom of the photo only indicate (aria-hidden, no taps).
//   Photos are not buttons here (no lightbox, L31): tapping does nothing, the person swipes.
// - Swipe hints: a small chevron at each side of the photo (aria-hidden, pointer-events none)
//   shows where a swipe can go (hintState): no back hint on the first photo and no forward
//   hint on the last, because a swipe does not loop (only autoplay wraps).
// - Advances every INTERVAL ms in a loop while nothing stops it (shouldAutoplay): it stops
//   off screen (<50% visible), with the tab hidden, while the lightbox is open, while a
//   finger/mouse is down, with keyboard focus inside, on mouse hover, and always with
//   prefers-reduced-motion (there swipes are plain native scrolling).
// - Each step is a DURATION ms ease-in-out slide (rAF tween of scrollLeft with scroll-snap
//   off, landing exactly on the snap point), so one photo leaves while the next comes in.
//   From the last photo it slides on to a temporary inert copy of the first and then jumps
//   back to the real first one (same pixels, invisible). Touching, wheel or focus stops the
//   slide at once and the person takes over: the rail stays where it is (snapping stays off,
//   re-enabling it would jump) and, once the finger lifts and the scroll rests, it eases to
//   the nearest photo.
// - After a swipe it waits RESUME ms before advancing again.
// - WAI-ARIA carousel: the section gets aria-roledescription, slides are labelled groups
//   ("N de 12"), a polite live region announces only user-initiated changes (off while rotating).
// Without JS the dots stay [hidden] and the gallery is the plain swipe rail.

export const INTERVAL = 4000
export const RESUME = 6000
export const DURATION = 850

/** Index `step` photos away from `i`, wrapping around `n` photos. */
export const nextIndex = (i, n, step = 1) => (((i + step) % n) + n) % n

/** Photo shown by a rail scrolled to `left` when every slide is `width` wide. */
export function indexFromScroll(left, width, n) {
  if (!(width > 0) || n < 1) return 0
  return Math.min(n - 1, Math.max(0, Math.round(left / width)))
}

/** Ease-in-out cubic, the curve of cubic-bezier(.65, 0, .35, 1): slow start, slow landing. */
export function easeInOut(p) {
  if (p <= 0) return 0
  if (p >= 1) return 1
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
}

/** Next autoplay move from photo `i`: the slot to slide to (n = the copy of the first). */
export function autoplayStep(i, n) {
  const slot = i + 1
  return { slot, index: slot % n, wrap: slot === n }
}

/** Which side hints show on photo `i` of `n`: only where a swipe can go (swipes do not loop). */
export const hintState = (i, n) => ({ prev: i > 0, next: i < n - 1 })

/** True only when the carousel may advance on its own. */
export const shouldAutoplay = (s) =>
  Boolean(
    s.carousel && !s.reduced && s.inView && s.docVisible && !s.lightbox && !s.pointerDown && !s.focused && !s.hovered
  )

const fill = (str, v) => str.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m))

/** Wires the carousel; returns setMode(on), which galeria.js calls before measuring the pinned strip. */
export function initCarousel(gal) {
  const stage = gal.querySelector('[data-car]')
  const viewport = gal.querySelector('.gal-viewport')
  const track = gal.querySelector('[data-gal-track]')
  const dotsBox = gal.querySelector('[data-car-dots]')
  const hintsBox = gal.querySelector('[data-car-hints]')
  const hintPrev = hintsBox?.querySelector('[data-car-hint="prev"]')
  const hintNext = hintsBox?.querySelector('[data-car-hint="next"]')
  const live = gal.querySelector('[data-car-live]')
  if (!stage || !viewport || !track || !dotsBox || !live) return { setMode() {} }
  const t = JSON.parse(stage.dataset.i18n ?? '{}')
  const slides = [...track.children]
  const dots = [...dotsBox.children]
  const lb = gal.querySelector('[data-lb]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const n = slides.length

  const s = {
    carousel: false,
    reduced: reduce.matches,
    inView: false,
    docVisible: !document.hidden,
    lightbox: false,
    pointerDown: false,
    focused: false,
    hovered: false
  }
  let index = 0
  let rest = 0 // photo where the rail last came to rest (announce only real changes)
  let timer = 0
  let settleTimer = 0
  let holdUntil = 0
  let anim = 0 // rAF id while an autoplay slide runs
  let progLeft = NaN // where our own last scroll landed; any other resting place came from the person
  let clone = null // inert copy of the first photo, only while sliding from the last one

  const slideWidth = () => viewport.clientWidth

  /** Photo at the current scroll position (the copy of the first counts as the first). */
  function current() {
    const w = slideWidth()
    if (w > 0 && Math.round(viewport.scrollLeft / w) >= n) return 0
    return indexFromScroll(viewport.scrollLeft, w, n)
  }

  function paint() {
    dots.forEach((d, k) => d.classList.toggle('is-on', k === index))
    const h = hintState(index, n)
    hintPrev?.classList.toggle('is-off', !h.prev)
    hintNext?.classList.toggle('is-off', !h.next)
    // The hints hug the current photo, whose width depends on its ratio (galeria.css).
    hintsBox?.style.setProperty('--ar', slides[index].style.getPropertyValue('--ar'))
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

  function addClone() {
    if (clone) return
    clone = slides[0].cloneNode(true)
    clone.classList.remove('rv') // never waits for the reveal observer
    clone.classList.add('in')
    clone.removeAttribute('role')
    clone.removeAttribute('aria-roledescription')
    clone.removeAttribute('aria-label')
    clone.setAttribute('aria-hidden', 'true')
    clone.inert = true
    clone.dataset.clone = ''
    clone.querySelector('img')?.setAttribute('loading', 'eager')
    track.append(clone)
  }

  function dropClone() {
    clone?.remove()
    clone = null
  }

  /** Stops a running slide; `free` leaves snapping off (the person took over mid-slide). */
  function stopSlide(free = false) {
    if (!anim) return
    cancelAnimationFrame(anim)
    anim = 0
    if (!free) viewport.style.scrollSnapType = ''
  }

  /** Slides the rail to `left` in DURATION ms; `done` runs on the last frame, before snapping is back. */
  function slideTo(left, done) {
    stopSlide()
    const from = viewport.scrollLeft
    if (reduce.matches || Math.abs(left - from) < 1) {
      viewport.scrollLeft = left
      done?.()
      viewport.style.scrollSnapType = ''
      return
    }
    viewport.style.scrollSnapType = 'none'
    const t0 = performance.now()
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / DURATION)
      viewport.scrollLeft = from + (left - from) * easeInOut(p)
      if (p < 1) {
        anim = requestAnimationFrame(frame)
        return
      }
      anim = 0
      done?.()
      viewport.style.scrollSnapType = ''
    }
    anim = requestAnimationFrame(frame)
  }

  function scrollToIndex(i) {
    stopSlide()
    dropClone()
    viewport.style.scrollSnapType = ''
    rest = i
    progLeft = i * slideWidth()
    viewport.scrollLeft = progLeft
  }

  function tick() {
    timer = 0
    if (!shouldAutoplay(s)) return
    live.setAttribute('aria-live', 'off')
    const step = autoplayStep(index, n)
    if (step.wrap) addClone()
    index = rest = step.index
    paint()
    const w = slideWidth()
    progLeft = step.slot * w
    slideTo(progLeft, () => {
      if (!step.wrap) return
      // On the copy of the first photo: jump to the real one (identical pixels).
      progLeft = 0
      viewport.scrollLeft = 0
      dropClone()
    })
    sync()
  }

  // A scroll came to rest: ease to the nearest photo if a cancelled slide left it between
  // two, drop the temporary copy, and if the person moved it, announce and wait RESUME ms.
  function settle() {
    if (anim || s.pointerDown || !s.carousel) return
    const w = slideWidth()
    if (!(w > 0)) return
    const left = viewport.scrollLeft
    const slot = Math.round(left / w)
    if (Math.abs(left - slot * w) > 1) {
      slideTo(slot * w) // its last frame turns snapping back on; the next settle finishes
      return
    }
    viewport.style.scrollSnapType = ''
    if (clone) {
      if (slot >= n) viewport.scrollLeft = 0
      dropClone()
    }
    if (Math.abs(left - progLeft) < 1) return // our own slide landed
    progLeft = NaN
    index = slot >= n ? 0 : indexFromScroll(left, w, n)
    paint()
    if (index !== rest) {
      rest = index
      announce()
    }
    hold()
  }

  function settleSoon() {
    clearTimeout(settleTimer)
    settleTimer = setTimeout(settle, 150)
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
      if (on) scrollToIndex(index)
      return
    }
    s.carousel = on
    stopSlide()
    dropClone()
    gal.classList.toggle('is-carousel', on)
    dotsBox.hidden = !on
    if (hintsBox) hintsBox.hidden = !on
    labelSlides(on)
    if (on) {
      gal.setAttribute('aria-roledescription', t.CAROUSEL)
      index = rest = current()
      progLeft = viewport.scrollLeft
      paint()
    } else {
      gal.removeAttribute('aria-roledescription')
    }
    sync()
  }

  reduce.addEventListener('change', () => {
    if (reduce.matches) stopSlide()
    set('reduced', reduce.matches)
  })

  // Manual swipes: the dots follow the scroll; when it settles, announce and wait.
  viewport.addEventListener(
    'scroll',
    () => {
      if (!s.carousel || anim) return
      const j = current()
      if (j !== index) {
        index = j
        paint()
      }
      settleSoon()
    },
    { passive: true }
  )

  // The person takes over: stop any slide at once.
  const takeOver = () => {
    stopSlide(true)
    progLeft = NaN
  }
  viewport.addEventListener('wheel', takeOver, { passive: true })

  // Finger or mouse down on the photos: stop; resume RESUME ms after release.
  viewport.addEventListener('pointerdown', () => {
    takeOver()
    set('pointerDown', true)
  })
  const release = () => {
    if (!s.pointerDown) return
    s.pointerDown = false
    hold()
    settleSoon()
  }
  addEventListener('pointerup', release)
  addEventListener('pointercancel', release)

  // Mouse hover over the photos (fine pointers only).
  viewport.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && set('hovered', true))
  viewport.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && set('hovered', false))

  // Keyboard focus on the rail (its one Tab stop, see galeria.js setPhotoButtons): arrow keys scroll it.
  const updateFocus = () => {
    const a = document.activeElement
    let visible = false
    try {
      visible = Boolean(a?.matches(':focus-visible'))
    } catch {}
    set('focused', Boolean(a && visible && viewport.contains(a)))
  }
  viewport.addEventListener('focusin', () => {
    takeOver()
    updateFocus()
  })
  viewport.addEventListener('focusout', () => setTimeout(updateFocus))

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
