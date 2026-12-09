/**
 * Utilidades de dinero.
 *
 * Todos los importes se manejan como un número ENTERO de céntimos (tipo `Centimos`).
 * Así se evitan los errores de los decimales en coma flotante (0,1 + 0,2 ≠ 0,3) y los
 * redondeos se aplican siempre de forma explícita, como hacen las normas oficiales.
 */

declare const marcaCentimos: unique symbol;
/** Importe en céntimos de euro (entero). 1.234,56 € → 123456. */
export type Centimos = number & { readonly [marcaCentimos]: true };

/**
 * Modos de redondeo:
 * - `mitad-arriba`: al entero más cercano; las mitades se alejan de cero (redondeo «comercial»).
 * - `mitad-par`: al más cercano; las mitades van al par (redondeo bancario).
 * - `abajo`: trunca hacia cero.
 * - `arriba`: se aleja de cero.
 */
export type ModoRedondeo = 'mitad-arriba' | 'mitad-par' | 'abajo' | 'arriba';

/** Tolerancia para limpiar el ruido de coma flotante antes de redondear (p. ej. 11750,000000000002). */
const DECIMALES_LIMPIEZA = 1e6;

/** Redondea un número real a entero según el modo indicado. */
export function redondearEntero(valor: number, modo: ModoRedondeo = 'mitad-arriba'): number {
  if (!Number.isFinite(valor)) throw new RangeError(`Valor no finito: ${valor}`);
  const signo = valor < 0 ? -1 : 1;
  const abs = Math.round(Math.abs(valor) * DECIMALES_LIMPIEZA) / DECIMALES_LIMPIEZA;
  let r: number;
  switch (modo) {
    case 'abajo':
      r = Math.floor(abs);
      break;
    case 'arriba':
      r = Math.ceil(abs);
      break;
    case 'mitad-par': {
      const piso = Math.floor(abs);
      const resto = abs - piso;
      if (resto > 0.5) r = piso + 1;
      else if (resto < 0.5) r = piso;
      else r = piso % 2 === 0 ? piso : piso + 1;
      break;
    }
    case 'mitad-arriba':
      r = Math.floor(abs + 0.5);
      break;
  }
  return r === 0 ? 0 : signo * r;
}

/** Convierte un importe ya entero en `Centimos`, validándolo. */
export function centimos(valor: number): Centimos {
  if (!Number.isSafeInteger(valor)) throw new RangeError(`Los céntimos deben ser un entero seguro: ${valor}`);
  return valor as Centimos;
}

/** Convierte euros (con decimales) a céntimos, redondeando al céntimo. 1234.565 → 123457. */
export function euros(valor: number, modo: ModoRedondeo = 'mitad-arriba'): Centimos {
  return centimos(redondearEntero(valor * 100, modo));
}

/** Convierte céntimos a euros (número con hasta 2 decimales). Solo para mostrar o para APIs externas. */
export function aEuros(c: Centimos): number {
  return c / 100;
}

export const CERO = 0 as Centimos;

export function sumar(...importes: readonly Centimos[]): Centimos {
  let total = 0;
  for (const i of importes) total += i;
  return centimos(total);
}

export function restar(a: Centimos, b: Centimos): Centimos {
  return centimos(a - b);
}

/** Multiplica un importe por un factor real y redondea al céntimo. */
export function multiplicar(c: Centimos, factor: number, modo: ModoRedondeo = 'mitad-arriba'): Centimos {
  return centimos(redondearEntero(c * factor, modo));
}

/** Divide un importe entre un número y redondea al céntimo. */
export function dividir(c: Centimos, divisor: number, modo: ModoRedondeo = 'mitad-arriba'): Centimos {
  if (divisor === 0 || !Number.isFinite(divisor)) throw new RangeError('División por cero o no finita');
  return centimos(redondearEntero(c / divisor, modo));
}

/** Aplica un porcentaje expresado en tanto por cien (4,7 % → 4.7). */
export function porcentaje(c: Centimos, tantoPorCien: number, modo: ModoRedondeo = 'mitad-arriba'): Centimos {
  return centimos(redondearEntero((c * tantoPorCien) / 100, modo));
}

/**
 * Reparte un importe en `partes` cuotas que suman exactamente el total.
 * Los céntimos sobrantes se asignan a las primeras cuotas. 100,00 € / 3 → 33,34 + 33,33 + 33,33.
 */
export function repartir(c: Centimos, partes: number): Centimos[] {
  if (!Number.isInteger(partes) || partes <= 0) throw new RangeError(`Número de partes no válido: ${partes}`);
  const signo = c < 0 ? -1 : 1;
  const abs = Math.abs(c);
  const base = Math.floor(abs / partes);
  const resto = abs - base * partes;
  return Array.from({ length: partes }, (_, i) => centimos(signo * (base + (i < resto ? 1 : 0)) || 0));
}

export function minimo(...importes: readonly Centimos[]): Centimos {
  return centimos(Math.min(...importes));
}

export function maximo(...importes: readonly Centimos[]): Centimos {
  return centimos(Math.max(...importes));
}

/** Limita un importe al intervalo [min, max]. */
export function limitar(c: Centimos, min: Centimos, max: Centimos): Centimos {
  if (min > max) throw new RangeError('El mínimo no puede ser mayor que el máximo');
  return centimos(Math.min(Math.max(c, min), max));
}
