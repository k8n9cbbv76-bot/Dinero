import { describe, expect, it } from 'vitest';
import {
  aNumeroDia,
  comparar,
  desdeNumeroDia,
  desdePartes,
  diaSemana,
  diasDelAño,
  diasDelMes,
  diasEntre,
  diasInclusivos,
  diferencia,
  edad,
  esBisiesto,
  fecha,
  leerFecha,
  partes,
  sumarAños,
  sumarDias,
  sumarMeses,
} from '@/motor/comun/fechas';

const f = fecha;

describe('calendario', () => {
  it('bisiestos', () => {
    expect([2024, 2000, 2025, 1900, 2100].map(esBisiesto)).toEqual([true, true, false, false, false]);
    expect(diasDelAño(2024)).toBe(366);
    expect(diasDelAño(2025)).toBe(365);
  });
  it('días del mes', () => {
    expect(diasDelMes(2024, 2)).toBe(29);
    expect(diasDelMes(2025, 2)).toBe(28);
    expect(diasDelMes(2025, 4)).toBe(30);
    expect(diasDelMes(2025, 12)).toBe(31);
    expect(() => diasDelMes(2025, 13)).toThrow(RangeError);
    expect(() => diasDelMes(2025, 0)).toThrow(RangeError);
  });
});

describe('validación', () => {
  it('acepta fechas válidas', () => expect(fecha('2024-02-29')).toBe('2024-02-29'));
  it.each(['2025-02-29', '2025-13-01', '2025-00-10', '2025-1-1', 'hoy', '2025-04-31'])('rechaza %s', (t) => {
    expect(() => fecha(t)).toThrow(RangeError);
    expect(leerFecha(t)).toBeNull();
  });
  it('partes y desdePartes', () => {
    expect(partes(f('2026-03-07'))).toEqual({ año: 2026, mes: 3, dia: 7 });
    expect(desdePartes(2026, 3, 7)).toBe('2026-03-07');
  });
});

describe('aritmética', () => {
  it('número de día ida y vuelta', () => {
    expect(aNumeroDia(f('1970-01-01'))).toBe(0);
    expect(desdeNumeroDia(aNumeroDia(f('2026-12-09')))).toBe('2026-12-09');
  });
  it('sumar días cruzando años y bisiestos', () => {
    expect(sumarDias(f('2024-02-28'), 1)).toBe('2024-02-29');
    expect(sumarDias(f('2025-12-31'), 1)).toBe('2026-01-01');
    expect(sumarDias(f('2026-03-01'), -1)).toBe('2026-02-28');
    expect(() => sumarDias(f('2026-03-01'), 0.5)).toThrow(RangeError);
  });
  it('sumar meses respeta fin de mes', () => {
    expect(sumarMeses(f('2025-01-31'), 1)).toBe('2025-02-28');
    expect(sumarMeses(f('2024-01-31'), 1)).toBe('2024-02-29');
    expect(sumarMeses(f('2025-03-31'), -1)).toBe('2025-02-28');
    expect(sumarMeses(f('2025-11-15'), 3)).toBe('2026-02-15');
    expect(sumarMeses(f('2025-01-15'), -13)).toBe('2023-12-15');
    expect(sumarAños(f('2024-02-29'), 1)).toBe('2025-02-28');
    expect(() => sumarMeses(f('2025-01-01'), 1.5)).toThrow(RangeError);
  });
  it('días entre fechas', () => {
    expect(diasEntre(f('2026-01-01'), f('2026-12-31'))).toBe(364);
    expect(diasInclusivos(f('2026-01-01'), f('2026-01-31'))).toBe(31);
    expect(diasEntre(f('2026-03-29'), f('2026-03-30'))).toBe(1); // cambio de hora en España
    expect(diasEntre(f('2026-02-01'), f('2026-01-01'))).toBe(-31);
    expect(comparar(f('2026-01-01'), f('2026-01-02'))).toBeLessThan(0);
  });
  it('día de la semana ISO', () => {
    expect(diaSemana(f('2026-12-09'))).toBe(3); // miércoles
    expect(diaSemana(f('2026-12-13'))).toBe(7); // domingo
    expect(diaSemana(f('2026-12-14'))).toBe(1); // lunes
    expect(diaSemana(f('1969-12-31'))).toBe(3); // antes de 1970
  });
});

describe('diferencia y edad', () => {
  it.each([
    ['2020-01-31', '2020-03-01', { años: 0, meses: 1, dias: 1 }],
    ['2020-01-15', '2026-12-09', { años: 6, meses: 10, dias: 24 }],
    ['2026-01-01', '2026-01-01', { años: 0, meses: 0, dias: 0 }],
    ['2024-02-29', '2025-02-28', { años: 0, meses: 11, dias: 30 }],
    ['2025-01-31', '2025-02-28', { años: 0, meses: 0, dias: 28 }],
    ['2025-03-31', '2025-04-30', { años: 0, meses: 0, dias: 30 }],
  ])('%s → %s', (a, b, esperado) => expect(diferencia(f(a), f(b))).toEqual(esperado));
  it('rechaza orden inverso', () =>
    expect(() => diferencia(f('2026-01-02'), f('2026-01-01'))).toThrow(RangeError));
  it('edad', () => {
    expect(edad(f('1990-12-10'), f('2026-12-09'))).toBe(35);
    expect(edad(f('1990-12-09'), f('2026-12-09'))).toBe(36);
    expect(edad(f('2000-02-29'), f('2026-02-28'))).toBe(25);
    expect(edad(f('2000-02-29'), f('2026-03-01'))).toBe(26);
  });
});
