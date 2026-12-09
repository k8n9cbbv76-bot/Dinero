import { describe, expect, it } from 'vitest';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import {
  aplicarEscala,
  calcularRetencion,
  limiteExcluyente,
  redondear1,
  truncar,
  type EntradaRetencion,
} from '@/motor/nomina/retencion';

const par = PARAMETROS_2026.retenciones;
const escala = par.escala.valor;

const base: EntradaRetencion = {
  año: 2026,
  añoNacimiento: 1990,
  situacionFamiliar: 3,
  discapacidad: 'no',
  situacionLaboral: 'activo',
  contrato: 'general',
  movilidadGeografica: false,
  retribuciones: 28500,
  cotizaciones: 1700,
  descendientes: [],
  ascendientes: [],
};

describe('funciones auxiliares del algoritmo', () => {
  it('REDONDEAR1: 0,005 sube', () => {
    expect(redondear1(6294.875)).toBe(6294.88);
    expect(redondear1(1.005)).toBe(1.01);
    expect(redondear1(-1.005)).toBe(-1.01);
    expect(redondear1(2.344999)).toBe(2.34);
  });
  it('TRUNCAR al segundo decimal', () => {
    expect(truncar(17.85964523)).toBe(17.85);
    expect(truncar(15.96)).toBe(15.96);
    expect(truncar(0.0099)).toBe(0);
    expect(truncar(-1.239)).toBe(-1.23);
  });
  it('escala: ejemplo del algoritmo (base 24.000 → 5.365,50)', () => {
    expect(aplicarEscala(24000, escala)).toBeCloseTo(5365.5, 6);
    expect(aplicarEscala(0, escala)).toBe(0);
    expect(aplicarEscala(-5, escala)).toBe(0);
    expect(aplicarEscala(12450, escala)).toBeCloseTo(2365.5, 6);
    expect(aplicarEscala(300000, escala)).toBeCloseTo(125901.5, 6);
    expect(aplicarEscala(400000, escala)).toBeCloseTo(125901.5 + 47000, 6);
  });
  it('límites excluyentes de la tabla 1', () => {
    expect(limiteExcluyente(par, 1, 0)).toBeNull();
    expect(limiteExcluyente(par, 1, 1)).toBe(17644);
    expect(limiteExcluyente(par, 1, 5)).toBe(18694);
    expect(limiteExcluyente(par, 2, 0)).toBe(17197);
    expect(limiteExcluyente(par, 3, 2)).toBe(16867);
  });
});

describe('calcularRetencion', () => {
  it('ejemplo oficial de la guía AEAT 2026: 28.500 € con 1.700 € de cotizaciones → 15,96 % y 4.548,60 €', () => {
    const r = calcularRetencion(par, base);
    expect(r.detalle.base).toBe(24800);
    expect(r.detalle.minimoPersonalFamiliar).toBe(5550);
    expect(r.tipo).toBe(15.96);
    expect(r.importe).toBe(4548.6);
    expect(r.exento).toBe(false);
  });

  it('por debajo del límite excluyente no hay retención', () => {
    const r = calcularRetencion(par, { ...base, retribuciones: 15876, cotizaciones: 1000 });
    expect(r.exento).toBe(true);
    expect(r.tipo).toBe(0);
    expect(r.importe).toBe(0);
    expect(calcularRetencion(par, { ...base, retribuciones: 15876.01, cotizaciones: 1000 }).exento).toBe(
      false,
    );
  });

  it('aplica el límite del 43 % justo por encima del límite excluyente', () => {
    const r = calcularRetencion(par, { ...base, retribuciones: 16500, cotizaciones: 1072.5 });
    expect(r.detalle.reduccionTrabajo).toBe(6294.88);
    expect(r.detalle.limiteCuota).toBeCloseTo(268.32, 6);
    expect(r.detalle.cuota).toBeCloseTo(268.32, 6);
    expect(r.tipo).toBe(1.62);
    expect(r.importe).toBe(267.3);
  });

  it('reducción por rendimientos del trabajo en sus tres tramos', () => {
    const red = (rnt: number) =>
      calcularRetencion(par, { ...base, retribuciones: rnt + 1000, cotizaciones: 1000 }).detalle
        .reduccionTrabajo;
    expect(red(14852)).toBe(7302);
    expect(red(17673.52)).toBe(redondear1(7302 - 1.75 * (17673.52 - 14852)));
    expect(red(18000)).toBe(redondear1(2364.34 - 1.14 * (18000 - 17673.52)));
    expect(red(19747.5)).toBe(0);
  });

  it('contrato inferior a un año: tipo mínimo del 2 %', () => {
    const r = calcularRetencion(par, {
      ...base,
      retribuciones: 16000,
      cotizaciones: 1040,
      contrato: 'inferior-año',
    });
    expect(r.tipo).toBe(2);
    expect(r.detalle.tipoMinimoAplicado).toBe(true);
  });

  it('relación laboral especial: tipo mínimo del 15 % y 6 % en Ceuta y Melilla', () => {
    expect(
      calcularRetencion(par, { ...base, contrato: 'especial', retribuciones: 20000, cotizaciones: 1300 })
        .tipo,
    ).toBe(15);
    const ceme = calcularRetencion(par, {
      ...base,
      contrato: 'especial',
      retribuciones: 20000,
      cotizaciones: 1300,
      ceutaMelilla: true,
    });
    expect(ceme.tipo).toBe(6);
  });

  it('Ceuta y Melilla: la cuota se reduce al 40 %', () => {
    const normal = calcularRetencion(par, base);
    const ceme = calcularRetencion(par, { ...base, ceutaMelilla: true });
    expect(ceme.tipo).toBe(truncar(((normal.detalle.cuota * 0.4) / 28500) * 100));
  });

  it('mínimos por descendientes (orden por edad, menores de 3 años y cómputo por mitad)', () => {
    const r = calcularRetencion(par, {
      ...base,
      situacionFamiliar: 2,
      descendientes: [
        { añoNacimiento: 2025, porEntero: true, discapacidad: 'no' },
        { añoNacimiento: 2015, porEntero: false, discapacidad: 'no' },
        { añoNacimiento: 2018, porEntero: true, discapacidad: 'no' },
      ],
    });
    // 1.º (2015, mitad): 1.200 · 2.º (2018): 2.700 · 3.º (2025): 4.000 + 2.800 por menor de 3
    expect(r.detalle.minimoDescendientes).toBe(1200 + 2700 + 4000 + 2800);
    // Más de dos descendientes: reducción de 600 €
    expect(r.detalle.reducciones).toBe(600);
  });

  it('cuarto y siguientes descendientes: 4.500 €; adopción reciente cuenta como menor de 3', () => {
    const d = (año: number, extra: object = {}) => ({
      añoNacimiento: año,
      porEntero: true,
      discapacidad: 'no' as const,
      ...extra,
    });
    const r = calcularRetencion(par, {
      ...base,
      descendientes: [d(2005), d(2008), d(2010), d(2012), d(2015, { añoAdopcion: 2025 })],
    });
    expect(r.detalle.minimoDescendientes).toBe(2400 + 2700 + 4000 + 4500 + 4500 + 2800);
    // Adopción anterior al año de nacimiento: no computa como menor de 3
    const r2 = calcularRetencion(par, { ...base, descendientes: [d(2015, { añoAdopcion: 2010 })] });
    expect(r2.detalle.minimoDescendientes).toBe(2400);
  });

  it('mínimos por edad del contribuyente y por ascendientes', () => {
    expect(calcularRetencion(par, { ...base, añoNacimiento: 1961 }).detalle.minimoContribuyente).toBe(
      5550 + 1150,
    );
    expect(calcularRetencion(par, { ...base, añoNacimiento: 1951 }).detalle.minimoContribuyente).toBe(
      5550 + 1150 + 1400,
    );
    const r = calcularRetencion(par, {
      ...base,
      ascendientes: [
        { añoNacimiento: 1950, convivencia: 2, discapacidad: 'no' },
        { añoNacimiento: 1960, convivencia: 1, discapacidad: 'no' },
        { añoNacimiento: 1970, convivencia: 1, discapacidad: 'no' },
        { añoNacimiento: 1975, convivencia: 1, discapacidad: 'de33a65' },
      ],
    });
    // 1950 (76 años, 2 convivientes): (1.150 + 1.400) / 2 · 1960 (66): 1.150 · 1970 (56): nada · 1975 con discapacidad: 1.150
    expect(r.detalle.minimoAscendientes).toBe(575 + 700 + 1150 + 1150);
    expect(r.detalle.minimoDiscapacidad).toBe(3000);
  });

  it('discapacidad del contribuyente: mínimo, gastos de asistencia e incremento de gastos', () => {
    const d33 = calcularRetencion(par, { ...base, discapacidad: 'de33a65' });
    expect(d33.detalle.minimoDiscapacidad).toBe(3000);
    expect(d33.detalle.otrosGastos).toBe(2000 + 3500);
    const d33mov = calcularRetencion(par, { ...base, discapacidad: 'de33a65', movilidadReducida: true });
    expect(d33mov.detalle.minimoDiscapacidad).toBe(6000);
    expect(d33mov.detalle.otrosGastos).toBe(2000 + 7750);
    const d65 = calcularRetencion(par, { ...base, discapacidad: 'desde65', situacionLaboral: 'pensionista' });
    expect(d65.detalle.minimoDiscapacidad).toBe(12000);
    expect(d65.detalle.otrosGastos).toBe(2000);
    expect(d65.detalle.reducciones).toBe(600);
  });

  it('descendientes y ascendientes con discapacidad', () => {
    const r = calcularRetencion(par, {
      ...base,
      descendientes: [{ añoNacimiento: 2000, porEntero: false, discapacidad: 'desde65' }],
      ascendientes: [
        { añoNacimiento: 1950, convivencia: 3, discapacidad: 'de33a65', movilidadReducida: true },
      ],
    });
    // Descendiente (mitad): 9.000/2 + asistencia 3.000/2 · Ascendiente (/3): 3.000/3 + asistencia 3.000/3
    expect(r.detalle.minimoDiscapacidad).toBe(4500 + 1500 + 1000 + 1000);
  });

  it('movilidad geográfica incrementa los gastos; desempleado reduce la base', () => {
    expect(calcularRetencion(par, { ...base, movilidadGeografica: true }).detalle.otrosGastos).toBe(4000);
    expect(calcularRetencion(par, { ...base, situacionLaboral: 'desempleado' }).detalle.reducciones).toBe(
      1200,
    );
  });

  it('otros gastos no pueden superar el rendimiento neto', () => {
    const r = calcularRetencion(par, {
      ...base,
      retribuciones: 1000,
      cotizaciones: 900,
      situacionFamiliar: 3,
    });
    expect(r.detalle.otrosGastos).toBe(100);
    const r2 = calcularRetencion(par, { ...base, retribuciones: 1000, cotizaciones: 1200 });
    expect(r2.detalle.otrosGastos).toBe(0);
  });

  it('pensión compensatoria y anualidades por alimentos', () => {
    const pc = calcularRetencion(par, {
      ...base,
      retribuciones: 40000,
      cotizaciones: 2600,
      pensionCompensatoria: 3000,
    });
    expect(pc.detalle.reducciones).toBe(3000);
    const an = calcularRetencion(par, {
      ...base,
      retribuciones: 40000,
      cotizaciones: 2600,
      anualidadesAlimentos: 6000,
    });
    // Base 35.400 → escala(29.400) + escala(6.000) − escala(5.550 + 1.980)
    const esperado = aplicarEscala(29400, escala) + aplicarEscala(6000, escala) - aplicarEscala(7530, escala);
    expect(an.detalle.cuota).toBeCloseTo(esperado, 6);
  });

  it('minoración por préstamo de vivienda (2 % si retribuciones < 33.007,20)', () => {
    const r = calcularRetencion(par, { ...base, prestamoVivienda: true });
    expect(r.detalle.minoracionVivienda).toBe(570);
    expect(
      calcularRetencion(par, { ...base, retribuciones: 40000, prestamoVivienda: true }).detalle
        .minoracionVivienda,
    ).toBe(0);
    // La minoración no puede dejar la cuota en negativo
    const bajo = calcularRetencion(par, {
      ...base,
      retribuciones: 17000,
      cotizaciones: 1100,
      prestamoVivienda: true,
    });
    expect(bajo.tipo).toBeGreaterThanOrEqual(0);
  });

  it('situación 1 sin descendientes, retribuciones nulas o cotizaciones negativas: error', () => {
    expect(() => calcularRetencion(par, { ...base, situacionFamiliar: 1 })).toThrow(RangeError);
    expect(() => calcularRetencion(par, { ...base, retribuciones: 0 })).toThrow(RangeError);
    expect(() => calcularRetencion(par, { ...base, cotizaciones: -1 })).toThrow(RangeError);
    expect(() =>
      calcularRetencion(par, {
        ...base,
        ascendientes: [{ añoNacimiento: 1940, convivencia: 0, discapacidad: 'no' }],
      }),
    ).toThrow(RangeError);
  });

  it('rentas altas: sin límite del 43 % y tipo marginal máximo', () => {
    const r = calcularRetencion(par, { ...base, retribuciones: 1_000_000, cotizaciones: 5000 });
    expect(r.detalle.limiteCuota).toBeNull();
    expect(r.tipo).toBeGreaterThan(44);
    expect(r.tipo).toBeLessThan(47);
  });
});
