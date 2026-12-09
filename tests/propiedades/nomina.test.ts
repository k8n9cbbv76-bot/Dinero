import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import { calcularSueldoNeto, type EntradaSueldoNeto } from '@/motor/nomina/sueldo-neto';
import { calcularSueldoBruto } from '@/motor/nomina/sueldo-bruto';
import { centimos, sumar } from '@/motor/comun/dinero';

const perfil = fc.record({
  pagas: fc.constantFrom(12 as const, 14 as const),
  prorrateadas: fc.boolean(),
  contrato: fc.constantFrom('indefinido' as const, 'temporal-largo' as const, 'temporal-corto' as const),
  grupo: fc.constantFrom(1 as const, 2 as const, 3 as const, 7 as const),
  añoNacimiento: fc.integer({ min: 1940, max: 2008 }),
  situacionFamiliar: fc.constantFrom(2 as const, 3 as const),
  discapacidad: fc.constantFrom('no' as const, 'de33a65' as const, 'desde65' as const),
  movilidadGeografica: fc.boolean(),
  hijos: fc.array(fc.integer({ min: 2002, max: 2026 }), { maxLength: 5 }),
});

type Perfil = typeof perfil extends fc.Arbitrary<infer T> ? T : never;

function entrada(p: Perfil, bruto: number): EntradaSueldoNeto {
  return {
    año: 2026,
    brutoAnual: centimos(bruto),
    pagas: p.pagas,
    prorrateadas: p.prorrateadas,
    contrato: p.contrato,
    grupo: p.grupo,
    añoNacimiento: p.añoNacimiento,
    situacionFamiliar: p.situacionFamiliar,
    discapacidad: p.discapacidad,
    movilidadGeografica: p.movilidadGeografica,
    descendientes: p.hijos.map((a) => ({ añoNacimiento: a, porEntero: true, discapacidad: 'no' as const })),
    ascendientes: [],
  };
}

const brutoCent = fc.integer({ min: 100_00, max: 400_000_00 });

describe('propiedades del sueldo neto', () => {
  it('el desglose cuadra: bruto = Seguridad Social + IRPF + neto, también paga a paga', () => {
    fc.assert(
      fc.property(perfil, brutoCent, (p, b) => {
        const r = calcularSueldoNeto(PARAMETROS_2026, entrada(p, b));
        expect(r.seguridadSocialAnual + r.irpfAnual + r.netoAnual).toBe(b);
        expect(sumar(...r.pagas.map((x) => x.bruto))).toBe(b);
        for (const x of r.pagas) expect(x.seguridadSocial + x.irpf + x.neto).toBe(x.bruto);
      }),
      { numRuns: 300 },
    );
  });

  it('más bruto nunca da menos neto anual (con la misma situación personal)', () => {
    fc.assert(
      fc.property(perfil, brutoCent, fc.integer({ min: 1, max: 5_000_00 }), (p, b, extra) => {
        const menos = calcularSueldoNeto(PARAMETROS_2026, entrada(p, b));
        const mas = calcularSueldoNeto(PARAMETROS_2026, entrada(p, b + extra));
        // El tipo de retención se TRUNCA a dos decimales: cuando sube una centésima (p. ej. de 16,41 % a 16,42 %), la
        // retención crece un 0,01 % del bruto y el neto puede bajar unos euros. Tolerancia: ese 0,01 % del bruto más
        // 1 céntimo por paga de redondeo.
        const tolerancia = Math.ceil((b + extra) * 0.0001) + 14;
        expect(mas.netoAnual).toBeGreaterThanOrEqual(menos.netoAnual - tolerancia);
      }),
      { numRuns: 400 },
    );
  });

  it('el salto por truncar el tipo existe de verdad (29.999,90 € frente a 30.000 €)', () => {
    const p = {
      pagas: 14,
      prorrateadas: false,
      contrato: 'indefinido',
      grupo: 7,
      añoNacimiento: 1991,
      situacionFamiliar: 3,
      discapacidad: 'no',
      movilidadGeografica: false,
      hijos: [],
    } as const;
    const a = calcularSueldoNeto(PARAMETROS_2026, entrada({ ...p, hijos: [] }, 2_999_990));
    const b = calcularSueldoNeto(PARAMETROS_2026, entrada({ ...p, hijos: [] }, 3_000_000));
    expect(b.retencion.tipo - a.retencion.tipo).toBeCloseTo(0.01, 6);
    expect(b.netoAnual).toBeLessThan(a.netoAnual);
  });

  it('ida y vuelta: el bruto que da un neto es como mucho el bruto de partida', () => {
    fc.assert(
      fc.property(perfil, fc.integer({ min: 17_094_00, max: 200_000_00 }), (p, b) => {
        const directo = calcularSueldoNeto(PARAMETROS_2026, entrada(p, b));
        const { brutoAnual: _x, ...resto } = entrada(p, b);
        const inverso = calcularSueldoBruto(PARAMETROS_2026, {
          ...resto,
          neto: directo.netoAnual,
          objetivo: 'anual',
        });
        expect(inverso.brutoAnual).toBeLessThanOrEqual(b);
        expect(inverso.detalle.netoAnual).toBeGreaterThanOrEqual(directo.netoAnual);
      }),
      { numRuns: 400 },
    );
  });

  it('desde el SMI: tipo de retención entre 0 y 47 % y neto positivo', () => {
    fc.assert(
      fc.property(perfil, fc.integer({ min: 17_094_00, max: 400_000_00 }), (p, b) => {
        const r = calcularSueldoNeto(PARAMETROS_2026, entrada(p, b));
        expect(r.retencion.tipo).toBeGreaterThanOrEqual(0);
        expect(r.retencion.tipo).toBeLessThan(47);
        expect(r.netoAnual).toBeGreaterThan(0);
        expect(r.avisos).not.toContain('por-debajo-smi');
      }),
      { numRuns: 300 },
    );
  });
});
