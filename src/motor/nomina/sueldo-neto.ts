/**
 * Sueldo bruto a neto (trabajador por cuenta ajena, Régimen General, jornada completa).
 *
 * Neto = bruto − cotizaciones del trabajador a la Seguridad Social − retención de IRPF.
 *
 * Cómo se reparte en las pagas (práctica habitual en nómina):
 * - La Seguridad Social se cotiza cada mes sobre la base mensual, que ya incluye la parte proporcional de las pagas
 *   extra. Por eso, con 14 pagas no prorrateadas, las pagas extra NO llevan descuento de Seguridad Social.
 * - La retención de IRPF se aplica a cada paga con el mismo tipo (redondeada al céntimo).
 */
import { CERO, centimos, porcentaje, repartir, restar, sumar, type Centimos } from '../comun/dinero';
import type { Parametros2026 } from '../parametros/2026';
import { calcularCotizaciones, type GrupoCotizacion, type ResultadoCotizacion } from './cotizaciones';
import {
  calcularRetencion,
  type Ascendiente,
  type Descendiente,
  type Discapacidad,
  type ResultadoRetencion,
  type SituacionFamiliar,
} from './retencion';

export type Contrato = 'indefinido' | 'temporal-largo' | 'temporal-corto';

export interface EntradaSueldoNeto {
  año: number;
  brutoAnual: Centimos;
  pagas: 12 | 14;
  /** Con 14 pagas: si las extras se cobran prorrateadas en las 12 mensualidades. */
  prorrateadas: boolean;
  contrato: Contrato;
  grupo: GrupoCotizacion;
  añoNacimiento: number;
  situacionFamiliar: SituacionFamiliar;
  discapacidad: Discapacidad;
  movilidadReducida?: boolean;
  movilidadGeografica: boolean;
  descendientes: readonly Descendiente[];
  ascendientes: readonly Ascendiente[];
  ceutaMelilla?: boolean;
  pensionCompensatoria?: number;
  anualidadesAlimentos?: number;
  prestamoVivienda?: boolean;
}

export interface Paga {
  tipo: 'ordinaria' | 'extra';
  bruto: Centimos;
  seguridadSocial: Centimos;
  irpf: Centimos;
  neto: Centimos;
}

export interface ResultadoSueldoNeto {
  brutoAnual: Centimos;
  cotizaciones: ResultadoCotizacion;
  retencion: ResultadoRetencion;
  seguridadSocialAnual: Centimos;
  irpfAnual: Centimos;
  netoAnual: Centimos;
  /** Neto de una mensualidad ordinaria. */
  netoMensual: Centimos;
  /** Neto de cada paga extra (solo con 14 pagas no prorrateadas). */
  netoPagaExtra: Centimos | null;
  /** Detalle de todas las pagas del año, en orden (las extras, en junio y diciembre). */
  pagas: Paga[];
  /** Media mensual del neto anual (neto anual / 12). */
  netoMedioMensual: Centimos;
  /** Situaciones que la interfaz debe explicar al usuario. */
  avisos: Aviso[];
}

/**
 * - `por-debajo-smi`: el bruto es inferior al salario mínimo anual a jornada completa (la calculadora no contempla la
 *   jornada parcial; el resultado puede no tener sentido).
 * - `base-minima` / `base-maxima`: la Seguridad Social se calcula sobre la base mínima o máxima.
 * - `solidaridad`: se aplica la cotización adicional de solidaridad.
 * - `sin-retencion`: el sueldo no llega al límite a partir del cual hay que retener IRPF.
 * - `tipo-minimo`: se aplica el tipo mínimo de retención (contratos de menos de un año).
 */
export type Aviso =
  'por-debajo-smi' | 'base-minima' | 'base-maxima' | 'solidaridad' | 'sin-retencion' | 'tipo-minimo';

export function calcularSueldoNeto(par: Parametros2026, e: EntradaSueldoNeto): ResultadoSueldoNeto {
  if (e.brutoAnual <= 0) throw new RangeError('El sueldo bruto debe ser mayor que cero');

  const cot = calcularCotizaciones(par.seguridadSocial, {
    brutoAnual: e.brutoAnual,
    contrato: e.contrato === 'indefinido' ? 'indefinido' : 'temporal',
    grupo: e.grupo,
  });
  const ssAnual = cot.trabajador.totalAnual;

  const ret = calcularRetencion(par.retenciones, {
    año: e.año,
    añoNacimiento: e.añoNacimiento,
    situacionFamiliar: e.situacionFamiliar,
    discapacidad: e.discapacidad,
    situacionLaboral: 'activo',
    contrato: e.contrato === 'temporal-corto' ? 'inferior-año' : 'general',
    movilidadGeografica: e.movilidadGeografica,
    retribuciones: e.brutoAnual / 100,
    cotizaciones: ssAnual / 100,
    descendientes: e.descendientes,
    ascendientes: e.ascendientes,
    ...(e.movilidadReducida !== undefined ? { movilidadReducida: e.movilidadReducida } : {}),
    ...(e.ceutaMelilla !== undefined ? { ceutaMelilla: e.ceutaMelilla } : {}),
    ...(e.pensionCompensatoria !== undefined ? { pensionCompensatoria: e.pensionCompensatoria } : {}),
    ...(e.anualidadesAlimentos !== undefined ? { anualidadesAlimentos: e.anualidadesAlimentos } : {}),
    ...(e.prestamoVivienda !== undefined ? { prestamoVivienda: e.prestamoVivienda } : {}),
  });

  const conExtras = e.pagas === 14 && !e.prorrateadas;
  const numPagas = conExtras ? 14 : 12;
  const brutos = repartir(e.brutoAnual, numPagas);
  const ssMensual = cot.trabajador.totalMensual;
  // Orden: enero–junio, extra de junio, julio–diciembre, extra de diciembre.
  const tipos: Paga['tipo'][] = conExtras
    ? [...Array(6).fill('ordinaria'), 'extra', ...Array(6).fill('ordinaria'), 'extra']
    : Array(12).fill('ordinaria');

  const pagas: Paga[] = brutos.map((bruto, i) => {
    const tipo = tipos[i]!;
    const seguridadSocial = tipo === 'ordinaria' ? ssMensual : CERO;
    const irpf = porcentaje(bruto, ret.tipo);
    return { tipo, bruto, seguridadSocial, irpf, neto: restar(restar(bruto, seguridadSocial), irpf) };
  });

  const irpfAnual = sumar(...pagas.map((p) => p.irpf));
  const netoAnual = sumar(...pagas.map((p) => p.neto));
  const ultimaOrdinaria = [...pagas].reverse().find((p) => p.tipo === 'ordinaria')!;
  const extra = pagas.find((p) => p.tipo === 'extra');

  return {
    brutoAnual: e.brutoAnual,
    cotizaciones: cot,
    retencion: ret,
    seguridadSocialAnual: ssAnual,
    irpfAnual,
    netoAnual,
    netoMensual: ultimaOrdinaria.neto,
    netoPagaExtra: extra ? extra.neto : null,
    pagas,
    netoMedioMensual: centimos(Math.round(netoAnual / 12)),
    avisos: [
      ...(e.brutoAnual < Math.round(par.indicadores.smiAnual.valor * 100)
        ? (['por-debajo-smi'] as const)
        : []),
      ...(cot.enBaseMinima ? (['base-minima'] as const) : []),
      ...(cot.enBaseMaxima ? (['base-maxima'] as const) : []),
      ...(cot.trabajador.solidaridad.mensual > 0 ? (['solidaridad'] as const) : []),
      ...(ret.exento ? (['sin-retencion'] as const) : []),
      ...(ret.detalle.tipoMinimoAplicado ? (['tipo-minimo'] as const) : []),
    ],
  };
}
