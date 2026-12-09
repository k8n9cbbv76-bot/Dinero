// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import { SITIO } from './src/config/sitio.ts';

export default defineConfig({
  site: SITIO.url,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    preact(),
    sitemap({
      filter: (pagina) => !pagina.includes('/muestras-diseno/') && !pagina.endsWith('/404'),
    }),
  ],
});
