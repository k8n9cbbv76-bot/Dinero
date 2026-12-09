/**
 * Tipos para las cifras legales.
 *
 * Toda cifra legal (tipos, tramos, topes, bases…) se declara con `p()` indicando su fuente oficial
 * y la fecha de consulta. Si no se ha podido verificar, se declara con `pendiente()` y debe figurar
 * en VERIFICAR.md. Así cada número del portal es trazable.
 */

/** Organismos y dominios aceptados como fuente oficial. */
export const DOMINIOS_OFICIALES = [
  'boe.es',
  'agenciatributaria.gob.es',
  'sede.agenciatributaria.gob.es',
  'seg-social.es',
  'sede.seg-social.gob.es',
  'inclusion.gob.es',
  'sepe.es',
  'ine.es',
  'bde.es',
  'clientebancario.bde.es',
  'hacienda.gob.es',
  'mites.gob.es',
  'trabajo.gob.es',
  'mivau.gob.es',
  'euskadi.eus',
  'bizkaia.eus',
  'gipuzkoa.eus',
  'araba.eus',
  'navarra.es',
  'bocm.es',
  'dogv.gva.es',
  'juntadeandalucia.es',
  'gencat.cat',
  'xunta.gal',
  'boa.aragon.es',
  'borm.es',
  'caib.es',
  'gobiernodecanarias.org',
  'jcyl.es',
  'castillalamancha.es',
  'juntaex.es',
  'asturias.es',
  'cantabria.es',
  'larioja.org',
  'ceuta.es',
  'melilla.es',
] as const;

export interface Fuente {
  /** Enlace a la fuente oficial (BOE, AEAT, Seguridad Social, SEPE, INE, boletín autonómico…). */
  readonly url: string;
  /** Fecha de consulta, «AAAA-MM-DD». */
  readonly consultado: string;
  /** Norma y artículo, p. ej. «Ley 35/2006, art. 63». */
  readonly norma?: string;
  readonly nota?: string;
}

export type Parametro<T> =
  | { readonly valor: T; readonly verificado: true; readonly fuente: Fuente }
  | { readonly valor: T; readonly verificado: false; readonly motivo: string };

/** Cifra legal verificada en una fuente oficial. */
export function p<T>(valor: T, fuente: Fuente): Parametro<T> {
  return { valor, verificado: true, fuente };
}

/** Cifra legal NO verificada. Debe figurar en VERIFICAR.md. */
export function pendiente<T>(valor: T, motivo: string): Parametro<T> {
  return { valor, verificado: false, motivo };
}

export function esParametro(x: unknown): x is Parametro<unknown> {
  return typeof x === 'object' && x !== null && 'valor' in x && 'verificado' in x;
}

export interface ParametroEncontrado {
  /** Ruta dentro del objeto, p. ej. «seguridadSocial.tipos.contingenciasComunes». */
  readonly ruta: string;
  readonly parametro: Parametro<unknown>;
}

/** Recorre un objeto de parámetros y devuelve todas las cifras legales que contiene. */
export function recolectarParametros(objeto: unknown, ruta = ''): ParametroEncontrado[] {
  if (esParametro(objeto)) return [{ ruta, parametro: objeto }];
  if (typeof objeto !== 'object' || objeto === null) return [];
  return Object.entries(objeto).flatMap(([clave, valor]) =>
    recolectarParametros(valor, ruta ? `${ruta}.${clave}` : clave),
  );
}

/** Indica si una URL pertenece a un dominio oficial aceptado. */
export function esFuenteOficial(url: string): boolean {
  let host: string;
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return false;
    host = u.hostname;
  } catch {
    return false;
  }
  return DOMINIOS_OFICIALES.some((d) => host === d || host.endsWith(`.${d}`));
}
