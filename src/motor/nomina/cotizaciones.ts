/**
 * Cotizaciones a la Seguridad Social en el Régimen General (trabajo a jornada completa, cotización mensual).
 *
 * - La base de cotización mensual es la remuneración mensual con la parte proporcional de las pagas extra
 *   (art. 147 LGSS), limitada entre la base mínima del grupo y la base máxima.
 * - Cada concepto se calcula aplicando su tipo a la base y se redondea al céntimo, como en la nómina.
 * - La cotización adicional de solidaridad (art. 19 bis LGSS) grava la parte de la remuneración que supera la base
 *   máxima, por tramos, repartida entre empresa y trabajador en la proporción de las contingencias comunes.
 */
import { CERO, centimos, euros, porcentaje, sumar, type Centimos } from '../comun/dinero';
import type { Parametros2026 } from '../parametros/2026';

export type GrupoCotizacion = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type ModalidadContrato = 'indefinido' | 'temporal';

export interface EntradaCotizacion {
  /** Remuneración bruta anual (todas las pagas). */
  brutoAnual: Centimos;
  contrato: ModalidadContrato;
  grupo: GrupoCotizacion;
}

export interface Concepto {
  /** Tipo aplicado en %. */
  tipo: number;
  /** Cuota mensual en céntimos. */
  mensual: Centimos;
}

export interface ResultadoCotizacion {
  /** Remuneración mensual con prorrata de pagas extra. */
  remuneracionMensual: Centimos;
  /** Base de cotización mensual (tras aplicar mínimos y máximos). */
  baseMensual: Centimos;
  /** La base se ha elevado a la mínima del grupo. */
  enBaseMinima: boolean;
  /** La base se ha limitado a la máxima. */
  enBaseMaxima: boolean;
  trabajador: {
    contingenciasComunes: Concepto;
    desempleo: Concepto;
    formacionProfesional: Concepto;
    mei: Concepto;
    solidaridad: Concepto;
    totalMensual: Centimos;
    totalAnual: Centimos;
  };
  empresa: {
    contingenciasComunes: Concepto;
    desempleo: Concepto;
    fogasa: Concepto;
    formacionProfesional: Concepto;
    mei: Concepto;
    solidaridad: Concepto;
    /** Sin accidentes de trabajo y enfermedades profesionales (dependen de la actividad). */
    totalMensual: Centimos;
    totalAnual: Centimos;
  };
}

/** Cuota de solidaridad total (empresa + trabajador) sobre el exceso de la base máxima, sin redondear. */
export function cuotaSolidaridadTotal(
  exceso: number,
  baseMaxima: number,
  tramos: readonly { hastaFactor: number | null; tipo: number }[],
): number {
  if (exceso <= 0) return 0;
  let cuota = 0;
  let desde = 0;
  for (const t of tramos) {
    const hasta = t.hastaFactor === null ? Infinity : (t.hastaFactor - 1) * baseMaxima;
    if (exceso <= desde) break;
    cuota += ((Math.min(exceso, hasta) - desde) * t.tipo) / 100;
    desde = hasta;
  }
  return cuota;
}

export function calcularCotizaciones(
  par: Parametros2026['seguridadSocial'],
  e: EntradaCotizacion,
): ResultadoCotizacion {
  if (e.brutoAnual < 0) throw new RangeError('El salario no puede ser negativo');
  const remuneracionMensual = centimos(Math.round(e.brutoAnual / 12));
  const baseMax = euros(par.baseMaximaMensual.valor);
  const baseMin = euros(par.baseMinimaMensualPorGrupo.valor[e.grupo]);
  const enBaseMinima = remuneracionMensual < baseMin;
  const enBaseMaxima = remuneracionMensual > baseMax;
  const baseMensual = enBaseMinima ? baseMin : enBaseMaxima ? baseMax : remuneracionMensual;

  const t = par.tipos;
  const des = e.contrato === 'indefinido' ? t.desempleoIndefinido.valor : t.desempleoTemporal.valor;
  const concepto = (tipo: number): Concepto => ({ tipo, mensual: porcentaje(baseMensual, tipo) });

  // Solidaridad: cuota total sobre el exceso, repartida en proporción a las contingencias comunes.
  const cc = t.contingenciasComunes.valor;
  const proporcionTrabajador = cc.trabajador / (cc.empresa + cc.trabajador);
  const exceso = Math.max(remuneracionMensual - baseMax, 0);
  const totalSolidaridad = cuotaSolidaridadTotal(exceso, baseMax, par.solidaridad.valor.tramos);
  const solidaridadTrabajador = centimos(Math.round(totalSolidaridad * proporcionTrabajador));
  const solidaridadEmpresa = centimos(Math.round(totalSolidaridad) - solidaridadTrabajador);
  const tipoEfectivo = (cuota: number) => (exceso > 0 ? (cuota / exceso) * 100 : 0);

  const trab = {
    contingenciasComunes: concepto(cc.trabajador),
    desempleo: concepto(des.trabajador),
    formacionProfesional: concepto(t.formacionProfesional.valor.trabajador),
    mei: concepto(t.mei.valor.trabajador),
    solidaridad: { tipo: tipoEfectivo(solidaridadTrabajador), mensual: solidaridadTrabajador },
  };
  const totalTrab = sumar(...Object.values(trab).map((x) => x.mensual));

  const emp = {
    contingenciasComunes: concepto(cc.empresa),
    desempleo: concepto(des.empresa),
    fogasa: concepto(t.fogasa.valor.empresa),
    formacionProfesional: concepto(t.formacionProfesional.valor.empresa),
    mei: concepto(t.mei.valor.empresa),
    solidaridad: { tipo: tipoEfectivo(solidaridadEmpresa), mensual: solidaridadEmpresa },
  };
  const totalEmp = sumar(...Object.values(emp).map((x) => x.mensual));

  return {
    remuneracionMensual,
    baseMensual: e.brutoAnual === CERO ? CERO : baseMensual,
    enBaseMinima,
    enBaseMaxima,
    trabajador: { ...trab, totalMensual: totalTrab, totalAnual: centimos(totalTrab * 12) },
    empresa: { ...emp, totalMensual: totalEmp, totalAnual: centimos(totalEmp * 12) },
  };
}
