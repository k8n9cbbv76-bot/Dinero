/**
 * Textos de los avisos de las calculadoras de nómina. Las cifras salen de los parámetros legales.
 */
import { euros } from '@/motor/comun/dinero';
import { formatearEuros, formatearPorcentaje } from '@/motor/comun/formato';
import type { MotivoNoCalculable } from '@/lib/formulario-nomina';
import type { Aviso, ResultadoSueldoNeto } from '@/motor/nomina/sueldo-neto';
import type { Parametros2026 } from '@/motor/parametros/2026';

const eur = (x: number) => formatearEuros(euros(x), { decimalesSiHace: true });

export function textoAviso(aviso: Aviso, r: ResultadoSueldoNeto, par: Parametros2026): string {
  switch (aviso) {
    case 'por-debajo-smi':
      return `El sueldo es menor que el salario mínimo a jornada completa (${eur(par.indicadores.smiAnual.valor)} al año). Esta calculadora supone jornada completa: con jornada parcial, las cotizaciones se calculan de otra forma y el resultado puede no ser exacto.`;
    case 'base-minima':
      return `Tu sueldo mensual no llega a la base mínima de cotización de tu grupo, así que la Seguridad Social se calcula sobre esa base mínima (${formatearEuros(r.cotizaciones.baseMensual)} al mes).`;
    case 'base-maxima':
      return `Tu sueldo supera la base máxima de cotización (${eur(par.seguridadSocial.baseMaximaMensual.valor)} al mes): por la parte que la supera no pagas cotizaciones ordinarias.`;
    case 'solidaridad':
      return `Por la parte del sueldo que supera la base máxima pagas la cotización adicional de solidaridad (${formatearEuros(r.cotizaciones.trabajador.solidaridad.mensual)} al mes en tu caso).`;
    case 'sin-retencion':
      return `Con tu sueldo y tu situación familiar no corresponde retener IRPF: no superas el límite de ${eur(r.retencion.detalle.limiteExcluyente ?? 0)} al año.`;
    case 'tipo-minimo':
      return `Como el contrato dura menos de un año, la retención no puede ser inferior al ${formatearPorcentaje(par.retenciones.tipoMinimoInferiorAño.valor, 0)}.`;
  }
}

export function textoNoCalculable(motivo: MotivoNoCalculable): string {
  switch (motivo) {
    case 'foral':
      return 'El País Vasco y Navarra tienen su propio IRPF y sus propias tablas de retención (régimen foral), que esta calculadora todavía no incluye. Preferimos no darte una cifra que podría ser errónea. Mientras tanto, consulta la hacienda foral de tu territorio.';
    case 'bruto-cero':
      return 'Escribe tu sueldo bruto anual para ver el resultado.';
    case 'monoparental-sin-hijos':
      return 'La situación «familia monoparental» exige tener al menos un hijo a tu cargo. Añade tus hijos o elige otra situación familiar.';
  }
}
