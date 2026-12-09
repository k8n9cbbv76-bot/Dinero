import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { PARAMETROS_2026 as P } from '@/motor/parametros/2026';
import { estimarRenta, estimarRentaMejorModalidad, type EntradaRenta } from '@/motor/irpf/renta';
import { calcularMinimo } from '@/motor/irpf/minimos';
import { MINIMOS_ESTATALES } from '@/motor/parametros/autonomicas-2026';
import { calcularRetencion } from '@/motor/nomina/retencion';
import { CODIGOS_TERRITORIO, esForal } from '@/motor/comun/territorios';

const base: EntradaRenta = {
  año: 2026,
  territorio: 'madrid',
  modalidad: 'individual',
  rendimientosTrabajo: 30000,
  cotizaciones: 1950,
  retenciones: 4500,
  añoNacimiento: 1990,
  discapacidad: 'no',
  movilidadGeografica: false,
  descendientes: [],
  ascendientes: [],
};

describe('estimarRenta · casos calculados a mano', () => {
  it('Madrid, 30.000 € brutos, sin familia', () => {
    // Rendimiento neto 28.050; otros gastos 2.000; sin reducción del art. 20 (> 19.747,5) → base 26.050.
    // Estatal: escala(26.050) = 2.112,75 + 5.850 × 15 % = 2.990,25; escala(5.550) = 527,25 → 2.463,00.
    // Madrid: escala(26.050) = 1.739,53 + 7.045,37 × 12,8 % = 2.641,34; escala(5.956,65) = 506,32 → 2.135,02.
    const r = estimarRenta(P, base);
    expect(r.baseLiquidable).toBe(2605000);
    expect(r.reduccionTrabajo).toBe(0);
    expect(r.cuotaEstatal).toBe(246300);
    expect(r.cuotaAutonomica).toBe(213502);
    expect(r.cuotaIntegra).toBe(459802);
    expect(r.deduccionTrabajo).toBe(0);
    expect(r.cuotaResultante).toBe(459802);
    expect(r.resultado).toBe(9802); // 98,02 € a pagar
    expect(r.obligadoDeclarar).toBe(true);
    expect(r.tipoMedioEstatal).toBe(9.45);
  });

  it('Castilla-La Mancha, 18.000 €: reducción del art. 20 y deducción por rendimientos del trabajo (DA 61.ª)', () => {
    // Rendimiento neto 16.857; reducción 7.302 − 1,75 × 2.005 = 3.793,25; base 11.063,75.
    // Cuota estatal = autonómica = 1.051,06 − 527,25 = 523,81 (CLM aplica la escala estatal y el mínimo estatal).
    // DA 61.ª: 590,89 − 0,2 × (18.000 − 17.094) = 409,69.
    const r = estimarRenta(P, {
      ...base,
      territorio: 'castilla-la-mancha',
      rendimientosTrabajo: 18000,
      cotizaciones: 1143,
      retenciones: 0,
    });
    expect(r.reduccionTrabajo).toBe(379325);
    expect(r.baseLiquidable).toBe(1106375);
    expect(r.cuotaEstatal).toBe(52381);
    expect(r.cuotaAutonomica).toBe(52381);
    expect(r.deduccionTrabajo).toBe(40969);
    expect(r.cuotaResultante).toBe(104762 - 40969);
    expect(r.obligadoDeclarar).toBe(false);
  });

  it('la deducción por rendimientos del trabajo se limita a la cuota íntegra', () => {
    const r = estimarRenta(P, {
      ...base,
      territorio: 'murcia',
      rendimientosTrabajo: 16000,
      cotizaciones: 1016,
      retenciones: 0,
    });
    expect(r.deduccionTrabajo).toBe(r.cuotaIntegra);
    expect(r.cuotaResultante).toBe(0);
  });

  it('deducción por rendimientos del trabajo: máxima hasta 17.094 € y nula desde 20.048,45 €', () => {
    const conRend = (x: number) =>
      estimarRenta(P, {
        ...base,
        territorio: 'cataluna',
        rendimientosTrabajo: x,
        cotizaciones: 0,
        retenciones: 0,
      });
    // Con cotizaciones 0 la cuota es suficiente para ver el importe máximo.
    expect(conRend(17094).deduccionTrabajo).toBe(59089);
    expect(conRend(20048.45).deduccionTrabajo).toBe(0);
    expect(conRend(25000).deduccionTrabajo).toBe(0);
  });

  it('Ceuta y Melilla: deducción del 60 % de la cuota íntegra', () => {
    const r = estimarRenta(P, { ...base, territorio: 'ceuta' });
    // Escala del art. 65 = estatal → autonómica igual que la estatal: 2.463,00 × 2 = 4.926,00; 60 % = 2.955,60.
    expect(r.cuotaIntegra).toBe(492600);
    expect(r.deduccionCeutaMelilla).toBe(295560);
    expect(r.cuotaResultante).toBe(197040);
  });

  it('tributación conjunta: reduce la base en 3.400 € (matrimonio) o 2.150 € (monoparental)', () => {
    const ind = estimarRenta(P, base);
    const mat = estimarRenta(P, { ...base, modalidad: 'conjunta-matrimonio' });
    const mono = estimarRenta(P, { ...base, modalidad: 'conjunta-monoparental' });
    expect(ind.baseLiquidable - mat.baseLiquidable).toBe(340000);
    expect(ind.baseLiquidable - mono.baseLiquidable).toBe(215000);
    const m = estimarRentaMejorModalidad(P, base, 'conjunta-matrimonio');
    expect(m.mejor.modalidad).toBe('conjunta-matrimonio');
    expect(estimarRentaMejorModalidad(P, base, null).conjunta).toBeNull();
  });

  it('pensión compensatoria reduce la base; anualidades a hijos aplican la escala por separado (arts. 64 y 75)', () => {
    const r = estimarRenta(P, { ...base, pensionCompensatoria: 3000 });
    expect(r.baseLiquidable).toBe(2305000);
    const a = estimarRenta(P, { ...base, anualidadesAlimentos: 6000 });
    // Estatal: escala(20.050) + escala(6.000) − escala(5.550 + 1.980) = 2.094,75 + 570 − 715,35 = 1.949,40.
    expect(a.cuotaEstatal).toBe(194940);
    expect(a.cuotaEstatal).toBeLessThan(estimarRenta(P, base).cuotaEstatal);
    // Anualidades iguales o superiores a la base: régimen general.
    const b = estimarRenta(P, { ...base, anualidadesAlimentos: 1e6 });
    expect(b.cuotaEstatal).toBe(estimarRenta(P, base).cuotaEstatal);
  });

  it('otros gastos por movilidad geográfica y discapacidad', () => {
    expect(estimarRenta(P, { ...base, movilidadGeografica: true }).otrosGastos).toBe(400000);
    expect(estimarRenta(P, { ...base, discapacidad: 'de33a65' }).otrosGastos).toBe(550000);
    expect(estimarRenta(P, { ...base, discapacidad: 'de33a65', movilidadReducida: true }).otrosGastos).toBe(
      975000,
    );
    expect(estimarRenta(P, { ...base, discapacidad: 'desde65' }).otrosGastos).toBe(975000);
    // Los otros gastos no pueden superar el rendimiento neto.
    const bajo = estimarRenta(P, { ...base, rendimientosTrabajo: 1000, cotizaciones: 65, retenciones: 0 });
    expect(bajo.otrosGastos).toBe(93500);
    expect(bajo.baseLiquidable).toBe(0);
    expect(bajo.cuotaIntegra).toBe(0);
  });

  it('obligación de declarar con uno o varios pagadores (art. 96)', () => {
    const e = { ...base, rendimientosTrabajo: 20000 };
    expect(estimarRenta(P, e).obligadoDeclarar).toBe(false);
    expect(estimarRenta(P, { ...e, pagadores: 2 }).obligadoDeclarar).toBe(true);
  });

  it('rechaza datos absurdos y territorios forales', () => {
    expect(() => estimarRenta(P, { ...base, rendimientosTrabajo: 0 })).toThrow(RangeError);
    expect(() => estimarRenta(P, { ...base, rendimientosTrabajo: -5 })).toThrow(RangeError);
    expect(() => estimarRenta(P, { ...base, cotizaciones: -1 })).toThrow(RangeError);
    expect(() => estimarRenta(P, { ...base, retenciones: -1 })).toThrow(RangeError);
    expect(() => estimarRenta(P, { ...base, territorio: 'navarra' })).toThrow(RangeError);
    expect(() => estimarRenta(P, { ...base, territorio: 'pais-vasco' })).toThrow(RangeError);
  });
});

describe('mínimo personal y familiar', () => {
  it('suma contribuyente, descendientes, ascendientes y discapacidad', () => {
    const m = calcularMinimo(MINIMOS_ESTATALES, {
      año: 2026,
      añoNacimiento: 1950, // 76 años
      discapacidad: 'de33a65',
      movilidadReducida: true,
      descendientes: [
        { añoNacimiento: 2010, porEntero: true, discapacidad: 'no' },
        { añoNacimiento: 2025, porEntero: false, discapacidad: 'desde65' },
        { añoNacimiento: 2015, porEntero: true, discapacidad: 'de33a65' },
        { añoNacimiento: 2012, porEntero: true, discapacidad: 'no' },
        { añoNacimiento: 2000, añoAdopcion: 2024, porEntero: true, discapacidad: 'no' },
      ],
      ascendientes: [
        { añoNacimiento: 1940, convivencia: 2, discapacidad: 'no' },
        { añoNacimiento: 1970, convivencia: 1, discapacidad: 'no' }, // 56 años sin discapacidad: no computa
        { añoNacimiento: 1965, convivencia: 1, discapacidad: 'de33a65', movilidadReducida: true },
      ],
    });
    expect(m.contribuyente).toBe(5550 + 1150 + 1400);
    // Orden: 2000 (adoptado en 2024 → +2.800), 2010, 2012, 2015, 2025 (mitad, +2.800 × 0,5).
    expect(m.descendientes).toBe(2400 + 2800 + 2700 + 4000 + 4500 + 4500 * 0.5 + 2800 * 0.5);
    expect(m.ascendientes).toBe((1150 + 1400) / 2 + 1150);
    expect(m.discapacidad).toBe(3000 + 3000 + 9000 * 0.5 + 3000 * 0.5 + 3000 + 3000 + 3000);
    expect(m.total).toBe(m.contribuyente + m.descendientes + m.ascendientes + m.discapacidad);
  });
  it('rechaza una convivencia inválida', () => {
    expect(() =>
      calcularMinimo(MINIMOS_ESTATALES, {
        año: 2026,
        añoNacimiento: 1990,
        discapacidad: 'no',
        descendientes: [],
        ascendientes: [{ añoNacimiento: 1940, convivencia: 0, discapacidad: 'no' }],
      }),
    ).toThrow(RangeError);
  });
  it('coincide con el mínimo del algoritmo de retenciones con importes estatales', () => {
    const datos = {
      año: 2026,
      añoNacimiento: 1958,
      discapacidad: 'desde65' as const,
      descendientes: [
        { añoNacimiento: 2024, porEntero: true, discapacidad: 'no' as const },
        { añoNacimiento: 2016, porEntero: false, discapacidad: 'de33a65' as const },
      ],
      ascendientes: [{ añoNacimiento: 1948, convivencia: 2, discapacidad: 'desde65' as const }],
    };
    const ret = calcularRetencion(P.retenciones, {
      ...datos,
      situacionFamiliar: 3,
      situacionLaboral: 'activo',
      contrato: 'general',
      movilidadGeografica: false,
      retribuciones: 40000,
      cotizaciones: 2500,
    });
    expect(calcularMinimo(MINIMOS_ESTATALES, datos).total).toBeCloseTo(ret.detalle.minimoPersonalFamiliar, 2);
  });
});

describe('propiedades', () => {
  const comunes = CODIGOS_TERRITORIO.filter((c) => !esForal(c));
  const entrada = fc.record({
    territorio: fc.constantFrom(...comunes),
    bruto: fc.integer({ min: 1000, max: 400000 }),
    hijos: fc.integer({ min: 0, max: 4 }),
  });

  it('a más sueldo, nunca menos cuota íntegra; el resultado cuadra con cuota − retenciones', () => {
    fc.assert(
      fc.property(entrada, fc.integer({ min: 1, max: 5000 }), ({ territorio, bruto, hijos }, extra) => {
        const e = (x: number): EntradaRenta => ({
          ...base,
          territorio,
          rendimientosTrabajo: x,
          cotizaciones: Math.min(x, 61214.4) * 0.065,
          retenciones: x * 0.1,
          descendientes: Array.from({ length: hijos }, (_, i) => ({
            añoNacimiento: 2010 + i,
            porEntero: true,
            discapacidad: 'no' as const,
          })),
        });
        const a = estimarRenta(P, e(bruto));
        const b = estimarRenta(P, e(bruto + extra));
        expect(b.cuotaIntegra).toBeGreaterThanOrEqual(a.cuotaIntegra);
        expect(a.resultado).toBe(a.cuotaResultante - a.retenciones);
        expect(a.cuotaResultante).toBeGreaterThanOrEqual(0);
        expect(a.cuotaResultante).toBeLessThanOrEqual(a.cuotaIntegra);
      }),
      { numRuns: 300 },
    );
  });

  it('la tributación conjunta nunca da más cuota que la individual con un solo perceptor', () => {
    fc.assert(
      fc.property(entrada, ({ territorio, bruto }) => {
        const e = { ...base, territorio, rendimientosTrabajo: bruto, cotizaciones: bruto * 0.065 };
        const ind = estimarRenta(P, e);
        const conj = estimarRenta(P, { ...e, modalidad: 'conjunta-matrimonio' });
        expect(conj.cuotaResultante).toBeLessThanOrEqual(ind.cuotaResultante);
      }),
      { numRuns: 200 },
    );
  });

  it('en Castilla-La Mancha (escala y mínimos estatales) la cuota íntegra ≈ la cuota del algoritmo de retenciones', () => {
    // La escala de retención es la suma de la estatal y la del art. 65 (igual a la de CLM), así que sin reducciones
    // específicas de la retención ambas cuotas deben coincidir (salvo redondeos).
    fc.assert(
      fc.property(fc.integer({ min: 22000, max: 300000 }), (bruto) => {
        const cot = Math.min(bruto, 61214.4) * 0.065;
        const r = estimarRenta(P, {
          ...base,
          territorio: 'castilla-la-mancha',
          rendimientosTrabajo: bruto,
          cotizaciones: cot,
        });
        const ret = calcularRetencion(P.retenciones, {
          año: 2026,
          añoNacimiento: 1990,
          situacionFamiliar: 3,
          discapacidad: 'no',
          situacionLaboral: 'activo',
          contrato: 'general',
          movilidadGeografica: false,
          retribuciones: bruto,
          cotizaciones: cot,
          descendientes: [],
          ascendientes: [],
        });
        expect(Math.abs(r.cuotaIntegra / 100 - ret.detalle.cuotaAntesLimite)).toBeLessThan(0.02);
      }),
      { numRuns: 200 },
    );
  });
});
