import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://asaderopalacio.es',
  prefetch: {
    defaultStrategy:'load',
    prefetchAll:true
  },
  base: "/",
  integrations: [
    // The old sub-pages are only redirects to sections of the home page: keep them out.
    sitemap({
      filter: (page) => !/^\/(en\/)?(about|gallery)\/?$/.test(new URL(page).pathname)
    })
  ],
  output: "static",
  i18n:{
    
    defaultLocale:"es",
    locales:["es","en"],
    routing:{
      prefixDefaultLocale:false
    },
    fallback:{
      en:'es'
    }
  }
});