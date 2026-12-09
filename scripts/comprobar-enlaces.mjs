/**
 * Comprueba los enlaces internos del sitio generado (dist/): que cada página, recurso y ancla (#id) exista.
 * Uso: npm run build && node scripts/comprobar-enlaces.mjs
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;

function listarHtml(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return listarHtml(ruta);
    return nombre.endsWith('.html') ? [ruta] : [];
  });
}

const paginas = listarHtml(DIST);
const ids = new Map();
const htmlPorRuta = new Map();

function rutaPublica(archivo) {
  const r = '/' + relative(DIST, archivo).replace(/\\/g, '/');
  if (r === '/index.html') return '/';
  return r.replace(/\/index\.html$/, '').replace(/\.html$/, '');
}

for (const archivo of paginas) {
  const html = readFileSync(archivo, 'utf8');
  const ruta = rutaPublica(archivo);
  htmlPorRuta.set(ruta, html);
  ids.set(ruta, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

function existe(ruta) {
  if (ruta === '/' || htmlPorRuta.has(ruta)) return true;
  const archivo = join(DIST, decodeURIComponent(ruta));
  return existsSync(archivo) && statSync(archivo).isFile();
}

const errores = [];
for (const [origen, html] of htmlPorRuta) {
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const enlace = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(enlace)) continue;
    const url = new URL(enlace, `https://x${origen === '/' ? '/' : origen}`);
    const ruta = url.pathname.replace(/\/$/, '') || '/';
    if (!existe(ruta)) {
      errores.push(`${origen} → ${enlace} (no existe)`);
      continue;
    }
    const ancla = url.hash.slice(1);
    if (ancla && ids.has(ruta) && !ids.get(ruta).has(decodeURIComponent(ancla))) {
      errores.push(`${origen} → ${enlace} (no existe el ancla #${ancla})`);
    }
  }
}

if (errores.length > 0) {
  console.error(
    `✗ ${errores.length} enlaces rotos:\n` + [...new Set(errores)].map((e) => `  - ${e}`).join('\n'),
  );
  process.exit(1);
}
console.log(`✓ Enlaces internos correctos en ${paginas.length} páginas.`);
