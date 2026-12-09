import { describe, expect, it } from 'vitest';
import { buscar, normalizar, puntuar } from '@/lib/busqueda';

const e = (titulo: string, claves: string[] = [], disponible = true, resumen = '') => ({
  titulo,
  resumen,
  claves,
  disponible,
});
const entradas = [
  e('Sueldo bruto a neto', ['nomina', 'irpf']),
  e('Retención de IRPF en nómina', ['irpf']),
  e('Calculadora de hipoteca', ['euribor'], false),
  e('Finiquito', [], true, 'Vacaciones y pagas extra'),
];

describe('buscador', () => {
  it('normaliza tildes y signos', () => {
    expect(normalizar('  Retención  IRPF/Nómina! ')).toBe('retencion irpf nomina');
    expect(normalizar('Año')).toBe('ano');
  });
  it('encuentra por título, claves y resumen', () => {
    expect(buscar(entradas, 'sueldo').map((x) => x.titulo)).toEqual(['Sueldo bruto a neto']);
    expect(buscar(entradas, 'irpf').map((x) => x.titulo)).toEqual([
      'Retención de IRPF en nómina',
      'Sueldo bruto a neto',
    ]);
    expect(buscar(entradas, 'nómina').length).toBe(2);
    expect(buscar(entradas, 'euri').map((x) => x.titulo)).toEqual(['Calculadora de hipoteca']);
    expect(buscar(entradas, 'vacaciones').map((x) => x.titulo)).toEqual(['Finiquito']);
  });
  it('exige todas las palabras', () => {
    expect(buscar(entradas, 'sueldo hipoteca')).toEqual([]);
    expect(buscar(entradas, '   ')).toEqual([]);
    expect(puntuar(entradas[0]!, '')).toBe(0);
  });
  it('prioriza disponibles y respeta el máximo', () => {
    expect(puntuar(entradas[2]!, 'hipoteca')).toBeLessThan(
      puntuar({ ...entradas[2]!, disponible: true }, 'hipoteca'),
    );
    expect(buscar(entradas, 'irpf', 1).length).toBe(1);
  });
});
