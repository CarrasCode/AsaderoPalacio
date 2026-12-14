// La carta: "No puedo tomar…" allergen filter (S6).
// The menu is server-rendered; this only hides dishes that contain (or may contain
// traces of) any checked allergen. Strings come from the fieldset's data-i18n.

const fill = (template, values) =>
  template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match))

function joinList(items, lang) {
  try {
    return new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }).format(items)
  } catch {
    return items.join(', ')
  }
}

function initCarta(section) {
  const filter = section.querySelector('[data-carta-filter]')
  if (!filter) return
  const t = JSON.parse(filter.dataset.i18n ?? '{}')
  const lang = t.lang ?? document.documentElement.lang ?? 'es'
  const boxes = [...filter.querySelectorAll('input[type="checkbox"]')]
  const result = filter.querySelector('[data-carta-result]')
  const clear = filter.querySelector('[data-carta-clear]')
  const items = [...section.querySelectorAll('.carta-item')]
  const lists = [...section.querySelectorAll('[data-carta-list]')]

  function apply() {
    const selected = boxes.filter((b) => b.checked).map((b) => b.value)
    let shown = 0
    for (const item of items) {
      const has = (item.dataset.a ?? '').split('|')
      const hide = selected.some((a) => has.includes(a))
      item.hidden = hide
      if (!hide) shown++
    }
    for (const list of lists) {
      const empty = list.querySelector('[data-carta-empty]')
      if (empty) empty.hidden = Boolean(list.querySelector('.carta-item:not([hidden])'))
    }

    filter.classList.toggle('is-active', selected.length > 0)
    clear.hidden = selected.length === 0
    result.textContent = ''
    if (!selected.length) return

    // "Mostrando <b>X de 12</b> platos sin … (incluidas trazas)."
    const names = selected.map((a) => (t.ALLERGENS?.[a] ?? a).toLocaleLowerCase(lang))
    const [before, after = ''] = fill(t.RESULT, { list: joinList(names, lang) }).split('{count}')
    const count = document.createElement('b')
    count.textContent = fill(t.RESULT_COUNT, { shown, total: items.length })
    result.append(before, count, after)
  }

  filter.addEventListener('change', apply)
  clear.addEventListener('click', () => {
    for (const b of boxes) b.checked = false
    apply()
    boxes[0]?.focus()
  })
  apply()
}

document.querySelectorAll('.carta').forEach(initCarta)
