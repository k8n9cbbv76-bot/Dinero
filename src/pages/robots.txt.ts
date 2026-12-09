import type { APIRoute } from 'astro';
import { SITIO } from '@/config/sitio';

export const GET: APIRoute = () =>
  new Response(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /muestras-diseno/',
      '',
      `Sitemap: ${new URL('/sitemap-index.xml', SITIO.url).href}`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
