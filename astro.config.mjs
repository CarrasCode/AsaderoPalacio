import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import preact from "@astrojs/preact";

// https://astro.build/config
export default defineConfig({
  site: 'https://asaderopalacio.es',
  prefetch: {
    defaultStrategy:'load',
    prefetchAll:true
  },
  base: "/",
  integrations: [
    preact(),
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
      en:'es',
      en:'es'
    }
  }
});