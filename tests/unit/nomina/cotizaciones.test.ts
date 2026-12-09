import { describe, expect, it } from 'vitest';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import { calcularCotizaciones, cuotaSolidaridadTotal } from '@/motor/nomina/cotizaciones';
import { euros } from '@/motor/comun/dinero';

const ss = PARAMETROS_2026.seguridadSocial;

describe('calcularCotizaciones', () => {
  it('30.000 € indefinido, grupo 7: 2.500 €/mes de base y 162,50 €/mes del trabajador', () => {
    const r = calcularCotizaciones(ss, { brutoAnual: euros(30000), contrato: 'indefinido', grupo: 7 });
    expect(r.baseMensual).toBe(250000);
    expect(r.trabajador.contingenciasComunes.mensual).toBe(11750);
    expect(r.trabajador.desempleo.mensual).toBe(3875);
    expect(r.trabajador.formacionProfesional.mensual).toBe(250);
    expect(r.trabajador.mei.mensual).toBe(375);
    expect(r.trabajador.solidaridad.mensual).toBe(0);
    expect(r.trabajador.totalMensual).toBe(16250);
    expect(r.trabajador.totalAnual).toBe(195000);
    // Empresa: 23,60 + 5,50 + 0,20 + 0,60 + 0,75 = 30,65 % → 766,25 €
    expect(r.empresa.totalMensual).toBe(76625);
  });

  it('temporal: desempleo al 1,60 % (trabajador) y 6,70 % (empresa)', () => {
    const r = calcularCotizaciones(ss, { brutoAnual: euros(30000), contrato: 'temporal', grupo: 7 });
    expect(r.trabajador.desempleo.mensual).toBe(4000);
    expect(r.empresa.desempleo.mensual).toBe(16750);
  });

  it('salario bajo: cotiza por la base mínima del grupo', () => {
    const r = calcularCotizaciones(ss, { brutoAnual: euros(12000), contrato: 'indefinido', grupo: 7 });
    expect(r.enBaseMinima).toBe(true);
    expect(r.baseMensual).toBe(142440);
    expect(r.trabajador.contingenciasComunes.mensual).toBe(6695); // 1.424,40 × 4,70 % = 66,9468
    const g1 = calcularCotizaciones(ss, { brutoAnual: euros(20000), contrato: 'indefinido', grupo: 1 });
    expect(g1.baseMensual).toBe(198930);
  });

  it('salario alto: base máxima y cotización de solidaridad', () => {
    const r = calcularCotizaciones(ss, { brutoAnual: euros(80000), contrato: 'indefinido', grupo: 1 });
    expect(r.enBaseMaxima).toBe(true);
    expect(r.baseMensual).toBe(510120);
    // Exceso 6.666,67 − 5.101,20 = 1.565,47 → 510,12 × 1,15 % + 1.055,35 × 1,25 % = 19,058255 €
    expect(r.trabajador.solidaridad.mensual + r.empresa.solidaridad.mensual).toBe(1906);
    expect(r.trabajador.solidaridad.mensual).toBe(317); // 1.905,8255 × 4,70 / 28,30
    expect(r.empresa.solidaridad.mensual).toBe(1589);
  });

  it('solidaridad por tramos', () => {
    const t = ss.solidaridad.valor.tramos;
    expect(cuotaSolidaridadTotal(0, 5101.2, t)).toBe(0);
    expect(cuotaSolidaridadTotal(100, 5101.2, t)).toBeCloseTo(1.15, 9);
    expect(cuotaSolidaridadTotal(510.12, 5101.2, t)).toBeCloseTo(5.86638, 6);
    const tresTramos = 510.12 * 0.0115 + 2040.48 * 0.0125 + 1000 * 0.0146;
    expect(cuotaSolidaridadTotal(2550.6 + 1000, 5101.2, t)).toBeCloseTo(tresTramos, 6);
  });

  it('cero y negativos', () => {
    expect(
      calcularCotizaciones(ss, { brutoAnual: euros(0), contrato: 'indefinido', grupo: 7 }).baseMensual,
    ).toBe(0);
    expect(() =>
      calcularCotizaciones(ss, { brutoAnual: euros(-1), contrato: 'indefinido', grupo: 7 }),
    ).toThrow(RangeError);
  });
});
