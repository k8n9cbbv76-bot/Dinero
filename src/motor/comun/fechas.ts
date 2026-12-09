/**
 * Utilidades de fechas sin zonas horarias.
 *
 * Una fecha es una cadena ISO «AAAA-MM-DD». Internamente se trabaja con el número de días desde
 * 1970-01-01 (en UTC), lo que evita los saltos por cambio de hora.
 * El motor nunca usa la fecha actual implícitamente: siempre se pasa como argumento.
 */

declare const marcaFecha: unique symbol;
/** Fecha en formato «AAAA-MM-DD», validada. */
export type Fecha = string & { readonly [marcaFecha]: true };

const MS_DIA = 86_400_000;
const PATRON = /^(\d{4})-(\d{2})-(\d{2})$/;

export function esBisiesto(año: number): boolean {
  return (año % 4 === 0 && año % 100 !== 0) || año % 400 === 0;
}

export function diasDelMes(año: number, mes: number): number {
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) throw new RangeError(`Mes no válido: ${mes}`);
  return [31, esBisiesto(año) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1] as number;
}

export function diasDelAño(año: number): number {
  return esBisiesto(año) ? 366 : 365;
}

/** Valida y devuelve una `Fecha`. Lanza error si no existe (p. ej. 2025-02-29). */
export function fecha(texto: string): Fecha {
  const m = PATRON.exec(texto);
  if (!m) throw new RangeError(`Fecha con formato no válido (se espera AAAA-MM-DD): ${texto}`);
  const año = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasDelMes(año, mes)) {
    throw new RangeError(`Fecha inexistente: ${texto}`);
  }
  return texto as Fecha;
}

/** Igual que `fecha` pero devuelve `null` en lugar de lanzar error. */
export function leerFecha(texto: string): Fecha | null {
  try {
    return fecha(texto);
  } catch {
    return null;
  }
}

export function partes(f: Fecha): { año: number; mes: number; dia: number } {
  const [a, m, d] = f.split('-').map(Number) as [number, number, number];
  return { año: a, mes: m, dia: d };
}

export function desdePartes(año: number, mes: number, dia: number): Fecha {
  const t = `${String(año).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  return fecha(t);
}

/** Número de días desde 1970-01-01. */
export function aNumeroDia(f: Fecha): number {
  const { año, mes, dia } = partes(f);
  return Math.round(Date.UTC(año, mes - 1, dia) / MS_DIA);
}

export function desdeNumeroDia(n: number): Fecha {
  const d = new Date(n * MS_DIA);
  return desdePartes(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function sumarDias(f: Fecha, dias: number): Fecha {
  if (!Number.isInteger(dias)) throw new RangeError(`Los días deben ser enteros: ${dias}`);
  return desdeNumeroDia(aNumeroDia(f) + dias);
}

/**
 * Suma meses respetando el fin de mes: 31-ene + 1 mes = 28/29-feb (regla del art. 5 del Código Civil
 * y art. 30 de la Ley 39/2015 para plazos por meses: si no hay día equivalente, el último del mes).
 */
export function sumarMeses(f: Fecha, meses: number): Fecha {
  if (!Number.isInteger(meses)) throw new RangeError(`Los meses deben ser enteros: ${meses}`);
  const { año, mes, dia } = partes(f);
  const total = año * 12 + (mes - 1) + meses;
  const nuevoAño = Math.floor(total / 12);
  const nuevoMes = (total % 12) + 1;
  return desdePartes(nuevoAño, nuevoMes, Math.min(dia, diasDelMes(nuevoAño, nuevoMes)));
}

export function sumarAños(f: Fecha, años: number): Fecha {
  return sumarMeses(f, años * 12);
}

/** Días naturales de `desde` a `hasta` (hasta − desde). Negativo si `hasta` es anterior. */
export function diasEntre(desde: Fecha, hasta: Fecha): number {
  return aNumeroDia(hasta) - aNumeroDia(desde);
}

/** Días naturales contando ambos extremos (de 1 a 31 de enero = 31 días). */
export function diasInclusivos(desde: Fecha, hasta: Fecha): number {
  return diasEntre(desde, hasta) + 1;
}

/** Compara dos fechas: negativo si a < b, 0 si iguales, positivo si a > b. */
export function comparar(a: Fecha, b: Fecha): number {
  return aNumeroDia(a) - aNumeroDia(b);
}

/** Día de la semana ISO: 1 = lunes … 7 = domingo. */
export function diaSemana(f: Fecha): number {
  // 1970-01-01 fue jueves (4).
  return ((((aNumeroDia(f) + 3) % 7) + 7) % 7) + 1;
}

/**
 * Diferencia en años, meses y días completos entre dos fechas (`desde` ≤ `hasta`).
 * Ejemplo: 2020-01-31 → 2020-03-01 = 0 años, 1 mes, 1 día.
 */
export function diferencia(desde: Fecha, hasta: Fecha): { años: number; meses: number; dias: number } {
  if (comparar(desde, hasta) > 0) throw new RangeError('La fecha inicial es posterior a la final');
  const a = partes(desde);
  const b = partes(hasta);
  let meses = (b.año - a.año) * 12 + (b.mes - a.mes);
  if (b.dia < a.dia) meses -= 1;
  // sumarMeses solo puede recortar el día a fin de mes, así que el ancla nunca supera a `hasta`.
  const dias = diasEntre(sumarMeses(desde, meses), hasta);
  return { años: Math.floor(meses / 12), meses: meses % 12, dias };
}

/** Edad cumplida en años a una fecha dada. */
export function edad(nacimiento: Fecha, aFecha: Fecha): number {
  return diferencia(nacimiento, aFecha).años;
}
