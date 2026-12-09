/**
 * Registro de parámetros legales por año. Cada año se añade aquí cuando su archivo está completo.
 */
export const PARAMETROS_POR_AÑO: Readonly<Record<number, object>> = {};

export const AÑOS_DISPONIBLES: readonly number[] = Object.keys(PARAMETROS_POR_AÑO)
  .map(Number)
  .sort((a, b) => b - a);
