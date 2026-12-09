/**
 * Calculadora «Sueldo neto a bruto»: qué sueldo bruto hay que pedir para cobrar un neto concreto.
 */
import { useMemo, useRef } from 'preact/hooks';
import { ESQUEMA_BRUTO, ESQUEMA_NOMINA, entradaNomina } from '@/lib/formulario-nomina';
import { escribirEstado } from '@/lib/estado-url';
import { centimos } from '@/motor/comun/dinero';
import { formatearEuros, formatearPorcentaje } from '@/motor/comun/formato';
import { calcularSueldoBruto, type ResultadoSueldoBruto } from '@/motor/nomina/sueldo-bruto';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import { BarraResultado } from '../ui/BarraResultado';
import { CampoNumero } from '../ui/CampoNumero';
import { Desglose, Resultado } from '../ui/Resultado';
import { Segmentado } from '../ui/Selector';
import { useEstadoUrl } from '../ui/useEstadoUrl';
import { FormularioNomina, type CambiarComunes } from './FormularioNomina';
import { textoAviso, textoNoCalculable } from './textos';

const PAR = PARAMETROS_2026;
const pct = (x: number) => formatearPorcentaje(x, 2);

type Calculo = { ok: true; r: ResultadoSueldoBruto } | { ok: false; texto: string };

export default function SueldoBruto() {
  const { estado: s, cambiar, listo } = useEstadoUrl(ESQUEMA_BRUTO);
  const refResultado = useRef<HTMLDivElement>(null);
  const calculo = useMemo((): Calculo => {
    if (!(s.neto > 0))
      return { ok: false, texto: 'Escribe el sueldo neto que quieres cobrar para ver el resultado.' };
    const t = entradaNomina({ ...s, bruto: 1 });
    if (!t.ok) return { ok: false, texto: textoNoCalculable(t.motivo) };
    const { brutoAnual: _b, ...resto } = t.entrada;
    try {
      const r = calcularSueldoBruto(PAR, {
        ...resto,
        neto: centimos(Math.round(s.neto * 100)),
        objetivo: s.objetivo as 'mensual' | 'anual',
      });
      return { ok: true, r };
    } catch {
      return { ok: false, texto: 'El neto que has escrito es demasiado alto para calcularlo.' };
    }
  }, [s]);

  const pagas = s.pagas === '14' && !s.prorrateo ? 14 : 12;
  return (
    <>
      <div class="calc">
        <FormularioNomina estado={s} cambiar={cambiar as CambiarComunes} id="b">
          <CampoNumero
            id="b-neto"
            etiqueta="Sueldo neto que quieres cobrar"
            valor={s.neto}
            onCambio={(v) => cambiar('neto', v)}
            min={0}
            max={1_000_000}
            unidad="€"
            ayuda={
              <p>
                Lo que quieres recibir en tu cuenta, después de la Seguridad Social y la retención de IRPF.
              </p>
            }
          />
          <Segmentado
            nombre="b-objetivo"
            etiqueta="Ese neto es…"
            valor={s.objetivo}
            onCambio={(v) => cambiar('objetivo', v)}
            opciones={[
              { valor: 'mensual', texto: 'Al mes' },
              { valor: 'anual', texto: 'Al año' },
            ]}
          />
        </FormularioNomina>

        <div
          class="calc__resultado tarjeta"
          id="resultado"
          ref={refResultado}
          data-listo={listo || undefined}
        >
          {calculo.ok ? (
            <Resultado
              etiqueta="Sueldo bruto anual necesario"
              importe={calculo.r.brutoAnual}
              detalle={`${formatearEuros(centimos(Math.round(calculo.r.brutoAnual / pagas)))} brutos al mes, en ${pagas} pagas`}
            >
              <dl class="resultado__secundarios">
                <div>
                  <dt>Neto mensual</dt>
                  <dd>{formatearEuros(calculo.r.detalle.netoMensual)}</dd>
                </div>
                <div>
                  <dt>Neto al año</dt>
                  <dd>{formatearEuros(calculo.r.detalle.netoAnual)}</dd>
                </div>
                <div>
                  <dt>Retención de IRPF</dt>
                  <dd>{pct(calculo.r.detalle.retencion.tipo)}</dd>
                </div>
                <div>
                  <dt>Seguridad Social al mes</dt>
                  <dd>{formatearEuros(calculo.r.detalle.cotizaciones.trabajador.totalMensual)}</dd>
                </div>
              </dl>
              {calculo.r.detalle.avisos.length > 0 && (
                <ul class="resultado__avisos">
                  {calculo.r.detalle.avisos.map((a) => (
                    <li key={a} class="aviso aviso--atencion">
                      {textoAviso(a, calculo.r.detalle, PAR)}
                    </li>
                  ))}
                </ul>
              )}
            </Resultado>
          ) : (
            <p class="aviso aviso--atencion" role="status">
              {calculo.texto}
            </p>
          )}
        </div>
      </div>
      {calculo.ok && (
        <section class="pagas" aria-labelledby="titulo-desglose" data-listo={listo || undefined}>
          <h2 id="titulo-desglose">Comprobación: del bruto al neto</h2>
          <Desglose
            titulo="Con ese bruto, en un año"
            lineas={[
              { concepto: 'Sueldo bruto anual', importe: calculo.r.brutoAnual, tipo: 'suma' },
              {
                concepto: 'Seguridad Social',
                importe: calculo.r.detalle.seguridadSocialAnual,
                tipo: 'resta',
              },
              {
                concepto: 'Retención de IRPF',
                nota: pct(calculo.r.detalle.retencion.tipo),
                importe: calculo.r.detalle.irpfAnual,
                tipo: 'resta',
              },
              { concepto: 'Sueldo neto anual', importe: calculo.r.detalle.netoAnual, tipo: 'total' },
            ]}
          />
          <p>
            <a
              href={`/sueldo-neto?${escribirEstado(ESQUEMA_NOMINA, { ...s, bruto: calculo.r.brutoAnual / 100 })}`}
            >
              Ver el desglose completo, paga a paga, en la calculadora de sueldo neto
            </a>
          </p>
        </section>
      )}
      {calculo.ok && (
        <BarraResultado
          objetivo={refResultado}
          etiqueta="Bruto anual necesario"
          cifra={formatearEuros(calculo.r.brutoAnual)}
        />
      )}
    </>
  );
}
