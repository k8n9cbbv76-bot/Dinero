/**
 * Sueldo neto a bruto (cálculo inverso de `calcularSueldoNeto`).
 *
 * No existe una fórmula cerrada: la retención depende del propio bruto (escala progresiva, reducción por
 * rendimientos del trabajo, límites…). Se busca por bisección, céntimo a céntimo, el MENOR bruto anual cuyo neto
 * alcanza el objetivo. El neto es casi siempre creciente con el bruto, pero no del todo: el tipo de retención se
 * TRUNCA a dos decimales, y cuando salta (p. ej. de 16,41 % a 16,42 %) el neto puede bajar unos euros aunque el bruto
 * suba unos céntimos. La bisección garantiza un bruto que alcanza el objetivo y tal que un céntimo menos no lo alcanza.
 */
import { centimos, type Centimos } from '../comun/dinero';
import type { Parametros2026 } from '../parametros/2026';
import { calcularSueldoNeto, type EntradaSueldoNeto, type ResultadoSueldoNeto } from './sueldo-neto';

export type ObjetivoNeto = 'mensual' | 'anual';

export interface EntradaSueldoBruto extends Omit<EntradaSueldoNeto, 'brutoAnual'> {
  /** Neto deseado: una mensualidad ordinaria o el total del año. */
  neto: Centimos;
  objetivo: ObjetivoNeto;
}

export interface ResultadoSueldoBruto {
  /** Bruto anual mínimo necesario. */
  brutoAnual: Centimos;
  /** Cálculo completo con ese bruto (su neto puede superar el objetivo en unos céntimos). */
  detalle: ResultadoSueldoNeto;
}

/** Bruto anual máximo que se busca (10 millones de euros). */
export const BRUTO_MAXIMO: Centimos = centimos(1_000_000_000);

export function calcularSueldoBruto(par: Parametros2026, e: EntradaSueldoBruto): ResultadoSueldoBruto {
  if (!(e.neto > 0)) throw new RangeError('El neto deseado debe ser mayor que cero');
  const { neto, objetivo, ...resto } = e;
  const calcular = (bruto: Centimos) => calcularSueldoNeto(par, { ...resto, brutoAnual: bruto });
  const medida = (r: ResultadoSueldoNeto) => (objetivo === 'mensual' ? r.netoMensual : r.netoAnual);

  // El neto nunca supera al bruto: el bruto buscado está entre el neto (anualizado) y el máximo.
  const pagasNeto = objetivo === 'mensual' ? (e.pagas === 14 && !e.prorrateadas ? 14 : 12) : 1;
  let bajo = Math.max(1, neto * pagasNeto - 1);
  let alto: number = BRUTO_MAXIMO;
  if (medida(calcular(centimos(alto))) < neto) throw new RangeError('El neto deseado es demasiado alto');
  // Invariante: medida(alto) ≥ neto. Se acota hasta que bajo y alto son consecutivos.
  while (alto - bajo > 1) {
    const medio = Math.floor((bajo + alto) / 2);
    if (medida(calcular(centimos(medio))) >= neto) alto = medio;
    else bajo = medio;
  }
  const brutoAnual = centimos(alto);
  return { brutoAnual, detalle: calcular(brutoAnual) };
}
