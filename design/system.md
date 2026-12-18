# Asadero Palacio — Design system (synced from the implemented site)

Synced read-only from the code on branch `feat/redesign-combinada` (redesign of artboard `design/asadero-redesign/04-combinada.html`, feature `odd/tasks/redesign-combinada.md`). Every value below exists in the named source; nothing is invented. Rows under "literal values" are hard-coded values that recur in the CSS but are not custom properties. Colours, radii and easing are tokens only: no raw hex colour appears in `src/` outside the `:root` block of `src/styles/global.css`, except the `<meta name="theme-color">` attribute (HTML cannot read CSS custom properties).

History: the uncommitted navy "El Puesto Numerado" experiment was discarded for good (L6/L7); the brand stays granate + gold.

## Colors

Custom properties in `:root`.

| Token | Value | Usage | Source |
| --- | --- | --- | --- |
| `--granate` | `#681515` | Brand ground: header, hero, Historia, Visita card, lightbox button hover text; headings, eyebrow, pills and focus ring on crema | `src/styles/global.css` |
| `--tinta` | `#2c1a07` | Page background (`body`), Galería, lightbox, call bar; text on oro and crema | `src/styles/global.css` |
| `--oro` | `#f69c0f` | Primary button, info strip, eyebrow on dark, status label (open), focus ring, "1995", Novedad badge, gallery progress, active carousel dot (16px pill) | `src/styles/global.css` |
| `--oro-viejo` | `#ca9a41` | Hairlines: call bar top border, mobile nav border, carta thumbnail ring, lightbox ring, gallery scrollbar | `src/styles/global.css` |
| `--crema` | `#f2ecbe` | Body text on dark; Carta and Churros ground; outline button; button hover fill | `src/styles/global.css` |
| `--arena` | `#e2c799` | Secondary text on dark (lede, captions, footer, closed status label); allergen filter panel; carta item dividers | `src/styles/global.css` |

Alpha tokens (a brand colour plus alpha; the suffix is the opacity in %), also in `:root`:

| Token | Value | Usage | Source |
| --- | --- | --- | --- |
| `--oro-viejo-27` | `#ca9a4144` | Footer top border; gallery progress track | `src/styles/global.css` → `src/components/Footer.astro`, `src/styles/galeria.css` |
| `--oro-viejo-33` | `#ca9a4155` | Header bottom border | `src/styles/global.css` → `src/components/Header.astro` |
| `--tinta-13` | `#2c1a0722` | Info strip cell dividers | `src/styles/global.css` → `src/components/InfoStrip.astro` |
| `--tinta-40` | `#2c1a0766` | Hero logo drop shadow; carousel dots pill and side swipe hints (over a `blur(6px) brightness(0.7)` backdrop) | `src/styles/global.css` → `src/components/Hero.astro`, `src/styles/galeria.css` |
| `--tinta-90` | `#2c1a07e6` | Lightbox backdrop | `src/styles/global.css` → `src/styles/galeria.css` |

Colour literal values (the only ones left):

| Literal | Value | Usage | Source |
| --- | --- | --- | --- |
| `theme-color` | `#681515` (= `--granate`) | Browser UI colour (meta attribute, cannot use CSS vars) | `src/layouts/Layout.astro`, `src/components/Redirect.astro` |

Contrast pairs used by the site: crema on granate, crema/arena/oro on tinta, tinta on oro, granate/tinta on crema and arena.

## Typography

| Token | Value | Usage | Source |
| --- | --- | --- | --- |
| `--serif` | `'Lora', 'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif` | h1–h3, dish names, status sentence, info strip values, "1995", carta call line | `src/styles/global.css` |
| `--sans` | `'Open Sans', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif` | Body, nav, buttons, labels, carta section headings (h3) | `src/styles/global.css` |

Font files (self-hosted latin subsets from Fontsource, OFL; `@font-face` in `src/styles/global.css`, `font-display: swap`; Lora 700 is preloaded in `src/layouts/Layout.astro`). Every weight and style the CSS uses has its own file, so nothing is synthesised; the CSS uses weights 400, 600 and 700 only (no 800).

| Face | Value | Usage | Source |
| --- | --- | --- | --- |
| `Lora 400 normal` | `/fonts/lora-latin-400-normal.woff2` | Carta call line ("No te quedes sin tu pedido…") | `public/fonts/lora-latin-400-normal.woff2` |
| `Lora 700 normal` | `/fonts/lora-latin-700-normal.woff2` | Headings, dish names, status sentence, info strip values | `public/fonts/lora-latin-700-normal.woff2` |
| `Lora 400 italic` | `/fonts/lora-latin-400-italic.woff2` | Carta empty-section message | `public/fonts/lora-latin-400-italic.woff2` |
| `Lora 700 italic` | `/fonts/lora-latin-700-italic.woff2` | Hero h1 `em` | `public/fonts/lora-latin-700-italic.woff2` |
| `Open Sans 400 normal` | `/fonts/open-sans-latin-400-normal.woff2` | Body text | `public/fonts/open-sans-latin-400-normal.woff2` |
| `Open Sans 600 normal` | `/fonts/open-sans-latin-600-normal.woff2` | Nav links, info strip sub-lines, lightbox counter | `public/fonts/open-sans-latin-600-normal.woff2` |
| `Open Sans 700 normal` | `/fonts/open-sans-latin-700-normal.woff2` | Buttons, eyebrows, labels, pills, badges | `public/fonts/open-sans-latin-700-normal.woff2` |

Type scale (literal values):

| Style | Value | Usage | Source |
| --- | --- | --- | --- |
| `body` | `1.0625rem / 1.55, --sans 400` | Running text (carta: line-height 1.6) | `src/styles/global.css`, `src/styles/carta.css` |
| `h1, h2, h3` | `--serif 700, line-height 1.08, letter-spacing -0.01em, text-wrap: balance` | Base heading style (balanced lines: no orphan word such as "especias / naturales") | `src/styles/global.css` |
| `.hero h1` | `clamp(2.4rem, 3.7vw, 3.5rem)` (2.4rem ≤560px) | Hero title; `em` italic in oro | `src/components/Hero.astro` |
| `.historia .year` | `clamp(5rem, 11vw, 9rem)` (≥901px: `clamp(5rem, 11vw, 10.5rem)`), line-height 0.9 | "1995" | `src/styles/secciones.css` |
| `.churros h2` | `clamp(2.4rem, 4.5vw, 3.8rem)` (≥901px: `clamp(2.6rem, 4.6vw, 4.4rem)`) | Section title | `src/styles/secciones.css` |
| `.carta-head h2` | `clamp(2.4rem, 4.5vw, 3.6rem)` | Section title | `src/styles/carta.css` |
| `.gal-head h2` | `clamp(2.2rem, 4vw, 3.4rem)` | Section title | `src/styles/galeria.css` |
| `.historia h2` | `clamp(2rem, 3.5vw, 2.8rem)` (≥901px: `clamp(2.2rem, 3.6vw, 3.4rem)`) | Section title | `src/styles/secciones.css` |
| `.visita-card h2` | `2.4rem` | Card title | `src/styles/secciones.css` |
| `.churros-when strong` | `2rem` (≥901px: `clamp(2.4rem, 4.2vw, 3.8rem)`), --serif | Churros hours "8:00–12:00" |
| `.churros-when` | `1.1rem` (≥901px: `clamp(1.15rem, 1.4vw, 1.4rem)`) | Churros days and live line |
| `.historia-text` | `1.1rem` (≥901px: `clamp(1.1rem, 1.3vw, 1.3rem)`), max-width 46ch | Historia text | `src/styles/secciones.css` |
| `.visita-card dd a` | `1.6rem`, --serif 700 | Phone numbers | `src/styles/secciones.css` |
| `.carta-call` | `1.5rem` (1.25rem ≤560px), --serif | "No te quedes sin tu pedido…" line | `src/styles/carta.css` |
| `.carta-item h4` | `1.45rem`, --serif 700, line-height 1.2 | Dish name | `src/styles/carta.css` |
| `.status span` | `1.4rem`, --serif 700, line-height 1.2 | Status sentence | `src/components/Status.astro` |
| `.strip dd` | `1.35rem`, --serif 700, line-height 1.25 | Info strip value | `src/components/InfoStrip.astro` |
| `.lede` | `1.2rem`, max-width 34ch | Hero lede | `src/components/Hero.astro` |
| `.carta-sec h3` | `1.15rem`, --sans 700, uppercase, letter-spacing 0.2em | "Calientes" / "Fríos y salsas" | `src/styles/carta.css` |
| `.eyebrow` | `0.8rem` (Churros ≥901px: `0.95rem`), 700, uppercase, letter-spacing 0.16em | Section kicker (oro on dark, granate on crema) | `src/styles/global.css` |
| `.strip dt` | `0.78rem`, 700, uppercase, letter-spacing 0.14em | Info strip label | `src/components/InfoStrip.astro` |
| `.status b` | `0.76rem`, 700, uppercase, letter-spacing 0.18em | Status label | `src/components/Status.astro` |
| `.visita-card dt` | `0.75rem`, 700, uppercase, letter-spacing 0.14em | Visita labels | `src/styles/secciones.css` |
| `.carta-item h4 em` | `0.7rem`, --sans 700, uppercase, letter-spacing 0.12em | Novedad badge | `src/styles/carta.css` |
| `.carta-alg` | `0.85rem` | Allergen line | `src/styles/carta.css` |

## Spacing

Layout custom properties.

| Token | Value | Usage | Source |
| --- | --- | --- | --- |
| `--wrap` | `min(1280px, 100% - 2.5rem)` | Content width of `.wrap` (max 1280px, 1.25rem side gutters) | `src/styles/global.css` |
| `--pad` | `max(1.25rem, (100vw - 1280px) / 2)` | Gallery track side padding and hero copy column (gutter + 5/12 of the content width, copy left padding), aligned with `.wrap` | `src/styles/global.css`, `src/components/Hero.astro` |
| `--top` | `5.5rem` (`4.75rem` ≤560px) | Sticky header height (plus its 1px bottom hairline); `scroll-padding-top`, hero min-height, mobile nav panel offset, gallery pin offset and view-timeline inset | `src/styles/global.css` |
| `--sec-y` | `clamp(3.5rem, 7vw, 6.5rem)` | Vertical padding of every `section` (hero and pinned gallery: 0; Churros and Historia ≥901px: 1.25 × `--sec-y`) |
| `--media-h` | `clamp(320px, min(40vw, 58vh), 600px)` | Shared desktop (≥901px) photo height: Churros photos, Historia photos (− 3rem, second offset 3rem), Visita row min-height; the pinned gallery caps its photos at 1.25 × it, so the gallery stays the largest but never dwarfs the next sections | `src/styles/global.css` |
| `--gh` | `clamp(180px, 40vw, 400px)`; pinned: `clamp(220px, 100vh − --top − 2 × --gal-y − --gal-chrome, min(1.25 × --media-h, 720px))`, lowered by `src/js/galeria.js` when a caption wraps | Gallery photo height (no-JS rail; pinned strip fills the pinned area) | `src/styles/galeria.css`, `src/js/galeria.js` |
| `--gal-y` | `clamp(1rem, 4.5vh, 3.5rem)` | Pinned gallery: space above the heading and below the progress bar (spare height when the photos hit their cap goes 3 : 2 above / below the block via `::before` / `::after` flex spacers whose negative margins cancel the flex gap, so the band left after the pin releases stays short) | `src/styles/galeria.css` |
| `--gal-chrome` | `0.8rem × 1.55 + clamp(2.2rem, 4vw, 3.4rem) × 1.08 + 2 × 1.75rem + 0.55rem + 0.9rem × 1.55 + 3px` | Pinned gallery: eyebrow + h2 line, two flex gaps, caption row, progress bar (keep in sync with `.gal-head h2`) | `src/styles/galeria.css` |
| `--ch` | `max(200px, min(58vw, 60vh, 520px))` | Carousel: cap for `--ph` | `src/styles/galeria.css` |
| `--ph` | `min(--ch, (100cqw − 2 × --pad) / 1.7778)` (`100vw` without container units) | Carousel: every photo's height (a 16:9 photo across the gutters), so slides never change height and landscape photos leave no empty band; positions the dots | `src/styles/galeria.css` |
| `--ar` | photo width / height, inline per slide | Carousel: photo width `--ph × --ar` (max 100%), set before the lazy image loads | `src/components/Galeria.astro`, `src/styles/galeria.css` |

Spacing literal values:

| Literal | Value | Usage | Source |
| --- | --- | --- | --- |
| `two-column gap` | `clamp(2rem, 5vw, 5rem)` | Churros and Historia grids | `src/styles/secciones.css` |
| `visita gap` | `clamp(2rem, 4vw, 4rem)` | Visita grid (7fr / 5fr) | `src/styles/secciones.css` |
| `carta column gap` | `clamp(2rem, 5vw, 4.5rem)` | 2-column dish grid | `src/styles/carta.css` |
| `hero copy padding` | `clamp(2rem, min(5vw, 6vh), 5rem) clamp(1.25rem, 4vw, 4rem)`, left `max(clamp(1.25rem, 4vw, 4rem), --pad)`; gap `1.4rem` | Hero text column (`--pad` + 5/12 of the content width; = 5fr / 7fr up to 1320px) | `src/components/Hero.astro` |
| `.btn padding` | `0.8rem 1.3rem`; gap `0.6rem` | Buttons | `src/styles/global.css` |
| `photo grid gap` | `1rem` | Churros and Historia photo pairs | `src/styles/secciones.css` |
| `gallery track gap` | `1.1rem` | Between gallery photos | `src/styles/galeria.css` |
| `header logo padding` | `0.625rem` block (≤560px: `0.5rem`) | Breathing room above and below the header logo; sets `--top` | `src/components/Header.astro` |
| `info strip cell` | `1.4rem 1.5rem` (≤900px: `1rem 0`, centred) | Info strip cells | `src/components/InfoStrip.astro` |
| `max text width` | `34ch` (lede), `46ch` (Historia text) | Line length | `src/components/Hero.astro`, `src/styles/secciones.css` |
| `max lightbox width` | `min(1100px, 94vw)`, image `min(72vh, 720px)` | Lightbox | `src/styles/galeria.css` |

Breakpoints (literal values):

| Literal | Value | Usage | Source |
| --- | --- | --- | --- |
| `max-width 1100px` | `@media (max-width: 1100px)` | Tighter header nav gap | `src/components/Header.astro` |
| `max-width 900px` | `@media (max-width: 900px)` | Mobile layout: burger toggle, call bar on, single-column hero (copy first, 16:9 photo inside the gutters), centred info strip, single-column sections, 72px dish thumbnails | `src/components/Header.astro`, `src/components/CallBar.astro`, `src/components/Hero.astro`, `src/components/InfoStrip.astro`, `src/styles/secciones.css`, `src/styles/carta.css` |
| `max-width 700px` | `@media (max-width: 700px)` | Carta dishes in 1 column | `src/styles/carta.css` |
| `max-width 560px` | `@media (max-width: 560px)` | `--top` 4.75rem, 124px header logo, smaller hero logo and h1, smaller carta call line | `src/styles/global.css`, `src/components/Header.astro`, `src/components/Hero.astro`, `src/styles/carta.css` |
| `min-width 901px` | `(min-width: 901px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)` | Gallery pins; otherwise it is the automatic carousel | `src/js/galeria.js` |
| `min-width 901px` (sections) | `@media (min-width: 901px)` | Desktop scale of Churros / Historia / Visita: `--media-h` photos, 1.25 × `--sec-y` padding, larger type | `src/styles/secciones.css` |

Target sizes: `.btn` `min-height: 48px` (`src/styles/global.css`); header "Llamar" button, pills, "Quitar filtro", lightbox buttons, burger button (44×44), mobile language link and Visita phone links `44px` (`src/components/Header.astro`, `src/styles/carta.css`, `src/styles/galeria.css`, `src/styles/secciones.css`). The carousel has no buttons and no tap targets: its dots and side hints are `aria-hidden` indicators with `pointer-events: none`, and the photos are not buttons there (tapping does nothing; the person swipes). Only in the pinned desktop strip is each photo a button (the whole photo) that opens the lightbox.

## Radius

Custom properties in `:root` (`src/styles/global.css`); circles keep the literal `50%`.

| Token | Value | Usage | Source |
| --- | --- | --- | --- |
| `--r` | `6px` | Buttons, skip link, photos (incl. the ≤900px hero photo), Visita card, allergen filter panel, gallery tiles, lightbox and its buttons | `src/styles/global.css`, `src/styles/secciones.css`, `src/styles/carta.css`, `src/styles/galeria.css` |
| `--r-sm` | `4px` | Focus ring, language link, burger button, hero photo caption, lightbox image | `src/styles/global.css`, `src/components/Header.astro`, `src/components/Hero.astro`, `src/styles/galeria.css` |
| `--r-xs` | `3px` | Novedad badge, gallery progress bar | `src/styles/carta.css`, `src/styles/galeria.css` |
| `--r-pill` | `999px` | Allergen pills, carousel dots and their pill, inner side of the carousel swipe hints | `src/styles/carta.css`, `src/styles/galeria.css` |

| Literal | Value | Usage | Source |
| --- | --- | --- | --- |
| `radius round` | `50%` | Carta dish thumbnails | `src/styles/carta.css` |

## Shadows

No shadow tokens; the site is flat. Literal values only.

| Literal | Value | Usage | Source |
| --- | --- | --- | --- |
| `ring oro-viejo` | `0 0 0 1px var(--oro-viejo)` | Carta thumbnail ring (with 3px crema border); lightbox edge | `src/styles/carta.css`, `src/styles/galeria.css` |
| `hero logo shadow` | `drop-shadow(0 6px 18px var(--tinta-40))` | Big hero logo (`filter`) | `src/components/Hero.astro` |

## Motion

| Token | Value | Usage | Source |
| --- | --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | The only easing: reveal, header logo, gallery photo hover zoom | `src/styles/global.css` |
| `--d` | `0ms` default; set inline per element | Reveal stagger delay (`transition-delay`) | `src/styles/motion.css` |
| `--dist` | set by JS (px) | Pinned gallery travel distance | `src/styles/galeria.css`, `src/js/galeria.js` |

Motion literal values:

| Literal | Value | Usage | Source |
| --- | --- | --- | --- |
| `reveal` | `opacity 0 → 1, translateY(24px) → none, 0.6s var(--ease-out)` | `.rv` elements under `html.js`, triggered by IntersectionObserver (threshold 0) | `src/styles/motion.css`, `src/js/reveal.js` |
| `stagger carta` | `(i % 6) × 70ms` | Dish items | `src/components/Carta.astro` |
| `stagger galería` | `(i % 4) × 80ms` | Gallery photos | `src/components/Galeria.astro` |
| `second column delay` | `120ms` | Churros text, Historia photos, Visita card | `src/components/Churros.astro`, `src/components/Historia.astro`, `src/components/Visita.astro` |
| `header logo` | `opacity/transform translateY(-8px)/visibility 0.35s var(--ease-out)` | Small header logo appears after the hero logo scrolls under the header (observer top margin = real header height, rebuilt when it changes) | `src/components/Header.astro`, `src/js/mobile.js` |
| `burger → X` | lines rotate ±45° / middle fades, `transform 0.25s` + `opacity 0.2s var(--ease-out)` | Mobile menu button when open (instant under reduced motion) | `src/components/Header.astro` |
| `gallery hover` | `transform scale(1.03) 0.35s var(--ease-out)` | Pinned gallery photo button hover/focus (never in the carousel) | `src/styles/galeria.css` |
| `hero-drift` | `scale(1.02) → translateY(6%) scale(1.14)`, scroll timeline `0 → 90vh` | Hero photo parallax (rAF fallback without scroll-driven animations) | `src/styles/motion.css`, `src/js/reveal.js` |
| `year-in` | `opacity 0.2, scale(0.8) → none`, view timeline `entry 0% → cover 40%` | "1995" scale-in (falls back to the reveal) | `src/styles/motion.css`, `src/js/reveal.js` |
| `carousel autoplay` | next photo every `4000ms` (`INTERVAL`), loops last → first; resumes `6000ms` (`RESUME`) after a swipe, release or lightbox close | Galería carousel | `src/js/carrusel.js` |
| `carousel slide` | `850ms` (`DURATION`) rAF tween of `scrollLeft`, ease-in-out cubic (= `cubic-bezier(.65, 0, .35, 1)`), scroll-snap off during the tween and back on at the exact snap point; last → first slides onto a temporary inert copy of the first photo, then jumps to the real one (same pixels); a touch, wheel or focus stops it where it is, and after release it eases to the nearest photo | Galería carousel | `src/js/carrusel.js` |
| `carousel dot` | active dot 6px → 16px oro pill (instant), inactive crema `opacity 0.7`, `opacity 0.3s var(--ease-out)` | Carousel dots | `src/styles/galeria.css` |
| `carousel hint` | `opacity 1 → 0, 0.3s var(--ease-out)` when a side has nowhere to go | Carousel swipe hints | `src/styles/galeria.css` |
| `gal-slide / gal-bar` | `translateX(0 → -var(--dist))`, `scaleX(0 → 1)`, view timeline `contain 0% → 100%` | Pinned gallery strip and progress bar (0.5px vertical per px horizontal) | `src/styles/galeria.css`, `src/js/galeria.js` |
| `smooth scroll` | `scroll-behavior: smooth` | Anchor navigation | `src/styles/global.css` |

Reduced motion (`prefers-reduced-motion: reduce`): `scroll-behavior: auto`, every `transition` and `animation` set to `none !important` (`src/styles/global.css`); reveal and scroll-driven rules only apply under `no-preference` (`src/styles/motion.css`, `src/styles/galeria.css`); `reveal.js` adds `.in` to everything at once (also if the setting changes mid-visit) and resets the hero parallax; the gallery is never pinned and is a carousel that never autoplays (swipe is plain native scrolling) (`src/js/galeria.js`, `src/js/carrusel.js`). Without JS nothing is hidden (`.rv` is only hidden under `html.js`). Only transform and opacity are animated.

## Component rules

Business facts (from `odd/tasks/redesign-combinada.md` Specs; strings in `src/i18n/es.json` and `src/i18n/en.json`):

- Asadero Palacio, since 1995, C/ San José, nº 21 · 18650 Dúrcal (Granada); phones 958 78 13 60 and 644 47 38 27.
- Open Friday to Sunday and public holidays, 8:00–16:00 (never 16:30).
- Churros y chocolate "para llevar o tomar": Saturday, Sunday and public holidays, 8:00–12:00.
- Closed (shop and churros) every 24, 25 and 31 December and 1 January, even on Friday–Sunday or a public holiday (S14); every other public holiday is an opening day. Recurring `MM-DD` closures and optional one-off `YYYY-MM-DD` closures live in `src/data/cerrados.ts` and override both the weekly days and the holiday list.
- Orders by phone only (`tel:` links); no WhatsApp, no online ordering. Phoning reserves the order; never promise it "ready on arrival" (customers may wait).
- No prices anywhere (data may keep them in `src/data/products.ts`).
- Every dish shows "Contiene:" / "Puede contener trazas de:" / "Sin alérgenos" from `src/data/products.ts` (Caracoles contain Gluten from the bread; Muslo relleno contains Sulfitos from the wine).
- Wording: the chicken is seasoned with "especias naturales" (EN "natural spices"), in the hero, meta description, Historia and the carta (L31).
- Real photos only, from `public/images/galeria/` (carta thumbnails 192px in `public/images/carta/`).
- Bilingual: ES at `/`, EN at `/en/`; every visible string lives in both i18n files.
- Live status computed in the browser in Europe/Madrid time, holidays from the editable list in `src/data/festivos.ts` (`YYYY-MM-DD`, yearly update instructions in the file), closed days from `src/data/cerrados.ts` (skipped when computing the next opening day).

Components (single page `src/components/App.astro`: Hero, InfoStrip, Carta, Galería, Churros, Historia, Visita inside `src/layouts/Layout.astro` with Header, Footer, CallBar):

- **Buttons** (`src/styles/global.css`): `.btn` 48px min-height, `--r` (6px) radius, 700 weight, 2px border, optional 20px icon. `.btn-oro` oro fill + tinta text, hover crema fill. `.btn-line` crema 2px outline + crema text, hover crema fill + granate text. Focus: 3px oro outline, offset 3px (granate inside Carta and Churros).
- **Header** (`src/components/Header.astro`, `src/js/mobile.js`): sticky, granate, `--top` tall (5.5rem; 4.75rem ≤560px), bottom hairline `--oro-viejo-33`. Small logo 148px with 0.625rem padding above and below (124px / 0.5rem ≤560px) is hidden while the big hero logo is visible and fades in on scroll (always visible without JS). Nav: La carta, Galería, Churros, Desde 1995, Cómo llegar, EN/ES link (crema 1px outline, `--r-sm` radius), "Llamar" `.btn-oro` (44px). ≤900px: burger button (inline SVG, three lines → X when open; 44×44, crema 1px outline, `--r-sm`, hover crema fill + granate icon; no visible word) opens a stacked granate panel below the header. One `setMenu()` syncs `aria-expanded` and `aria-label` ("Abrir menú" / "Cerrar menú", EN "Open menu" / "Close menu", `NAV__MENU_OPEN` / `NAV__MENU_CLOSE`) for the button, nav-link clicks and Escape (Escape returns focus to the button).
- **Hero** (`src/components/Hero.astro`): granate, copy column `--pad + (100% − 2 × --pad) × 5/12` (5fr / 7fr up to 1320px; on wider screens the copy starts at the `.wrap` edge like the header and sections) + photo; min-height `min(100vh − --top − 7rem, 56rem)` so hero + info strip fill the first screen, capped on tall screens; the photo is absolutely positioned (`object-fit: cover`) and never sets the height. Copy column centred at every width (items, text, lede, status and CTAs on the big logo's axis). Big logo `clamp(260px, min(30vw, 44vh), 460px)` with drop shadow, eyebrow, h1 with italic oro `em`, arena lede, Status, CTAs "Encargar · 958 78 13 60" (`.btn-oro` + phone icon) and "644 47 38 27" (`.btn-line`). Photo with tinta caption chip; parallax drift. ≤900px: copy first, then the photo inside the page gutters (`--wrap` width, 16:9, max-height 320px, `--r` radius, 2rem below, caption kept at 0.75rem).
- **Status line** (`src/components/Status.astro`, `src/js/status.js`): no border, no badge, no dot. Small uppercase label (oro: `.is-open` and the no-JS fallback; arena: `.is-closed`) above a serif sentence in crema. States: "Abierto ahora · Hasta las 16:00", "Hoy abrimos · A las 8:00", "Cerrado · Abrimos <día> a las 8:00", on a closed day "Cerrado · Hoy cerramos · Abrimos <día> a las 8:00" (`CLOSED_TODAY_TEXT`); fallback "Horario · Viernes a domingo y festivos, 8:00–16:00"; refreshes every minute.
- **InfoStrip** (`src/components/InfoStrip.astro`): oro band, `dl` in 3 cells divided by `--tinta-13`: Horario 8:00–16:00 / Viernes a domingo y festivos · Churros y chocolate 8:00–12:00 / Sábados, domingos y festivos · Dónde estamos C/ San José, 21 / Dúrcal, Granada. Stacked and centred ≤900px.
- **Carta** (`src/components/Carta.astro`, `src/styles/carta.css`, `src/js/carta.js`): crema section, granate headings. "No puedo tomar…" fieldset on arena (hidden without JS); allergen pills 44px, granate 1.5px outline; checked = granate fill, crema text, "✕" prefix; focus = 3px tinta outline. Filter rule (`classify()` in `src/js/carta.js`): a dish that CONTAINS a checked allergen is hidden; a dish with only TRACES of it stays visible, marked with a granate "*" after its name and a bold granate note under its allergen line ("* Puede contener trazas de gluten", EN "* May contain traces of gluten"), only while that allergen is checked; the "*" is `aria-hidden` (the note's words carry the meaning). Result line only when a filter is active, short, with "Quitar filtro": "Mostrando 7 de 11 platos sin gluten." plus " * Puede contener trazas." when a shown dish is marked; empty-section message counts the visible dishes. Full-width sans uppercase h3 with 4px double granate rule ("Calientes", "Fríos y salsas"), then a 2-column dish grid (1 column ≤700px). Dish: 96px round thumbnail (72px ≤900px), serif name, "Novedad" oro badge (Empanadillas argentinas), description, allergen line; arena divider. Closing serif line "No te quedes sin tu pedido: resérvalo llamando al 958 78 13 60". No intro paragraph, no prices.
- **Galería** (`src/components/Galeria.astro`, `src/styles/galeria.css`, `src/js/galeria.js`): tinta section, 12 real photos (`--r` radius) with arena captions (the asador photo is just "El asador" / "The rotisserie"); photos are buttons that open the lightbox only in the pinned strip (`setPhotoButtons()` in `src/js/galeria.js` swaps the `<span class="gal-open">` wrapper for a `<button>`, same `<img>` node). ≥901px × ≥560px and no reduced motion: pinned, vertical scroll drives the strip, 3px progress bar; dots hidden; the photos take the height left in the pinned area (`--gh`, `--gal-y`, `--gal-chrome`), so heading + strip + progress fill it with `--gal-y` above and below; capped at 1.25 × `--media-h` (spare height split 3 : 2 above / below). Otherwise (mobile, tablet, short screens, reduced motion) an automatic carousel with no buttons (`src/js/carrusel.js`, `.is-carousel`): one photo per view inside the page gutters, every photo `--ph` tall (portraits stand centred on tinta, never cropped), caption centred right under it, slides edge to edge (2 × `--pad` between photos) so each slide shows one photo leaving while the next comes in, mandatory x scroll-snap, no visible scrollbar, `overflow-y: hidden` (never captures vertical swipes, L16). The person swipes to go forward or back. Advances every 4 s in a loop with an 850 ms ease-in-out slide; stops while <50% on screen, tab hidden, lightbox open, finger/mouse down, keyboard focus inside (`:focus-visible`), mouse hover, and always with reduced motion; resumes 6 s after a swipe. Photos are not buttons in the carousel: tapping does nothing and never opens the lightbox (L31: the person just swipes). Swipe hints: a slim `1.5rem × 2.75rem` tab at each side of the photo (left at `--pad`, right at `--pad`, vertically centred on `--ph`), `--tinta-40` with the same darkening blur as the dots, rounded only on the inner side (`--r-pill`), 16px crema chevron ‹ ›; decorative (`aria-hidden`, `pointer-events: none`, not a button); the back hint is hidden on the first photo and the forward hint on the last, because a swipe does not loop (only autoplay wraps) (`hintState()` in `src/js/carrusel.js`). Dots (`.gal-stage` wrapper, container for `--ph`): one per photo, indicator only (`aria-hidden`, `pointer-events: none`, so swipes pass through), on a small `--tinta-40` pill with a darkening blur behind, centred 0.625rem above the photo's bottom edge; 6px crema dots at 0.7 opacity, active a 16px oro pill. Keyboard: in the carousel (and without JS) the rail is one Tab stop (`tabindex="0"`, `role="group"`, `aria-label` "Fotos de la galería" / "Gallery photos") and the arrow keys scroll it; in the pinned strip Tab moves through the photo buttons and the page scrolls to each. WAI-ARIA: the section gets `aria-roledescription="carrusel"`, slides are `role=group`, `aria-roledescription="foto"`, `aria-label="N de 12"`; a visually hidden polite live region announces "Foto N de 12: <título>" only for user changes (`aria-live="off"` while rotating). Without JS: plain swipe rail with a thin oro-viejo scrollbar, dots and hints `[hidden]`, photos not buttons (no lightbox). Lightbox `<dialog>` (pinned strip only; switching to the carousel closes it): tinta, `--tinta-90` backdrop, oro-viejo ring, prev/next/close 44px outline buttons, counter, Escape and focus return. No visible description or hint (visually hidden description only).
- **Churros** (`src/components/Churros.astro`, `src/styles/secciones.css`, `src/js/churros.js`): crema, photos 2fr / 1fr (≥901px: grid 1.25fr / 1fr, photos 3fr / 2fr, `--media-h` tall, `object-fit: cover`), eyebrow "Fines de semana y festivos", h2 "Churros y chocolate para llevar o tomar", hours block without border "Sábados, domingos y festivos · 8:00–12:00", live churros line (no-JS fallback "¿Dudas con un festivo? Llámanos al 958 78 13 60").
- **Historia** (`src/components/Historia.astro`): granate, oro "1995" with scale-in, h2 "Más de 30 años asando pollos en Dúrcal", arena text ending "…y una vitrina de platos caseros.", two 3:4 photos (second offset 3rem; ≥901px: both `--media-h − 3rem` tall, `object-fit: cover`).
- **Visita** (`src/components/Visita.astro`): shop-front photo 7fr + granate card 5fr (≥901px: row at least `--media-h` tall, card content centred): address, hours, phone links (serif 1.6rem), "Cómo llegar" `.btn-oro` to Google Maps; no embedded map.
- **Footer** (`src/components/Footer.astro`): tinta, `--oro-viejo-27` top border, arena 0.9rem: "Asadero Palacio · Dúrcal, Granada · desde 1995" and "Encargos solo por teléfono · English" on a shared baseline; padding `2rem 0` (bottom 6rem ≤900px to clear the call bar).
- **CallBar** (`src/components/CallBar.astro`): ≤900px only, fixed bottom, tinta with oro-viejo top border, two equal buttons "Llamar" (`.btn-oro`) and "Cómo llegar" (`.btn-line`), safe-area inset.
- **Redirect pages** (`src/components/Redirect.astro`, `src/pages/about.astro`, `src/pages/gallery.astro`, `src/pages/en/about.astro`, `src/pages/en/gallery.astro`): `/about` → `/#historia`, `/gallery` → `/#galeria` (and `/en/`), meta refresh + `location.replace`, canonical to target, noindex, centred fallback link; imports `src/styles/global.css` and styles the page with the tokens (`--tinta` background, `--crema` text, `--sans`, `--oro` link).
