/**
 * Calculadora «Sueldo bruto a neto». Toda la lógica está en el motor (`calcularSueldoNeto`); aquí solo se recogen
 * los datos, se muestra el resultado y se explica con los números de la persona.
 */
import { useMemo, useRef } from 'preact/hooks';
import { ESQUEMA_NOMINA, entradaNomina } from '@/lib/formulario-nomina';
import { multiplicar, type Centimos } from '@/motor/comun/dinero';
import { formatearEuros, formatearPorcentaje } from '@/motor/comun/formato';
import { calcularSueldoNeto, type ResultadoSueldoNeto } from '@/motor/nomina/sueldo-neto';
import { PARAMETROS_2026 } from '@/motor/parametros/2026';
import { BarraResultado } from '../ui/BarraResultado';
import type { CodigoTerritorio } from '@/motor/comun/territorios';
import { CampoNumero } from '../ui/CampoNumero';
import { GraficoDonut } from '../ui/GraficoDonut';
import { Desglose, Resultado, type LineaDesglose } from '../ui/Resultado';
import { useEstadoUrl } from '../ui/useEstadoUrl';
import { FormularioNomina, type CambiarComunes } from './FormularioNomina';
import { EstimacionRenta } from './EstimacionRenta';
import { textoAviso, textoNoCalculable } from './textos';

const PAR = PARAMETROS_2026;
const pct = (x: number) => formatearPorcentaje(x, 2);
const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function nombresPagas(r: ResultadoSueldoNeto): string[] {
  let mes = 0;
  return r.pagas.map((p) =>
    p.tipo === 'extra' ? `Paga extra de ${mes === 6 ? 'verano' : 'Navidad'}` : MESES[mes++]!,
  );
}

function lineasDesglose(r: ResultadoSueldoNeto): LineaDesglose[] {
  const t = r.cotizaciones.trabajador;
  const anual = (c: Centimos) => multiplicar(c, 12);
  const lineas: LineaDesglose[] = [
    { concepto: 'Sueldo bruto anual', importe: r.brutoAnual, tipo: 'suma' },
    {
      concepto: 'Contingencias comunes',
      nota: pct(t.contingenciasComunes.tipo),
      importe: anual(t.contingenciasComunes.mensual),
      tipo: 'resta',
    },
    {
      concepto: 'Desempleo',
      nota: pct(t.desempleo.tipo),
      importe: anual(t.desempleo.mensual),
      tipo: 'resta',
    },
    {
      concepto: 'Formación profesional',
      nota: pct(t.formacionProfesional.tipo),
      importe: anual(t.formacionProfesional.mensual),
      tipo: 'resta',
    },
    {
      concepto: 'Mecanismo de Equidad Intergeneracional (MEI)',
      nota: pct(t.mei.tipo),
      importe: anual(t.mei.mensual),
      tipo: 'resta',
    },
  ];
  if (t.solidaridad.mensual > 0)
    lineas.push({
      concepto: 'Cotización de solidaridad',
      importe: anual(t.solidaridad.mensual),
      tipo: 'resta',
    });
  lineas.push(
    { concepto: 'Retención de IRPF', nota: pct(r.retencion.tipo), importe: r.irpfAnual, tipo: 'resta' },
    { concepto: 'Sueldo neto anual', importe: r.netoAnual, tipo: 'total' },
  );
  return lineas;
}

export default function SueldoNeto() {
  const { estado: s, cambiar, listo } = useEstadoUrl(ESQUEMA_NOMINA);
  const refResultado = useRef<HTMLDivElement>(null);
  const traduccion = useMemo(() => entradaNomina(s), [s]);
  const r = useMemo(() => (traduccion.ok ? calcularSueldoNeto(PAR, traduccion.entrada) : null), [traduccion]);

  const conExtras = r !== null && r.netoPagaExtra !== null;
  const detalle = r
    ? conExtras
      ? `al mes, en 14 pagas (2 pagas extra de ${formatearEuros(r.netoPagaExtra!)})`
      : s.pagas === '14'
        ? 'al mes, en 12 pagas con las extras prorrateadas'
        : 'al mes, en 12 pagas'
    : '';

  return (
    <>
      <div class="calc">
        <FormularioNomina estado={s} cambiar={cambiar as CambiarComunes}>
          <CampoNumero
            id="n-bruto"
            etiqueta="Sueldo bruto anual"
            valor={s.bruto}
            onCambio={(v) => cambiar('bruto', v)}
            min={0}
            max={10_000_000}
            unidad="€"
            ayuda={
              <p>
                Lo que figura en tu contrato o en el convenio: el total del año antes de impuestos y
                cotizaciones, incluidas las pagas extra.
              </p>
            }
          />
        </FormularioNomina>

        <div
          class="calc__resultado tarjeta"
          id="resultado"
          ref={refResultado}
          data-listo={listo || undefined}
        >
          {r ? (
            <>
              <Resultado etiqueta="Sueldo neto mensual" importe={r.netoMensual} detalle={detalle}>
                <dl class="resultado__secundarios">
                  <div>
                    <dt>Neto al año</dt>
                    <dd>{formatearEuros(r.netoAnual)}</dd>
                  </div>
                  <div>
                    <dt>Retención de IRPF</dt>
                    <dd>{pct(r.retencion.tipo)}</dd>
                  </div>
                  <div>
                    <dt>Seguridad Social al mes</dt>
                    <dd>{formatearEuros(r.cotizaciones.trabajador.totalMensual)}</dd>
                  </div>
                  <div>
                    <dt>IRPF al año</dt>
                    <dd>{formatearEuros(r.irpfAnual)}</dd>
                  </div>
                </dl>
                {r.avisos.length > 0 && (
                  <ul class="resultado__avisos">
                    {r.avisos.map((a) => (
                      <li key={a} class="aviso aviso--atencion">
                        {textoAviso(a, r, PAR)}
                      </li>
                    ))}
                  </ul>
                )}
              </Resultado>
              <GraficoDonut
                titulo="Reparto de tu sueldo bruto anual"
                porciones={[
                  { etiqueta: 'Sueldo neto', importe: r.netoAnual, color: 2 },
                  { etiqueta: 'Retención de IRPF', importe: r.irpfAnual, color: 3 },
                  { etiqueta: 'Seguridad Social', importe: r.seguridadSocialAnual, color: 1 },
                ]}
              />
            </>
          ) : (
            <p class="aviso aviso--atencion" role="status">
              {textoNoCalculable(traduccion.ok ? 'bruto-cero' : traduccion.motivo)}
            </p>
          )}
        </div>
      </div>

      {r && (
        <section class="pagas" aria-labelledby="titulo-desglose" data-listo={listo || undefined}>
          <h2 id="titulo-desglose">Desglose de tu nómina</h2>
          <Desglose titulo="De tu sueldo bruto al neto, en un año" lineas={lineasDesglose(r)} />
          <details class="pagas__detalle">
            <summary>Ver las {r.pagas.length} pagas del año, una a una</summary>
            <div class="tabla-desplazable" tabindex={0} role="region" aria-label="Pagas del año">
              <table class="tabla">
                <caption class="solo-lector">Pagas del año</caption>
                <thead>
                  <tr>
                    <th scope="col">Paga</th>
                    <th scope="col" class="num">
                      Bruto
                    </th>
                    <th scope="col" class="num">
                      Seg. Social
                    </th>
                    <th scope="col" class="num">
                      IRPF
                    </th>
                    <th scope="col" class="num">
                      Neto
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {r.pagas.map((p, i) => (
                    <tr key={i}>
                      <th scope="row">{nombresPagas(r)[i]}</th>
                      <td class="num">{formatearEuros(p.bruto)}</td>
                      <td class="num">{formatearEuros(p.seguridadSocial)}</td>
                      <td class="num">{formatearEuros(p.irpf)}</td>
                      <td class="num">{formatearEuros(p.neto)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          {traduccion.ok && (
            <EstimacionRenta
              par={PAR}
              entrada={traduccion.entrada}
              nomina={r}
              codigo={s.ccaa as CodigoTerritorio}
            />
          )}
          <ComoSeHaCalculado r={r} />
        </section>
      )}
      {r && (
        <BarraResultado
          objetivo={refResultado}
          etiqueta="Sueldo neto mensual"
          cifra={formatearEuros(r.netoMensual)}
        />
      )}
    </>
  );
}

/** Explicación paso a paso con los números de la persona. */
function ComoSeHaCalculado({ r }: { r: ResultadoSueldoNeto }) {
  const c = r.cotizaciones;
  const d = r.retencion.detalle;
  const e = (x: number) => formatearEuros(Math.round(x * 100) as Centimos);
  return (
    <div class="prosa">
      <h2>Cómo se ha calculado tu resultado</h2>
      <ol class="pasos">
        <li>
          <strong>Base de cotización.</strong> Tu sueldo bruto mensual, con la parte proporcional de las pagas
          extra, es {formatearEuros(c.remuneracionMensual)}.
          {c.enBaseMinima && ' Como no llega a la base mínima de tu grupo, se cotiza por la base mínima.'}
          {c.enBaseMaxima && ' Como supera la base máxima, se cotiza por la base máxima.'} Tu base de
          cotización es {formatearEuros(c.baseMensual)} al mes.
        </li>
        <li>
          <strong>Seguridad Social.</strong> Sobre esa base pagas un{' '}
          {pct(
            c.trabajador.contingenciasComunes.tipo +
              c.trabajador.desempleo.tipo +
              c.trabajador.formacionProfesional.tipo +
              c.trabajador.mei.tipo,
          )}{' '}
          (contingencias comunes, desempleo, formación profesional y MEI)
          {c.trabajador.solidaridad.mensual > 0 && ', más la cotización de solidaridad'}:{' '}
          {formatearEuros(c.trabajador.totalMensual)} al mes, {formatearEuros(r.seguridadSocialAnual)} al año.
        </li>
        <li>
          <strong>Rendimiento neto.</strong> Al bruto anual se le restan las cotizaciones y {e(d.otrosGastos)}{' '}
          de «otros gastos» que la ley permite deducir a todos los trabajadores: {e(d.rendimientoNeto)}.
          {d.reduccionTrabajo > 0 &&
            ` Como el sueldo es moderado, se aplica además una reducción por rendimientos del trabajo de ${e(d.reduccionTrabajo)}.`}
        </li>
        <li>
          <strong>Base para la retención:</strong> {e(d.base)}
          {d.reducciones > 0 && ' (tras las reducciones por tu situación)'}. Sobre ella se aplica la escala de
          retenciones y se resta lo que corresponde a tu <strong>mínimo personal y familiar</strong> (
          {e(d.minimoPersonalFamiliar)}), la parte de tus ingresos que se considera necesaria para vivir y no
          tributa.
        </li>
        <li>
          <strong>Tipo de retención.</strong>{' '}
          {r.retencion.exento
            ? 'Tu sueldo no supera el límite a partir del cual hay que retener, así que el tipo es 0 %.'
            : `La cuota resultante (${e(d.cuota)}) dividida entre el bruto anual da un tipo del ${pct(r.retencion.tipo)} (se trunca a dos decimales).`}{' '}
          En cada paga te retienen ese porcentaje: {formatearEuros(r.irpfAnual)} en todo el año.
        </li>
        <li>
          <strong>Neto.</strong> {formatearEuros(r.brutoAnual)} − {formatearEuros(r.seguridadSocialAnual)} −{' '}
          {formatearEuros(r.irpfAnual)} = <strong>{formatearEuros(r.netoAnual)}</strong> al año.
        </li>
      </ol>
      <p>
        La retención es un adelanto del IRPF. En la declaración de la renta el impuesto real depende de tu
        comunidad autónoma y de tus otros ingresos y deducciones: más arriba tienes la estimación con tus
        datos.
      </p>
    </div>
  );
}
