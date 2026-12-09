/** Búsqueda tolerante a tildes y mayúsculas para el buscador de calculadoras. */

export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface EntradaBuscable {
  readonly titulo: string;
  readonly resumen: string;
  readonly claves: readonly string[];
  readonly disponible: boolean;
}

/**
 * Puntúa una entrada frente a una consulta. 0 = no coincide.
 * Todas las palabras de la consulta deben aparecer (como inicio de palabra) en título, claves o resumen.
 */
export function puntuar(entrada: EntradaBuscable, consulta: string): number {
  const palabras = normalizar(consulta).split(' ').filter(Boolean);
  if (palabras.length === 0) return 0;
  const titulo = ` ${normalizar(entrada.titulo)}`;
  const claves = ` ${normalizar(entrada.claves.join(' '))}`;
  const resumen = ` ${normalizar(entrada.resumen)}`;
  let total = 0;
  for (const p of palabras) {
    const buscar = ` ${p}`;
    if (titulo.includes(buscar)) total += 10;
    else if (claves.includes(buscar)) total += 6;
    else if (resumen.includes(buscar)) total += 2;
    else return 0;
  }
  if (titulo.trim().startsWith(palabras.join(' '))) total += 5;
  return entrada.disponible ? total + 1 : total;
}

/** Devuelve las entradas que coinciden, ordenadas por relevancia. */
export function buscar<T extends EntradaBuscable>(entradas: readonly T[], consulta: string, maximo = 8): T[] {
  return entradas
    .map((e, i) => ({ e, i, p: puntuar(e, consulta) }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.p - a.p || a.i - b.i)
    .slice(0, maximo)
    .map((x) => x.e);
}
