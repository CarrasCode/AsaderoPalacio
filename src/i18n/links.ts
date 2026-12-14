import { getRelativeLocaleUrl } from 'astro:i18n'

/**
 * Locale-aware links for the single-page site: the home URL of each language
 * (`/` and `/en/`) and the language switch, which always goes home ↔ home.
 * The old sub-pages (/about, /gallery) are only redirect pages now (see Redirect.astro).
 */
export function getLocaleLinks(locale: string | undefined) {
  const current = locale === 'en' ? 'en' : 'es'
  const other = current === 'en' ? 'es' : 'en'
  return {
    current,
    other,
    home: getRelativeLocaleUrl(current, ''),
    switchUrl: getRelativeLocaleUrl(other, ''),
    alternates: {
      es: getRelativeLocaleUrl('es', ''),
      en: getRelativeLocaleUrl('en', '')
    }
  }
}
