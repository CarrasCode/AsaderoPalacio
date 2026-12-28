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
- Publicación y tareas automáticas: `.gitea/workflows/web.yml` ejecuta `scripts/web.sh` en la Raspberry Pi al subir cambios a `main` y cada 10 minutos. Lee el horario de la ficha de Google (solo lectura; el de los churros es el de «Desayuno»), publica la web si el código o el horario no son los publicados, y comprueba que todo funcione. Una publicación fallida se reintenta en la siguiente pasada. Para lanzarla a mano: en Gitea, _Actions > Web > Run workflow_ (siempre publica).
  - Horario: de ahí salen el aviso en vivo, los churros, los festivos, el JSON-LD y los textos del horario (`src/js/horario.js`; las palabras están en `src/i18n/`). Los cierres se avisan en la portada 14 días antes («Cerramos del 7 al 20 de enero»). Los del 24, 25 y 31 de diciembre y 1 de enero los anuncia la felicitación navideña.
  - La respuesta de Google se guarda solo en el volumen `estado` del runner, menos de 30 días, nunca en el repositorio: sus normas solo permiten conservarla temporalmente. `src/data/horario-google.ts` se rellena al publicar; en el repositorio está vacío, así que en local se ve el horario habitual.
  - En cada lectura correcta deja también `cierres/cierres.json` en ese volumen: los días abiertos y cerrados de la ficha para el dashboard de ventas (repositorio AsaderoDashboard), que solo lo lee. Se borra igual antes de 30 días y un fallo al escribirlo no detiene la web.
  - Vigilancia: `scripts/vigilancia.mjs` avisa por Telegram cuando falla la web, cuando su certificado está a punto de caducar o cuando el horario o la publicación fallan tres veces seguidas, y también cuando se arregla. Si existe `HEALTHCHECK_URL`, cada pasada que completa la vigilancia avisa a healthchecks.io, que detecta si se para la Raspberry.
  - Runner: `deploy/runner` (en la Raspberry, `/home/pi/docker/AsaderoRunner`). Ejecuta las tareas dentro de su contenedor, sin acceso a Docker ni a las carpetas de la Raspberry, y solo sirve a este repositorio. La clave con la que publica solo permite descomprimir archivos en la carpeta de la web, y las dependencias de la web no reciben las claves al construirla.
  - Instalar el runner: copia `deploy/runner` a la Raspberry, `docker compose build`, y regístralo una vez con un token de este repositorio (`docker exec -u git gitea gitea actions generate-runner-token --scope CarrasCode/AsaderoPalacio`): `docker compose run --rm asadero-runner register --instance http://gitea:3000 --name asadero-raspi --token <token>`. Después, `docker compose up -d`.
  - Secretos en Gitea: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, `DEPLOY_KEY`, `DEPLOY_KNOWN_HOSTS` y, opcional, `HEALTHCHECK_URL`. Si Google retira el permiso (`invalid_grant`), ejecuta `node scripts/google-auth.mjs`, acepta con la cuenta que administra la ficha y actualiza `GOOGLE_REFRESH_TOKEN`.
  - Proyecto de Google Cloud: `whatsapp-rewind-devices` (358756887472, «Asadero API Horario OK»). El acceso a la API está aprobado solo para ese proyecto: no lo borres.
  - GitHub es solo una copia, sin tareas. `git push` sube a los dos sitios; en un clon nuevo, configúralo con `git remote set-url --add --push origin ssh://git@git.moranja.lan:222/CarrasCode/AsaderoPalacio.git` y `git remote set-url --add --push origin git@github.com:CarrasCode/AsaderoPalacio.git`.
- Tema navideño (luces, nieve, gorro en el logo y felicitación con los días de cierre): aparece solo del 1 de diciembre al 6 de enero; las fechas están en `src/js/navidad.js` (`START` y `END`).
- Linting y formateo con Prettier y ESLint están configurados en `package.json`.


## Licencia

Este proyecto (contenido, imágenes y archivos del sitio) está licenciado bajo Creative Commons Attribution 4.0 International (CC BY 4.0).

Resumen rápido de la licencia:

- Puedes compartir y adaptar el material, incluso para fines comerciales.
- Debes atribuir la obra al autor original: CarrasCode.
- Debes indicar si has realizado cambios y proporcionar un enlace a la licencia: https://creativecommons.org/licenses/by/4.0/





