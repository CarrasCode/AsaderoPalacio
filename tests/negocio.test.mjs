import { test } from 'node:test'
import assert from 'node:assert/strict'
import { productos } from '../src/data/products.ts'
import { businessJsonLd, openingHours, specialDays, toInlineJson } from '../src/js/negocio.js'

const google = (over = {}) => ({ temporarilyClosed: false, weekly: null, special: {}, ...over })
const NO_CLOSED = { yearly: [], dates: [] }

test('opening hours come from SHOP while Google sent no weekly hours', () => {
  assert.deepEqual(openingHours(google()), [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Friday', 'Saturday', 'Sunday'],
      opens: '08:30',
      closes: '16:00'
    }
  ])
})

test('Google weekly hours replace SHOP, grouping the days that share hours', () => {
  const day = { open: 9 * 60, close: 15 * 60 + 30 }
  // Sunday to Saturday
  const weekly = [{ open: 600, close: 1440 }, null, null, null, day, day, null]
  const hours = openingHours(google({ weekly })).map((h) => [h.dayOfWeek, h.opens, h.closes])
  assert.deepEqual(hours, [
    [['Thursday', 'Friday'], '09:00', '15:30'],
    [['Sunday'], '10:00', '23:59']
  ])
})

test('no usual hours while temporarily closed', () => {
  assert.deepEqual(openingHours(google({ temporarilyClosed: true })), [])
})

test('special days: the next yearly closures, one-off dates and Google dates; never past ones', () => {
  const closed = { yearly: ['12-24', '01-01'], dates: ['2026-08-16', '2027-08-16'] }
  const special = { '2027-03-05': null, '2027-03-19': { open: 540, close: 840 }, '2026-01-02': null }
  const days = specialDays('2026-12-24', google({ special }), closed)
  assert.deepEqual(
    days.map((d) => [d.validFrom, d.validThrough, d.opens, d.closes]),
    [
      ['2026-12-24', '2026-12-24', '00:00', '00:00'],
      ['2027-01-01', '2027-01-01', '00:00', '00:00'],
      ['2027-03-05', '2027-03-05', '00:00', '00:00'],
      ['2027-03-19', '2027-03-19', '09:00', '14:00'],
      ['2027-08-16', '2027-08-16', '00:00', '00:00']
    ]
  )
  assert.deepEqual(specialDays('2026-12-24', google(), NO_CLOSED), [])
})

test('business data: real contact details and nothing invented', () => {
  const data = businessJsonLd({ url: 'https://x.es/en/', image: 'https://x.es/a.jpg', ymd: '2026-12-23' })
  assert.equal(data['@context'], 'https://schema.org')
  assert.equal(data['@type'], 'Restaurant')
  assert.equal(data.name, 'Asadero Palacio')
  assert.equal(data.url, 'https://x.es/en/')
  assert.equal(data.image, 'https://x.es/a.jpg')
  assert.deepEqual(data.telephone, ['+34958781360', '+34644473827'])
  assert.deepEqual(data.address, {
    '@type': 'PostalAddress',
    streetAddress: 'C/ San José, nº 21',
    postalCode: '18650',
    addressLocality: 'Dúrcal',
    addressRegion: 'Granada',
    addressCountry: 'ES'
  })
  assert.deepEqual(data.sameAs, ['https://www.facebook.com/AsaderoPalacio'])
  assert.match(data.hasMap, /^https:\/\/www\.google\.com\/maps\//)
  for (const key of ['geo', 'priceRange', 'aggregateRating', 'review']) assert.ok(!(key in data), key)
})

test('business data describes the food in the language of the page, without prices', () => {
  const build = (lang) =>
    businessJsonLd({ url: 'https://x.es/', image: 'https://x.es/a.jpg', ymd: '2026-12-23', lang, description: `d-${lang}` })
  const es = build('es')
  const en = build('en')
  assert.equal(es.description, 'd-es')
  assert.deepEqual(es.servesCuisine, ['Pollo asado', 'Comida casera para llevar', 'Churros'])
  assert.deepEqual(en.servesCuisine, ['Rotisserie chicken', 'Homemade takeaway food', 'Churros'])
  assert.equal(es.hasMenu['@type'], 'Menu')
  assert.equal(es.hasMenu.url, 'https://x.es/#carta')
  assert.equal(es.hasMenu.hasMenuItem.length, productos.length)
  assert.deepEqual(es.hasMenu.hasMenuItem[0], {
    '@type': 'MenuItem',
    name: productos[0].name.es,
    description: productos[0].description.es
  })
  assert.equal(en.hasMenu.hasMenuItem[0].name, productos[0].name.en)
  assert.ok(!JSON.stringify(es).includes('price'))
})

test('inline JSON cannot close its script tag and still parses', () => {
  const value = { a: '</script><!--' }
  const text = toInlineJson(value)
  assert.ok(!text.includes('<'))
  assert.deepEqual(JSON.parse(text), value)
})
