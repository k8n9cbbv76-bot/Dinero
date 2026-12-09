/**
 * Sueldo neto a bruto (cálculo inverso de `calcularSueldoNeto`).
 *
 * No existe una fórmula cerrada: la retención depende del propio bruto (escala progresiva, reducción por
 * rendimientos del trabajo, límites…). Se busca por bisección, céntimo a céntimo, el MENOR bruto anual cuyo neto
 * alcanza el objetivo.
 *
 * Detalle importante: el neto NO es siempre creciente con el bruto. El tipo de retención se TRUNCA a dos decimales y,
 * cuando salta una centésima (p. ej. de 16,41 % a 16,42 %), el neto puede bajar unos euros aunque el bruto suba unos
 * céntimos. Por eso, tras una primera bisección, se revisan las «zonas» de tipo constante inmediatamente inferiores
 * por si alguna alcanza el objetivo con menos bruto. Dentro de una zona el neto crece con el bruto salvo por el
 * redondeo mensual de la Seguridad Social (unos céntimos), que se resuelve con una revisión fina final.
 */
import { centimos, type Centimos } from '../comun/dinero';
import type { Parametros2026 } from '../parametros/2026';
import { calcularSueldoNeto, type EntradaSueldoNeto, type ResultadoSueldoNeto } from './sueldo-neto';

export type ObjetivoNeto = 'mensual' | 'anual';

export interface EntradaSueldoBruto extends Omit<EntradaSueldoNeto, 'brutoAnual'> {
  /** Neto deseado: una mensualidad ordinaria o el total del año. */
  neto: Centimos;
  objetivo: ObjetivoNeto;
}

export interface ResultadoSueldoBruto {
  /** Bruto anual mínimo necesario. */
  brutoAnual: Centimos;
  /** Cálculo completo con ese bruto (su neto puede superar el objetivo en unos céntimos). */
  detalle: ResultadoSueldoNeto;
}

/** Bruto anual máximo que se busca (10 millones de euros). */
export const BRUTO_MAXIMO: Centimos = centimos(1_000_000_000);

/** Céntimos que se revisan uno a uno por debajo del resultado de la bisección. */
const VENTANA_FINA = 200;

export function calcularSueldoBruto(par: Parametros2026, e: EntradaSueldoBruto): ResultadoSueldoBruto {
  if (!(e.neto > 0)) throw new RangeError('El neto deseado debe ser mayor que cero');
  const { neto, objetivo, ...resto } = e;
  const calcular = (bruto: Centimos) => calcularSueldoNeto(par, { ...resto, brutoAnual: bruto });
  const medida = (r: ResultadoSueldoNeto) => (objetivo === 'mensual' ? r.netoMensual : r.netoAnual);

  /** Menor b en (bajo, alto] con predicado cierto, sabiendo que es cierto en `alto` y «creciente» en el tramo. */
  const biseccion = (bajo: number, alto: number, cumple: (b: number) => boolean): number => {
    while (alto - bajo > 1) {
      const medio = Math.floor((bajo + alto) / 2);
      if (cumple(medio)) alto = medio;
      else bajo = medio;
    }
    return alto;
  };
  const alcanza = (b: number) => medida(calcular(centimos(b))) >= neto;
  const tipo = (b: number) => calcular(centimos(b)).retencion.tipo;

  // El neto nunca supera al bruto: el bruto buscado está entre el neto (anualizado) y el máximo.
  const pagasNeto = objetivo === 'mensual' ? (e.pagas === 14 && !e.prorrateadas ? 14 : 12) : 1;
  const minimo = Math.max(1, neto * pagasNeto - 1);
  if (!alcanza(BRUTO_MAXIMO)) throw new RangeError('El neto deseado es demasiado alto');
  let alto = biseccion(minimo, BRUTO_MAXIMO, alcanza);

  // Revisión de zonas inferiores (como mucho unas pocas: cada salto de tipo resta solo unos euros).
  for (let zonas = 0; zonas < 8; zonas++) {
    const t = tipo(alto);
    const inicioZona = biseccion(minimo, alto, (b) => tipo(b) >= t);
    alto = biseccion(Math.max(minimo, inicioZona - 1), alto, alcanza);
    if (inicioZona - 1 <= minimo || !alcanza(inicioZona - 1)) break;
    alto = inicioZona - 1;
  }
  // Revisión fina: la cuota mensual de Seguridad Social se redondea al céntimo y se multiplica por 12, así que subir
  // el bruto 1 céntimo puede restar hasta ~12 céntimos de neto. Se mira justo por debajo por si un bruto menor ya
  // alcanzaba el objetivo.
  for (let b = alto - 1; b > Math.max(minimo, alto - VENTANA_FINA); b--) if (alcanza(b)) alto = b;
  const brutoAnual = centimos(alto);
  return { brutoAnual, detalle: calcular(brutoAnual) };
}
