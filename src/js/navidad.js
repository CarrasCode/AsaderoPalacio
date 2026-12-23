// Christmas theme: string lights and a greeting in the hero, light snow over the page and
// a Santa hat on the logo. Shown from 1 December to 6 January every year (Madrid date);
// the rest of the year nothing is shown. Styles: src/styles/navidad.css.
import { madridNow } from './status.js'

const START = '12-01'
const END = '01-06'

/** True from START to END, both included ('MM-DD'; the range crosses New Year). */
export function isChristmas(date = new Date()) {
  const day = madridNow(date).ymd.slice(5)
  return day >= START || day <= END
}

/** True while the announced closing days (24, 25, 31 Dec and 1 Jan) are not all past. */
export function hasClosuresAhead(date = new Date()) {
  const day = madridNow(date).ymd.slice(5)
  return day >= START || day === '01-01'
}

// The greeting is already in the page (src/components/Hero.astro), hidden until now.
function showGreeting() {
  const greeting = document.querySelector('[data-xmas-greeting]')
  if (!greeting) return
  greeting.querySelector('[data-xmas-closed]').hidden = !hasClosuresAhead()
  greeting.hidden = false
}

const random = (a, b) => a + Math.random() * (b - a)

function decoration(tag, className) {
  const el = document.createElement(tag)
  el.className = className
  el.setAttribute('aria-hidden', 'true')
  return el
}

const HAT = `<svg viewBox='0 0 100 84'>
  <path d='M14 64C16 34 34 10 58 8c18-1 29 14 31 36-8-9-15-12-21-11 7 9 12 19 14 31Z' fill='#d3282f'/>
  <path d='M68 33c7 9 12 19 14 31H66c1-12 0-22-4-31 2-1 4-1 6 0Z' fill='#a81c24'/>
  <circle cx='89' cy='49' r='10' fill='#fffaf0'/>
  <rect x='6' y='58' width='82' height='21' rx='10.5' fill='#fffaf0'/>
</svg>`

function addHats() {
  for (const logo of document.querySelectorAll('[data-logo-hat]')) {
    const hat = decoration('span', 'xmas-hat')
    hat.innerHTML = HAT
    logo.append(hat)
  }
}

function addLights(hero) {
  const colors = ['#ffc94d', '#f0644a', '#fff0c9', '#8cc27a']
  const lights = decoration('div', 'xmas-lights')
  let n = 0
  let html = ''
  // Enough 200px swags for a 4800px screen; the overflow is clipped.
  for (let i = 0; i < 24; i++) {
    html +=
      "<svg viewBox='0 0 200 64'><path class='wire' d='M0 0Q100 64 200 0'/>"
    for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const x = 200 * t
      const y = 128 * t * (1 - t)
      const color = colors[n % colors.length]
      const turn = n % 2 ? 'light light-odd' : 'light'
      html += `<g transform='translate(${x} ${y}) rotate(${(0.5 - t) * 25})'>
          <g class='${turn}' fill='${color}'>
            <circle class='glow' cy='11' r='13'/>
            <path d='M-3 5C-7 11-4 17 0 19 4 17 7 11 3 5Z'/>
          </g>
          <rect class='cap' x='-2.5' y='-1' width='5' height='6' rx='1'/>
        </g>`
      n++
    }
    html += '</svg>'
  }
  lights.innerHTML = html
  hero.append(lights)
}

// One canvas fixed over the whole window, below the header and the mobile call bar.
// With reduced motion there is no snow: still dots over the menu would look like marks.
function addSnow() {
  const canvas = decoration('canvas', 'xmas-snow')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  document.body.append(canvas)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const lightSections = [...document.querySelectorAll('.carta, .churros')]
  let width = 0
  let height = 0
  let flakes = []
  let frame = 0
  let last = 0

  function createFlake() {
    const depth = Math.random()
    return {
      x: random(0, width),
      y: random(0, height),
      r: 1.2 + depth * 2.4,
      speed: 18 + depth * 30,
      alpha: 0.45 + depth * 0.45,
      sway: random(6, 20),
      phase: random(0, Math.PI * 2)
    }
  }
  function tick(time) {
    const dt = Math.min((time - last) / 1000, 0.05)
    last = time
    ctx.clearRect(0, 0, width, height)
    const light = lightSections.map((el) => el.getBoundingClientRect())
    for (const f of flakes) {
      f.y += f.speed * dt
      if (f.y > height + 5) {
        f.y = -5
        f.x = random(0, width)
      }
      const x = f.x + Math.sin(time / 1800 + f.phase) * f.sway
      // White alone is lost on cream: there the flake is bigger, opaque and outlined.
      const onLight = light.some((box) => f.y >= box.top && f.y < box.bottom)
      ctx.globalAlpha = onLight ? Math.min(1, f.alpha + 0.35) : f.alpha
      ctx.beginPath()
      ctx.arc(x, f.y, onLight ? f.r + 0.8 : f.r, 0, Math.PI * 2)
      ctx.fill()
      if (onLight) ctx.stroke()
    }
    frame = requestAnimationFrame(tick)
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2)
    const oldWidth = width
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.fillStyle = '#fffdf6'
    ctx.strokeStyle = '#7f9db0'
    ctx.lineWidth = 1.4
    // Mobile browsers change only the height when their bar hides: keep the same flakes.
    if (width !== oldWidth) {
      flakes = Array.from({ length: width < 560 ? 20 : 45 }, createFlake)
    }
  }
  function update() {
    cancelAnimationFrame(frame)
    canvas.hidden = motion.matches
    if (!motion.matches) frame = requestAnimationFrame(tick)
  }

  new ResizeObserver(resize).observe(canvas)
  motion.addEventListener('change', update)
  update()
}

export function decorate() {
  showGreeting()
  addHats()
  addSnow()
  const hero = document.querySelector('.hero')
  if (hero) addLights(hero)
}
