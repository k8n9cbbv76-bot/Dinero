/**
 * Puente entre la calculadora de nómina y la estimación de la declaración de la renta: con los datos de la nómina
 * (bruto, cotizaciones y retenciones del año) estima cuánto saldría la renta en la comunidad elegida y en todas las
 * demás, para comparar.
 */
import { territorio, TERRITORIOS, type CodigoTerritorio } from '@/motor/comun/territorios';
import { estimarRentaMejorModalidad, type EntradaRenta, type ResultadoRenta } from '@/motor/irpf/renta';
import type { EntradaSueldoNeto, ResultadoSueldoNeto } from '@/motor/nomina/sueldo-neto';
import type { Parametros2026 } from '@/motor/parametros/2026';

export interface EstimacionRenta {
  territorio: CodigoTerritorio;
  /** La modalidad más favorable (individual o conjunta). */
  mejor: ResultadoRenta;
  individual: ResultadoRenta;
  conjunta: ResultadoRenta | null;
}

function base(e: EntradaSueldoNeto, r: ResultadoSueldoNeto): Omit<EntradaRenta, 'modalidad' | 'territorio'> {
  return {
    año: e.año,
    rendimientosTrabajo: e.brutoAnual / 100,
    cotizaciones: r.seguridadSocialAnual / 100,
    retenciones: r.irpfAnual / 100,
    añoNacimiento: e.añoNacimiento,
    discapacidad: e.discapacidad,
    movilidadGeografica: e.movilidadGeografica,
    descendientes: e.descendientes,
    ascendientes: e.ascendientes,
    ...(e.movilidadReducida !== undefined ? { movilidadReducida: e.movilidadReducida } : {}),
    ...(e.pensionCompensatoria ? { pensionCompensatoria: e.pensionCompensatoria } : {}),
    ...(e.anualidadesAlimentos ? { anualidadesAlimentos: e.anualidadesAlimentos } : {}),
  };
}

/** Tributación conjunta posible según la situación familiar declarada en la nómina. */
function conjuntaPosible(e: EntradaSueldoNeto) {
  return e.situacionFamiliar === 2
    ? ('conjunta-matrimonio' as const)
    : e.situacionFamiliar === 1
      ? ('conjunta-monoparental' as const)
      : null;
}

/** Estimación de la renta en un territorio de régimen común (o Ceuta y Melilla); null en los forales. */
export function estimarRentaNomina(
  par: Parametros2026,
  e: EntradaSueldoNeto,
  r: ResultadoSueldoNeto,
  codigo: CodigoTerritorio,
): EstimacionRenta | null {
  const reg = territorio(codigo).regimen;
  if (reg === 'foral-pais-vasco' || reg === 'foral-navarra') return null;
  const m = estimarRentaMejorModalidad(par, { ...base(e, r), territorio: codigo }, conjuntaPosible(e));
  return { territorio: codigo, ...m };
}

/** La misma estimación en todas las comunidades de régimen común, Ceuta y Melilla, de menor a mayor cuota. */
export function compararComunidades(
  par: Parametros2026,
  e: EntradaSueldoNeto,
  r: ResultadoSueldoNeto,
): EstimacionRenta[] {
  return TERRITORIOS.flatMap((t) => {
    const x = estimarRentaNomina(par, e, r, t.codigo);
    return x ? [x] : [];
  }).sort((a, b) => a.mejor.cuotaResultante - b.mejor.cuotaResultante);
}
