// Churros live status (S8, S10): "Hoy hay churros / Hasta las 12:00", "Próximos churros / …",
// computed in Europe/Madrid time with the shared holiday list. Without JS (or if the
// status cannot be computed) the server-rendered fallback stays.
import { churrosStatus } from './status.js'

document.querySelectorAll('[data-churros-status]').forEach((box) => {
  const t = JSON.parse(box.dataset.i18n ?? '{}')
  const label = box.querySelector('[data-status-label]')
  const text = box.querySelector('[data-status-text]')
  const render = () => {
    const s = churrosStatus(new Date(), t)
    if (!s.text) return
    label.textContent = s.label
    text.textContent = s.text
  }
  render()
  setInterval(render, 60_000)
})
