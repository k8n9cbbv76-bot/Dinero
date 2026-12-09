# Investigación: escalas autonómicas del IRPF (para la estimación de la renta)

Objetivo: estimar el resultado de la declaración (cuota estatal + autonómica − retenciones) por comunidad.
Fuente preferente: **texto consolidado en el BOE** de la norma autonómica de tributos cedidos (se puede leer con
`python3 -I scripts/investigacion/boe.py <ID> '<patrón de artículo>' <caracteres>`). Fecha de la búsqueda: 2026-12-09.

| Comunidad | Norma (texto consolidado) | ID BOE | Última actualización en el BOE |
|---|---|---|---|
| Andalucía | Ley 5/2021, de Tributos Cedidos | BOE-A-2021-17915 | 2026-01-16 |
| Aragón | DLeg 1/2005, texto refundido tributos cedidos | BOA-d-2005-90006 | 2025-07-17 |
| Asturias | DLeg 2/2014, texto refundido tributos cedidos | BOE-A-2015-945 | 2026-02-09 |
| Illes Balears | DLeg 1/2014, texto refundido tributos cedidos | BOE-A-2014-6925 | 2026-07-24 |
| Canarias | DLeg 1/2009, texto refundido tributos cedidos | BOC-j-2009-90008 | 2026-08-14 |
| Cantabria | DLeg 62/2008, texto refundido medidas fiscales | BOCT-c-2008-90028 | 2026-05-14 |
| Castilla-La Mancha | Ley 8/2013, de Medidas Tributarias | BOE-A-2014-1368 | 2026-11-10 |
| Castilla y León | DLeg 1/2013, texto refundido tributos cedidos | BOCL-h-2013-90254 | 2024-07-17 |
| Cataluña | DLeg 1/2024, libro sexto del Código tributario | BOE-A-2024-6951 | 2026-11-19 |
| Comunitat Valenciana | Ley 13/1997, tramo autonómico del IRPF | BOE-A-1998-8202 | 2026-09-18 |
| Extremadura | DLeg 1/2018, texto refundido tributos cedidos | BOE-A-2018-8159 | 2026-11-12 |
| Galicia | DLeg 1/2011, texto refundido tributos cedidos | BOE-A-2011-18161 | 2026-05-04 |
| Madrid | DLeg 1/2010, texto refundido tributos cedidos | BOCM-m-2010-90068 | 2026-08-31 |
| Murcia | DLeg 1/2010, texto refundido tributos cedidos | BOE-A-2011-10542 | 2026-03-17 |
| La Rioja | Ley 10/2017, disposiciones en materia de tributos cedidos | BOE-A-2017-13750 | 2026-10-29 |
| Ceuta y Melilla | Escala complementaria estatal (art. 74 LIRPF si la comunidad no aprueba escala) + deducción del 60 % (art. 68.4 LIRPF) | BOE-A-2006-20764 | — |

## Pendiente de comprobar en cada norma
- Escala autonómica aplicable a 2026 (atención a las disposiciones con efectos 1-1-2026).
- Mínimos personales y familiares autonómicos (Madrid, Baleares, La Rioja, Andalucía, Aragón, Cataluña, Valencia… pueden
  tenerlos propios).
- Las deducciones autonómicas quedan fuera de la primera versión: se avisará de que la estimación no las incluye.

## Cautelas
- El BOE consolida con retraso: si la fecha de actualización de una norma es anterior a 2026, hay que buscar en el
  boletín autonómico las leyes de medidas o de presupuestos para 2026 (publicadas normalmente en diciembre de 2025)
  antes de dar la escala por buena. Ejemplo: Aragón (2025-07-17) y Castilla y León (2024-07-17).
- Las tablas del BOE incluyen la «cuota íntegra» acumulada de cada tramo: sirve para comprobar automáticamente que la
  escala se ha copiado bien (como se hace con la estatal en `tests/unit/irpf/cuota.test.ts`).
- Extracción automática de artículos: `python3 -I scripts/investigacion/extraer_autonomicas.py <carpeta de salida>`.

## Estado (2026-12-09): COMPLETADO
Todas las escalas y mínimos están en `src/motor/parametros/autonomicas-2026.ts`, con su norma y artículo. Extractos
en `docs/fuentes/boe/autonomicas/`. Se ha comprobado con la relación de «referencias posteriores» del BOE
(`/datosabiertos/api/legislacion-consolidada/id/<ID>/analisis`) que ninguna ley de 2025-2026 pendiente de consolidar
toca la escala o los mínimos (Aragón y Castilla y León no tienen modificaciones posteriores; las de Murcia, Cantabria,
La Rioja, Madrid, Galicia y Andalucía afectan a otros artículos).

Novedades relevantes para 2026: Asturias (Ley 3/2025: nueva escala y mínimos propios), Extremadura (Ley 2/2026: nueva
escala con efectos 1-1-2026) y Comunitat Valenciana (Ley 5/2026: escala rebajada en 2026 y otra más baja en 2027).
Ceuta y Melilla aplican la escala del art. 65 LIRPF (DA 32.ª LIRPF).

Para 2027: revisar en enero las leyes de medidas/presupuestos autonómicas de diciembre de 2026 y la nueva escala
valenciana ya aprobada.
