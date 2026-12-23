# Asadero Palacio

Sitio web estático de un asador (Asadero Palacio) construido con Astro.

## Descripción

Este repositorio contiene la web de Asadero Palacio. Está implementada con Astro (salida estática) y JavaScript sin frameworks para las partes interactivas. Es una sola página en español e inglés con portada, aviso de horario en vivo, carta con filtro de alérgenos, galería, churros, historia y cómo llegar.

## Tecnologías

- Astro
- image-size (utilidad para leer dimensiones de imágenes)
- Prettier + ESLint para formateo y linting

## Configuración relevante

- URL del sitio (configurada en `astro.config.mjs`): `https://asaderopalacio.es`
- Salida: `static`
- Soporte para idiomas: `es` (por defecto) y `en` (sin prefijo para el idioma por defecto)

## Instalación

1. Clona el repositorio:

   git clone <repositorio>
   cd AsaderoPalacio

2. Instala dependencias (usa pnpm, npm o yarn según prefieras). Este proyecto incluye `pnpm-lock.yaml`, así que `pnpm` es recomendado:

   pnpm install

## Scripts disponibles

Los scripts definidos en `package.json` son:

- `dev` / `start`: Iniciar el servidor de desarrollo (Astro)
- `build`: Construir el sitio estático
- `preview`: Previsualizar la build estática localmente
- `astro`: Ejecutar comandos de Astro




## Estructura del proyecto (resumen)

- `src/` - Código fuente del sitio
  - `components/` - Componentes Astro de cada sección de la página
  - `data/` - Datos locales (productos, galería)
  - `i18n/` - Archivos de traducción (`es.json`, `en.json`)
  - `pages/` - Páginas del sitio (`index.astro`, `about.astro`, `gallery.astro`, ...)
  - `styles/` - CSS global y utilidades
- `public/` - Assets públicos (imágenes, fuentes, íconos)
- `astro.config.mjs` - Configuración de Astro
- `package.json` - Scripts y dependencias

## i18n

La configuración de internacionalización en `astro.config.mjs` define `es` como idioma por defecto y añade `en`. Las rutas no usan prefijo para el idioma por defecto.

## Despliegue

La salida es estática, por lo que puedes desplegar en cualquier hosting de sitios estáticos como Netlify, Vercel (configurando build command `pnpm build` y publish directory `dist/`), GitHub Pages, o un CDN.

## Notas del desarrollador

- Integraciones incluidas: `@astrojs/sitemap`.
- Pruebas: `npm test` (aviso de horario y festivos, carta y filtro de alérgenos, galería, carrusel y dependencias).
- Festivos y días cerrados: `src/data/festivos.ts` y `src/data/cerrados.ts` (instrucciones dentro de cada archivo).
- Horario de Google: `node scripts/google-hours.mjs <respuesta.json>` convierte la respuesta de la API de Business Profile en `src/data/horario-google.ts` (generado, no editar). La descarga automática está pendiente de que Google apruebe el acceso; mientras tanto ese archivo no cambia nada. Solo afecta al aviso en vivo y a los churros: los textos fijos del horario están en `src/i18n/`.
- Tema navideño (luces, nieve, gorro en el logo y felicitación con los días de cierre): aparece solo del 1 de diciembre al 6 de enero; las fechas están en `src/js/navidad.js` (`START` y `END`).
- Linting y formateo con Prettier y ESLint están configurados en `package.json`.


## Licencia

Este proyecto (contenido, imágenes y archivos del sitio) está licenciado bajo Creative Commons Attribution 4.0 International (CC BY 4.0).

Resumen rápido de la licencia:

- Puedes compartir y adaptar el material, incluso para fines comerciales.
- Debes atribuir la obra al autor original: CarrasCode.
- Debes indicar si has realizado cambios y proporcionar un enlace a la licencia: https://creativecommons.org/licenses/by/4.0/





