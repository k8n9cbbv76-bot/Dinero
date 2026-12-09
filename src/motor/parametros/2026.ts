/**
 * Parámetros legales del año 2026.
 *
 * Cada cifra lleva su fuente oficial y la fecha de consulta. Los importes están en euros (con decimales, tal como
 * los publica la fuente); el motor los convierte a céntimos cuando opera con dinero.
 */
import { MINIMOS_ESTATALES_2026, TARIFAS_AUTONOMICAS_2026 } from './autonomicas-2026';
import { p } from './fuentes';

const CONSULTA = '2026-12-09';

/** Página «Bases y tipos de cotización 2026» de la Seguridad Social. */
const SS_BASES_TIPOS = {
  url: 'https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/36537',
  consultado: CONSULTA,
  norma: 'Seguridad Social · Bases y tipos de cotización 2026 (Régimen General)',
} as const;

/** LGSS consolidada (RDLeg. 8/2015) en el BOE. */
const LGSS = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724';

/** Algoritmo oficial de cálculo del tipo de retención 2026 (versión desde el 10-09-2026). */
const AEAT_ALGORITMO = {
  url: 'https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/Algoritmo%20Retenciones-2026_10sept.pdf',
  consultado: CONSULTA,
} as const;

/** Normas consolidadas en el BOE: Ley 35/2006 del IRPF y su Reglamento (RD 439/2007). */
const LIRPF = (articulo: string) => ({
  url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764',
  consultado: CONSULTA,
  norma: `Ley 35/2006 del IRPF · ${articulo}`,
});
const RIRPF = (articulo: string) => ({
  url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820',
  consultado: CONSULTA,
  norma: `Reglamento del IRPF (RD 439/2007) · ${articulo}`,
});

const aeat = (norma: string) => ({
  ...AEAT_ALGORITMO,
  norma: `AEAT · Algoritmo de retenciones 2026 · ${norma}`,
});

export const PARAMETROS_2026 = {
  año: 2026,

  seguridadSocial: {
    /** Base máxima de cotización mensual (todos los grupos, cotización mensual). */
    baseMaximaMensual: p(5101.2, SS_BASES_TIPOS),
    /** Bases mínimas mensuales por grupo de cotización (grupos 1–7, euros/mes). */
    baseMinimaMensualPorGrupo: p(
      { 1: 1989.3, 2: 1649.7, 3: 1435.2, 4: 1424.4, 5: 1424.4, 6: 1424.4, 7: 1424.4 } as const,
      SS_BASES_TIPOS,
    ),
    /** Bases mínima y máxima diarias de los grupos 8 a 11 (euros/día). */
    baseMinimaDiariaGrupos8a11: p(47.48, SS_BASES_TIPOS),
    baseMaximaDiariaGrupos8a11: p(170.04, SS_BASES_TIPOS),

    /** Tipos de cotización del Régimen General en tanto por cien (empresa / trabajador). */
    tipos: {
      contingenciasComunes: p({ empresa: 23.6, trabajador: 4.7 }, SS_BASES_TIPOS),
      desempleoIndefinido: p({ empresa: 5.5, trabajador: 1.55 }, SS_BASES_TIPOS),
      desempleoTemporal: p({ empresa: 6.7, trabajador: 1.6 }, SS_BASES_TIPOS),
      fogasa: p({ empresa: 0.2, trabajador: 0 }, SS_BASES_TIPOS),
      formacionProfesional: p({ empresa: 0.6, trabajador: 0.1 }, SS_BASES_TIPOS),
      /** Mecanismo de Equidad Intergeneracional (art. 127 bis y DT 43.ª LGSS). */
      mei: p(
        { empresa: 0.75, trabajador: 0.15 },
        { url: LGSS, consultado: CONSULTA, norma: 'RDLeg. 8/2015 (LGSS), disposición transitoria 43.ª' },
      ),
      horasExtraFuerzaMayor: p({ empresa: 12, trabajador: 2 }, SS_BASES_TIPOS),
      horasExtraResto: p({ empresa: 23.6, trabajador: 4.7 }, SS_BASES_TIPOS),
    },

    /**
     * Cotización adicional de solidaridad (art. 19 bis y DT 42.ª LGSS): tipos totales por tramo de retribución que
     * excede la base máxima. Tramo 1: hasta un 10 % por encima de la base máxima; tramo 2: del 10 % al 50 %;
     * tramo 3: más del 50 %. Se reparte entre empresa y trabajador en la misma proporción que las contingencias
     * comunes (23,60 / 4,70).
     */
    solidaridad: p(
      {
        tramos: [
          { hastaFactor: 1.1, tipo: 1.15 },
          { hastaFactor: 1.5, tipo: 1.25 },
          { hastaFactor: null, tipo: 1.46 },
        ],
      },
      {
        url: LGSS,
        consultado: CONSULTA,
        norma: 'RDLeg. 8/2015 (LGSS), art. 19 bis y disposición transitoria 42.ª',
      },
    ),

    /** Cotización adicional del empresario por contratos temporales de duración inferior a 30 días. */
    cotizacionAdicionalContratoCorto: p(33.62, SS_BASES_TIPOS),
  },

  /** Indicadores generales. */
  indicadores: {
    smiMensual: p(1221, SS_BASES_TIPOS),
    smiAnual: p(17094, SS_BASES_TIPOS),
    smiDiario: p(40.7, SS_BASES_TIPOS),
    ipremMensual: p(600, SS_BASES_TIPOS),
    ipremAnual: p(7200, SS_BASES_TIPOS),
  },

  /** Impuesto sobre la Renta (declaración anual): escalas estatales. Las autonómicas, en su propio registro. */
  irpf: {
    /** Escala general estatal (art. 63.1 LIRPF). Tramos: «desde» (euros de base) y tipo en %. */
    escalaGeneralEstatal: p(
      [
        { desde: 0, tipo: 9.5 },
        { desde: 12450, tipo: 12 },
        { desde: 20200, tipo: 15 },
        { desde: 35200, tipo: 18.5 },
        { desde: 60000, tipo: 22.5 },
        { desde: 300000, tipo: 24.5 },
      ] as const,
      LIRPF('art. 63.1 · escala general'),
    ),
    /** Escala estatal del ahorro (art. 66.1 LIRPF). La parte autonómica es idéntica (art. 76 LIRPF). */
    escalaAhorroEstatal: p(
      [
        { desde: 0, tipo: 9.5 },
        { desde: 6000, tipo: 10.5 },
        { desde: 50000, tipo: 11.5 },
        { desde: 200000, tipo: 13.5 },
        { desde: 300000, tipo: 15 },
      ] as const,
      LIRPF('art. 66.1 · escala del ahorro'),
    ),
    escalaAhorroAutonomica: p(
      [
        { desde: 0, tipo: 9.5 },
        { desde: 6000, tipo: 10.5 },
        { desde: 50000, tipo: 11.5 },
        { desde: 200000, tipo: 13.5 },
        { desde: 300000, tipo: 15 },
      ] as const,
      LIRPF('art. 76 · escala autonómica del ahorro'),
    ),

    /** Mínimos personales y familiares estatales (arts. 57 a 60 LIRPF). */
    minimosEstatales: MINIMOS_ESTATALES_2026,
    /** Escalas y mínimos autonómicos (régimen común, Ceuta y Melilla). */
    autonomicas: TARIFAS_AUTONOMICAS_2026,

    /** Anualidades por alimentos a los hijos: incremento del mínimo al aplicar la escala por separado. */
    incrementoMinimoAnualidades: p(1980, LIRPF('arts. 64 y 75')),

    /** Tributación conjunta: reducción de la base imponible (art. 84.2.3.º y 4.º LIRPF). */
    reduccionConjuntaMatrimonio: p(3400, LIRPF('art. 84.2.3.º')),
    reduccionConjuntaMonoparental: p(2150, LIRPF('art. 84.2.4.º')),

    /** Deducción por rentas obtenidas en Ceuta o Melilla: % de la suma de cuotas íntegras (art. 68.4 LIRPF). */
    deduccionCeutaMelillaPorcentaje: p(60, LIRPF('art. 68.4')),

    /**
     * Deducción por obtención de rendimientos del trabajo (DA 61.ª LIRPF, redacción del RDL 5/2026 con efectos
     * 1-1-2026): importe máximo hasta el límite inferior y reducción de 0,2 € por cada euro que lo supere.
     */
    deduccionRendimientosTrabajo: p(
      {
        importeMaximo: 590.89,
        limiteInferior: 17094,
        limiteSuperior: 20048.45,
        coeficiente: 0.2,
        otrasRentasMaximas: 6500,
      },
      LIRPF('disposición adicional 61.ª (RDL 5/2026, art. 28)'),
    ),

    /** Límites de la obligación de declarar con solo rendimientos del trabajo (art. 96.2.a y 96.3 LIRPF). */
    limiteDeclararUnPagador: p(22000, LIRPF('art. 96.2.a')),
    limiteDeclararVariosPagadores: p(15876, LIRPF('art. 96.3')),
  },

  /** Retenciones de IRPF sobre rendimientos del trabajo (algoritmo oficial de la AEAT). */
  retenciones: {
    /** Rentas anuales máximas del cónyuge para la situación familiar 2 (excluidas las exentas). */
    rentasMaximasConyugeSituacion2: p(1500, RIRPF('art. 81.1, situación 2.ª')),
    /** Rentas anuales máximas de un descendiente o ascendiente para dar derecho al mínimo (excluidas las exentas). */
    rentasMaximasFamiliarACargo: p(8000, LIRPF('arts. 58.1 y 59.1')),
    /** Edad por debajo de la cual un descendiente da derecho al mínimo (sin límite si tiene discapacidad). */
    edadMaximaDescendiente: p(25, LIRPF('art. 58.1')),

    /** Otros gastos deducibles (art. 19.2.f LIRPF). */
    gastosGenerales: p(2000, aeat('Otros gastos · A. Con carácter general')),
    incrementoMovilidadGeografica: p(2000, aeat('Otros gastos · B. Movilidad geográfica')),
    incrementoDiscapacidadActivo33: p(3500, aeat('Otros gastos · C. Trabajadores activos con discapacidad')),
    incrementoDiscapacidadActivo65: p(7750, aeat('Otros gastos · C. Trabajadores activos con discapacidad')),

    /** Reducción por obtención de rendimientos del trabajo (art. 20 LIRPF, RDL 4/2024). */
    reduccionTrabajo: p(
      {
        limiteInferior: 14852,
        importeMaximo: 7302,
        limiteIntermedio: 17673.52,
        importeIntermedio: 2364.34,
        limiteSuperior: 19747.5,
        coeficiente1: 1.75,
        coeficiente2: 1.14,
      },
      aeat('Reducción por obtención de rendimientos del trabajo'),
    ),

    reduccionPensionista: p(600, aeat('Reducción pensionista de la S. Social o clases pasivas')),
    reduccionMasDeDosDescendientes: p(600, aeat('Reducción más de dos descendientes')),
    reduccionDesempleado: p(1200, aeat('Reducción por ser desempleado')),

    /** Mínimo personal y familiar (arts. 57 a 61 LIRPF). */
    minimoContribuyente: p(5550, aeat('Mínimo del contribuyente')),
    incrementoMayor65: p(1150, aeat('Mínimo del contribuyente · edad ≥ 65')),
    incrementoMayor75: p(1400, aeat('Mínimo del contribuyente · edad ≥ 75')),
    minimoDescendientes: p([2400, 2700, 4000, 4500] as const, aeat('Mínimo por descendientes · B1')),
    incrementoDescendienteMenor3: p(2800, aeat('Mínimo por descendientes · B2 menores de 3 años')),
    minimoAscendiente65: p(1150, aeat('Mínimo por ascendientes · C1')),
    incrementoAscendiente75: p(1400, aeat('Mínimo por ascendientes · C2')),
    minimoDiscapacidad33: p(3000, aeat('Mínimo por discapacidad')),
    minimoDiscapacidad65: p(9000, aeat('Mínimo por discapacidad')),
    gastosAsistencia: p(3000, aeat('Mínimo por discapacidad · gastos de asistencia')),

    /** Límites excluyentes de la obligación de retener (art. 81 RIRPF, tabla 1 del algoritmo). */
    limitesExcluyentes: p(
      {
        situacion1: { 0: null, 1: 17644, 2: 18694 },
        situacion2: { 0: 17197, 1: 18130, 2: 19262 },
        situacion3: { 0: 15876, 1: 16342, 2: 16867 },
      } as const,
      aeat('Tabla 1 · Límites excluyentes de retención (art. 81 RIRPF)'),
    ),

    /** Escala de retención (art. 101.1 LIRPF, tabla 2 del algoritmo). */
    escala: p(
      [
        { desde: 0, tipo: 19 },
        { desde: 12450, tipo: 24 },
        { desde: 20200, tipo: 30 },
        { desde: 35200, tipo: 37 },
        { desde: 60000, tipo: 45 },
        { desde: 300000, tipo: 47 },
      ] as const,
      aeat('Tabla 2 · Escala de retención'),
    ),

    /** Límite de la cuota de retención: 43 % del exceso sobre el límite excluyente (art. 85.3 RIRPF). */
    limiteCuotaPorcentaje: p(43, aeat('Límite del 43 % (art. 85.3 RIRPF)')),
    limiteCuotaRetribucionMaxima: p(35200, aeat('Límite del 43 % (art. 85.3 RIRPF)')),

    /** Incremento del mínimo para el cálculo con anualidades por alimentos a hijos (art. 85 RIRPF). */
    incrementoMinimoAnualidades: p(1980, aeat('B2. Cuota 2 con anualidades')),

    /** Tipos mínimos de retención (art. 86.2 RIRPF). */
    tipoMinimoInferiorAño: p(2, aeat('Límites generales mínimos del 15 % y 2 %')),
    tipoMinimoRelacionEspecial: p(15, aeat('Límites generales mínimos del 15 % y 2 %')),
    tipoMinimoInferiorAñoCeutaMelilla: p(0.8, aeat('Límites generales mínimos · Ceuta y Melilla')),
    tipoMinimoRelacionEspecialCeutaMelilla: p(6, aeat('Límites generales mínimos · Ceuta y Melilla')),

    /** Ceuta, Melilla y La Palma: la cuota se reduce un 60 % (se multiplica por 0,40). */
    factorCeutaMelilla: p(0.4, aeat('Tratamiento de Ceuta y Melilla o Isla de la Palma')),

    /** Minoración por préstamos para vivienda habitual (art. 86.1 RIRPF, RD 1975/2008). */
    minoracionViviendaPorcentaje: p(2, aeat('Reducción por pago de préstamos para vivienda')),
    minoracionViviendaLimiteRetribuciones: p(33007.2, aeat('Reducción por pago de préstamos para vivienda')),
  },
} as const;

export type Parametros2026 = typeof PARAMETROS_2026;
