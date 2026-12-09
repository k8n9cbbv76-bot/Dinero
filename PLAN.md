# PLAN MAESTRO — Portal de calculadoras laborales, fiscales y financieras (España)

> Documento vivo. Se actualiza al terminar cada tarea.
> Leyenda: `[ ]` pendiente · `[~]` en curso · `[x]` hecha · `[!]` bloqueada (necesita al propietario)
>
> **Estado actual:** Fase 2 casi cerrada: sueldo neto (con estimación de la renta en los 17 territorios de régimen común: 15 comunidades, Ceuta y Melilla), neto→bruto y retención IRPF publicados; 30 casos dorados AEAT en verde. Siguiente: plantilla en `CLAUDE.md`, decidir si se incluyen los parámetros 2025 y empezar la fase 3 (finiquito).
> **Última actualización:** 2026-12-09

---

## 0. Cómo leer este plan

- El proyecto se divide en **10 fases** (0 a 9) más un **ciclo de mejora continua**.
- Cada fase tiene **tareas** y unos **criterios de terminado** ("DoD", *Definition of Done*): una fase no se da por cerrada hasta que se cumplen todos.
- Si una sesión se corta, la siguiente empieza leyendo este archivo y continúa por la primera tarea `[~]` o `[ ]`.
- Las cifras legales que no pueda comprobar en una fuente oficial van a `VERIFICAR.md` y la calculadora afectada **no se publica** (o muestra un aviso) hasta que estén verificadas.

---

## 1. Decisiones técnicas principales (explicadas en sencillo)

| Decisión | Qué significa | Por qué |
|---|---|---|
| **Astro, generación estática** | Cada página se "fabrica" una vez, en el momento de publicar, y se sirve como un archivo HTML ya hecho. | Es lo más rápido que existe para el visitante y lo que mejor entiende Google. No hay servidor que pueda caerse ni que haya que pagar. |
| **TypeScript estricto** | JavaScript con "tipos": el ordenador comprueba que no mezclamos, por ejemplo, euros con porcentajes. | Atrapa muchos errores antes de que lleguen al usuario. Clave para la EXACTITUD. |
| **Islas con Preact** | La página es HTML estático y solo el formulario de la calculadora lleva JavaScript (una "isla"). Preact es una versión diminuta (~4 KB) de React. | Páginas ligeras y rápidas incluso con mala conexión. |
| **Motor separado (`/src/motor`)** | Todas las fórmulas viven en una "caja" aparte que no sabe nada de botones ni colores: recibe números y devuelve números. | Se puede probar al 100 % de forma automática y se puede reutilizar (web, widgets embebibles, páginas de casos frecuentes). |
| **Céntimos y redondeo explícito** | Los cálculos de dinero se hacen con cuidado del redondeo (los ordenadores fallan con decimales: 0,1 + 0,2 ≠ 0,3). Cada regla de redondeo oficial (p. ej. la de la AEAT) se reproduce tal cual. | Que el resultado coincida al céntimo con el simulador oficial. |
| **Parámetros por año (`/parametros/2026.ts`…)** | Todos los tipos, tramos y topes de un año en un único archivo, cada valor con su enlace al BOE/AEAT/SS/SEPE y fecha de consulta. | Cuando cambie la ley, solo se toca ese archivo. Y se pueden consultar años anteriores. |
| **Estado en la URL** | `.../sueldo-neto?bruto=30000&ccaa=valencia&pagas=14` | Cualquier cálculo se puede compartir o guardar en favoritos. |
| **Vitest + fast-check + Playwright** | Tres tipos de pruebas automáticas: de fórmulas, de "propiedades lógicas" con miles de valores al azar, y de navegador real (móvil y escritorio). | Pilar de EXACTITUD. |
| **GitHub Actions** | Cada vez que se guarda un cambio, un robot ejecuta todas las pruebas. | Si algo se rompe, se ve antes de publicar. |
| **Cloudflare Pages** | Alojamiento gratuito de páginas estáticas, con red mundial y certificado HTTPS. | Gratis, muy rápido y despliegue automático desde GitHub. |

### Una aclaración importante sobre IRPF y comunidades autónomas
- La **retención de la nómina** (lo que te quitan cada mes) se calcula con una **escala única estatal** (art. 85 del Reglamento del IRPF): **no depende de la comunidad autónoma**. Excepciones: País Vasco y Navarra (tablas forales propias) y Ceuta/Melilla (bonificación).
- Los **tramos autonómicos** afectan al **impuesto final** (la declaración de la renta). Por eso la calculadora de sueldo neto mostrará **dos cifras**: *neto en nómina* (lo que cobras cada mes) y *estimación del resultado de la renta* (si te saldrá a pagar o a devolver según tu comunidad). Esto responde la duda completa del usuario y es un elemento diferenciador frente a la competencia.

---

## 2. Limitaciones honestas (para que no haya sorpresas)

1. **Casos dorados contra simuladores oficiales.** Intentaré automatizar la consulta de los simuladores de la AEAT, SEPE y Seguridad Social con un navegador desde esta sesión. Si la red o los propios simuladores lo impiden, prepararé una hoja con los casos y los valores que hay que introducir, para que tú los compruebes a mano (≈5 minutos por caso). Hasta que un caso esté contrastado, se marca como **NO CONTRASTADO** y no cuenta para el mínimo de 15.
2. **Parámetros de 2027.** Hoy es 9-12-2026. Muchas cifras de 2027 (bases de cotización, SMI, IPREM, MEI, posibles cambios del IRPF) se publican en el BOE entre diciembre y febrero. El portal arrancará con **2025 y 2026** verificados; 2027 se añade cuando salga en el BOE (habrá una tarea recurrente de vigilancia).
3. **Régimen foral (País Vasco y Navarra) y Sucesiones.** Son muy complejos. Si no puedo implementarlos con garantías, la calculadora lo dirá claramente en lugar de dar un número dudoso (como pides).
4. **Lighthouse 95+ con anuncios.** Los anuncios de AdSense bajan la nota de rendimiento. Se garantizará 95+ **sin anuncios** y se minimizará el impacto con carga diferida y espacio reservado.
5. **Sin acceso a tus cuentas.** No puedo comprar el dominio, crear la cuenta de Cloudflare ni de AdSense. Te daré instrucciones paso a paso.

---

## 3. Decisiones que necesito de ti (ahora o más adelante)

| # | Decisión | Cuándo | Cuesta dinero |
|---|---|---|---|
| D1 | **Nombre del portal y dominio** (te propondré 10 opciones libres en la fase 1). | Fase 1 | Sí (~10–15 €/año) |
| D2 | **Elegir 1 de 3 direcciones visuales** (te las enseñaré como página de muestra). | Fase 1 | No |
| D3 | **Datos del titular para el Aviso legal** (la LSSI obliga a poner nombre, NIF y email de contacto). Mientras tanto quedan como `[PENDIENTE]`. | Antes de publicar con dominio | No |
| D4 | **Autor visible (E-E-A-T)**: ¿tu nombre real, un seudónimo o una "redacción"? | Fase 7 | No |
| D5 | Crear cuentas de **GitHub ↔ Cloudflare** y conectar el repositorio (te guío). | Fase 1 | No |
| D6 | **AdSense**: alta, ID de editor y activar el mensaje de consentimiento. | Fase 8 | No |
| D7 | Programas de **afiliación** a los que darte de alta. | Fase 8 | No |

---

## 4. Archivos de control del proyecto

| Archivo | Para qué sirve |
|---|---|
| `PLAN.md` | Este plan: qué está hecho y qué falta. |
| `CLAUDE.md` | Convenciones del proyecto (nombres, estilo, reglas de exactitud) para mantener la coherencia entre sesiones. |
| `CHANGELOG.md` | Historial de cambios, por fecha. |
| `DECISIONES.md` | Cada decisión tomada, con alternativas y el porqué. |
| `VERIFICAR.md` | Cifras legales pendientes de verificar. |
| `BUSQUEDAS.md` | Las 100 búsquedas objetivo con intención y página que las responde. |
| `tests/casos-dorados/` | Casos contrastados con simuladores oficiales (fecha, fuente, entradas, salida esperada). |

---

## 5. Estructura de carpetas prevista

```
/
├─ src/
│  ├─ motor/                    ← fórmulas puras, sin interfaz
│  │  ├─ parametros/            ← 2025.ts, 2026.ts… (cifras legales con fuente)
│  │  │  └─ ccaa/               ← tramos y deducciones autonómicas
│  │  ├─ comun/                 ← dinero, redondeo, fechas, festivos
│  │  ├─ nomina/                ← cotizaciones, retención IRPF, neto
│  │  ├─ laboral/               ← finiquito, despido, paro, IT, jubilación…
│  │  ├─ fiscal/                ← IVA, renta, ITP, plusvalía, sucesiones…
│  │  ├─ vivienda/              ← hipoteca, gastos, alquiler…
│  │  └─ finanzas/              ← interés compuesto, préstamos, FIRE…
│  ├─ components/               ← piezas de interfaz reutilizables
│  ├─ islas/                    ← formularios interactivos (Preact)
│  ├─ layouts/                  ← plantilla de página de calculadora
│  ├─ content/                  ← textos: "cómo se calcula", FAQ, guías (Markdown)
│  ├─ pages/                    ← rutas del sitio
│  └─ config/                   ← sitio, anuncios, afiliados
├─ tests/
│  ├─ unit/ · propiedades/ · e2e/ · casos-dorados/
├─ public/                      ← robots.txt, ads.txt, fuentes, iconos
└─ .github/workflows/           ← integración continua
```

---

## 6. FASES

### FASE 0 — Plan maestro
- [x] Leer el encargo completo.
- [x] Redactar `PLAN.md`.
- [x] **Aprobación del propietario.** (2026-12-09)

**DoD:** plan aprobado.

---

### FASE 1 — Cimientos: arquitectura, diseño base, legales y despliegue
**1.1 Proyecto y calidad**
- [x] Crear `CLAUDE.md`, `CHANGELOG.md`, `DECISIONES.md`, `VERIFICAR.md`.
- [x] Inicializar Astro + TypeScript estricto + Preact.
- [x] Linter (ESLint) y formateador (Prettier).
- [x] Vitest con informe de cobertura (umbral 95 % en `/src/motor` y `/src/lib`) + fast-check.
- [x] Playwright con perfiles móvil (360 px) y escritorio + comprobación de accesibilidad con axe.
- [x] GitHub Actions: tipos, linter, formato, tests unitarios, e2e, enlaces rotos, Lighthouse CI.

**1.2 Utilidades base del motor**
- [x] Módulo de dinero: operaciones en céntimos, reglas de redondeo, formato español (1.234,56 €).
- [x] Módulo de fechas: días naturales, antigüedad en años/meses/días, años bisiestos. (Días hábiles con festivos → fase 6.)
- [x] Tipo `Parametro<T>` con valor + fuente + fecha de consulta (obligatorio, el compilador lo exige).
- [x] Utilidad de estado en URL (leer/escribir query string con validación).

**1.3 Diseño**
- [x] 3 direcciones visuales como página de muestra (`/muestras-diseno/a|b|c`) → **D2 pendiente** (se usa la A mientras tanto).
- [x] Sistema de diseño: colores (claro/oscuro, contraste AA), tipografía autoalojada, espaciados, componentes (campo numérico, selector, segmentado, interruptor, ayuda (i), resultado, desglose, gráfico donut con tabla, aviso).
- [x] Plantilla de página de calculadora con las 11 secciones del encargo (`src/layouts/Calculadora.astro`; comparar escenarios en fase 9).
- [x] Cabecera, pie, migas de pan, buscador global (atajo `/` o `Ctrl+K`), página 404 útil, modo claro/oscuro.

**1.4 Legal**
- [x] Aviso legal (LSSI), Política de privacidad (RGPD), Política de cookies, Descargo de responsabilidad. Datos del titular como `[PENDIENTE]` → **D3 pendiente** (`src/config/titular.ts`).
- [x] Versiones iniciales de Metodología, Fuentes (generada desde los parámetros), Política de correcciones y Sobre nosotros (se amplían en la fase 7).

**1.5 Despliegue**
- [x] Propuesta de 10 nombres/dominios en `DESPLIEGUE.md` → **D1 pendiente**.
- [x] Guía paso a paso para conectar Cloudflare Pages (`DESPLIEGUE.md`) → **D5 pendiente**.
- [x] `robots.txt` (generado), `sitemap-index.xml`, cabeceras `_headers`, imagen Open Graph por defecto.

**DoD fase 1:** el sitio compila sin errores de tipos ni linter; la CI pasa en verde; hay una página de inicio, una plantilla de calculadora vacía y las páginas legales; Lighthouse ≥ 95 en móvil en esas páginas; despliegue funcionando (o guía entregada si faltan tus cuentas).

---

### FASE 2 — Motor + Sueldo neto (calculadora estrella y plantilla de todas)
**2.1 Parámetros 2025 y 2026 (verificados con fuente oficial)**
- [~] Seguridad Social: (2026 hecho; falta 2025) tipos de contingencias comunes, desempleo (indefinido/temporal), FP, MEI, bases mínimas por grupo y máxima, cotización adicional de solidaridad (si aplica).
- [x] IRPF estatal 2026: escala general y del ahorro, mínimos personales y familiares, reducción por rendimientos del trabajo, gastos deducibles, discapacidad, movilidad geográfica.
- [x] Algoritmo de retenciones de la AEAT (2026; la regularización a mitad de año queda fuera de alcance, D-013) (art. 80–89 RIRPF y documento técnico anual): límites excluyentes de retención, tipo mínimo para temporales (2 %) y relaciones < 1 año, regularización, redondeos.
- [x] Escalas y mínimos autonómicos 2026 de las 15 CCAA de régimen común + Ceuta y Melilla (deducción 60 %), con autoverificación de las cuotas acumuladas del BOE (`parametros/autonomicas-2026.ts`). Deducción por rendimientos del trabajo (DA 61.ª), tributación conjunta y obligación de declarar.
- [~] País Vasco (Álava, Bizkaia, Gipuzkoa) y Navarra: implementar si se puede garantizar; si no, aviso claro.

**2.2 Motor**
- [x] `calcularCotizaciones()` (trabajador y empresa).
- [x] `calcularRetencion()` reproduciendo la AEAT.
- [x] `estimarRenta()` (estatal + autonómica, mínimos autonómicos, anualidades, Ceuta/Melilla, DA 61.ª, conjunta) y comparativa por comunidades en `/sueldo-neto`. Sin deducciones autonómicas (aviso visible, D-018).
- [x] `calcularSueldoNeto()` (anual, mensual, 12/14 pagas, prorrateo).
- [x] `calcularSueldoBruto()` (inverso, por búsqueda numérica con precisión al céntimo).

**2.3 Pruebas**
- [x] Tests unitarios: normales, límites (base mínima/máxima, salto de tramo, 0, negativos, absurdos).
- [x] Propiedades (la monotonía admite el salto por truncar el tipo, D-015): más bruto ⇒ neto ≥; desglose suma = total; bruto→neto→bruto vuelve al origen.
- [x] ≥ 15 casos dorados contra el simulador de retenciones de la AEAT (año 2026): 30 contrastados; límites de edad 25/65 confirmados con los avisos R9022/R9023.
- [ ] Casos dorados de la estimación de la renta contra Renta WEB Open (simulador oficial de la declaración), cuando esté disponible el ejercicio 2026 (abril de 2027); hoy se verifica con casos calculados a mano y el cruce con el algoritmo de retenciones.
- [x] Cobertura ≥ 95 %.

**2.4 Página**
- [x] Formulario completo (situación familiar, hijos y edades, ascendientes, discapacidad, contrato, movilidad), valores de ejemplo, validación amable, ayudas (i).
- [x] Resultado destacado + desglose + gráfico donut accesible con tabla alternativa.
- [x] "Cómo se calcula" dinámico con los números del usuario.
- [x] Ejemplos resueltos, 8–12 FAQ, fuentes, fecha de revisión, relacionadas, aviso.
- [x] Copiar enlace, imprimir/PDF (hoja de estilos de impresión).
- [x] SEO: título, descripción, canónica, JSON-LD (WebApplication, FAQPage, BreadcrumbList, HowTo), imagen Open Graph.
- [x] En móvil, barra fija con el resultado resumido (el resultado queda lejos del formulario en 360 px).
- [x] Página "Sueldo bruto a neto" y "Neto a bruto" y "Retención IRPF" (calculadoras 1, 2 y 3).
- [x] E2E Playwright móvil y escritorio.

**DoD fase 2:** todos los parámetros con fuente (o en `VERIFICAR.md` y avisado); ≥ 15 casos dorados contrastados en verde; cobertura ≥ 95 %; Lighthouse ≥ 95; plantilla documentada en `CLAUDE.md` para reutilizar en el resto.

---

### FASE 3 — Resto del Bloque A (trabajo y nómina)
Cada calculadora sigue la plantilla de la fase 2 (motor + tests + casos dorados cuando exista simulador oficial + página completa + e2e).
- [ ] 4. Finiquito.
- [ ] 5. Indemnización por despido (improcedente, objetivo, fin de temporal, ERE; régimen transitorio anterior al 12-02-2012; topes de 24/42 mensualidades y 720 días).
- [ ] 6. Prestación por desempleo (cuantía con topes según hijos referidos al IPREM, duración por días cotizados, evolución mes a mes, normativa vigente tras la reforma de 2024).
- [ ] 7. Coste total del trabajador para la empresa.
- [ ] 8. Horas extra, nocturnidad y salario por hora.
- [ ] 9. Incapacidad temporal (común/profesional, día a día).
- [ ] 10. Pensión de jubilación estimada y edad legal.
- [ ] 11. Días de vacaciones.

**DoD fase 3:** las 8 calculadoras publicadas cumpliendo la plantilla; casos dorados del SEPE (paro) y de la Seguridad Social (jubilación) si sus simuladores son accesibles.

---

### FASE 4 — Bloque C (vivienda)
- [ ] 21. Hipoteca fija/variable/mixta + cuadro de amortización + gráfico + TAE aproximada.
- [ ] 22. Amortización anticipada (reducir cuota vs. plazo).
- [ ] 23. Gastos de compraventa (nueva/segunda mano) por comunidad.
- [ ] 24. Capacidad de endeudamiento.
- [ ] 25. ¿Comprar o alquilar? (10/20/30 años, supuestos editables).
- [ ] 26. Actualización de la renta del alquiler (índice vigente según fecha del contrato).
- [ ] 27. Rentabilidad de piso en alquiler.

**DoD fase 4:** 7 calculadoras publicadas; la hipoteca verificada contra la fórmula del Banco de España y casos de ejemplo oficiales.

---

### FASE 5 — Bloque B (autónomos e impuestos)
- [ ] 12. Cuota de autónomos por tramos + tarifa plana.
- [ ] 13. Factura de autónomo (IVA, IRPF, recargo de equivalencia).
- [ ] 14. Autónomo vs. asalariado.
- [ ] 15. Renta simplificada (a pagar/devolver).
- [ ] 16. IVA (añadir/quitar).
- [ ] 17. Ganancias patrimoniales (acciones, fondos, cripto).
- [ ] 18. ITP y AJD por comunidad.
- [ ] 19. Plusvalía municipal (objetivo vs. real).
- [ ] 20. Sucesiones y Donaciones por comunidad (con limitaciones explícitas).

**DoD fase 5:** 9 calculadoras publicadas; tablas por comunidad con fuente o marcadas como no disponibles.

---

### FASE 6 — Bloques D (finanzas personales) y E (utilidades)
- [ ] 28–34: interés compuesto, objetivo de ahorro, fondo de emergencia, inflación (IPC histórico del INE), préstamo personal, presupuesto 50/30/20, FIRE.
- [ ] 35–39: días hábiles con festivos (nacionales, autonómicos, locales opcionales), plazos administrativos/judiciales, edad y días entre fechas, coste de viaje en coche, eléctrico vs. combustión.

**DoD fase 6:** 12 calculadoras publicadas; festivos con fuente BOE/boletines autonómicos.

---

### FASE 7 — SEO avanzado y E-E-A-T
- [ ] `BUSQUEDAS.md`: 100 búsquedas objetivo (intención + página que responde).
- [ ] Páginas pilar por bloque ("Todo sobre la nómina en España", "Guía de la hipoteca", etc.).
- [ ] Enlazado interno automático por temas.
- [ ] Hasta 50 páginas de casos frecuentes con valor real (resultado, desglose, comparativa por comunidades, contexto). Propuesta de medición con Search Console (impresiones, clics, posición, indexación) y criterio para ampliar o retirar.
- [ ] Metodología, Fuentes, Política de correcciones, Sobre nosotros, Autor → **D4**, registro público de actualizaciones.
- [ ] Imágenes Open Graph generadas automáticamente; JSON-LD Organization y Person.

**DoD fase 7:** todas las páginas con metadatos únicos y JSON-LD válido (validador de Google sin errores).

---

### FASE 8 — Monetización, consentimiento y analítica
- [ ] Componente `<Anuncio>` con espacio reservado (sin saltos de diseño), solo en posiciones permitidas.
- [ ] `src/config/anuncios.ts`: ID de editor vacío ⇒ no se carga nada.
- [ ] `ads.txt` preparado.
- [ ] Integración con el mensaje de consentimiento certificado de Google (CMP) y Consent Mode v2 + guía para activarlo → **D6**.
- [ ] Huecos de afiliados contextuales marcados como publicidad, desactivados por defecto → **D7**.
- [ ] Analítica respetuosa con la privacidad, solo con consentimiento.

**DoD fase 8:** sin ID no se carga ningún script de terceros; con ID se respeta el consentimiento; Lighthouse sin anuncios sigue ≥ 95.

---

### FASE 9 — Widgets, comparador y "Mis cálculos"
- [ ] Widgets embebibles (iframe ligero con enlace de atribución) + página "Inserta nuestras calculadoras".
- [ ] Comparador de hasta 3 escenarios en paralelo.
- [ ] "Mis cálculos": historial en el navegador (localStorage), sin cuentas.

**DoD fase 9:** las tres funciones disponibles en todas las calculadoras donde tengan sentido.

---

### CICLO DE MEJORA CONTINUA (tras la fase 9)
Cada vuelta se registra en `CHANGELOG.md`:
1. Auditoría de exactitud (parámetros vs. fuente oficial + nuevos casos dorados).
2. Auditoría de UX en móvil de 360 px.
3. Auditoría de contenido (¿resuelve toda la duda?).
4. Auditoría técnica (Lighthouse, accesibilidad, peso, consola).
5. Auditoría SEO.
6. Proponer 5 calculadoras nuevas y desarrollar la mejor.

**Tarea recurrente:** vigilar el BOE (diciembre–febrero sobre todo) para dar de alta los parámetros del año nuevo.

---

## 7. Criterios de calidad que aplican a TODAS las calculadoras
- [ ] Toda cifra legal con fuente oficial y fecha de consulta (o en `VERIFICAR.md`).
- [ ] Cobertura del motor ≥ 95 %.
- [ ] Tests de propiedades donde haya una relación lógica que comprobar.
- [ ] ≥ 15 casos dorados si existe simulador oficial.
- [ ] Las 11 secciones de la estructura de página.
- [ ] Estado en la URL.
- [ ] WCAG 2.2 AA, navegable por teclado, modo claro/oscuro.
- [ ] Lighthouse ≥ 95 en móvil (4 categorías).
- [ ] E2E en móvil y escritorio.
- [ ] Anuncios nunca entre formulario y resultado ni junto a botones.

---

## 8. Registro de sesiones
| Fecha | Sesión | Resumen |
|---|---|---|
| 2026-12-09 | 1 | Plan maestro aprobado. Fase 1 completa: proyecto, motor base, diseño, legales, CI, guía de despliegue. Lighthouse 100/100/100/100 en móvil. |
