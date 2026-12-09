import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { centimos, euros, porcentaje, repartir, sumar } from '@/motor/comun/dinero';
import { formatearNumero, leerNumero } from '@/motor/comun/formato';
import { aNumeroDia, desdeNumeroDia, diferencia, sumarDias, sumarMeses } from '@/motor/comun/fechas';

const importe = fc.integer({ min: -1_000_000_000, max: 1_000_000_000 }).map(centimos);
const diaNumero = fc.integer({ min: -25_000, max: 60_000 }); // 1901–2134

describe('propiedades del dinero', () => {
  it('repartir siempre suma el total y las cuotas difieren como mucho en 1 céntimo', () => {
    fc.assert(
      fc.property(importe, fc.integer({ min: 1, max: 500 }), (c, n) => {
        const cuotas = repartir(c, n);
        expect(sumar(...cuotas)).toBe(c);
        expect(Math.max(...cuotas) - Math.min(...cuotas)).toBeLessThanOrEqual(1);
      }),
    );
  });
  it('el porcentaje es monótono', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1e9 }),
        fc.integer({ min: 0, max: 1e9 }),
        fc.double({ min: 0, max: 100, noNaN: true }),
        (a, b, t) => {
          const [x, y] = a <= b ? [a, b] : [b, a];
          expect(porcentaje(centimos(x), t)).toBeLessThanOrEqual(porcentaje(centimos(y), t));
        },
      ),
    );
  });
  it('euros redondea a lo sumo medio céntimo', () => {
    fc.assert(
      fc.property(fc.double({ min: -1e7, max: 1e7, noNaN: true }), (v) => {
        expect(Math.abs(euros(v) - v * 100)).toBeLessThanOrEqual(0.5 + 1e-6);
      }),
    );
  });
});

describe('propiedades del formato', () => {
  it('formatear y leer devuelve el mismo número', () => {
    fc.assert(
      fc.property(fc.integer({ min: -1e11, max: 1e11 }), (cent) => {
        expect(leerNumero(formatearNumero(cent / 100, 2))).toBeCloseTo(cent / 100, 2);
      }),
    );
  });
});

describe('propiedades de las fechas', () => {
  it('número de día ida y vuelta', () => {
    fc.assert(
      fc.property(diaNumero, (n) => {
        expect(aNumeroDia(desdeNumeroDia(n))).toBe(n);
      }),
    );
  });
  it('sumar días es reversible', () => {
    fc.assert(
      fc.property(diaNumero, fc.integer({ min: -5000, max: 5000 }), (n, d) => {
        const f = desdeNumeroDia(n);
        expect(sumarDias(sumarDias(f, d), -d)).toBe(f);
      }),
    );
  });
  it('la diferencia reconstruye la fecha final', () => {
    fc.assert(
      fc.property(diaNumero, fc.integer({ min: 0, max: 20_000 }), (n, d) => {
        const desde = desdeNumeroDia(n);
        const hasta = desdeNumeroDia(n + d);
        const { años, meses, dias } = diferencia(desde, hasta);
        expect(meses).toBeLessThan(12);
        expect(dias).toBeGreaterThanOrEqual(0);
        expect(dias).toBeLessThan(31);
        expect(sumarDias(sumarMeses(desde, años * 12 + meses), dias)).toBe(hasta);
      }),
    );
  });
});
