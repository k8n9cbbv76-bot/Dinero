import { describe, expect, it } from 'vitest';
import { esFuenteOficial, esParametro, p, pendiente, recolectarParametros } from '@/motor/parametros/fuentes';

const fuente = { url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764', consultado: '2026-12-09' };

describe('parámetros legales', () => {
  it('p y pendiente', () => {
    expect(p(4.7, fuente)).toEqual({ valor: 4.7, verificado: true, fuente });
    expect(pendiente(1, 'falta BOE')).toEqual({ valor: 1, verificado: false, motivo: 'falta BOE' });
  });
  it('esParametro', () => {
    expect(esParametro(p(1, fuente))).toBe(true);
    expect(esParametro({ valor: 1 })).toBe(false);
    expect(esParametro(null)).toBe(false);
    expect(esParametro(3)).toBe(false);
  });
  it('recolecta parámetros anidados con su ruta', () => {
    const obj = { a: p(1, fuente), b: { c: pendiente(2, 'x'), d: [p(3, fuente)] }, e: 'texto' };
    expect(recolectarParametros(obj).map((x) => x.ruta)).toEqual(['a', 'b.c', 'b.d.0']);
    expect(recolectarParametros(5)).toEqual([]);
  });
  it.each([
    ['https://www.boe.es/x', true],
    ['https://sede.agenciatributaria.gob.es/x', true],
    ['https://boe.es', true],
    ['http://www.boe.es/x', false],
    ['https://boe.es.falso.com/x', false],
    ['https://falsoboe.es/x', false],
    ['no es url', false],
    ['https://www.ine.es/jaxiT3', true],
  ])('esFuenteOficial(%s) = %s', (url, esperado) => expect(esFuenteOficial(url)).toBe(esperado));
});
