/**
 * Formato y lectura de números al estilo español: 1.234,56 €.
 *
 * Se implementa a mano (sin Intl) para que el resultado sea idéntico en todos los navegadores:
 * `Intl` en es-ES no agrupa los números de 4 cifras (1234) y los navegadores antiguos difieren.
 */
import type { Centimos } from './dinero';

const ESPACIO_DURO = ' ';
const SIGNO_MENOS = '-';

/** Agrupa los miles de una cadena de dígitos con puntos: "1234567" → "1.234.567". */
function agruparMiles(digitos: string): string {
  return digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Formatea un número con separador de miles «.» y decimal «,».
 * @param decimales número fijo de decimales (por defecto 2)
 */
export function formatearNumero(valor: number, decimales = 2): string {
  if (!Number.isFinite(valor)) return '—';
  if (!Number.isInteger(decimales) || decimales < 0 || decimales > 10) {
    throw new RangeError(`Decimales no válidos: ${decimales}`);
  }
  const negativo = valor < 0;
  const fijo = Math.abs(valor).toFixed(decimales);
  const [entera = '0', fraccion] = fijo.split('.');
  const texto = agruparMiles(entera) + (fraccion ? `,${fraccion}` : '');
  const esCero = Number(fijo) === 0;
  return negativo && !esCero ? SIGNO_MENOS + texto : texto;
}

export interface OpcionesEuros {
  /** Muestra decimales solo si el importe no es entero (1.200 € frente a 1.200,50 €). */
  decimalesSiHace?: boolean;
  /** Muestra el signo + en importes positivos (útil en desgloses). */
  conSigno?: boolean;
}

/** Formatea céntimos como euros: 123456 → "1.234,56 €". */
export function formatearEuros(c: Centimos, opciones: OpcionesEuros = {}): string {
  const decimales = opciones.decimalesSiHace && c % 100 === 0 ? 0 : 2;
  const texto = formatearNumero(c / 100, decimales);
  const signo = opciones.conSigno && c > 0 ? '+' : '';
  return `${signo}${texto}${ESPACIO_DURO}€`;
}

/** Formatea un tanto por cien: 4.7 → "4,70 %". */
export function formatearPorcentaje(tantoPorCien: number, decimales = 2): string {
  return `${formatearNumero(tantoPorCien, decimales)}${ESPACIO_DURO}%`;
}

/**
 * Lee un número escrito por una persona, en formato español o internacional.
 * Reglas:
 * - Se ignoran espacios, «€» y «%».
 * - Si hay coma, la coma es el decimal y los puntos son separadores de miles: "1.234,5" → 1234.5.
 * - Si no hay coma y hay puntos:
 *   - si todos los grupos tras los puntos tienen 3 cifras, son miles: "1.234" → 1234, "1.234.567" → 1234567;
 *   - si hay un único punto con otro número de cifras, es el decimal: "12.5" → 12.5.
 * Devuelve `null` si el texto no es un número válido.
 */
export function leerNumero(texto: string): number | null {
  const limpio = texto.replace(/[\s\u00a0€%]/g, '').replace(/^\+/, '');
  if (limpio === '' || limpio === '-') return null;
  let normalizado: string;
  if (limpio.includes(',')) {
    if ((limpio.match(/,/g) ?? []).length > 1) return null;
    const [entera = '', fraccion = ''] = limpio.split(',');
    if (entera.includes('.') && !/^-?\d{1,3}(\.\d{3})+$/.test(entera)) return null;
    normalizado = `${entera.replace(/\./g, '')}.${fraccion}`;
  } else if (limpio.includes('.')) {
    if (/^-?\d{1,3}(\.\d{3})+$/.test(limpio)) normalizado = limpio.replace(/\./g, '');
    else if ((limpio.match(/\./g) ?? []).length === 1) normalizado = limpio;
    else return null;
  } else {
    normalizado = limpio;
  }
  if (!/^-?\d*\.?\d+$|^-?\d+\.?$/.test(normalizado)) return null;
  const n = Number(normalizado);
  return Number.isFinite(n) ? n : null;
}
