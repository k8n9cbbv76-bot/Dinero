import { describe, expect, it } from 'vitest';
import { TERRITORIOS } from '@/motor/comun/territorios';
import { aplicarEscala } from '@/motor/nomina/retencion';
import { esFuenteOficial } from '@/motor/parametros/fuentes';
import { MINIMOS_ESTATALES, TARIFAS_AUTONOMICAS_2026 } from '@/motor/parametros/autonomicas-2026';

const comunes = TERRITORIOS.filter((t) => t.regimen === 'comun' || t.regimen === 'ceuta-melilla');

describe('tarifas autonómicas 2026', () => {
  it('hay tarifa para cada comunidad de régimen común, Ceuta y Melilla (y no para los forales)', () => {
    expect(Object.keys(TARIFAS_AUTONOMICAS_2026).sort()).toEqual(comunes.map((t) => t.codigo).sort());
  });

  describe.each(Object.entries(TARIFAS_AUTONOMICAS_2026))('%s', (_codigo, tarifa) => {
    const escala = tarifa.escala.valor;
    it('la escala reproduce las cuotas íntegras acumuladas que publica la norma (al céntimo)', () => {
      for (const tramo of escala)
        expect(Math.abs(aplicarEscala(tramo.desde, escala) - tramo.cuota)).toBeLessThan(0.006);
    });
    it('los tramos empiezan en 0, son crecientes y los tipos suben y son razonables', () => {
      expect(escala[0]!.desde).toBe(0);
      for (let i = 1; i < escala.length; i++) {
        expect(escala[i]!.desde).toBeGreaterThan(escala[i - 1]!.desde);
        expect(escala[i]!.tipo).toBeGreaterThan(escala[i - 1]!.tipo);
      }
      for (const t of escala) {
        expect(t.tipo).toBeGreaterThan(5);
        expect(t.tipo).toBeLessThan(30);
      }
    });
    it('los mínimos no bajan de los estatales en más de un 10 % ni los superan en más de un 10 % (Ley 22/2009, art. 46)', () => {
      const m = tarifa.minimos.valor;
      const pares: [number, number][] = [
        [m.contribuyente, MINIMOS_ESTATALES.contribuyente],
        [m.incremento65, MINIMOS_ESTATALES.incremento65],
        [m.incremento75, MINIMOS_ESTATALES.incremento75],
        ...m.descendientes.map((x, i) => [x, MINIMOS_ESTATALES.descendientes[i]!] as [number, number]),
        [m.incrementoMenor3, MINIMOS_ESTATALES.incrementoMenor3],
        [m.ascendiente, MINIMOS_ESTATALES.ascendiente],
        [m.discapacidad33, MINIMOS_ESTATALES.discapacidad33],
        [m.discapacidad65, MINIMOS_ESTATALES.discapacidad65],
        [m.asistencia, MINIMOS_ESTATALES.asistencia],
        [m.discapacidadDescendiente33, MINIMOS_ESTATALES.discapacidadDescendiente33],
        [m.discapacidadAscendiente65, MINIMOS_ESTATALES.discapacidadAscendiente65],
        [m.asistenciaFamiliar, MINIMOS_ESTATALES.asistenciaFamiliar],
      ];
      for (const [aut, est] of pares) {
        expect(aut).toBeGreaterThanOrEqual(est * 0.9 - 0.01);
        expect(aut).toBeLessThanOrEqual(est * 1.1 + 0.01);
      }
    });
    it('cita una fuente oficial', () => {
      for (const x of [tarifa.escala, tarifa.minimos]) {
        expect(x.verificado).toBe(true);
        if (x.verificado) expect(esFuenteOficial(x.fuente.url)).toBe(true);
      }
    });
  });

  it('cifras clave contrastadas con el texto de la norma', () => {
    const t = TARIFAS_AUTONOMICAS_2026;
    expect(t.madrid.escala.valor[0]!.tipo).toBe(8.5);
    expect(t.madrid.minimos.valor.contribuyente).toBe(5956.65);
    expect(t['comunitat-valenciana'].escala.valor.at(-1)).toEqual({
      desde: 200000,
      tipo: 29.35,
      cuota: 47114,
    });
    expect(t.baleares.minimos.valor.descendientes).toEqual([2400, 2970, 4400, 4950]);
    expect(t['la-rioja'].minimos.valor.discapacidadDescendiente65).toBe(9900);
    expect(t['la-rioja'].minimos.valor.discapacidadAscendiente65).toBe(9000);
    expect(t.ceuta.escala.valor).toEqual(t['castilla-la-mancha'].escala.valor);
  });
});
