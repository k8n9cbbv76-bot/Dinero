# Registro de decisiones

Cada entrada: contexto · decisión · alternativas · por qué.

## D-001 · Astro con generación estática (2026-12-09)
- **Decisión:** Astro 7 generando HTML estático; Preact solo en las islas interactivas.
- **Alternativas:** Next.js (más pesado, pensado para servidor), SvelteKit, HTML a mano.
- **Por qué:** máxima velocidad y SEO, sin servidor que mantener ni pagar; Preact pesa ~4 KB.

## D-002 · Dinero en céntimos enteros (2026-12-09)
- **Decisión:** todos los importes del motor se manejan como número entero de céntimos.
- **Por qué:** los decimales del ordenador acumulan errores (0,1 + 0,2 = 0,30000000000000004). Con enteros, los
  cálculos cuadran al céntimo y los redondeos oficiales se aplican de forma explícita.

## D-003 · Parámetros legales con fuente obligatoria (2026-12-09)
- **Decisión:** cada cifra legal es un objeto `{ valor, fuente: { url, consultado, norma? } }`. El compilador impide
  declarar una cifra sin fuente; las no verificadas usan `pendiente()` y quedan listadas en `VERIFICAR.md`.
- **Por qué:** pilar de EXACTITUD y trazabilidad para la página pública de Fuentes.

## D-004 · Playwright fijado a 1.63.0 (2026-12-09)
- **Decisión:** `@playwright/test` fijado a la versión del navegador preinstalado en el entorno.
- **Por qué:** evita descargar navegadores y que los tests e2e fallen por incompatibilidad. En CI se instala su
  navegador con `npx playwright install --with-deps chromium`.

## D-005 · Nombre provisional del portal (2026-12-09)
- **Decisión:** se usa el nombre provisional «Calculadoras Claras» y la URL `calculadoras.pages.dev` hasta que el
  propietario elija nombre y dominio (decisión D1). Cambiarlo es editar `src/config/sitio.ts`.

## D-006 · Retención en nómina frente a impuesto final (2026-12-09)
- **Decisión:** la calculadora de sueldo neto mostrará el neto en nómina (escala de retenciones estatal única, art. 85
  RIRPF) y, aparte, una estimación del resultado de la renta según la comunidad autónoma.
- **Por qué:** la retención no depende de la comunidad (salvo forales, Ceuta y Melilla), pero el impuesto final sí.
