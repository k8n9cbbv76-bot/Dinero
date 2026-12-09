/**
 * Genera las imágenes Open Graph (1200×630) a partir de una plantilla HTML.
 * Uso: node --experimental-strip-types scripts/generar-og.mjs
 * Genera la de portada y una por cada calculadora disponible del catálogo (public/og/<slug>.png).
 */
import { chromium } from '@playwright/test';
import { CALCULADORAS } from '../src/config/calculadoras.ts';
import { readFileSync, mkdirSync } from 'node:fs';

const fuente = readFileSync(new URL('../public/tipografias/inter.woff2', import.meta.url)).toString('base64');

function plantilla({ titulo, subtitulo }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:Inter;src:url(data:font/woff2;base64,${fuente}) format('woff2');font-weight:100 900}
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;font-family:Inter;background:#0b4f8a;color:#fff;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
  .marca{display:flex;align-items:center;gap:20px;font-size:34px;font-weight:700}
  .logo{width:64px;height:64px;border-radius:16px;background:#fff;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:0 14px}
  .logo i{display:block;height:7px;border-radius:4px;background:#0b4f8a}
  h1{font-size:72px;line-height:1.08;letter-spacing:-0.03em;max-width:1000px}
  p{font-size:30px;opacity:.85;margin-top:20px}
  .pie{font-size:24px;opacity:.75}
  </style></head><body>
  <div class="marca"><div class="logo"><i></i><i></i></div>Calculadoras Claras</div>
  <div><h1>${titulo}</h1><p>${subtitulo}</p></div>
  <div class="pie">Fuentes oficiales · Gratis · Sin registro</div>
  </body></html>`;
}

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
mkdirSync(new URL('../public/og/', import.meta.url), { recursive: true });
await pagina.setContent(
  plantilla({
    titulo: 'Calculadoras de sueldo, impuestos e hipoteca',
    subtitulo: 'Exactas y explicadas paso a paso, para España.',
  }),
);
await pagina.screenshot({ path: new URL('../public/og/portada.png', import.meta.url).pathname });
const publicadas = CALCULADORAS.filter((c) => c.estado !== 'proximamente');
for (const c of publicadas) {
  await pagina.setContent(
    plantilla({ titulo: `Calculadora: ${c.titulo.toLowerCase()}`, subtitulo: c.resumen }),
  );
  await pagina.screenshot({ path: new URL(`../public/og/${c.slug}.png`, import.meta.url).pathname });
}
await navegador.close();
console.log(`Imágenes OG generadas: portada y ${publicadas.length} calculadoras`);
