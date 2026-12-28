// Structured data (schema.org JSON-LD) of the business, built with the page. The hours come
// from the same sources as the live status (src/js/status.js and src/data/*.ts); nothing is
// repeated here. Pure functions: pass the date and, in tests, the Google hours.
import { CERRADOS_ANUALES, CERRADOS_FECHAS } from '../data/cerrados.ts'
import { HORARIO_GOOGLE } from '../data/horario-google.ts'
import { productos } from '../data/products.ts'
import { SHOP, hoursOn } from './status.js'

const CLOSED = { yearly: CERRADOS_ANUALES, dates: CERRADOS_FECHAS }
/** Google Maps page of the shop (also the "Cómo llegar" links). */
export const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Asadero+Palacio+Calle+San+Jos%C3%A9+21+D%C3%BArcal'

const CUISINE = {
  es: ['Pollo asado', 'Comida casera para llevar', 'Churros'],
  en: ['Rotisserie chicken', 'Homemade takeaway food', 'Churros']
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEK = [1, 2, 3, 4, 5, 6, 0]

/** Minutes since midnight → 'HH:MM' (24:00 is not a valid schema.org Time). */
function time(min) {
  const m = Math.min(min, 24 * 60 - 1)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** Usual weekly hours: Google's when synced, SHOP otherwise; days with the same hours together. */
export function openingHours(google = HORARIO_GOOGLE) {
  if (google.temporarilyClosed) return []
  const groups = new Map()
  for (const dow of WEEK) {
    const hours = google.weekly ? google.weekly[dow] : SHOP.days.includes(dow) ? SHOP : null
    if (!hours) continue
    const key = `${hours.open}-${hours.close}`
    if (!groups.has(key)) {
      groups.set(key, {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [],
        opens: time(hours.open),
        closes: time(hours.close)
      })
    }
    groups.get(key).dayOfWeek.push(DAYS[dow])
  }
  return [...groups.values()]
}

/**
 * Closed days (cerrados.ts) and Google's special days from `ymd` on; yearly ones with their
 * next date. 00:00–00:00 is how Google reads "closed all day".
 */
export function specialDays(ymd, google = HORARIO_GOOGLE, closed = CLOSED) {
  const year = Number(ymd.slice(0, 4))
  const yearly = closed.yearly.map((day) => `${day >= ymd.slice(5) ? year : year + 1}-${day}`)
  const dates = new Set([...yearly, ...closed.dates, ...Object.keys(google.special)])
  return [...dates]
    .filter((date) => date >= ymd)
    .sort()
    .map((date) => {
      const hours = hoursOn(SHOP, date, [], closed, google)
      return {
        '@type': 'OpeningHoursSpecification',
        validFrom: date,
        validThrough: date,
        opens: time(hours?.open ?? 0),
        closes: time(hours?.close ?? 0)
      }
    })
}

/** The menu as shown on the page: no prices. */
const menu = (url, lang) => ({
  '@type': 'Menu',
  url: `${url}#carta`,
  hasMenuItem: productos.map((p) => ({
    '@type': 'MenuItem',
    name: p.name[lang],
    description: p.description[lang]
  }))
})

/** JSON-LD of the business; `ymd` is the build date in Madrid and `lang` the page language. */
export function businessJsonLd({ url, image, ymd, lang = 'es', description }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: 'Asadero Palacio',
    description,
    url,
    image,
    telephone: ['+34958781360', '+34644473827'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'C/ San José, nº 21',
      postalCode: '18650',
      addressLocality: 'Dúrcal',
      addressRegion: 'Granada',
      addressCountry: 'ES'
    },
    hasMap: MAPS_URL,
    sameAs: ['https://www.facebook.com/AsaderoPalacio'],
    servesCuisine: CUISINE[lang],
    hasMenu: menu(url, lang),
    openingHoursSpecification: [...openingHours(), ...specialDays(ymd)]
  }
}

/** JSON for an inline <script>: without '<' the text cannot close the tag. */
export const toInlineJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c')
