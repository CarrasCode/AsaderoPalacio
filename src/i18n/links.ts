import { getRelativeLocaleUrl } from 'astro:i18n'

/**
 * Locale-aware links for the current page: home URL, whether we are on the home page
 * (so section links can be plain #anchors) and the equivalent page in the other language.
 */
export function getLocaleLinks(locale: string | undefined, pathname: string) {
  const current = locale === 'en' ? 'en' : 'es'
  const other = current === 'en' ? 'es' : 'en'
  const path = pathname
    .replace(/^\/en(?=\/|$)/, '')
    .replace(/(^\/+|\/+$)/g, '')
    .replace(/(^|\/)index\.html$/, '')
  const isHome = path === ''
  const home = getRelativeLocaleUrl(current, '')
  return {
    current,
    other,
    isHome,
    home,
    /** Prefix for section anchors: '' on the home page, the home URL elsewhere. */
    sectionBase: isHome ? '' : home,
    switchUrl: getRelativeLocaleUrl(other, path),
    alternates: {
      es: getRelativeLocaleUrl('es', path),
      en: getRelativeLocaleUrl('en', path)
    }
  }
}
