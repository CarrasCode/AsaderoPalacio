// Scroll animations (S7). Transform/opacity only; content is visible without JS
// (motion.css only hides .rv under html.js) and with prefers-reduced-motion: reduce
// (everything gets its final state at once, no parallax).
// - Reveal: IntersectionObserver adds .in to every .rv when it enters the viewport.
// - Hero photo parallax and "1995" scale-in: CSS scroll-driven animations where
//   supported (motion.css); otherwise "1995" uses the reveal and the hero uses rAF.

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const SDA = Boolean(window.CSS?.supports?.('animation-timeline: view()'))

// Without scroll-driven animations "1995" falls back to the plain reveal.
const year = document.querySelector('[data-year]')
if (year && !SDA) year.classList.add('rv')

const items = document.querySelectorAll('.rv')
if ('IntersectionObserver' in window && !reduce.matches) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    },
    { threshold: 0 }
  )
  items.forEach((el) => io.observe(el))
  // Switching to reduced motion mid-visit shows everything at once.
  reduce.addEventListener('change', () => {
    if (reduce.matches) items.forEach((el) => el.classList.add('in'))
  })
} else {
  items.forEach((el) => el.classList.add('in'))
}

// Hero photo: slow drift + slight zoom while the hero scrolls away (rAF fallback).
const heroImg = document.querySelector('.hero-photo img')
if (heroImg && !SDA) {
  let raf = 0
  const tick = () => {
    raf = 0
    if (reduce.matches) {
      heroImg.style.transform = ''
      return
    }
    const p = Math.min(scrollY / (innerHeight * 0.9), 1)
    heroImg.style.transform = `translateY(${p * 6}%) scale(${1.02 + p * 0.12})`
  }
  addEventListener('scroll', () => (raf ||= requestAnimationFrame(tick)), { passive: true })
  reduce.addEventListener('change', tick)
  tick()
}
