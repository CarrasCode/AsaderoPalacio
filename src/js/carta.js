// La carta: "No puedo tomar…" allergen filter (S6).
// The menu is server-rendered; this hides the dishes that CONTAIN a checked allergen.
// A dish with only TRACES of a checked allergen stays visible, marked with "*" next to its
// name and a "* Puede contener trazas de …" note in its allergen line (L31, "Mostrar con
// asterisco"). Strings come from the fieldset's data-i18n.

/**
 * Filter decision for one dish ({ alergenos, trazas }) and the checked allergens:
 * 'hide' when it contains any of them, 'traces' when it only may contain traces of
 * some of them, 'ok' otherwise.
 */
export function classify(dish, selected) {
  const contains = dish.alergenos ?? []
  const traces = dish.trazas ?? []
  if (selected.some((a) => contains.includes(a))) return 'hide'
  if (selected.some((a) => traces.includes(a))) return 'traces'
  return 'ok'
}

const fill = (template, values) =>
  template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match))

function joinList(items, lang) {
  try {
    return new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }).format(items)
  } catch {
    return items.join(', ')
  }
}

/** A visible "*" that screen readers skip (the note's words carry the meaning). */
function star() {
  const s = document.createElement('span')
  s.setAttribute('aria-hidden', 'true')
  s.textContent = '*'
  return s
}

const codes = (value) => (value ? value.split('|') : [])

function initCarta(section) {
  const filter = section.querySelector('[data-carta-filter]')
  if (!filter) return
  const t = JSON.parse(filter.dataset.i18n ?? '{}')
  const lang = t.lang ?? document.documentElement.lang ?? 'es'
  const boxes = [...filter.querySelectorAll('input[type="checkbox"]')]
  const result = filter.querySelector('[data-carta-result]')
  const clear = filter.querySelector('[data-carta-clear]')
  const items = [...section.querySelectorAll('.carta-item')].map((el) => ({
    el,
    dish: { alergenos: codes(el.dataset.a), trazas: codes(el.dataset.t) },
    star: el.querySelector('.carta-star'),
    note: el.querySelector('[data-carta-note]')
  }))
  const lists = [...section.querySelectorAll('[data-carta-list]')]
  const name = (a) => (t.ALLERGENS?.[a] ?? a).toLocaleLowerCase(lang)

  function apply() {
    const selected = boxes.filter((b) => b.checked).map((b) => b.value)
    let shown = 0
    let traced = 0
    for (const { el, dish, star: mark, note } of items) {
      const kind = classify(dish, selected)
      el.hidden = kind === 'hide'
      if (kind !== 'hide') shown++
      const traces = kind === 'traces'
      if (traces) traced++
      if (mark) mark.hidden = !traces
      if (note) {
        note.hidden = !traces
        note.replaceChildren()
        if (traces) {
          const list = selected.filter((a) => dish.trazas.includes(a)).map(name)
          note.append(star(), ' ', fill(t.TRACE_NOTE, { list: joinList(list, lang) }))
        }
      }
    }
    for (const list of lists) {
      const empty = list.querySelector('[data-carta-empty]')
      if (empty) empty.hidden = Boolean(list.querySelector('.carta-item:not([hidden])'))
    }

    filter.classList.toggle('is-active', selected.length > 0)
    clear.hidden = selected.length === 0
    result.textContent = ''
    if (!selected.length) return

    // "Mostrando <b>X de 11</b> platos sin gluten." + " * Puede contener trazas." when a shown dish has traces
    const [before, after = ''] = fill(t.RESULT, { list: joinList(selected.map(name), lang) }).split('{count}')
    const count = document.createElement('b')
    count.textContent = fill(t.RESULT_COUNT, { shown, total: items.length })
    result.append(before, count, after)
    if (traced) result.append(' ', star(), ' ', t.RESULT_TRACES)
  }

  filter.addEventListener('change', apply)
  clear.addEventListener('click', () => {
    for (const b of boxes) b.checked = false
    apply()
    boxes[0]?.focus()
  })
  apply()
}

if (typeof document !== 'undefined') document.querySelectorAll('.carta').forEach(initCarta)
