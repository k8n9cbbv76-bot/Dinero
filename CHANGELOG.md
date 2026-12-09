# Registro de cambios

Formato: fecha · qué cambió. Lo más reciente arriba.

## 2026-12-09 · Fase 2 (motor de nómina y calculadoras 1 a 3)
- Parámetros 2026 con fuente: Seguridad Social (bases, tipos, MEI, solidaridad), SMI, IPREM y todas las constantes
  del algoritmo de retenciones de la AEAT; umbrales de 1.500 € (cónyuge) y 8.000 € (familiares a cargo) del BOE.
- Motor: cotizaciones (trabajador y empresa), retención de IRPF (algoritmo oficial AEAT 2026), sueldo bruto a neto
  (12/14 pagas, prorrateo, avisos) y neto a bruto (bisección al céntimo).
- **Casos dorados:** el motor coincide al céntimo con el simulador oficial de retenciones de la AEAT en todos los casos
  consultados (`tests/casos-dorados/retenciones-2026.json`).
- Páginas publicadas: `/sueldo-neto`, `/sueldo-bruto` y `/retencion-irpf`, con formulario completo (hijos,
  ascendientes, discapacidad, contrato, movilidad, pensiones), resultado, desglose, donut, paso a paso con los números
  del usuario, ejemplos calculados con el motor, 8–12 preguntas frecuentes, fuentes y normativa.
- Estado en la URL; barra fija con el resultado en móvil; aviso claro (sin cifra) para País Vasco y Navarra.
- Imágenes Open Graph por calculadora (`npm run og`). Lighthouse 100/100/100/100 en las nuevas páginas.
- Corregido: la compresión HTML de Astro pegaba palabras y enlaces («nuestra<a>»); se desactiva.
- Corregido: al abrir un enlace compartido se veía un instante el ejemplo por defecto; ahora el resultado espera a
  leer la URL.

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
