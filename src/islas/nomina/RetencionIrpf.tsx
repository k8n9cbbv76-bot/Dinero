/**
 * Calculadora «Retención de IRPF en nómina»: el porcentaje que la empresa debe retener, con el algoritmo oficial de
 * la Agencia Tributaria explicado paso a paso con los números de la persona.
 */
import { useMemo, useRef } from 'preact/hooks';
import { ESQUEMA_NOMINA, entradaNomina } from '@/lib/formulario-nomina';
import { escribirEstado } from '@/lib/estado-url';
import { centimos, type Centimos } from '@/motor/comun/dinero';
import { formatearEuros, formatearPorcentaje } from '@/motor/comun/formato';
import { calcularSueldoNeto } from '@/motor/nomina/sueldo-neto';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import { BarraResultado } from '../ui/BarraResultado';
import { CampoNumero } from '../ui/CampoNumero';
import { Desglose, Resultado, type LineaDesglose } from '../ui/Resultado';
import { useEstadoUrl } from '../ui/useEstadoUrl';
import { FormularioNomina, type CambiarComunes } from './FormularioNomina';
import { textoAviso, textoNoCalculable } from './textos';

const PAR = PARAMETROS_2026;
const pct = (x: number) => formatearPorcentaje(x, 2);
const c = (euros: number): Centimos => centimos(Math.round(euros * 100));

export default function RetencionIrpf() {
  const { estado: s, cambiar, listo } = useEstadoUrl(ESQUEMA_NOMINA);
  const refResultado = useRef<HTMLDivElement>(null);
  const traduccion = useMemo(() => entradaNomina(s), [s]);
  const r = useMemo(() => (traduccion.ok ? calcularSueldoNeto(PAR, traduccion.entrada) : null), [traduccion]);
  const ret = r?.retencion;
  const d = ret?.detalle;

  const pasos: LineaDesglose[] =
    r && d
      ? [
          { concepto: 'Retribuciones íntegras anuales', importe: r.brutoAnual, tipo: 'suma' },
          {
            concepto: 'Cotizaciones a la Seguridad Social',
            importe: r.seguridadSocialAnual,
            tipo: 'resta',
          },
          { concepto: 'Rendimiento neto', importe: c(d.rendimientoNeto), tipo: 'total' },
          { concepto: 'Otros gastos deducibles', importe: c(d.otrosGastos), tipo: 'resta' },
          ...(d.reduccionTrabajo > 0
            ? [
                {
                  concepto: 'Reducción por rendimientos del trabajo',
                  importe: c(d.reduccionTrabajo),
                  tipo: 'resta' as const,
                },
              ]
            : []),
          ...(d.reducciones > 0
            ? [{ concepto: 'Otras reducciones', importe: c(d.reducciones), tipo: 'resta' as const }]
            : []),
          { concepto: 'Base para calcular el tipo de retención', importe: c(d.base), tipo: 'total' },
          {
            concepto: 'Cuota según la escala',
            nota: 'Escala aplicada a la base',
            importe: c(d.cuota1),
            tipo: 'info',
          },
          {
            concepto: 'Cuota del mínimo personal y familiar',
            nota: `Escala aplicada a ${formatearEuros(c(d.minimoPersonalFamiliar))}`,
            importe: c(d.cuota2),
            tipo: 'resta',
          },
          ...(d.limiteCuota !== null && d.limiteCuota < d.cuotaAntesLimite
            ? [
                {
                  concepto: 'Límite máximo de la cuota',
                  nota: `${pct(PAR.retenciones.limiteCuotaPorcentaje.valor)} de lo que supera el límite excluyente`,
                  importe: c(d.limiteCuota),
                  tipo: 'info' as const,
                },
              ]
            : []),
          ...(d.minoracionVivienda > 0
            ? [
                {
                  concepto: 'Minoración por préstamo de vivienda',
                  importe: c(d.minoracionVivienda),
                  tipo: 'resta' as const,
                },
              ]
            : []),
          { concepto: 'Cuota de retención', importe: c(d.cuota), tipo: 'total' },
          { concepto: 'Retención anual', nota: pct(ret!.tipo), importe: c(ret!.importe), tipo: 'total' },
        ]
      : [];

  const minimos: LineaDesglose[] = d
    ? [
        { concepto: 'Mínimo del contribuyente', importe: c(d.minimoContribuyente), tipo: 'suma' },
        { concepto: 'Mínimo por descendientes', importe: c(d.minimoDescendientes), tipo: 'suma' },
        { concepto: 'Mínimo por ascendientes', importe: c(d.minimoAscendientes), tipo: 'suma' },
        { concepto: 'Mínimo por discapacidad', importe: c(d.minimoDiscapacidad), tipo: 'suma' },
        { concepto: 'Mínimo personal y familiar', importe: c(d.minimoPersonalFamiliar), tipo: 'total' },
      ]
    : [];

  return (
    <>
      <div class="calc">
        <FormularioNomina estado={s} cambiar={cambiar as CambiarComunes} id="r">
          <CampoNumero
            id="r-bruto"
            etiqueta="Sueldo bruto anual"
            valor={s.bruto}
            onCambio={(v) => cambiar('bruto', v)}
            min={0}
            max={10_000_000}
            unidad="€"
            ayuda={<p>El total del año antes de impuestos y cotizaciones, con las pagas extra.</p>}
          />
        </FormularioNomina>
        <div
          class="calc__resultado tarjeta"
          id="resultado"
          ref={refResultado}
          data-listo={listo || undefined}
        >
          {r && ret ? (
            <Resultado
              etiqueta="Tipo de retención de IRPF"
              cifra={pct(ret.tipo)}
              detalle={`${formatearEuros(c(ret.importe))} al año`}
            >
              <dl class="resultado__secundarios">
                <div>
                  <dt>Retención por paga ordinaria</dt>
                  <dd>{formatearEuros(r.pagas[0]!.irpf)}</dd>
                </div>
                <div>
                  <dt>Base de la retención</dt>
                  <dd>{formatearEuros(c(ret.detalle.base))}</dd>
                </div>
              </dl>
              {r.avisos.length > 0 && (
                <ul class="resultado__avisos">
                  {r.avisos
                    .filter((a) => a === 'sin-retencion' || a === 'tipo-minimo' || a === 'por-debajo-smi')
                    .map((a) => (
                      <li key={a} class="aviso aviso--atencion">
                        {textoAviso(a, r, PAR)}
                      </li>
                    ))}
                </ul>
              )}
            </Resultado>
          ) : (
            <p class="aviso aviso--atencion" role="status">
              {textoNoCalculable(traduccion.ok ? 'bruto-cero' : traduccion.motivo)}
            </p>
          )}
        </div>
      </div>
      {r && (
        <section class="pagas" aria-labelledby="titulo-pasos" data-listo={listo || undefined}>
          <h2 id="titulo-pasos">El cálculo oficial, paso a paso</h2>
          <Desglose titulo="Del sueldo bruto a la retención anual" lineas={pasos} />
          <Desglose titulo="Tu mínimo personal y familiar" lineas={minimos} />
          <p>
            Tipo de retención = cuota de retención ÷ retribuciones × 100, truncado a dos decimales
            {ret!.detalle.tipoMinimoAplicado &&
              ', y nunca por debajo del mínimo legal para tu contrato'}.{' '}
            <a href={`/sueldo-neto?${escribirEstado(ESQUEMA_NOMINA, s)}`}>
              Ver cuánto cobrarás neto con esta retención
            </a>
            .
          </p>
        </section>
      )}
      {r && ret && (
        <BarraResultado objetivo={refResultado} etiqueta="Tipo de retención" cifra={pct(ret.tipo)} />
      )}
    </>
  );
}
