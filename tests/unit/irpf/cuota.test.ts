import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { PARAMETROS_2026 as P } from '@/motor/parametros/2026';
import { cuotaIntegra, tipoMedio } from '@/motor/irpf/cuota';
import { aplicarEscala } from '@/motor/nomina/retencion';

const general = P.irpf.escalaGeneralEstatal.valor;
const ahorro = P.irpf.escalaAhorroEstatal.valor;

describe('escalas estatales 2026', () => {
  it('reproducen las cuotas acumuladas de la tabla del art. 63.1 LIRPF', () => {
    expect(aplicarEscala(12450, general)).toBeCloseTo(1182.75, 6);
    expect(aplicarEscala(20200, general)).toBeCloseTo(2112.75, 6);
    expect(aplicarEscala(35200, general)).toBeCloseTo(4362.75, 6);
    expect(aplicarEscala(60000, general)).toBeCloseTo(8950.75, 6);
    expect(aplicarEscala(300000, general)).toBeCloseTo(62950.75, 6);
  });
  it('reproducen las cuotas acumuladas de la tabla del art. 66.1 LIRPF', () => {
    expect(aplicarEscala(6000, ahorro)).toBeCloseTo(570, 6);
    expect(aplicarEscala(50000, ahorro)).toBeCloseTo(5190, 6);
    expect(aplicarEscala(200000, ahorro)).toBeCloseTo(22440, 6);
    expect(aplicarEscala(300000, ahorro)).toBeCloseTo(35940, 6);
  });
  it('la escala autonómica del ahorro coincide con la estatal (art. 76)', () => {
    expect(P.irpf.escalaAhorroAutonomica.valor).toEqual(ahorro);
  });
});

describe('cuotaIntegra', () => {
  it('resta la cuota del mínimo', () => {
    expect(cuotaIntegra(30000, 5550, general)).toBeCloseTo(aplicarEscala(30000, general) - 527.25, 6);
  });
  it('es cero si el mínimo supera la base', () => {
    expect(cuotaIntegra(4000, 5550, general)).toBe(0);
    expect(cuotaIntegra(0, 0, general)).toBe(0);
  });
  it('rechaza negativos', () => {
    expect(() => cuotaIntegra(-1, 0, general)).toThrow(RangeError);
    expect(() => cuotaIntegra(1, -1, general)).toThrow(RangeError);
  });
  it('propiedad: crece con la base y decrece con el mínimo', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1e6 }),
        fc.integer({ min: 0, max: 1e5 }),
        fc.integer({ min: 1, max: 5e4 }),
        (b, m, d) => {
          expect(cuotaIntegra(b + d, m, general)).toBeGreaterThanOrEqual(cuotaIntegra(b, m, general));
          expect(cuotaIntegra(b, m + d, general)).toBeLessThanOrEqual(cuotaIntegra(b, m, general));
        },
      ),
    );
  });
});

describe('tipoMedio', () => {
  it('con dos decimales', () => {
    expect(tipoMedio(2112.75, 20200)).toBe(10.46);
    expect(tipoMedio(100, 0)).toBe(0);
  });
});
