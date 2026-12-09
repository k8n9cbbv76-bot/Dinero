import { describe, expect, it } from 'vitest';
import { formatearEuros, formatearNumero, formatearPorcentaje, leerNumero } from '@/motor/comun/formato';
import { centimos } from '@/motor/comun/dinero';

const NB = ' ';

describe('formatearNumero', () => {
  it.each([
    [1234.56, 2, '1.234,56'],
    [0, 2, '0,00'],
    [1234567.891, 2, '1.234.567,89'],
    [999, 0, '999'],
    [1000, 0, '1.000'],
    [-1234.5, 2, '-1.234,50'],
    [-0.001, 2, '0,00'],
    [0.5, 1, '0,5'],
  ])('%d con %d decimales → %s', (v, d, esperado) => expect(formatearNumero(v, d)).toBe(esperado));
  it('no finitos', () => expect(formatearNumero(NaN)).toBe('—'));
  it('decimales inválidos', () => {
    expect(() => formatearNumero(1, -1)).toThrow(RangeError);
    expect(() => formatearNumero(1, 1.5)).toThrow(RangeError);
    expect(() => formatearNumero(1, 11)).toThrow(RangeError);
  });
});

describe('formatearEuros', () => {
  it('formato básico', () => expect(formatearEuros(centimos(123456))).toBe(`1.234,56${NB}€`));
  it('sin decimales si es entero', () => {
    expect(formatearEuros(centimos(120000), { decimalesSiHace: true })).toBe(`1.200${NB}€`);
    expect(formatearEuros(centimos(120050), { decimalesSiHace: true })).toBe(`1.200,50${NB}€`);
  });
  it('con signo', () => {
    expect(formatearEuros(centimos(500), { conSigno: true })).toBe(`+5,00${NB}€`);
    expect(formatearEuros(centimos(-500), { conSigno: true })).toBe(`-5,00${NB}€`);
    expect(formatearEuros(centimos(0), { conSigno: true })).toBe(`0,00${NB}€`);
  });
  it('porcentaje', () => {
    expect(formatearPorcentaje(4.7)).toBe(`4,70${NB}%`);
    expect(formatearPorcentaje(15, 0)).toBe(`15${NB}%`);
  });
});

describe('leerNumero', () => {
  it.each([
    ['1.234,56', 1234.56],
    ['1234,56', 1234.56],
    ['1234.56', 1234.56],
    ['1.234', 1234],
    ['1.234.567', 1234567],
    ['12.5', 12.5],
    ['25000', 25000],
    ['  25 000 € ', 25000],
    ['-3,5', -3.5],
    ['4,7 %', 4.7],
    ['+7', 7],
    [',5', 0.5],
    ['5,', 5],
    ['0', 0],
    ['1.234.567,8', 1234567.8],
  ])('«%s» → %d', (t, esperado) => expect(leerNumero(t)).toBe(esperado));
  it.each(['', '-', 'abc', '1,2,3', '1.2.3', '12.34,5', '1e5', '--1', '1-2', '.'])('«%s» no es válido', (t) =>
    expect(leerNumero(t)).toBeNull(),
  );
});
