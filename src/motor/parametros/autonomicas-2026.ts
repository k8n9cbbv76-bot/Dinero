/**
 * Gravamen autonómico del IRPF 2026: escala autonómica y mínimos personales y familiares de cada comunidad de
 * régimen común, más Ceuta y Melilla (arts. 56.3 y 74 LIRPF; Ley 22/2009, art. 46).
 *
 * Fuente: texto consolidado de cada norma autonómica en el BOE (se ha comprobado, con la relación de normas
 * posteriores que publica el BOE, que ninguna ley de 2025 o 2026 pendiente de consolidar modifica la escala ni los
 * mínimos). Cada tramo incluye la «cuota íntegra» acumulada que publica la propia norma: un test comprueba que la
 * escala reproduce esas cuotas, para detectar cualquier error al copiar los tramos.
 *
 * Las deducciones autonómicas (por nacimiento, alquiler, familia numerosa…) NO se incluyen: dependen de requisitos
 * y gastos concretos y la calculadora avisa de ello.
 */
import type { CodigoTerritorio } from '../comun/territorios';
import { p, type Parametro } from './fuentes';

const CONSULTA = '2026-12-09';

/** Tramo de una escala: base «desde», tipo en % y cuota íntegra acumulada en «desde» (según la norma). */
export interface TramoEscala {
  readonly desde: number;
  readonly tipo: number;
  readonly cuota: number;
}

/** Importes del mínimo personal y familiar (arts. 57 a 60 LIRPF o los que fije la comunidad). */
export interface ImportesMinimos {
  readonly contribuyente: number;
  readonly incremento65: number;
  readonly incremento75: number;
  /** Primero, segundo, tercero y cuarto y siguientes descendientes. */
  readonly descendientes: readonly [number, number, number, number];
  readonly incrementoMenor3: number;
  readonly ascendiente: number;
  readonly incrementoAscendiente75: number;
  /** Discapacidad del contribuyente (33 % a 64 %, 65 % o más) y gastos de asistencia. */
  readonly discapacidad33: number;
  readonly discapacidad65: number;
  readonly asistencia: number;
  /** Discapacidad de descendientes y de ascendientes (33 % a 64 %, 65 % o más). */
  readonly discapacidadDescendiente33: number;
  readonly discapacidadDescendiente65: number;
  readonly discapacidadAscendiente33: number;
  readonly discapacidadAscendiente65: number;
  /** Gastos de asistencia de descendientes o ascendientes. */
  readonly asistenciaFamiliar: number;
}

export interface TarifaAutonomica {
  readonly escala: Parametro<readonly TramoEscala[]>;
  readonly minimos: Parametro<ImportesMinimos>;
}

export type CodigoComun = Exclude<CodigoTerritorio, 'pais-vasco' | 'navarra'>;

const boe = (id: string, norma: string, nota?: string) => ({
  url: `https://www.boe.es/buscar/act.php?id=${id}`,
  consultado: CONSULTA,
  norma,
  ...(nota ? { nota } : {}),
});

/** Mínimos estatales (arts. 57 a 60 LIRPF): se aplican en las comunidades que no han fijado los suyos. */
export const MINIMOS_ESTATALES: ImportesMinimos = {
  contribuyente: 5550,
  incremento65: 1150,
  incremento75: 1400,
  descendientes: [2400, 2700, 4000, 4500],
  incrementoMenor3: 2800,
  ascendiente: 1150,
  incrementoAscendiente75: 1400,
  discapacidad33: 3000,
  discapacidad65: 9000,
  asistencia: 3000,
  discapacidadDescendiente33: 3000,
  discapacidadAscendiente33: 3000,
  discapacidadDescendiente65: 9000,
  discapacidadAscendiente65: 9000,
  asistenciaFamiliar: 3000,
};

const LIRPF_MINIMOS = boe('BOE-A-2006-20764', 'Ley 35/2006 del IRPF · arts. 57 a 60 (mínimos estatales)');

/** Mínimos estatales como parámetro con fuente. */
export const MINIMOS_ESTATALES_2026 = p(MINIMOS_ESTATALES, LIRPF_MINIMOS);

const minimosEstatales = (nota: string) => p(MINIMOS_ESTATALES, { ...LIRPF_MINIMOS, nota });

/** Escala del art. 65 LIRPF: la aplican Ceuta y Melilla (DA 32.ª LIRPF) y coincide con la de Castilla-La Mancha. */
const ESCALA_ART_65: readonly TramoEscala[] = [
  { desde: 0, tipo: 9.5, cuota: 0 },
  { desde: 12450, tipo: 12, cuota: 1182.75 },
  { desde: 20200, tipo: 15, cuota: 2112.75 },
  { desde: 35200, tipo: 18.5, cuota: 4362.75 },
  { desde: 60000, tipo: 22.5, cuota: 8950.75 },
];

const CEUTA_MELILLA: TarifaAutonomica = {
  escala: p(
    ESCALA_ART_65,
    boe(
      'BOE-A-2006-20764',
      'Ley 35/2006 del IRPF · disposición adicional 32.ª y art. 65',
      'Los residentes en Ceuta y Melilla aplican como escala autonómica la del art. 65 LIRPF.',
    ),
  ),
  minimos: minimosEstatales('Ceuta y Melilla aplican los mínimos estatales.'),
};

export const TARIFAS_AUTONOMICAS_2026: Readonly<Record<CodigoComun, TarifaAutonomica>> = {
  andalucia: {
    escala: p(
      [
        { desde: 0, tipo: 9.5, cuota: 0 },
        { desde: 13000, tipo: 12, cuota: 1235 },
        { desde: 21100, tipo: 15, cuota: 2207 },
        { desde: 35200, tipo: 18.5, cuota: 4322 },
        { desde: 60000, tipo: 22.5, cuota: 8910 },
      ],
      boe('BOE-A-2021-17915', 'Ley 5/2021 de Andalucía, de Tributos Cedidos · art. 23'),
    ),
    minimos: p(
      {
        contribuyente: 5790,
        incremento65: 1200,
        incremento75: 1460,
        descendientes: [2510, 2820, 4170, 4700],
        incrementoMenor3: 2920,
        ascendiente: 1200,
        incrementoAscendiente75: 1460,
        discapacidad33: 3130,
        discapacidad65: 9390,
        asistencia: 3130,
        discapacidadDescendiente33: 3130,
        discapacidadAscendiente33: 3130,
        discapacidadDescendiente65: 9390,
        discapacidadAscendiente65: 9390,
        asistenciaFamiliar: 3130,
      },
      boe('BOE-A-2021-17915', 'Ley 5/2021 de Andalucía, de Tributos Cedidos · art. 23 bis'),
    ),
  },
  aragon: {
    escala: p(
      [
        { desde: 0, tipo: 9.5, cuota: 0 },
        { desde: 13072.5, tipo: 12, cuota: 1241.89 },
        { desde: 21210, tipo: 15, cuota: 2218.39 },
        { desde: 36960, tipo: 18.5, cuota: 4580.89 },
        { desde: 52500, tipo: 20.5, cuota: 7455.79 },
        { desde: 60000, tipo: 23, cuota: 8993.29 },
        { desde: 80000, tipo: 24, cuota: 13593.29 },
        { desde: 90000, tipo: 25, cuota: 15993.29 },
        { desde: 130000, tipo: 25.5, cuota: 25993.29 },
      ],
      boe('BOA-d-2005-90006', 'DLeg. 1/2005 de Aragón, texto refundido de tributos cedidos · art. 110-1'),
    ),
    minimos: minimosEstatales('Aragón no ha fijado mínimos propios.'),
  },
  asturias: {
    escala: p(
      [
        { desde: 0, tipo: 9, cuota: 0 },
        { desde: 12450, tipo: 12, cuota: 1120.5 },
        { desde: 17707.2, tipo: 14, cuota: 1751.36 },
        { desde: 33007.2, tipo: 19.2, cuota: 3893.36 },
        { desde: 53407.2, tipo: 21.5, cuota: 7810.16 },
        { desde: 70000, tipo: 22.5, cuota: 11377.62 },
        { desde: 90000, tipo: 25, cuota: 15877.62 },
        { desde: 175000, tipo: 26, cuota: 37127.62 },
      ],
      boe('BOE-A-2015-945', 'DLeg. 2/2014 de Asturias, texto refundido de tributos cedidos · art. 2'),
    ),
    minimos: p(
      {
        contribuyente: 6105,
        incremento65: 1265,
        incremento75: 1540,
        descendientes: [2640, 2970, 4400, 4950],
        incrementoMenor3: 3080,
        ascendiente: 1265,
        incrementoAscendiente75: 1540,
        discapacidad33: 3300,
        discapacidad65: 9900,
        asistencia: 3300,
        discapacidadDescendiente33: 3300,
        discapacidadAscendiente33: 3300,
        discapacidadDescendiente65: 9900,
        discapacidadAscendiente65: 9900,
        asistenciaFamiliar: 3300,
      },
      boe(
        'BOE-A-2015-945',
        'DLeg. 2/2014 de Asturias · arts. 2 bis a 2 quinquies (Ley 3/2025, de 19 de noviembre)',
      ),
    ),
  },
  baleares: {
    escala: p(
      [
        { desde: 0, tipo: 9, cuota: 0 },
        { desde: 10000, tipo: 11.25, cuota: 900 },
        { desde: 18000, tipo: 14.25, cuota: 1800 },
        { desde: 30000, tipo: 17.5, cuota: 3510 },
        { desde: 48000, tipo: 19, cuota: 6660 },
        { desde: 70000, tipo: 21.75, cuota: 10840 },
        { desde: 90000, tipo: 22.75, cuota: 15190 },
        { desde: 120000, tipo: 23.75, cuota: 22015 },
        { desde: 175000, tipo: 24.75, cuota: 35077.5 },
      ],
      boe('BOE-A-2014-6925', 'DLeg. 1/2014 de Illes Balears, texto refundido de tributos cedidos · art. 1'),
    ),
    minimos: p(
      {
        contribuyente: 5550,
        incremento65: 1265,
        incremento75: 1540,
        descendientes: [2400, 2970, 4400, 4950],
        incrementoMenor3: 2800,
        ascendiente: 1265,
        incrementoAscendiente75: 1540,
        discapacidad33: 3300,
        discapacidad65: 9900,
        asistencia: 3300,
        discapacidadDescendiente33: 3300,
        discapacidadAscendiente33: 3300,
        discapacidadDescendiente65: 9900,
        discapacidadAscendiente65: 9900,
        asistenciaFamiliar: 3300,
      },
      boe(
        'BOE-A-2014-6925',
        'DLeg. 1/2014 de Illes Balears · art. 2',
        'El art. 2 incrementa un 10 % los importes estatales de: incrementos por edad del contribuyente, segundo y ' +
          'siguientes descendientes, ascendientes y discapacidad. El mínimo general del contribuyente, el del primer ' +
          'descendiente y el incremento por menor de 3 años no cambian.',
      ),
    ),
  },
  canarias: {
    escala: p(
      [
        { desde: 0, tipo: 9, cuota: 0 },
        { desde: 13748, tipo: 11.5, cuota: 1237.32 },
        { desde: 19422, tipo: 14, cuota: 1889.83 },
        { desde: 35924, tipo: 18.5, cuota: 4200.11 },
        { desde: 57566, tipo: 23.5, cuota: 8203.88 },
        { desde: 93268, tipo: 25, cuota: 16593.85 },
        { desde: 123745, tipo: 26, cuota: 24213.1 },
      ],
      boe('BOC-j-2009-90008', 'DLeg. 1/2009 de Canarias, texto refundido de tributos cedidos · art. 18 bis'),
    ),
    minimos: p(
      {
        contribuyente: 5606,
        incremento65: 1162,
        incremento75: 1414,
        descendientes: [2424, 2727, 4040, 4545],
        incrementoMenor3: 2828,
        ascendiente: 1162,
        incrementoAscendiente75: 1414,
        discapacidad33: 3030,
        discapacidad65: 9090,
        asistencia: 3030,
        discapacidadDescendiente33: 3030,
        discapacidadAscendiente33: 3030,
        discapacidadDescendiente65: 9090,
        discapacidadAscendiente65: 9090,
        asistenciaFamiliar: 3030,
      },
      boe('BOC-j-2009-90008', 'DLeg. 1/2009 de Canarias · art. 18 quater'),
    ),
  },
  cantabria: {
    escala: p(
      [
        { desde: 0, tipo: 8.5, cuota: 0 },
        { desde: 13000, tipo: 11, cuota: 1105 },
        { desde: 21000, tipo: 14.5, cuota: 1985 },
        { desde: 35200, tipo: 18, cuota: 4044 },
        { desde: 60000, tipo: 22.5, cuota: 8508 },
        { desde: 90000, tipo: 24.5, cuota: 15258 },
      ],
      boe('BOCT-c-2008-90028', 'DLeg. 62/2008 de Cantabria, texto refundido de medidas fiscales · art. 1'),
    ),
    minimos: minimosEstatales('Cantabria no ha fijado mínimos propios.'),
  },
  'castilla-la-mancha': {
    escala: p(
      ESCALA_ART_65,
      boe('BOE-A-2014-1368', 'Ley 8/2013 de Castilla-La Mancha, de Medidas Tributarias · art. 13 bis'),
    ),
    minimos: minimosEstatales('Castilla-La Mancha no ha fijado mínimos propios.'),
  },
  'castilla-y-leon': {
    escala: p(
      [
        { desde: 0, tipo: 9, cuota: 0 },
        { desde: 12450, tipo: 12, cuota: 1120.5 },
        { desde: 20200, tipo: 14, cuota: 2050.5 },
        { desde: 35200, tipo: 18.5, cuota: 4150.5 },
        { desde: 53407.2, tipo: 21.5, cuota: 7518.83 },
      ],
      boe(
        'BOCL-h-2013-90254',
        'DLeg. 1/2013 de Castilla y León, texto refundido de tributos cedidos · art. 1',
      ),
    ),
    minimos: p(
      MINIMOS_ESTATALES,
      boe(
        'BOCL-h-2013-90254',
        'DLeg. 1/2013 de Castilla y León · art. 1 bis',
        'Fija los mismos importes que la ley estatal.',
      ),
    ),
  },
  cataluna: {
    escala: p(
      [
        { desde: 0, tipo: 9.5, cuota: 0 },
        { desde: 12500, tipo: 12.5, cuota: 1187.5 },
        { desde: 22000, tipo: 16, cuota: 2375 },
        { desde: 33000, tipo: 19, cuota: 4135 },
        { desde: 53000, tipo: 21.5, cuota: 7935 },
        { desde: 90000, tipo: 23.5, cuota: 15890 },
        { desde: 120000, tipo: 24.5, cuota: 22940 },
        { desde: 175000, tipo: 25.5, cuota: 36415 },
      ],
      boe('BOE-A-2024-6951', 'DLeg. 1/2024 de Cataluña, libro sexto del Código tributario · art. 611-1'),
    ),
    minimos: p(
      MINIMOS_ESTATALES,
      boe(
        'BOE-A-2024-6951',
        'DLeg. 1/2024 de Cataluña · art. 611-2',
        'Fija el mínimo del contribuyente en 5.550 € (igual que el estatal); el resto de mínimos son los estatales.',
      ),
    ),
  },
  ceuta: CEUTA_MELILLA,
  'comunitat-valenciana': {
    escala: p(
      [
        { desde: 0, tipo: 8.8, cuota: 0 },
        { desde: 12000, tipo: 11.7, cuota: 1056 },
        { desde: 22000, tipo: 14.6, cuota: 2226 },
        { desde: 32000, tipo: 17, cuota: 3686 },
        { desde: 42000, tipo: 19.4, cuota: 5386 },
        { desde: 52000, tipo: 21.9, cuota: 7326 },
        { desde: 62000, tipo: 24.4, cuota: 9516 },
        { desde: 72000, tipo: 26.1, cuota: 11956 },
        { desde: 100000, tipo: 27.35, cuota: 19264 },
        { desde: 150000, tipo: 28.35, cuota: 32939 },
        { desde: 200000, tipo: 29.35, cuota: 47114 },
      ],
      boe(
        'BOE-A-1998-8202',
        'Ley 13/1997 de la Comunitat Valenciana · art. 2 (redacción de la Ley 5/2026, efectos 1-1-2026)',
        'La misma Ley 5/2026 aprueba otra escala, algo más baja, con efectos desde el 1-1-2027.',
      ),
    ),
    minimos: p(
      {
        contribuyente: 6105,
        incremento65: 1265,
        incremento75: 1540,
        descendientes: [2640, 2970, 4400, 4950],
        incrementoMenor3: 3080,
        ascendiente: 1265,
        incrementoAscendiente75: 1540,
        discapacidad33: 3300,
        discapacidad65: 9900,
        asistencia: 3300,
        discapacidadDescendiente33: 3300,
        discapacidadAscendiente33: 3300,
        discapacidadDescendiente65: 9900,
        discapacidadAscendiente65: 9900,
        asistenciaFamiliar: 3300,
      },
      boe('BOE-A-1998-8202', 'Ley 13/1997 de la Comunitat Valenciana · art. 2 bis'),
    ),
  },
  extremadura: {
    escala: p(
      [
        { desde: 0, tipo: 7.75, cuota: 0 },
        { desde: 12450, tipo: 9.75, cuota: 964.88 },
        { desde: 20200, tipo: 16, cuota: 1720.5 },
        { desde: 24200, tipo: 17.5, cuota: 2360.5 },
        { desde: 35200, tipo: 21, cuota: 4285.5 },
        { desde: 60000, tipo: 23.5, cuota: 9493.5 },
        { desde: 80200, tipo: 24, cuota: 14240.5 },
        { desde: 99200, tipo: 24.5, cuota: 18800.5 },
        { desde: 120200, tipo: 25, cuota: 23945.5 },
      ],
      boe(
        'BOE-A-2018-8159',
        'DLeg. 1/2018 de Extremadura, texto refundido de tributos cedidos · art. 1 (Ley 2/2026, efectos 1-1-2026)',
      ),
    ),
    minimos: minimosEstatales('Extremadura no ha fijado mínimos propios.'),
  },
  galicia: {
    escala: p(
      [
        { desde: 0, tipo: 9, cuota: 0 },
        { desde: 12985.35, tipo: 11.65, cuota: 1168.68 },
        { desde: 21068.6, tipo: 14.9, cuota: 2110.38 },
        { desde: 35200, tipo: 18.4, cuota: 4215.96 },
        { desde: 60000, tipo: 22.5, cuota: 8779.16 },
      ],
      boe('BOE-A-2011-18161', 'DLeg. 1/2011 de Galicia, texto refundido de tributos cedidos · art. 4'),
    ),
    minimos: p(
      {
        contribuyente: 5789,
        incremento65: 1199,
        incremento75: 1460,
        descendientes: [2503, 2816, 4172, 4694],
        incrementoMenor3: 2920,
        ascendiente: 1199,
        incrementoAscendiente75: 1460,
        discapacidad33: 3129,
        discapacidad65: 9387,
        asistencia: 3129,
        discapacidadDescendiente33: 3129,
        discapacidadAscendiente33: 3129,
        discapacidadDescendiente65: 9387,
        discapacidadAscendiente65: 9387,
        asistenciaFamiliar: 3129,
      },
      boe('BOE-A-2011-18161', 'DLeg. 1/2011 de Galicia · art. 4 bis'),
    ),
  },
  'la-rioja': {
    escala: p(
      [
        { desde: 0, tipo: 8, cuota: 0 },
        { desde: 12450, tipo: 10.6, cuota: 996 },
        { desde: 20200, tipo: 13.6, cuota: 1817.5 },
        { desde: 35200, tipo: 17.8, cuota: 3857.5 },
        { desde: 40000, tipo: 18.3, cuota: 4711.9 },
        { desde: 50000, tipo: 19, cuota: 6541.9 },
        { desde: 60000, tipo: 24.5, cuota: 8441.9 },
        { desde: 120000, tipo: 27, cuota: 23141.9 },
      ],
      boe('BOE-A-2017-13750', 'Ley 10/2017 de La Rioja, tributos cedidos · art. 31'),
    ),
    minimos: p(
      { ...MINIMOS_ESTATALES, discapacidadDescendiente33: 3300, discapacidadDescendiente65: 9900 },
      boe(
        'BOE-A-2017-13750',
        'Ley 10/2017 de La Rioja · art. 31 bis',
        'Solo sube un 10 % el mínimo por discapacidad de descendientes (3.300 € y 9.900 €); los gastos de ' +
          'asistencia y el resto de mínimos son los estatales.',
      ),
    ),
  },
  madrid: {
    escala: p(
      [
        { desde: 0, tipo: 8.5, cuota: 0 },
        { desde: 13362.22, tipo: 10.7, cuota: 1135.79 },
        { desde: 19004.63, tipo: 12.8, cuota: 1739.53 },
        { desde: 35425.68, tipo: 17.4, cuota: 3841.42 },
        { desde: 57320.4, tipo: 20.5, cuota: 7651.1 },
      ],
      boe('BOCM-m-2010-90068', 'DLeg. 1/2010 de Madrid, texto refundido de tributos cedidos · art. 1'),
    ),
    minimos: p(
      {
        contribuyente: 5956.65,
        incremento65: 1234.26,
        incremento75: 1502.58,
        descendientes: [2575.85, 2897.83, 4400, 4950],
        incrementoMenor3: 3005.16,
        ascendiente: 1234.26,
        incrementoAscendiente75: 1502.58,
        discapacidad33: 3219.81,
        discapacidad65: 9659.44,
        asistencia: 3219.81,
        discapacidadDescendiente33: 3219.81,
        discapacidadAscendiente33: 3219.81,
        discapacidadDescendiente65: 9659.44,
        discapacidadAscendiente65: 9659.44,
        asistenciaFamiliar: 3219.81,
      },
      boe('BOCM-m-2010-90068', 'DLeg. 1/2010 de Madrid · arts. 2 a 2 quater'),
    ),
  },
  melilla: CEUTA_MELILLA,
  murcia: {
    escala: p(
      [
        { desde: 0, tipo: 9.5, cuota: 0 },
        { desde: 12450, tipo: 11.2, cuota: 1182.75 },
        { desde: 20200, tipo: 13.3, cuota: 2050.75 },
        { desde: 34000, tipo: 17.9, cuota: 3886.15 },
        { desde: 60000, tipo: 22.5, cuota: 8540.15 },
      ],
      boe(
        'BOE-A-2011-10542',
        'DLeg. 1/2010 de la Región de Murcia, texto refundido de tributos cedidos · art. 2',
      ),
    ),
    minimos: minimosEstatales('La Región de Murcia no ha fijado mínimos propios.'),
  },
};
