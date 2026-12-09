import { describe, expect, it } from 'vitest';
import {
  CERO,
  aEuros,
  centimos,
  dividir,
  euros,
  limitar,
  maximo,
  minimo,
  multiplicar,
  porcentaje,
  redondearEntero,
  repartir,
  restar,
  sumar,
  type Centimos,
} from '@/motor/comun/dinero';

const c = (n: number) => centimos(n);

describe('redondearEntero', () => {
  it.each([
    [2.5, 'mitad-arriba', 3],
    [-2.5, 'mitad-arriba', -3],
    [2.4999, 'mitad-arriba', 2],
    [2.5, 'mitad-par', 2],
    [3.5, 'mitad-par', 4],
    [-2.5, 'mitad-par', -2],
    [2.6, 'mitad-par', 3],
    [2.4, 'mitad-par', 2],
    [2.9, 'abajo', 2],
    [-2.9, 'abajo', -2],
    [2.1, 'arriba', 3],
    [-2.1, 'arriba', -3],
    [0, 'mitad-arriba', 0],
    [-0.4, 'mitad-arriba', 0],
  ] as const)('%d en modo %s → %d', (v, modo, esperado) => {
    expect(redondearEntero(v, modo)).toBe(esperado);
  });
  it('limpia el ruido de coma flotante', () => {
    expect(redondearEntero(250000 * 0.047)).toBe(11750);
    expect(redondearEntero(100.49999999999999, 'arriba')).toBe(101);
    expect(redondearEntero(1.0000000000002, 'arriba')).toBe(1);
  });
  it('no devuelve -0', () => {
    expect(Object.is(redondearEntero(-0.2), 0)).toBe(true);
  });
  it('rechaza valores no finitos', () => {
    expect(() => redondearEntero(Number.NaN)).toThrow(RangeError);
    expect(() => redondearEntero(Infinity)).toThrow(RangeError);
  });
});

describe('conversión euros ↔ céntimos', () => {
  it('convierte con redondeo', () => {
    expect(euros(1234.56)).toBe(123456);
    expect(euros(1.005)).toBe(101); // 100.49999… limpiado → 100.5 → 101
    expect(euros(0.1 + 0.2)).toBe(30);
    expect(euros(-1.235)).toBe(-124);
    expect(euros(1.239, 'abajo')).toBe(123);
  });
  it('aEuros', () => expect(aEuros(c(123456))).toBe(1234.56));
  it('centimos valida enteros', () => {
    expect(() => centimos(1.5)).toThrow(RangeError);
    expect(() => centimos(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });
});

describe('operaciones', () => {
  it('sumar y restar', () => {
    expect(sumar(c(10), c(20), c(-5))).toBe(25);
    expect(sumar()).toBe(CERO);
    expect(restar(c(10), c(25))).toBe(-15);
  });
  it('multiplicar, dividir y porcentaje', () => {
    expect(multiplicar(c(1000), 1.5)).toBe(1500);
    expect(multiplicar(c(333), 0.5)).toBe(167);
    expect(multiplicar(c(333), 0.5, 'abajo')).toBe(166);
    expect(dividir(c(10000), 3)).toBe(3333);
    expect(dividir(c(10000), 3, 'arriba')).toBe(3334);
    expect(() => dividir(c(1), 0)).toThrow(RangeError);
    expect(() => dividir(c(1), Infinity)).toThrow(RangeError);
    expect(porcentaje(c(250000), 4.7)).toBe(11750);
    expect(porcentaje(c(123456), 6.35)).toBe(7839);
    expect(porcentaje(c(123456), 6.35, 'abajo')).toBe(7839);
  });
  it('repartir suma exactamente el total', () => {
    expect(repartir(c(10000), 3)).toEqual([3334, 3333, 3333]);
    expect(repartir(c(-10000), 3)).toEqual([-3334, -3333, -3333]);
    expect(repartir(c(0), 2)).toEqual([0, 0]);
    expect(repartir(c(1), 1)).toEqual([1]);
    expect(() => repartir(c(1), 0)).toThrow(RangeError);
    expect(() => repartir(c(1), 1.5)).toThrow(RangeError);
  });
  it('mínimo, máximo y limitar', () => {
    expect(minimo(c(5), c(3), c(9))).toBe(3);
    expect(maximo(c(5), c(3), c(9))).toBe(9);
    expect(limitar(c(50), c(10), c(40))).toBe(40);
    expect(limitar(c(5), c(10), c(40))).toBe(10);
    expect(limitar(c(20), c(10), c(40))).toBe(20);
    expect(() => limitar(c(1), c(5), c(2))).toThrow(RangeError);
  });
  it('tipo marcado', () => {
    const x: Centimos = euros(1);
    expect(x).toBe(100);
  });
});
