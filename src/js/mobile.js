// Header behaviour: small logo appears once the big hero logo scrolls away,
// and the mobile burger toggle (aria-expanded + aria-label, Escape closes and
// returns focus).
const top = document.getElementById('top')

if (top) {
  // Small header logo: hidden while the hero logo is visible. The observer's top
  // margin is the real header height, which changes with --top at 560px, so it is
  // rebuilt when that height changes.
  const big = document.querySelector('[data-hero-logo]')
  if (big && 'IntersectionObserver' in window) {
    let io
    let height = 0
    const observe = () => {
      if (top.offsetHeight === height) return
      height = top.offsetHeight
      io?.disconnect()
      io = new IntersectionObserver(
        ([entry]) => top.classList.toggle('show-logo', !entry.isIntersecting),
        { rootMargin: `-${height}px 0px 0px 0px` }
      )
      io.observe(big)
    }
    observe()
    addEventListener('resize', observe)
  } else {
    top.classList.add('show-logo')
  }

  // Mobile menu: one setter for click, nav-link click and Escape.
  const button = top.querySelector('.menu-btn')
  const setMenu = (open) => {
    top.classList.toggle('open', open)
    if (!button) return
    button.setAttribute('aria-expanded', String(open))
    const label = open ? button.dataset.labelClose : button.dataset.labelOpen
    if (label) button.setAttribute('aria-label', label)
  }
  button?.addEventListener('click', () => setMenu(!top.classList.contains('open')))
  top.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && top.classList.contains('open')) {
      setMenu(false)
      button?.focus()
    }
  })
}
