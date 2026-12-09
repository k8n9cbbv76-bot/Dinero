import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { PARAMETROS_2026 as P } from '@/motor/parametros/2026';
import { centimos } from '@/motor/comun/dinero';
import { calcularSueldoNeto, type EntradaSueldoNeto } from '@/motor/nomina/sueldo-neto';
import { BRUTO_MAXIMO, calcularSueldoBruto, type EntradaSueldoBruto } from '@/motor/nomina/sueldo-bruto';

const base: Omit<EntradaSueldoNeto, 'brutoAnual'> = {
  año: 2026,
  pagas: 14,
  prorrateadas: false,
  contrato: 'indefinido',
  grupo: 7,
  añoNacimiento: 1990,
  situacionFamiliar: 3,
  discapacidad: 'no',
  movilidadGeografica: false,
  descendientes: [],
  ascendientes: [],
};
const inv = (
  neto: number,
  objetivo: EntradaSueldoBruto['objetivo'],
  extra: Partial<EntradaSueldoBruto> = {},
) => calcularSueldoBruto(P, { ...base, neto: centimos(neto), objetivo, ...extra });

describe('calcularSueldoBruto', () => {
  it('es el inverso del cálculo directo (neto anual)', () => {
    const directo = calcularSueldoNeto(P, { ...base, brutoAnual: centimos(3_000_000) });
    const r = inv(directo.netoAnual, 'anual');
    expect(r.detalle.netoAnual).toBeGreaterThanOrEqual(directo.netoAnual);
    // El tipo de retención se trunca a 2 decimales: justo por debajo de 30.000 € el tipo es 16,41 % y el neto es
    // algo mayor, así que el bruto mínimo puede quedar unos céntimos por debajo de 30.000 €.
    expect(r.brutoAnual).toBeLessThanOrEqual(3_000_000);
    expect(3_000_000 - r.brutoAnual).toBeLessThan(1_000);
  });
  it('alcanza un neto mensual con 14 pagas', () => {
    const r = inv(150_000, 'mensual');
    expect(r.detalle.netoMensual).toBeGreaterThanOrEqual(150_000);
    const unEuroMenos = calcularSueldoNeto(P, { ...base, brutoAnual: centimos(r.brutoAnual - 100) });
    expect(unEuroMenos.netoMensual).toBeLessThan(150_000);
  });
  it('con 12 pagas el bruto mensual es mayor que con 14 para el mismo neto mensual', () => {
    const r12 = inv(150_000, 'mensual', { pagas: 12 });
    const r14 = inv(150_000, 'mensual');
    expect(r12.brutoAnual).toBeLessThan(r14.brutoAnual);
  });
  it('rechaza netos no positivos o imposibles', () => {
    expect(() => inv(0, 'anual')).toThrow(RangeError);
    expect(() => inv(-5, 'mensual')).toThrow(RangeError);
    expect(() => inv(BRUTO_MAXIMO, 'anual')).toThrow(/demasiado alto/);
  });
  it('neto muy pequeño: bruto pequeño y válido', () => {
    const r = inv(100, 'anual');
    expect(r.detalle.netoAnual).toBeGreaterThanOrEqual(100);
  });
  it('propiedad: el bruto encontrado alcanza el objetivo y es el mínimo (con tolerancia de redondeos)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1_200_000, max: 15_000_000 }),
        fc.constantFrom('mensual' as const, 'anual' as const),
        fc.constantFrom(12 as const, 14 as const),
        (netoAnual, objetivo, pagas) => {
          const neto = objetivo === 'anual' ? netoAnual : Math.round(netoAnual / pagas);
          const r = inv(neto, objetivo, { pagas });
          const medida = (x: typeof r.detalle) => (objetivo === 'anual' ? x.netoAnual : x.netoMensual);
          expect(medida(r.detalle)).toBeGreaterThanOrEqual(neto);
          const menos = calcularSueldoNeto(P, { ...base, pagas, brutoAnual: centimos(r.brutoAnual - 1) });
          expect(medida(menos)).toBeLessThan(neto);
        },
      ),
      { numRuns: 60 },
    );
  });

  it('regresión: el redondeo mensual de la Seguridad Social no hace devolver un bruto mayor del necesario', () => {
    // Contraejemplo hallado por fast-check: con 52.113,72 € el inverso devolvía 52.113,84 €.
    const e: Omit<EntradaSueldoNeto, 'brutoAnual'> = {
      ...base,
      contrato: 'temporal-corto',
      grupo: 1,
      añoNacimiento: 1962,
      situacionFamiliar: 2,
      discapacidad: 'desde65',
      movilidadGeografica: true,
      descendientes: [2002, 2002, 2002].map((a) => ({
        añoNacimiento: a,
        porEntero: true,
        discapacidad: 'no' as const,
      })),
    };
    const directo = calcularSueldoNeto(P, { ...e, brutoAnual: centimos(5211372) });
    const r = calcularSueldoBruto(P, { ...e, neto: directo.netoAnual, objetivo: 'anual' });
    expect(r.brutoAnual).toBeLessThanOrEqual(5211372);
    expect(r.detalle.netoAnual).toBeGreaterThanOrEqual(directo.netoAnual);
  });
});
