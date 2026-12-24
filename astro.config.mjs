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
    // Keep out the old sub-pages (redirects to sections of the home page) and the privacy page.
    sitemap({
      filter: (page) => !/^\/(en\/)?(about|gallery|privacidad)\/?$/.test(new URL(page).pathname)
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