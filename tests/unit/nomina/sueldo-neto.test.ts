import { describe, expect, it } from 'vitest';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import { calcularSueldoNeto, type EntradaSueldoNeto } from '@/motor/nomina/sueldo-neto';
import { euros, sumar } from '@/motor/comun/dinero';

const base: EntradaSueldoNeto = {
  año: 2026,
  brutoAnual: euros(30000),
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

describe('calcularSueldoNeto', () => {
  it('30.000 € en 14 pagas: SS 1.950 €, IRPF al tipo calculado y extras sin Seguridad Social', () => {
    const r = calcularSueldoNeto(PARAMETROS_2026, base);
    expect(r.seguridadSocialAnual).toBe(195000);
    // Retención: base = 30.000 − 1.950 − 2.000 = 26.050 → cuota1 = 4.225,50 + 5.850 × 0,30 = 5.980,50
    // cuota = 5.980,50 − 1.054,50 = 4.926 → 16,42 %
    expect(r.retencion.tipo).toBe(16.42);
    expect(r.pagas).toHaveLength(14);
    const extra = r.pagas[6]!;
    expect(extra.tipo).toBe('extra');
    expect(extra.seguridadSocial).toBe(0);
    // Paga: 30.000 / 14 = 2.142,857… → 2.142,86 (las primeras pagas reciben el céntimo sobrante)
    expect(r.pagas[13]!.bruto).toBe(214285);
    expect(r.netoMensual).toBe(214285 - 16250 - Math.round(214285 * 0.1642));
    expect(r.netoPagaExtra).toBe(r.pagas[6]!.bruto - Math.round(r.pagas[6]!.bruto * 0.1642));
    expect(sumar(...r.pagas.map((p) => p.bruto))).toBe(3000000);
    expect(r.netoAnual).toBe(3000000 - r.seguridadSocialAnual - r.irpfAnual);
    expect(r.netoMedioMensual).toBe(Math.round(r.netoAnual / 12));
  });

  it('12 pagas o 14 prorrateadas dan el mismo resultado', () => {
    const doce = calcularSueldoNeto(PARAMETROS_2026, { ...base, pagas: 12 });
    const prorr = calcularSueldoNeto(PARAMETROS_2026, { ...base, prorrateadas: true });
    expect(doce.pagas).toHaveLength(12);
    expect(doce.netoPagaExtra).toBeNull();
    expect(prorr.netoAnual).toBe(doce.netoAnual);
    expect(doce.netoMensual).toBe(250000 - 16250 - Math.round(250000 * 0.1642));
  });

  it('el neto anual apenas cambia entre 12 y 14 pagas (solo por redondeos)', () => {
    const doce = calcularSueldoNeto(PARAMETROS_2026, { ...base, pagas: 12 });
    const catorce = calcularSueldoNeto(PARAMETROS_2026, base);
    expect(Math.abs(doce.netoAnual - catorce.netoAnual)).toBeLessThanOrEqual(14);
  });

  it('temporal de menos de un año: desempleo temporal y tipo mínimo del 2 %', () => {
    const r = calcularSueldoNeto(PARAMETROS_2026, {
      ...base,
      brutoAnual: euros(16000),
      contrato: 'temporal-corto',
    });
    expect(r.cotizaciones.trabajador.desempleo.tipo).toBe(1.6);
    expect(r.retencion.tipo).toBe(2);
  });

  it('pasa los datos opcionales al cálculo de la retención', () => {
    const r = calcularSueldoNeto(PARAMETROS_2026, {
      ...base,
      movilidadReducida: true,
      discapacidad: 'de33a65',
      ceutaMelilla: true,
      pensionCompensatoria: 1000,
      anualidadesAlimentos: 1000,
      prestamoVivienda: true,
    });
    expect(r.retencion.detalle.minimoDiscapacidad).toBe(6000);
    expect(r.retencion.detalle.reducciones).toBe(1000);
  });

  it('avisos', () => {
    expect(calcularSueldoNeto(PARAMETROS_2026, base).avisos).toEqual([]);
    expect(calcularSueldoNeto(PARAMETROS_2026, { ...base, brutoAnual: euros(12000) }).avisos).toEqual([
      'por-debajo-smi',
      'base-minima',
      'sin-retencion',
    ]);
    expect(calcularSueldoNeto(PARAMETROS_2026, { ...base, brutoAnual: euros(90000) }).avisos).toEqual([
      'base-maxima',
      'solidaridad',
    ]);
    expect(
      calcularSueldoNeto(PARAMETROS_2026, { ...base, brutoAnual: euros(16000), contrato: 'temporal-corto' })
        .avisos,
    ).toContain('tipo-minimo');
  });

  it('rechaza un bruto nulo', () => {
    expect(() => calcularSueldoNeto(PARAMETROS_2026, { ...base, brutoAnual: euros(0) })).toThrow(RangeError);
  });
});
