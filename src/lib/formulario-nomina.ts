/**
 * Formulario de nómina compartido por «Sueldo bruto a neto», «Sueldo neto a bruto» y «Retención de IRPF».
 * Define el esquema de la URL y traduce lo que escribe la persona a la entrada del motor.
 */
import { centimos } from '@/motor/comun/dinero';
import { CODIGOS_TERRITORIO, territorio, type CodigoTerritorio } from '@/motor/comun/territorios';
import type { EntradaSueldoNeto } from '@/motor/nomina/sueldo-neto';
import type { Discapacidad } from '@/motor/nomina/retencion';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import type { Estado } from './estado-url';

const edadMaximaDescendiente = PARAMETROS_2026.retenciones.edadMaximaDescendiente.valor;

export const AÑO_NOMINA = 2026;

export const ESQUEMA_NOMINA = {
  bruto: { tipo: 'numero', defecto: 30000, min: 0, max: 10_000_000, decimales: 2 },
  pagas: { tipo: 'opcion', defecto: '14', opciones: ['12', '14'] },
  prorrateo: { tipo: 'booleano', defecto: false },
  ccaa: { tipo: 'opcion', defecto: 'madrid', opciones: CODIGOS_TERRITORIO },
  edad: { tipo: 'entero', defecto: 35, min: 16, max: 100 },
  contrato: {
    tipo: 'opcion',
    defecto: 'indefinido',
    opciones: ['indefinido', 'temporal-largo', 'temporal-corto'],
  },
  grupo: { tipo: 'opcion', defecto: '4', opciones: ['1', '2', '3', '4'] },
  familia: { tipo: 'opcion', defecto: '3', opciones: ['1', '2', '3'] },
  hijos: { tipo: 'lista-enteros', defecto: [], min: 1920, max: AÑO_NOMINA, maxElementos: 12 },
  hijosMitad: { tipo: 'booleano', defecto: false },
  mayores: { tipo: 'lista-enteros', defecto: [], min: 1900, max: AÑO_NOMINA, maxElementos: 6 },
  mayoresConviven: { tipo: 'entero', defecto: 1, min: 1, max: 10 },
  discapacidad: { tipo: 'opcion', defecto: 'no', opciones: ['no', 'de33a65', 'desde65'] },
  ayuda: { tipo: 'booleano', defecto: false },
  movilidad: { tipo: 'booleano', defecto: false },
  pension: { tipo: 'numero', defecto: 0, min: 0, max: 1_000_000, decimales: 2 },
  alimentos: { tipo: 'numero', defecto: 0, min: 0, max: 1_000_000, decimales: 2 },
  vivienda: { tipo: 'booleano', defecto: false },
} as const;

export type EstadoNomina = Estado<typeof ESQUEMA_NOMINA>;

export type MotivoNoCalculable = 'bruto-cero' | 'foral' | 'monoparental-sin-hijos';

export type TraduccionNomina =
  | {
      ok: true;
      entrada: EntradaSueldoNeto;
      /** Hijos indicados que no dan derecho al mínimo por tener 25 años o más (art. 58.1 LIRPF). */
      hijosExcluidos: number;
    }
  | { ok: false; motivo: MotivoNoCalculable };

/** Convierte el estado del formulario en la entrada del motor, o explica por qué no se puede calcular. */
export function entradaNomina(s: EstadoNomina, año: number = AÑO_NOMINA): TraduccionNomina {
  const regimen = territorio(s.ccaa as CodigoTerritorio).regimen;
  if (regimen === 'foral-pais-vasco' || regimen === 'foral-navarra') return { ok: false, motivo: 'foral' };
  if (!(s.bruto > 0)) return { ok: false, motivo: 'bruto-cero' };
  const familia = Number(s.familia) as 1 | 2 | 3;
  // Solo dan derecho al mínimo los descendientes menores de 25 años a 31 de diciembre (el formulario no recoge
  // discapacidad de los hijos, que permitiría superar esa edad).
  const hijos = s.hijos.filter((a) => año - a < edadMaximaDescendiente);
  if (familia === 1 && hijos.length === 0) return { ok: false, motivo: 'monoparental-sin-hijos' };
  // En la situación 1 (familia monoparental) los hijos conviven solo con el contribuyente: cómputo por entero.
  const porEntero = familia === 1 || !s.hijosMitad;
  return {
    ok: true,
    entrada: {
      año,
      brutoAnual: centimos(Math.round(s.bruto * 100)),
      pagas: s.pagas === '12' ? 12 : 14,
      prorrateadas: s.pagas === '14' && s.prorrateo,
      contrato: s.contrato as EntradaSueldoNeto['contrato'],
      // Los grupos 4 a 7 comparten base mínima; el 7 los representa.
      grupo: s.grupo === '4' ? 7 : (Number(s.grupo) as 1 | 2 | 3),
      añoNacimiento: año - s.edad,
      situacionFamiliar: familia,
      discapacidad: s.discapacidad as Discapacidad,
      movilidadReducida: s.discapacidad !== 'no' && s.ayuda,
      movilidadGeografica: s.movilidad,
      descendientes: hijos.map((añoNacimiento) => ({
        añoNacimiento,
        porEntero,
        discapacidad: 'no' as const,
      })),
      ascendientes: s.mayores.map((añoNacimiento) => ({
        añoNacimiento,
        convivencia: s.mayoresConviven,
        discapacidad: 'no' as const,
      })),
      ceutaMelilla: regimen === 'ceuta-melilla',
      pensionCompensatoria: s.pension,
      anualidadesAlimentos: s.alimentos,
      prestamoVivienda: s.vivienda,
    },
    hijosExcluidos: s.hijos.length - hijos.length,
  };
}

/** Esquema de «Sueldo neto a bruto»: el mismo formulario, pero con el neto deseado en lugar del bruto. */
const { bruto: _bruto, ...COMUNES } = ESQUEMA_NOMINA;
export const ESQUEMA_BRUTO = {
  neto: { tipo: 'numero', defecto: 1500, min: 0, max: 1_000_000, decimales: 2 },
  objetivo: { tipo: 'opcion', defecto: 'mensual', opciones: ['mensual', 'anual'] },
  ...COMUNES,
} as const;

export type EstadoBruto = Estado<typeof ESQUEMA_BRUTO>;
