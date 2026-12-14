// Header behaviour: small logo appears once the big hero logo scrolls away,
// and the mobile "Menú" toggle (aria-expanded, Escape closes and returns focus).
const top = document.getElementById('top')

if (top) {
  // Small header logo: hidden while the hero logo is visible.
  const big = document.querySelector('[data-hero-logo]')
  if (big && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => top.classList.toggle('show-logo', !entry.isIntersecting),
      { rootMargin: `-${top.offsetHeight}px 0px 0px 0px` }
    ).observe(big)
  } else {
    top.classList.add('show-logo')
  }

  // Mobile menu.
  const button = top.querySelector('.menu-btn')
  const setOpen = (open) => {
    top.classList.toggle('open', open)
    button?.setAttribute('aria-expanded', String(open))
  }
  button?.addEventListener('click', () => setOpen(!top.classList.contains('open')))
  top.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && top.classList.contains('open')) {
      setOpen(false)
      button?.focus()
    }
  })
}
