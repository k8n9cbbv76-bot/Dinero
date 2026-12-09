/**
 * Estimación de la declaración de la renta (IRPF) de un asalariado con solo rendimientos del trabajo.
 *
 * Pasos (Ley 35/2006 del IRPF):
 * 1. Rendimiento neto del trabajo = íntegro − cotizaciones − otros gastos (art. 19) − reducción del art. 20.
 * 2. Base liquidable general = rendimiento neto reducido − reducción por tributación conjunta (art. 84.2) − pensión
 *    compensatoria al cónyuge (art. 55).
 * 3. Cuota íntegra estatal (art. 63) con la escala estatal y el mínimo estatal; cuota íntegra autonómica (art. 74)
 *    con la escala y el mínimo de la comunidad. Con anualidades por alimentos a los hijos, arts. 64 y 75.
 * 4. Deducciones: 60 % en Ceuta y Melilla (art. 68.4) y deducción por rendimientos del trabajo (DA 61.ª).
 *    NO se incluyen otras deducciones estatales ni autonómicas (vivienda antigua, maternidad, familia numerosa,
 *    donativos, alquiler…): la interfaz lo advierte.
 * 5. Resultado = cuota resultante − retenciones (positivo: a pagar; negativo: a devolver).
 *
 * Supuestos: el contribuyente solo tiene rendimientos del trabajo (sin otras rentas de más de 6.500 €) y todos se han
 * obtenido en el territorio de residencia. En tributación conjunta se supone que el cónyuge no tiene rentas.
 */
import { CERO, euros, porcentaje, restar, sumar, type Centimos } from '../comun/dinero';
import { territorio, type CodigoTerritorio } from '../comun/territorios';
import type { Ascendiente, Descendiente, Discapacidad } from '../nomina/retencion';
import { aplicarEscala } from '../nomina/retencion';
import type { Parametros2026 } from '../parametros/2026';
import type { CodigoComun } from '../parametros/autonomicas-2026';
import { cuotaIntegra, tipoMedio, type Escala } from './cuota';
import { calcularMinimo, type DesgloseMinimo } from './minimos';

export type Modalidad = 'individual' | 'conjunta-matrimonio' | 'conjunta-monoparental';

export interface EntradaRenta {
  año: number;
  territorio: CodigoTerritorio;
  modalidad: Modalidad;
  /** Rendimientos íntegros del trabajo (sueldo bruto anual), en euros. */
  rendimientosTrabajo: number;
  /** Cotizaciones del trabajador a la Seguridad Social, en euros. */
  cotizaciones: number;
  /** Retenciones de IRPF practicadas en el año, en euros. */
  retenciones: number;
  /** Número de pagadores (afecta solo a la obligación de declarar). */
  pagadores?: number;
  añoNacimiento: number;
  discapacidad: Discapacidad;
  movilidadReducida?: boolean;
  /** Traslado de residencia por aceptar un empleo (incremento de otros gastos, art. 19.2.f). */
  movilidadGeografica: boolean;
  descendientes: readonly Descendiente[];
  ascendientes: readonly Ascendiente[];
  pensionCompensatoria?: number;
  anualidadesAlimentos?: number;
}

export interface ResultadoRenta {
  modalidad: Modalidad;
  rendimientoNeto: Centimos;
  otrosGastos: Centimos;
  reduccionTrabajo: Centimos;
  rendimientoNetoReducido: Centimos;
  reduccionConjunta: Centimos;
  baseLiquidable: Centimos;
  minimoEstatal: DesgloseMinimo;
  minimoAutonomico: DesgloseMinimo;
  cuotaEstatal: Centimos;
  cuotaAutonomica: Centimos;
  cuotaIntegra: Centimos;
  tipoMedioEstatal: number;
  tipoMedioAutonomico: number;
  deduccionCeutaMelilla: Centimos;
  deduccionTrabajo: Centimos;
  cuotaResultante: Centimos;
  retenciones: Centimos;
  /** Cuota diferencial: positiva, a pagar; negativa, a devolver. */
  resultado: Centimos;
  /** Si está obligado a declarar (art. 96 LIRPF); si no, solo le interesa declarar cuando sale a devolver. */
  obligadoDeclarar: boolean;
}

/** Redondeo al céntimo de un importe en euros. */
const c = (x: number) => euros(x);

/** Cuota con anualidades por alimentos (arts. 64 y 75 LIRPF) o, si no las hay, la general (arts. 63 y 74). */
function cuotaGravamen(
  base: number,
  minimo: number,
  escala: Escala,
  anualidades: number,
  incrementoMinimo: number,
): number {
  if (anualidades > 0 && anualidades < base) {
    const total = aplicarEscala(base - anualidades, escala) + aplicarEscala(anualidades, escala);
    return Math.max(total - aplicarEscala(Math.min(minimo + incrementoMinimo, base), escala), 0);
  }
  return cuotaIntegra(base, minimo, escala);
}

export function estimarRenta(par: Parametros2026, e: EntradaRenta): ResultadoRenta {
  if (!(e.rendimientosTrabajo > 0))
    throw new RangeError('Los rendimientos del trabajo deben ser mayores que cero');
  if (e.cotizaciones < 0 || e.retenciones < 0)
    throw new RangeError('Cotizaciones y retenciones no pueden ser negativas');
  const t = territorio(e.territorio);
  if (t.regimen === 'foral-pais-vasco' || t.regimen === 'foral-navarra') {
    throw new RangeError('Los territorios forales tienen su propio IRPF y no se calculan con esta función');
  }
  const v = <T>(x: { valor: T }) => x.valor;
  const ret = par.retenciones;
  const irpf = par.irpf;

  // 1. Rendimiento neto del trabajo (arts. 19 y 20).
  const rendimientoNeto = Math.max(e.rendimientosTrabajo - e.cotizaciones, 0);
  let otrosGastos = v(ret.gastosGenerales);
  if (e.movilidadGeografica) otrosGastos += v(ret.incrementoMovilidadGeografica);
  if (e.discapacidad === 'desde65' || (e.discapacidad === 'de33a65' && e.movilidadReducida)) {
    otrosGastos += v(ret.incrementoDiscapacidadActivo65);
  } else if (e.discapacidad === 'de33a65') {
    otrosGastos += v(ret.incrementoDiscapacidadActivo33);
  }
  otrosGastos = Math.min(otrosGastos, rendimientoNeto);

  const r = v(ret.reduccionTrabajo);
  let reduccionTrabajo = 0;
  if (rendimientoNeto <= r.limiteInferior) reduccionTrabajo = r.importeMaximo;
  else if (rendimientoNeto <= r.limiteIntermedio) {
    reduccionTrabajo = r.importeMaximo - r.coeficiente1 * (rendimientoNeto - r.limiteInferior);
  } else if (rendimientoNeto < r.limiteSuperior) {
    reduccionTrabajo = r.importeIntermedio - r.coeficiente2 * (rendimientoNeto - r.limiteIntermedio);
  }
  reduccionTrabajo = Math.min(Math.round(reduccionTrabajo * 100) / 100, rendimientoNeto - otrosGastos);
  const rendimientoNetoReducido = rendimientoNeto - otrosGastos - reduccionTrabajo;

  // 2. Base liquidable general (arts. 50, 55 y 84.2).
  const reduccionConjunta =
    e.modalidad === 'conjunta-matrimonio'
      ? v(irpf.reduccionConjuntaMatrimonio)
      : e.modalidad === 'conjunta-monoparental'
        ? v(irpf.reduccionConjuntaMonoparental)
        : 0;
  const baseImponible = Math.max(rendimientoNetoReducido - reduccionConjunta, 0);
  const base = Math.max(baseImponible - (e.pensionCompensatoria ?? 0), 0);

  // 3. Mínimos y cuotas íntegras (arts. 56 a 75).
  const datosMinimo = {
    año: e.año,
    añoNacimiento: e.añoNacimiento,
    discapacidad: e.discapacidad,
    descendientes: e.descendientes,
    ascendientes: e.ascendientes,
    ...(e.movilidadReducida !== undefined ? { movilidadReducida: e.movilidadReducida } : {}),
  };
  const tarifa = irpf.autonomicas[e.territorio as CodigoComun];
  const minimoEstatal = calcularMinimo(v(irpf.minimosEstatales), datosMinimo);
  const minimoAutonomico = calcularMinimo(v(tarifa.minimos), datosMinimo);
  const anualidades = e.anualidadesAlimentos ?? 0;
  const incremento = v(irpf.incrementoMinimoAnualidades);

  const cuotaEstatal = c(
    cuotaGravamen(base, minimoEstatal.total, v(irpf.escalaGeneralEstatal), anualidades, incremento),
  );
  const cuotaAutonomica = c(
    cuotaGravamen(base, minimoAutonomico.total, v(tarifa.escala), anualidades, incremento),
  );
  const cuotaIntegraTotal = sumar(cuotaEstatal, cuotaAutonomica);

  // 4. Deducciones.
  const deduccionCeutaMelilla =
    t.regimen === 'ceuta-melilla'
      ? porcentaje(cuotaIntegraTotal, v(irpf.deduccionCeutaMelillaPorcentaje))
      : CERO;
  const cuotaLiquida = restar(cuotaIntegraTotal, deduccionCeutaMelilla);

  const dt = v(irpf.deduccionRendimientosTrabajo);
  let importeDT = 0;
  if (e.rendimientosTrabajo <= dt.limiteInferior) importeDT = dt.importeMaximo;
  else if (e.rendimientosTrabajo < dt.limiteSuperior) {
    importeDT = dt.importeMaximo - dt.coeficiente * (e.rendimientosTrabajo - dt.limiteInferior);
  }
  // Límite: la parte de las cuotas íntegras que corresponde a los rendimientos del trabajo (aquí, toda la cuota).
  const deduccionTrabajo = Math.min(c(Math.max(importeDT, 0)), cuotaIntegraTotal, cuotaLiquida) as Centimos;
  const cuotaResultante = restar(cuotaLiquida, deduccionTrabajo);

  // 5. Resultado.
  const retenciones = c(e.retenciones);
  const limiteDeclarar =
    (e.pagadores ?? 1) > 1 ? v(irpf.limiteDeclararVariosPagadores) : v(irpf.limiteDeclararUnPagador);

  return {
    modalidad: e.modalidad,
    rendimientoNeto: c(rendimientoNeto),
    otrosGastos: c(otrosGastos),
    reduccionTrabajo: c(reduccionTrabajo),
    rendimientoNetoReducido: c(rendimientoNetoReducido),
    reduccionConjunta: c(Math.min(reduccionConjunta, rendimientoNetoReducido)),
    baseLiquidable: c(base),
    minimoEstatal,
    minimoAutonomico,
    cuotaEstatal,
    cuotaAutonomica,
    cuotaIntegra: cuotaIntegraTotal,
    tipoMedioEstatal: tipoMedio(cuotaEstatal / 100, base),
    tipoMedioAutonomico: tipoMedio(cuotaAutonomica / 100, base),
    deduccionCeutaMelilla,
    deduccionTrabajo,
    cuotaResultante,
    retenciones,
    resultado: restar(cuotaResultante, retenciones),
    obligadoDeclarar: e.rendimientosTrabajo > limiteDeclarar,
  };
}

/**
 * Calcula la renta en tributación individual y, si la situación familiar lo permite, también en conjunta, y devuelve
 * ambas junto con la más favorable (la de menor resultado).
 */
export function estimarRentaMejorModalidad(
  par: Parametros2026,
  e: Omit<EntradaRenta, 'modalidad'>,
  conjunta: 'conjunta-matrimonio' | 'conjunta-monoparental' | null,
): { individual: ResultadoRenta; conjunta: ResultadoRenta | null; mejor: ResultadoRenta } {
  const individual = estimarRenta(par, { ...e, modalidad: 'individual' });
  const conj = conjunta ? estimarRenta(par, { ...e, modalidad: conjunta }) : null;
  const mejor = conj && conj.resultado < individual.resultado ? conj : individual;
  return { individual, conjunta: conj, mejor };
}
