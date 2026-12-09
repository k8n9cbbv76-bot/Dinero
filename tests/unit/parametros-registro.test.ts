import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { AÑOS_DISPONIBLES, PARAMETROS_POR_AÑO, parametros } from '@/motor/parametros';
import { esFuenteOficial, recolectarParametros } from '@/motor/parametros/fuentes';

const verificar = readFileSync(new URL('../../VERIFICAR.md', import.meta.url), 'utf8');

describe('registro de parámetros legales', () => {
  it('hay al menos un año disponible y se puede consultar', () => {
    expect(AÑOS_DISPONIBLES.length).toBeGreaterThan(0);
    expect(parametros(2026).año).toBe(2026);
  });

  for (const [año, params] of Object.entries(PARAMETROS_POR_AÑO)) {
    const todos = recolectarParametros(params);
    it(`${año}: contiene parámetros`, () => expect(todos.length).toBeGreaterThan(20));
    for (const { ruta, parametro } of todos) {
      it(`${año} · ${ruta}: fuente oficial con fecha, o pendiente y listado en VERIFICAR.md`, () => {
        if (parametro.verificado) {
          expect(esFuenteOficial(parametro.fuente.url), parametro.fuente.url).toBe(true);
          expect(parametro.fuente.consultado).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        } else {
          expect(verificar).toContain(`${año}.${ruta}`);
        }
      });
    }
  }
});
