/**
 * Estado de una calculadora en la URL (query string), para poder compartir un cálculo exacto.
 *
 * Cada calculadora define un esquema con sus campos. `leerEstado` nunca falla: si un valor de la URL
 * no es válido, usa el valor por defecto (así un enlace manipulado no rompe la página).
 * `escribirEstado` omite los valores que coinciden con el valor por defecto para que la URL sea corta.
 */

export type Campo =
  | { tipo: 'numero'; defecto: number; min?: number; max?: number; decimales?: number }
  | { tipo: 'entero'; defecto: number; min?: number; max?: number }
  | { tipo: 'booleano'; defecto: boolean }
  | { tipo: 'opcion'; defecto: string; opciones: readonly string[] }
  | { tipo: 'fecha'; defecto: string }
  | { tipo: 'lista-enteros'; defecto: readonly number[]; min?: number; max?: number; maxElementos?: number };

export type Esquema = Readonly<Record<string, Campo>>;

type ValorDe<C extends Campo> = C extends { tipo: 'numero' | 'entero' }
  ? number
  : C extends { tipo: 'booleano' }
    ? boolean
    : C extends { tipo: 'lista-enteros' }
      ? readonly number[]
      : string;

export type Estado<E extends Esquema> = { [K in keyof E]: ValorDe<E[K]> };

const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function dentro(n: number, min?: number, max?: number): boolean {
  return (min === undefined || n >= min) && (max === undefined || n <= max);
}

function leerCampo(campo: Campo, texto: string | null): unknown {
  if (texto === null) return campo.defecto;
  switch (campo.tipo) {
    case 'numero': {
      const n = Number(texto);
      return texto.trim() !== '' && Number.isFinite(n) && dentro(n, campo.min, campo.max) ? n : campo.defecto;
    }
    case 'entero': {
      const n = Number(texto);
      return /^-?\d+$/.test(texto) && Number.isSafeInteger(n) && dentro(n, campo.min, campo.max)
        ? n
        : campo.defecto;
    }
    case 'booleano':
      if (texto === '1' || texto === 'si') return true;
      if (texto === '0' || texto === 'no') return false;
      return campo.defecto;
    case 'opcion':
      return campo.opciones.includes(texto) ? texto : campo.defecto;
    case 'fecha':
      return PATRON_FECHA.test(texto) && !Number.isNaN(Date.parse(`${texto}T00:00:00Z`))
        ? texto
        : campo.defecto;
    case 'lista-enteros': {
      if (texto === '') return [];
      const elementos = texto.split(',');
      if (campo.maxElementos !== undefined && elementos.length > campo.maxElementos) return campo.defecto;
      const numeros = elementos.map((e) => (/^-?\d+$/.test(e) ? Number(e) : NaN));
      return numeros.every((n) => Number.isSafeInteger(n) && dentro(n, campo.min, campo.max))
        ? numeros
        : campo.defecto;
    }
  }
}

/** Lee el estado de una calculadora desde la query string. */
export function leerEstado<E extends Esquema>(esquema: E, busqueda: URLSearchParams | string): Estado<E> {
  const params = typeof busqueda === 'string' ? new URLSearchParams(busqueda) : busqueda;
  const estado: Record<string, unknown> = {};
  for (const [clave, campo] of Object.entries(esquema)) estado[clave] = leerCampo(campo, params.get(clave));
  return estado as Estado<E>;
}

function escribirCampo(campo: Campo, valor: unknown): string {
  switch (campo.tipo) {
    case 'booleano':
      return valor ? '1' : '0';
    case 'lista-enteros':
      return (valor as readonly number[]).join(',');
    case 'numero':
      return campo.decimales === undefined
        ? String(valor)
        : String(Number((valor as number).toFixed(campo.decimales)));
    default:
      return String(valor);
  }
}

function iguales(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => x === b[i]);
  return a === b;
}

/** Convierte el estado en query string (sin «?»), omitiendo los valores por defecto. Orden estable. */
export function escribirEstado<E extends Esquema>(esquema: E, estado: Estado<E>): string {
  const params = new URLSearchParams();
  for (const [clave, campo] of Object.entries(esquema)) {
    const valor = (estado as Record<string, unknown>)[clave];
    if (valor === undefined || iguales(valor, campo.defecto)) continue;
    params.set(clave, escribirCampo(campo, valor));
  }
  return params.toString();
}

/** Valores por defecto de un esquema. */
export function estadoPorDefecto<E extends Esquema>(esquema: E): Estado<E> {
  return leerEstado(esquema, '');
}
