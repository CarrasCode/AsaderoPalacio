// Churros live line (S8, S10): "Hoy hay churros hasta las 12:00" / "Próximos churros: …",
// computed in Europe/Madrid time with the shared holiday list. Without JS (or if the
// status cannot be computed) the server-rendered fallback line stays.
import { churrosStatus } from './status.js'

document.querySelectorAll('[data-churros-status]').forEach((line) => {
  const t = JSON.parse(line.dataset.i18n ?? '{}')
  const render = () => {
    const s = churrosStatus(new Date(), t)
    if (s.text) line.textContent = s.text
  }
  render()
  setInterval(render, 60_000)
})
