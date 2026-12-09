/**
 * Casos dorados: el motor debe dar EXACTAMENTE lo mismo que el simulador oficial de la Agencia Tributaria.
 * Los datos y la fecha de cada consulta están en retenciones-2026.json.
 */
import { describe, expect, it } from 'vitest';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import { calcularRetencion, type EntradaRetencion } from '@/motor/nomina/retencion';
import datos from './retenciones-2026.json';

type Caso = (typeof datos.casos)[number];

function entrada(c: Caso['entrada']): EntradaRetencion {
  const e = c as Partial<EntradaRetencion> &
    Pick<EntradaRetencion, 'añoNacimiento' | 'retribuciones' | 'cotizaciones'>;
  return {
    año: 2026,
    situacionFamiliar: 3,
    discapacidad: 'no',
    situacionLaboral: 'activo',
    contrato: 'general',
    movilidadGeografica: false,
    descendientes: [],
    ascendientes: [],
    ...e,
  } as EntradaRetencion;
}

describe(`Casos dorados · simulador de retenciones AEAT 2026 (${datos.casos.length} casos)`, () => {
  it('hay al menos 15 casos', () => expect(datos.casos.length).toBeGreaterThanOrEqual(15));
  for (const c of datos.casos) {
    it(`${c.id} (consultado el ${c.consultado})`, () => {
      const r = calcularRetencion(PARAMETROS_2026.retenciones, entrada(c.entrada));
      expect({
        tipo: r.tipo,
        importe: r.importe,
        base: Math.round(r.detalle.base * 100) / 100,
        minimoPersonalFamiliar: Math.round(r.detalle.minimoPersonalFamiliar * 100) / 100,
      }).toEqual(c.esperado);
    });
  }
});
