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

## D-007 · Dirección visual provisional A (2026-12-09)
- **Decisión:** mientras el propietario elige (D2), se usa la dirección A «Banca serena». Las tres están implementadas
  como variables CSS: cambiar es modificar el atributo `data-estilo` en `src/layouts/Base.astro`.

## D-008 · Tipografías autoalojadas solo con el subconjunto latino (2026-12-09)
- **Decisión:** Inter (y Source Serif 4 / Plus Jakarta Sans para B y C) servidas desde `/tipografias`, solo latín
  (~50 KB), con `font-display: swap` y precarga de la principal.
- **Por qué:** sin peticiones a Google Fonts (privacidad, RGPD y velocidad).

## D-009 · Formato de números propio en lugar de Intl (2026-12-09)
- **Decisión:** `formatearNumero` agrupa miles a mano.
- **Por qué:** `Intl` en es-ES no agrupa números de 4 cifras («1234 €») y varía entre navegadores; el encargo pide
  «1.234,56 €» siempre.

## D-010 · Interpretación de lo que escribe el usuario (2026-12-09)
- **Decisión:** «1.234» = mil doscientos treinta y cuatro (punto de miles); «12.5» = doce y medio (un punto sin
  grupo de 3 cifras = decimal); con coma, la coma es el decimal.
- **Por qué:** es lo natural en España y tolera a quien escribe con punto decimal.

## D-011 · URLs sin barra final y archivos `.html` planos (2026-12-09)
- **Decisión:** `build.format: 'file'` y `trailingSlash: 'never'` → `/sueldo-neto`. Cloudflare Pages sirve
  `sueldo-neto.html` en `/sueldo-neto` automáticamente.

## D-012 · Gráficos en SVG propio, sin librerías (2026-12-09)
- **Decisión:** los gráficos (donut, barras, líneas) se dibujan con SVG a mano en componentes Preact.
- **Por qué:** las librerías de gráficos pesan 50–200 KB; un SVG propio pesa ~1 KB y es totalmente accesible.

## D-013 · Retención sin regularización y ascendientes desde los 65 años (2026-12-09)
- **Decisión:** se calcula el tipo de retención del año completo (cálculo inicial); la regularización a mitad de año
  (art. 87 RIRPF) queda fuera de alcance y se explica en las preguntas frecuentes. Un ascendiente computa si tiene
  65 años o más (o discapacidad), como dice el art. 59 LIRPF, aunque el texto del algoritmo diga «edad < 64».
- **Por qué:** la regularización depende de lo cobrado y retenido en meses anteriores, datos que la persona no suele
  tener a mano; y la ley prevalece sobre una errata del documento técnico (contrastado con el simulador: el caso dorado 29, ascendiente de 65 años, computa; con 64 años el simulador
  rechaza el dato con el aviso R9023 «Ascendientes menores de 65 años sin discapacidad no dan derecho a mínimo», y con un
  hijo de 25 años da el aviso R9022; capturas en `tests/casos-dorados/evidencias/`).

## D-014 · Casos dorados automatizados contra el simulador de la AEAT (2026-12-09)
- **Decisión:** un script con navegador rellena el simulador oficial de retenciones (versión 1-ene a 9-sep de 2026,
  idéntica a la posterior salvo La Palma) y guarda lo que devuelve; el test compara tipo, importe, base y mínimo.
- **Por qué:** es la forma más fiable de garantizar la exactitud y se puede repetir cada año.

## D-015 · Neto a bruto por bisección (2026-12-09)
- **Decisión:** el bruto se busca probando valores (bisección) con el motor directo, hasta el céntimo.
- **Por qué:** no hay fórmula cerrada. Además, el tipo de retención se trunca a dos decimales, así que el neto no es
  perfectamente creciente (puede bajar unos euros al saltar una centésima): se devuelve el bruto más bajo que alcanza
  el neto pedido, revisando también las zonas de tipo inferiores para no quedarse con un bruto mayor de lo necesario.

## D-016 · Sin compresión de HTML (2026-12-09)
- **Decisión:** `compressHTML: false` en `astro.config.mjs`.
- **Por qué:** Astro 7 eliminaba el espacio entre una línea de texto y un enlace en la línea siguiente. El coste es de
  pocos bytes (los servidores comprimen con gzip/brotli igualmente).

## D-017 · Edad en lugar de año de nacimiento (2026-12-09)
- **Decisión:** el formulario pregunta la edad (a 31 de diciembre) y la convierte en año de nacimiento.
- **Por qué:** es más fácil de responder; el algoritmo solo usa la edad que se cumple en el año.

## D-018 · Estimación de la renta sin deducciones autonómicas (2026-12-09)
- **Decisión:** la estimación aplica escalas y mínimos (estatales y autonómicos), las reducciones del trabajo, la
  deducción de Ceuta y Melilla y la deducción por rendimientos del trabajo (DA 61.ª), pero NO las deducciones
  autonómicas ni otras estatales. Se muestra un aviso visible. Se calcula la tributación individual y, si la situación
  familiar lo permite (cónyuge sin rentas o familia monoparental), también la conjunta, y se enseña la más favorable.
- **Por qué:** las deducciones dependen de gastos y requisitos (alquiler, guardería, nacimiento…) que la calculadora
  de nómina no pregunta; incluirlas a medias daría falsa precisión. Las escalas y mínimos sí son seguros y explican la
  mayor parte de la diferencia entre comunidades.
- **Supuestos documentados:** solo rendimientos del trabajo, todos obtenidos en el territorio de residencia; en la
  conjunta el cónyuge no tiene rentas ni se computan sus circunstancias de edad o discapacidad; la deducción por
  rendimientos del trabajo se limita a la cuota íntegra y la cuota resultante no baja de cero.
- **Interpretación de Illes Balears:** su art. 2 sube un 10 % solo algunos mínimos (incrementos por edad, segundo y
  siguientes hijos, ascendientes y discapacidad); el mínimo general, el del primer hijo y el de menores de 3 años se
  quedan en el importe estatal. Así figura en los parámetros, con la explicación en la nota de la fuente.

