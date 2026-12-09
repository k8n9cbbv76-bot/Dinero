/**
 * Mínimo personal y familiar del IRPF (arts. 56 a 61 LIRPF), con los importes estatales o los que haya fijado la
 * comunidad autónoma para el gravamen autonómico (art. 56.3 LIRPF).
 *
 * Reglas aplicadas (art. 61 LIRPF y criterio del algoritmo de retenciones, contrastado con el simulador de la AEAT):
 * - Las edades se miden a 31 de diciembre: «mayor de 65» = cumple 65 o más en el año (ídem 75; menor de 3 = nacido en
 *   el año o en los dos anteriores, o adoptado en ese plazo).
 * - Los descendientes se ordenan de mayor a menor edad para asignar el importe de primero, segundo…
 * - Un descendiente que da derecho al mínimo a ambos progenitores computa la mitad; un ascendiente que convive con
 *   varios descendientes se reparte entre ellos.
 * - Solo computan ascendientes de 65 años o más o con discapacidad (art. 59 LIRPF).
 */
import type { ImportesMinimos } from '../parametros/autonomicas-2026';
import type { Ascendiente, Descendiente, Discapacidad } from '../nomina/retencion';

export interface DatosMinimo {
  año: number;
  añoNacimiento: number;
  discapacidad: Discapacidad;
  movilidadReducida?: boolean;
  descendientes: readonly Descendiente[];
  ascendientes: readonly Ascendiente[];
}

/** Desglose del mínimo en euros (sin redondear). */
export interface DesgloseMinimo {
  contribuyente: number;
  descendientes: number;
  ascendientes: number;
  discapacidad: number;
  total: number;
}

const necesitaAsistencia = (d: Discapacidad, movilidad?: boolean) =>
  d === 'desde65' || (d === 'de33a65' && movilidad === true);

/** Calcula el mínimo personal y familiar con los importes dados. */
export function calcularMinimo(imp: ImportesMinimos, d: DatosMinimo): DesgloseMinimo {
  const edad = (añoNacimiento: number) => d.año - añoNacimiento;
  const edadContribuyente = edad(d.añoNacimiento);
  const contribuyente =
    imp.contribuyente +
    (edadContribuyente >= 65 ? imp.incremento65 : 0) +
    (edadContribuyente >= 75 ? imp.incremento75 : 0);

  const ordenados = [...d.descendientes].sort((a, b) => a.añoNacimiento - b.añoNacimiento);
  const fraccion = (x: Descendiente) => (x.porEntero ? 1 : 0.5);
  let descendientes = 0;
  let discapacidad = 0;
  ordenados.forEach((x, i) => {
    const f = fraccion(x);
    descendientes += imp.descendientes[Math.min(i, 3)]! * f;
    const añoLimite = d.año - 3;
    const reciente =
      x.añoNacimiento > añoLimite ||
      (x.añoAdopcion !== undefined && x.añoAdopcion >= x.añoNacimiento && x.añoAdopcion > añoLimite);
    if (reciente) descendientes += imp.incrementoMenor3 * f;
    if (x.discapacidad === 'desde65') discapacidad += imp.discapacidadDescendiente65 * f;
    else if (x.discapacidad === 'de33a65') discapacidad += imp.discapacidadDescendiente33 * f;
    if (necesitaAsistencia(x.discapacidad, x.movilidadReducida)) discapacidad += imp.asistenciaFamiliar * f;
  });

  let ascendientes = 0;
  for (const a of d.ascendientes) {
    if (!(a.convivencia >= 1)) throw new RangeError('La convivencia del ascendiente debe ser al menos 1');
    const ed = edad(a.añoNacimiento);
    if (ed < 65 && a.discapacidad === 'no') continue;
    ascendientes += imp.ascendiente / a.convivencia;
    if (ed >= 75) ascendientes += imp.incrementoAscendiente75 / a.convivencia;
    if (a.discapacidad === 'desde65') discapacidad += imp.discapacidadAscendiente65 / a.convivencia;
    else if (a.discapacidad === 'de33a65') discapacidad += imp.discapacidadAscendiente33 / a.convivencia;
    if (necesitaAsistencia(a.discapacidad, a.movilidadReducida)) {
      discapacidad += imp.asistenciaFamiliar / a.convivencia;
    }
  }

  if (d.discapacidad === 'desde65') discapacidad += imp.discapacidad65;
  else if (d.discapacidad === 'de33a65') discapacidad += imp.discapacidad33;
  if (necesitaAsistencia(d.discapacidad, d.movilidadReducida)) discapacidad += imp.asistencia;

  return {
    contribuyente,
    descendientes,
    ascendientes,
    discapacidad,
    total: contribuyente + descendientes + ascendientes + discapacidad,
  };
}
