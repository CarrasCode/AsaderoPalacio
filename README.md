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
  - `pages/` - Páginas del sitio (`index.astro`, `about.astro`, `gallery.astro`, `privacidad.astro`, `404.astro`, ...)
  - `styles/` - CSS global y utilidades
- `public/` - Assets públicos (imágenes, fuentes, íconos)
- `astro.config.mjs` - Configuración de Astro
- `package.json` - Scripts y dependencias

## i18n

La configuración de internacionalización en `astro.config.mjs` define `es` como idioma por defecto y añade `en`. Las rutas no usan prefijo para el idioma por defecto.

## Despliegue

La salida es estática, por lo que puedes desplegar en cualquier hosting de sitios estáticos como Netlify, Vercel (configurando build command `pnpm build` y publish directory `dist/`), GitHub Pages, o un CDN.

La build genera `dist/404.html` para las direcciones que no existen. El servidor tiene que devolver ese archivo con código 404 (no 200):

- CloudFront: en _Error pages_, una respuesta personalizada para 404 con _Response page path_ `/404.html` y código 404. Si el origen es un bucket S3 privado, S3 responde 403 en lugar de 404: añade la misma regla para 403.
- Netlify, Vercel y GitHub Pages lo hacen solos. En nginx: `error_page 404 /404.html;`.

## Notas del desarrollador

- Datos para Google (JSON-LD): `src/js/negocio.js`. El horario sale de `src/js/status.js`, `src/data/horario-google.ts` y `src/data/cerrados.ts`; las fechas de cierre se calculan al hacer la build.
- Imagen al compartir (WhatsApp, redes): `public/images/og-pollo-asado.jpg`, 1200×630 y menos de 200 KB.
- Integraciones incluidas: `@astrojs/sitemap`.
- Pruebas: `npm test` (aviso de horario y festivos, carta y filtro de alérgenos, galería, carrusel, datos para Google, imágenes y dependencias).
- Festivos y días cerrados: `src/data/festivos.ts` y `src/data/cerrados.ts` (instrucciones dentro de cada archivo).
- Horario de Google: `.github/workflows/horario.yml` lee cada hora el horario de la ficha (solo lectura) y, si no es el que está publicado, publica la web. La respuesta de Google se guarda solo en la caché de GitHub Actions, nunca en el repositorio: sus normas solo permiten conservarla temporalmente. `src/data/horario-google.ts` se rellena al publicar; en el repositorio está vacío, así que en local se ve el horario habitual. Si falla la lectura, se queda el horario anterior. Para no esperar, o si falló la publicación: _Actions > Horario de Google > Run workflow_ (siempre publica).
  - De ahí salen el aviso en vivo, los churros, los festivos, el JSON-LD y los textos del horario (`src/js/horario.js`; las palabras están en `src/i18n/`).
  - Los cierres se avisan en la portada 14 días antes («Cerramos del 7 al 20 de enero»). Los del 24, 25 y 31 de diciembre y 1 de enero los anuncia la felicitación navideña.
  - Usa los secretos `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_REFRESH_TOKEN` del repositorio. Si Google retira el permiso (`invalid_grant`), ejecuta `node scripts/google-auth.mjs`, acepta con la cuenta que administra la ficha y actualiza `GOOGLE_REFRESH_TOKEN`.
  - Proyecto de Google Cloud: `whatsapp-rewind-devices` (358756887472, «Asadero API Horario OK»). El acceso a la API está aprobado solo para ese proyecto: no lo borres.
- Vigilancia: `.github/workflows/vigilancia.yml` comprueba cada 15 minutos (GitHub puede retrasarse) la web, su certificado y la sincronización del horario, y avisa por Telegram cuando algo falla y cuando se arregla. Secretos: `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`. Para probarlo: _Actions > Vigilancia > Run workflow_. GitHub desactiva las tareas programadas tras 60 días sin actividad en el repositorio: el bot avisa 10 días antes para publicar algún cambio, y si llegan a pararse se reactivan en esa misma página.
- Tema navideño (luces, nieve, gorro en el logo y felicitación con los días de cierre): aparece solo del 1 de diciembre al 6 de enero; las fechas están en `src/js/navidad.js` (`START` y `END`).
- Linting y formateo con Prettier y ESLint están configurados en `package.json`.


## Licencia

Este proyecto (contenido, imágenes y archivos del sitio) está licenciado bajo Creative Commons Attribution 4.0 International (CC BY 4.0).

Resumen rápido de la licencia:

- Puedes compartir y adaptar el material, incluso para fines comerciales.
- Debes atribuir la obra al autor original: CarrasCode.
- Debes indicar si has realizado cambios y proporcionar un enlace a la licencia: https://creativecommons.org/licenses/by/4.0/





