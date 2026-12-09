/**
 * Registro de parámetros legales por año. Cada año se añade aquí cuando su archivo está completo.
 */
import { PARAMETROS_2026 } from './2026';

export const PARAMETROS_POR_AÑO = {
  2026: PARAMETROS_2026,
} as const;

export type AñoDisponible = keyof typeof PARAMETROS_POR_AÑO;

export const AÑOS_DISPONIBLES: readonly AñoDisponible[] = (
  Object.keys(PARAMETROS_POR_AÑO).map(Number) as AñoDisponible[]
).sort((a, b) => b - a);

export function parametros(año: AñoDisponible) {
  return PARAMETROS_POR_AÑO[año];
}
