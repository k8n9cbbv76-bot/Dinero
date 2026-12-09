# Registro de cambios

Formato: fecha · qué cambió. Lo más reciente arriba.

## 2026-12-09 · Fase 1 (cimientos)
- Plan maestro (`PLAN.md`) aprobado.
- Proyecto Astro 7 + TypeScript estricto (`strictest`) + Preact, ESLint, Prettier.
- Motor base: dinero en céntimos con modos de redondeo, formato y lectura de números en español, fechas sin zonas
  horarias, tipo `Parametro<T>` con fuente oficial obligatoria, estado de las calculadoras en la URL. 114 tests
  (unitarios + propiedades con fast-check), cobertura 99,5 %.
- Sistema de diseño con 3 direcciones visuales (A Banca serena, B Editorial, C Fintech) y modo claro/oscuro.
- Componentes: campo numérico español con validación amable y ayuda (i), selector, segmentado, interruptor,
  resultado, desglose, gráfico donut accesible con tabla alternativa, migas de pan, preguntas frecuentes (FAQPage),
  fuentes, relacionadas, aviso orientativo, copiar enlace e imprimir.
- Buscador global de calculadoras (atajos `/` y Ctrl+K).
- Páginas: portada, aviso legal, privacidad, cookies, descargo, metodología, fuentes, correcciones, sobre nosotros, 404.
- Tests e2e en móvil (360 px) y escritorio con comprobación WCAG 2.2 AA (axe): 28 en verde.
- Lighthouse en móvil: 100 en rendimiento, accesibilidad, buenas prácticas y SEO.
- Integración continua en GitHub Actions; comprobador de enlaces internos; guía de despliegue (`DESPLIEGUE.md`).
