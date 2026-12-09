/**
 * Comunidades y ciudades autónomas, con el régimen fiscal que les aplica.
 *
 * - `comun`: territorio de régimen común (Ley 22/2009). La retención de IRPF en nómina es la misma en todas
 *   (algoritmo estatal de la AEAT); la comunidad solo influye en la cuota final de la declaración de la renta.
 * - `ceuta-melilla`: régimen común con la deducción del 60 % de la cuota (art. 68.4 LIRPF), que en la retención se
 *   traslada con el factor 0,40 del algoritmo.
 * - `foral-pais-vasco` / `foral-navarra`: régimen foral (Concierto y Convenio Económico). Tienen sus propias tablas de
 *   retención y su propio IRPF; las calculadoras deben tratarlos aparte.
 */
export type RegimenFiscal = 'comun' | 'ceuta-melilla' | 'foral-pais-vasco' | 'foral-navarra';

export interface Territorio {
  readonly codigo: string;
  readonly nombre: string;
  readonly regimen: RegimenFiscal;
}

export const TERRITORIOS = [
  { codigo: 'andalucia', nombre: 'Andalucía', regimen: 'comun' },
  { codigo: 'aragon', nombre: 'Aragón', regimen: 'comun' },
  { codigo: 'asturias', nombre: 'Principado de Asturias', regimen: 'comun' },
  { codigo: 'baleares', nombre: 'Illes Balears', regimen: 'comun' },
  { codigo: 'canarias', nombre: 'Canarias', regimen: 'comun' },
  { codigo: 'cantabria', nombre: 'Cantabria', regimen: 'comun' },
  { codigo: 'castilla-la-mancha', nombre: 'Castilla-La Mancha', regimen: 'comun' },
  { codigo: 'castilla-y-leon', nombre: 'Castilla y León', regimen: 'comun' },
  { codigo: 'cataluna', nombre: 'Cataluña', regimen: 'comun' },
  { codigo: 'ceuta', nombre: 'Ceuta', regimen: 'ceuta-melilla' },
  { codigo: 'comunitat-valenciana', nombre: 'Comunitat Valenciana', regimen: 'comun' },
  { codigo: 'extremadura', nombre: 'Extremadura', regimen: 'comun' },
  { codigo: 'galicia', nombre: 'Galicia', regimen: 'comun' },
  { codigo: 'la-rioja', nombre: 'La Rioja', regimen: 'comun' },
  { codigo: 'madrid', nombre: 'Comunidad de Madrid', regimen: 'comun' },
  { codigo: 'melilla', nombre: 'Melilla', regimen: 'ceuta-melilla' },
  { codigo: 'murcia', nombre: 'Región de Murcia', regimen: 'comun' },
  { codigo: 'navarra', nombre: 'Comunidad Foral de Navarra', regimen: 'foral-navarra' },
  { codigo: 'pais-vasco', nombre: 'País Vasco', regimen: 'foral-pais-vasco' },
] as const satisfies readonly Territorio[];

export type CodigoTerritorio = (typeof TERRITORIOS)[number]['codigo'];

export const CODIGOS_TERRITORIO: readonly CodigoTerritorio[] = TERRITORIOS.map((t) => t.codigo);

export function territorio(codigo: CodigoTerritorio): Territorio {
  return TERRITORIOS.find((t) => t.codigo === codigo)!;
}

export function esForal(codigo: CodigoTerritorio): boolean {
  return territorio(codigo).regimen.startsWith('foral');
}
