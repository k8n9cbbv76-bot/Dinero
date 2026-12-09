import { describe, expect, it } from 'vitest';
import { ESQUEMA_NOMINA, entradaNomina, type EstadoNomina } from '@/lib/formulario-nomina';
import { estadoPorDefecto, leerEstado } from '@/lib/estado-url';
import { CODIGOS_TERRITORIO, esForal, territorio, TERRITORIOS } from '@/motor/comun/territorios';

const base = estadoPorDefecto(ESQUEMA_NOMINA);
const ok = (s: EstadoNomina) => {
  const t = entradaNomina(s);
  if (!t.ok) throw new Error(t.motivo);
  return t.entrada;
};

describe('territorios', () => {
  it('incluye las 17 comunidades y Ceuta y Melilla, sin repetir', () => {
    expect(TERRITORIOS).toHaveLength(19);
    expect(new Set(CODIGOS_TERRITORIO).size).toBe(19);
  });
  it('distingue los regímenes forales', () => {
    expect(esForal('pais-vasco')).toBe(true);
    expect(esForal('navarra')).toBe(true);
    expect(esForal('madrid')).toBe(false);
    expect(territorio('ceuta').regimen).toBe('ceuta-melilla');
  });
});

describe('entradaNomina', () => {
  it('traduce los valores por defecto', () => {
    const e = ok(base);
    expect(e).toMatchObject({
      año: 2026,
      brutoAnual: 3_000_000,
      pagas: 14,
      prorrateadas: false,
      contrato: 'indefinido',
      grupo: 7,
      añoNacimiento: 1991,
      situacionFamiliar: 3,
      discapacidad: 'no',
      movilidadReducida: false,
      ceutaMelilla: false,
    });
    expect(e.descendientes).toEqual([]);
  });
  it('convierte el bruto a céntimos sin errores de coma flotante', () => {
    expect(ok({ ...base, bruto: 25432.1 }).brutoAnual).toBe(2_543_210);
  });
  it('solo prorratea con 14 pagas', () => {
    expect(ok({ ...base, pagas: '12', prorrateo: true }).prorrateadas).toBe(false);
    expect(ok({ ...base, pagas: '14', prorrateo: true }).prorrateadas).toBe(true);
  });
  it('mapea los grupos de cotización', () => {
    expect(ok({ ...base, grupo: '1' }).grupo).toBe(1);
    expect(ok({ ...base, grupo: '3' }).grupo).toBe(3);
  });
  it('reparte los hijos a medias solo si conviven con el otro progenitor y no es monoparental', () => {
    expect(ok({ ...base, hijos: [2020], hijosMitad: true }).descendientes[0]!.porEntero).toBe(false);
    expect(ok({ ...base, hijos: [2020], hijosMitad: false }).descendientes[0]!.porEntero).toBe(true);
    expect(ok({ ...base, familia: '1', hijos: [2020], hijosMitad: true }).descendientes[0]!.porEntero).toBe(
      true,
    );
  });
  it('excluye a los hijos de 25 años o más (art. 58.1 LIRPF)', () => {
    const t = entradaNomina({ ...base, hijos: [2001, 2002, 2020] });
    expect(t.ok && t.entrada.descendientes.map((d) => d.añoNacimiento)).toEqual([2002, 2020]);
    expect(t.ok && t.hijosExcluidos).toBe(1);
    expect(entradaNomina({ ...base, familia: '1', hijos: [1990] })).toEqual({
      ok: false,
      motivo: 'monoparental-sin-hijos',
    });
  });
  it('traslada ascendientes con su convivencia', () => {
    expect(ok({ ...base, mayores: [1945], mayoresConviven: 2 }).ascendientes).toEqual([
      { añoNacimiento: 1945, convivencia: 2, discapacidad: 'no' },
    ]);
  });
  it('la movilidad reducida solo cuenta con discapacidad', () => {
    expect(ok({ ...base, ayuda: true }).movilidadReducida).toBe(false);
    expect(ok({ ...base, ayuda: true, discapacidad: 'desde65' }).movilidadReducida).toBe(true);
  });
  it('Ceuta y Melilla activan su bonificación', () => {
    expect(ok({ ...base, ccaa: 'melilla' }).ceutaMelilla).toBe(true);
  });
  it('no calcula regímenes forales, bruto cero ni monoparental sin hijos', () => {
    expect(entradaNomina({ ...base, ccaa: 'pais-vasco' })).toEqual({ ok: false, motivo: 'foral' });
    expect(entradaNomina({ ...base, ccaa: 'navarra' })).toEqual({ ok: false, motivo: 'foral' });
    expect(entradaNomina({ ...base, bruto: 0 })).toEqual({ ok: false, motivo: 'bruto-cero' });
    expect(entradaNomina({ ...base, familia: '1' })).toEqual({ ok: false, motivo: 'monoparental-sin-hijos' });
  });
  it('una URL manipulada no rompe nada', () => {
    const s = leerEstado(ESQUEMA_NOMINA, 'bruto=-5&ccaa=marte&hijos=abc&edad=300&familia=9');
    expect(s).toEqual(base);
  });
});
