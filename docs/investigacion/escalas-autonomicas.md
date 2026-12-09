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

## Estado de la extracción (2026-12-09)
Extractos en `docs/fuentes/boe/autonomicas/`. Encontrados la escala (y, en su caso, los mínimos propios) de Aragón,
Asturias, Baleares, Cantabria, Castilla y León, Cataluña, Comunitat Valenciana, Extremadura, Galicia, Madrid y Murcia.
Falta localizar la escala de Andalucía, Canarias, Castilla-La Mancha y La Rioja (están más allá de los 25 primeros
artículos o con otro título): ampliar la búsqueda.
