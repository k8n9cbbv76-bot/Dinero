/**
 * Cuota íntegra del IRPF por aplicación de una escala progresiva (arts. 63, 66, 74 y 76 LIRPF).
 *
 * La escala se aplica a la base liquidable y se resta lo que resulta de aplicarla al mínimo personal y familiar
 * (arts. 63.1.2.º y 74.1.2.º LIRPF): así el mínimo tributa al tipo más bajo y nunca da cuota negativa.
 */
import { aplicarEscala } from '../nomina/retencion';

export type Escala = readonly { desde: number; tipo: number }[];

/** Cuota íntegra (euros, sin redondear) = escala(base) − escala(mínimo), nunca negativa. */
export function cuotaIntegra(base: number, minimo: number, escala: Escala): number {
  if (base < 0 || minimo < 0) throw new RangeError('La base y el mínimo no pueden ser negativos');
  return Math.max(aplicarEscala(base, escala) - aplicarEscala(Math.min(minimo, base), escala), 0);
}

/** Tipo medio de gravamen en % con dos decimales (art. 63.2 LIRPF): cuota ÷ base × 100. */
export function tipoMedio(cuota: number, base: number): number {
  if (base <= 0) return 0;
  return Math.round((cuota / base) * 100 * 100) / 100;
}
