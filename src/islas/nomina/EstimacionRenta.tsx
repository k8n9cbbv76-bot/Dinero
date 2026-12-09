/**
 * Estimación de la declaración de la renta a partir de la nómina: resultado (a pagar o a devolver), desglose y
 * comparación del impuesto en todas las comunidades.
 */
import { useMemo } from 'preact/hooks';
import { compararComunidades, estimarRentaNomina } from '@/lib/renta-nomina';
import { CERO, restar, type Centimos } from '@/motor/comun/dinero';
import { formatearEuros, formatearPorcentaje } from '@/motor/comun/formato';
import { territorio, type CodigoTerritorio } from '@/motor/comun/territorios';
import type { ResultadoRenta } from '@/motor/irpf/renta';
import type { EntradaSueldoNeto, ResultadoSueldoNeto } from '@/motor/nomina/sueldo-neto';
import type { Parametros2026 } from '@/motor/parametros/2026';
import { Desglose, type LineaDesglose } from '../ui/Resultado';

interface Props {
  par: Parametros2026;
  entrada: EntradaSueldoNeto;
  nomina: ResultadoSueldoNeto;
  codigo: CodigoTerritorio;
}

const eur = (c: number) => formatearEuros(c as Centimos);
const abs = (c: Centimos) => Math.abs(c) as Centimos;
/** Por debajo de 1 € de diferencia se considera que la renta sale «a cero». */
const UMBRAL_CERO = 100;

function lineas(x: ResultadoRenta, nombre: string): LineaDesglose[] {
  const l: LineaDesglose[] = [
    { concepto: 'Base liquidable general', importe: x.baseLiquidable, tipo: 'info' },
    {
      concepto: 'Cuota estatal',
      nota: `tipo medio ${formatearPorcentaje(x.tipoMedioEstatal)}`,
      importe: x.cuotaEstatal,
      tipo: 'suma',
    },
    {
      concepto: `Cuota autonómica (${nombre})`,
      nota: `tipo medio ${formatearPorcentaje(x.tipoMedioAutonomico)}`,
      importe: x.cuotaAutonomica,
      tipo: 'suma',
    },
  ];
  if (x.deduccionCeutaMelilla > 0)
    l.push({
      concepto: 'Deducción por rentas en Ceuta o Melilla (60 %)',
      importe: x.deduccionCeutaMelilla,
      tipo: 'resta',
    });
  if (x.deduccionTrabajo > 0)
    l.push({
      concepto: 'Deducción por rendimientos del trabajo',
      importe: x.deduccionTrabajo,
      tipo: 'resta',
    });
  l.push(
    { concepto: 'Impuesto del año (cuota resultante)', importe: x.cuotaResultante, tipo: 'total' },
    { concepto: 'Retenciones ya pagadas en la nómina', importe: x.retenciones, tipo: 'resta' },
    {
      concepto: x.resultado >= 0 ? 'Resultado: a pagar' : 'Resultado: a devolver',
      importe: abs(x.resultado),
      tipo: 'total',
    },
  );
  return l;
}

export function EstimacionRenta({ par, entrada, nomina, codigo }: Props) {
  const est = useMemo(() => estimarRentaNomina(par, entrada, nomina, codigo), [par, entrada, nomina, codigo]);
  const comparativa = useMemo(() => compararComunidades(par, entrada, nomina), [par, entrada, nomina]);
  if (!est) return null;

  const x = est.mejor;
  const nombre = territorio(codigo).nombre;
  const aPagar = x.resultado >= UMBRAL_CERO;
  const aDevolver = x.resultado <= -UMBRAL_CERO;
  const sinObligacion = !x.obligadoDeclarar && aPagar;
  const ahorroConjunta =
    est.conjunta && est.mejor === est.conjunta
      ? restar(est.individual.resultado, est.conjunta.resultado)
      : CERO;
  const limite = formatearEuros((par.irpf.limiteDeclararUnPagador.valor * 100) as Centimos, {
    decimalesSiHace: true,
  });

  return (
    <section class="renta" aria-labelledby="titulo-renta">
      <h2 id="titulo-renta">Tu declaración de la renta: estimación</h2>
      <p>
        La retención de la nómina es un adelanto. En la declaración se calcula el impuesto real, con la escala
        autonómica de tu comunidad ({nombre}), y se compara con lo que ya te han retenido.
      </p>
      <div class={`renta__resultado tarjeta ${aDevolver ? 'renta__resultado--devolver' : ''}`}>
        <p class="resultado__etiqueta">
          {aDevolver
            ? 'Te saldría a devolver'
            : aPagar
              ? 'Te saldría a pagar'
              : 'Te saldría prácticamente a cero'}
        </p>
        <p class="renta__cifra cifra">{eur(abs(x.resultado))}</p>
        {sinObligacion && (
          <p class="aviso">
            Con un solo pagador y {formatearEuros(entrada.brutoAnual)} de sueldo (no más de {limite}) no estás
            obligado a declarar, así que en principio no tendrías que pagar esta diferencia. Si cambias de
            empresa durante el año, el límite baja y podrías estar obligado.
          </p>
        )}
        {ahorroConjunta > 0 && (
          <p class="resultado__detalle">
            En tributación conjunta (
            {est.mejor.modalidad === 'conjunta-matrimonio' ? 'con tu cónyuge' : 'familia monoparental'}
            ), que suele convenir cuando solo uno tiene ingresos: {eur(ahorroConjunta)} mejor que la
            individual.
          </p>
        )}
      </div>

      <Desglose titulo={`Estimación de la renta ${entrada.año} en ${nombre}`} lineas={lineas(x, nombre)} />

      <p class="aviso aviso--atencion">
        Estimación orientativa: supone que solo tienes este sueldo durante todo el año (sin otros ingresos,
        alquileres ni inversiones) y <strong>no incluye las deducciones autonómicas</strong> ni otras
        estatales (por maternidad, familia numerosa, vivienda comprada antes de 2013, donativos, planes de
        pensiones…), que pueden mejorar el resultado.
        {est.conjunta && ' En la conjunta se supone que tu cónyuge u otros miembros no tienen ingresos.'}
      </p>

      <details class="renta__comparativa">
        <summary>¿Y en otras comunidades? Impuesto anual con tu mismo sueldo</summary>
        <div class="tabla-desplazable" tabindex={0} role="region" aria-label="Impuesto por comunidad">
          <table class="tabla">
            <caption>
              IRPF del año con {formatearEuros(entrada.brutoAnual)} brutos, según la comunidad de residencia
            </caption>
            <thead>
              <tr>
                <th scope="col">Comunidad</th>
                <th scope="col" class="num">
                  Impuesto
                </th>
                <th scope="col" class="num">
                  Diferencia
                </th>
              </tr>
            </thead>
            <tbody>
              {comparativa.map((c) => {
                const propia = c.territorio === codigo;
                const dif = restar(c.mejor.cuotaResultante, x.cuotaResultante);
                return (
                  <tr key={c.territorio} class={propia ? 'tabla__fila--destacada' : undefined}>
                    <th scope="row">
                      {territorio(c.territorio).nombre}
                      {propia && <span class="solo-lector"> (tu comunidad)</span>}
                    </th>
                    <td class="num">{eur(c.mejor.cuotaResultante)}</td>
                    <td class="num">{propia ? '—' : formatearEuros(dif, { conSigno: true })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p class="nota">
          País Vasco y Navarra tienen su propio IRPF (régimen foral) y no aparecen en la tabla. Las
          deducciones autonómicas pueden cambiar el orden en casos concretos.
        </p>
      </details>
    </section>
  );
}
