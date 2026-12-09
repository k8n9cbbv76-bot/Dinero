# CLAUDE.md — Convenciones del proyecto

Portal de calculadoras laborales, fiscales y financieras para España.
Pilares, por orden: **1) EXACTITUD · 2) UTILIDAD · 3) SEO y VELOCIDAD**.

## Al empezar cada sesión
1. Lee `PLAN.md` y continúa por la primera tarea `[~]` o `[ ]`.
2. Revisa `VERIFICAR.md` (cifras pendientes) y `DECISIONES.md`.
3. Al terminar: actualiza `PLAN.md`, `CHANGELOG.md` y `DECISIONES.md`, y resume al propietario en pocas líneas
   (hecho · pendiente · cifras a verificar · decisiones suyas).

## Idioma
- Todo en **español**: código de dominio (nombres de funciones, variables, tipos), comentarios, textos, commits.
- Términos técnicos universales en inglés se permiten (`props`, `test`, `build`).
- Commits pequeños, en español, en imperativo: «Añade…», «Corrige…», «Actualiza…».

## Reglas de exactitud (NO NEGOCIABLES)
- **Nunca inventes una cifra legal.** Toda cifra legal vive en `src/motor/parametros/<año>.ts` y se declara con
  `p(valor, fuente)` (tipo `Parametro<T>`), indicando URL oficial (BOE, AEAT, Seguridad Social, SEPE, INE, boletín
  autonómico) y fecha de consulta (`AAAA-MM-DD`).
- Si no se puede verificar: `pendiente(valor, motivo)` + entrada en `VERIFICAR.md`. Una calculadora que dependa de
  una cifra pendiente muestra un aviso o no se publica.
- Dinero: operar en **céntimos enteros** con las utilidades de `src/motor/comun/dinero.ts`. Prohibido sumar euros
  con decimales a mano. Los redondeos oficiales se reproducen explícitamente (`redondear`, `truncar`) y se comentan.
- El motor (`src/motor`) es **puro**: sin DOM, sin `fetch`, sin `Date.now()` implícito (la fecha se pasa como
  argumento), sin efectos secundarios. Cobertura mínima 95 %.
- Cada función pública del motor: tests unitarios (normales, límites, cero, negativos, absurdos) + propiedades con
  fast-check cuando haya una relación lógica + casos dorados en `tests/casos-dorados/` si existe simulador oficial.

## Arquitectura
```
src/motor/        fórmulas puras (no importan nada de fuera de src/motor)
src/motor/parametros/<año>.ts  cifras legales con fuente
src/islas/        componentes Preact interactivos (formularios)
src/components/   componentes Astro (HTML estático)
src/layouts/      plantillas (Base, Calculadora)
src/content/      textos largos
src/config/       sitio, calculadoras (catálogo), anuncios, afiliados
tests/unit|propiedades|e2e|casos-dorados
```
- Alias de importación: `@/` → `src/`.
- Catálogo único de calculadoras en `src/config/calculadoras.ts` (slug, título, bloque, estado). El buscador, el
  menú, el sitemap y las «relacionadas» se generan desde ahí.
- URLs: minúsculas, con guiones, sin acentos, sin barra final: `/sueldo-neto`, `/finiquito`.
- Estado del formulario en la query string mediante `src/motor/comun/url.ts` (o utilidades de `src/lib`).

## Estilo de código
- TypeScript estricto (`astro/tsconfigs/strictest`). Nada de `any`.
- Prettier (comillas simples, 110 columnas) y ESLint deben pasar.
- Funciones del motor documentadas con JSDoc indicando la norma que aplican (artículo y ley).

## Interfaz y accesibilidad
- Móvil primero (360 px). WCAG 2.2 AA. Todo usable con teclado. Modo claro y oscuro.
- Números en formato español: `1.234,56 €` (usar `formatearEuros`). Campos numéricos con `inputmode="decimal"`.
- Gráficos siempre con tabla alternativa.
- JavaScript solo en islas; `client:visible` o `client:idle` salvo el formulario principal (`client:load`).

## Anuncios (AdSense)
- Nunca entre el formulario y el resultado, ni junto a botones. Siempre con espacio reservado (sin saltos).
- Sin ID de editor en `src/config/anuncios.ts` no se carga ningún script.

## Comandos
- `npm run dev` · `npm run build` · `npm run check` · `npm run lint`
- `npm test` · `npm run test:cobertura` · `npm run test:e2e`

## Trampas conocidas del entorno
- `astro preview` (Astro 7) se queda como servidor en segundo plano en el puerto 4321. Para pararlo:
  `npx astro preview stop`. Los tests e2e usan su propio servidor en el puerto 4399 con `--ignore-lock`.
- Lighthouse local: `CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux*/chrome npx lhci autorun` tras `npm run build`.
- No crear carpetas en `public/` con el mismo nombre que una página (p. ej. `public/fuentes` chocaría con `/fuentes`).
