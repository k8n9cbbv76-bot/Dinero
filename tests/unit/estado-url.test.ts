import { describe, expect, it } from 'vitest';
import { escribirEstado, estadoPorDefecto, leerEstado, type Esquema } from '@/lib/estado-url';

const esquema = {
  bruto: { tipo: 'numero', defecto: 30000, min: 0, max: 10_000_000, decimales: 2 },
  pagas: { tipo: 'entero', defecto: 14, min: 12, max: 14 },
  ccaa: { tipo: 'opcion', defecto: 'madrid', opciones: ['madrid', 'valencia'] },
  temporal: { tipo: 'booleano', defecto: false },
  alta: { tipo: 'fecha', defecto: '2026-01-01' },
  hijos: { tipo: 'lista-enteros', defecto: [], min: 0, max: 30, maxElementos: 10 },
  tipo: { tipo: 'numero', defecto: 1.5 },
} as const satisfies Esquema;

describe('estado en la URL', () => {
  it('por defecto', () => {
    expect(estadoPorDefecto(esquema)).toEqual({
      bruto: 30000,
      pagas: 14,
      ccaa: 'madrid',
      temporal: false,
      alta: '2026-01-01',
      hijos: [],
      tipo: 1.5,
    });
  });
  it('lee valores válidos', () => {
    const e = leerEstado(
      esquema,
      '?bruto=25000.5&pagas=12&ccaa=valencia&temporal=1&alta=2025-03-01&hijos=3,7&tipo=2',
    );
    expect(e).toEqual({
      bruto: 25000.5,
      pagas: 12,
      ccaa: 'valencia',
      temporal: true,
      alta: '2025-03-01',
      hijos: [3, 7],
      tipo: 2,
    });
    expect(leerEstado(esquema, 'temporal=no&hijos=').temporal).toBe(false);
    expect(leerEstado(esquema, 'temporal=si').temporal).toBe(true);
    expect(leerEstado(esquema, 'hijos=').hijos).toEqual([]);
  });
  it('ignora valores no válidos', () => {
    const e = leerEstado(
      esquema,
      new URLSearchParams('bruto=-5&pagas=13.5&ccaa=marte&temporal=quizas&alta=ayer&hijos=1,x&tipo='),
    );
    expect(e).toEqual(estadoPorDefecto(esquema));
    expect(leerEstado(esquema, 'pagas=11').pagas).toBe(14);
    expect(leerEstado(esquema, 'bruto=abc').bruto).toBe(30000);
    expect(leerEstado(esquema, 'hijos=40').hijos).toEqual([]);
    expect(leerEstado(esquema, 'hijos=1,2,3,4,5,6,7,8,9,10,11').hijos).toEqual([]);
    expect(leerEstado(esquema, 'alta=2025-99-99').alta).toBe('2026-01-01');
  });
  it('escribe solo lo que difiere del defecto', () => {
    expect(escribirEstado(esquema, estadoPorDefecto(esquema))).toBe('');
    const e = { ...estadoPorDefecto(esquema), bruto: 25000.123, temporal: true, hijos: [3, 7], tipo: 2.25 };
    expect(escribirEstado(esquema, e)).toBe('bruto=25000.12&temporal=1&hijos=3%2C7&tipo=2.25');
    expect(escribirEstado(esquema, { ...estadoPorDefecto(esquema), temporal: false })).toBe('');
  });
  it('ida y vuelta', () => {
    const e = { ...estadoPorDefecto(esquema), pagas: 12, ccaa: 'valencia', hijos: [1] };
    expect(leerEstado(esquema, escribirEstado(esquema, e))).toEqual(e);
  });
});
