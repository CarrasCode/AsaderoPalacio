# Redesign: combined direction (artboard 04)

Implement the approved design `design/asadero-redesign/04-combinada.html` in the Astro site (ES default, EN under `/en/`).
Design tokens and business facts: `design/system.md`. Branch: `feat/redesign-combinada` (from `main` @ 928c505).

## Specs

- **S1 — Approved design and brand colours.** The site must reproduce artboard `design/asadero-redesign/04-combinada.html` (the template source with readable markup is `/tmp/asadero-tpl/04-combinada.html` when present; otherwise read the built artboard). User: "Vale vamos a ir con este diseñó". Colours: "Los colres que tenemos de del grante y el dorado los mantenemos porque son los colroes del negocio, podemos jugar con ellosy con colores que queden bien." Use only the tokens in `design/system.md` (granate #681515, tinta #2c1a07, oro #f69c0f, oro viejo #ca9a41, crema #f2ecbe, arena #e2c799, cobre #c08261). Fonts: the project's own files in `public/fonts/` (Lora for headings, Open Sans for body), no remote fonts.
- **S2 — No prices.** User: "SIn precions." No price is rendered anywhere (data in `src/data/products.ts` may keep them).
- **S3 — Closing time.** User: "16:00 esta bien". Every hours text says 8:00–16:00 (the old 16:30 must disappear).
- **S4 — Phone orders only.** User: "No tiene wasap para encargos, son por telefono." Actions are `tel:` links to 958 78 13 60 and 644 47 38 27; no WhatsApp, no online ordering.
- **S5 — Front page (hero).** User: "la portada de la 1". Big logo in the hero: "Aqui me gustaria Que pusieras el logo en grande que se vea mas". The small header logo is hidden while the big hero logo is visible and appears when scrolling ("Si haz eso"). Status line is a small uppercase label + serif sentence with no border: "el bage de cerrrado abirmos elvierenes a las 8 nes muy de IA que encaje mas con nuestro diseño", "Quita ese borde dorado de la izquierda, muy de IA". Hero lede: "Sin aditivos ni conservantes. Resérvalo por teléfono y no te quedes sin el tuyo." Gold info strip: Horario 8:00–16:00 (Viernes a domingo y festivos) · Churros y chocolate 8:00–12:00 (Sábados, domingos y festivos) · C/ San José, 21 (Dúrcal, Granada). Mobile: "Menú" toggle (aria-expanded, Escape closes and returns focus) and a fixed bottom bar "Llamar" / "Cómo llegar".
- **S6 — Carta.** User: "la carta de la 2". Cream section with the "No puedo tomar…" allergen filter; comments: "Esto quitalo" (no intro paragraph), "Hay pocos productos de frio para poner dos columas se sobrecarga mas una que la otra" (full-width "Calientes" heading + its items in a 2-column grid, then "Fríos y salsas" the same; 1 column on mobile), "Innceceasrio" (no "Mostrando los 12 platos." when no filter; with a filter active show the short result and "Quitar filtro"), closing line "No te quedes sin tu pedido: resérvalo llamando al 958 78 13 60" (user: "Lo de listo al llegar no es asi, se puede encargar pero luego hay que esperar."). Each dish shows "Contiene:" / "Puede contener trazas de:" / "Sin alérgenos" from `src/data/products.ts`; "Novedad" badge on Empanadillas argentinas and Canelones de paté.
- **S7 — Gallery and scroll animations.** User: "y podemos usar scroll animations y las fotos de la agleria". Gallery section with the real photos of `public/images/galeria/` (inventory `src/data/galeria.json`): desktop scroll-driven horizontal track (pinned) with progress, accessible lightbox (dialog, prev/next, Escape, focus return); mobile and reduced motion: swipe rail, no pinning. No visible description or hint texts ("Innecesario" ×2); a visually hidden description is allowed. Animations: section reveal, hero photo parallax, gallery track, "1995" scale-in; transform/opacity only; `prefers-reduced-motion: reduce` shows final states with no travel; content visible without JS.
- **S8 — Churros.** Eyebrow "Fines de semana y festivos"; title "Churros y chocolate para llevar o tomar" (user: "para llevar o tomar"); no "Recién hechos…" sentence ("Innecesario"); hours block "Sábados, domingos y festivos · 8:00–12:00" with no gold border ("Quita el borde dorado").
- **S9 — Historia.** "Desde 1995" block; text ends "…y una vitrina de platos caseros." (user: "Los platos caseros no cambian con la temporada").
- **S10 — Live status with holidays.** User choice: "Aviso en vivo + lista de festivos editable". Open Friday–Sunday and holidays 8:00–16:00; churros Saturday, Sunday and holidays 8:00–12:00. Holidays come from one editable data file (dates `YYYY-MM-DD`) with a comment explaining how to update it yearly. Status is computed in the browser (Europe/Madrid local time) so a static build stays correct. States: "Abierto ahora · Hasta las 16:00", "Hoy abrimos · A las 8:00", "Cerrado · Abrimos <next opening day> a las 8:00" (next opening day accounts for holidays); EN equivalents.
- **S11 — Single page.** User choice: "Una sola página y redirigir las antiguas". All content on `/` (and `/en/`); `/about` → `/#historia`, `/gallery` → `/#galeria` and their `/en/` equivalents redirect to the matching section of the matching language. Navigation: La carta, Galería, Churros, Desde 1995, Cómo llegar, EN/ES, Llamar.
- **S12 — Bilingual (existing behaviour to keep).** Every visible string exists in `src/i18n/es.json` and `src/i18n/en.json`; `/en/` renders the same page in English with the language switch.
- **S13 — Discard navy experiment.** User choice: "Descartarlos definitivamente" for the uncommitted navy changes in `src/`.

## Tasks

- T1 — S13 — inline — discard uncommitted `src/` changes, create branch — done (no commit needed)
- T2 — S1, S3, S4, S5, S10, S12 — worker — tokens/fonts, Layout, header, hero, info strip, live status + holidays file, footer, mobile bar, i18n — commit: pending
- T3 — S2, S6, S12 — worker — carta section with allergen filter — commit: pending
- T4 — S7, S8, S9, S12 — worker — gallery + lightbox, churros, historia, visita, scroll animations — commit: pending
- T5 — S11, S12 — worker — single-page assembly, redirects, remove obsolete components/pages and unused deps, build — commit: pending
- T6 — S1–S12 — gentle-ai-verify — independent verification (Risk: item 6, no automated tests cover the site) — pending

## Log

- L1 — User (original request): "Quiero que hagamos un rediseñó de la pagina web, busca cuales son unos buenos referentes y dame ideas"
- L2 — User: "Los colres que tenemos de del grante y el dorado los mantenemos porque son los colroes del negocio, podemos jugar con ellosy con colores que queden bien. SIn precions. 16:00 esta bien No tiene wasap para encargos, son por telefono."
- L3 — Directions 01 Brasa, 02 Mostrador, 03 Rótulo written to `design/asadero-redesign/`. User: "Si me gustaria combiar lo mejor de cada una, dirai que la portada de la 1 , la carta de la 2, y podemos usar scroll animations y las fotos de la agleria" → artboard 04-combinada.
- L4 — Canvas comment l9s6sm6z: "Aqui me gustaria Que pusieras el logo en grande que se vea mas". User: "Si haz eso y el bage de cerrrado abirmos elvierenes a las 8 nes muy de IA que encaje mas con nuestro diseño".
- L5 — 12 canvas comments applied to 04 (zvznc72h, r1rvjgn7, 5fdaqfyt, 04uepczs, dmzs39lp, cyrdq7y0, vmmuoyxa, jpq0wtl5, rndoxz4j, pgbbme18, 8d5bksef, 0rfjv1fc); facts: churros also on holidays; phone orders reserve but customers may wait; homemade dishes do not change with the season.
- L6 — User: "Vale vamos a ir con este diseñó". Decisions: navy changes "Descartarlos definitivamente"; holidays "Aviso en vivo + lista de festivos editable"; pages "Una sola página y redirigir las antiguas". Chosen artboard: `04-combinada.html`; 01–03 are alternatives.
- L7 — T1 done: `git checkout -- src/` and branch `feat/redesign-combinada` created from `main` @ 928c505.
