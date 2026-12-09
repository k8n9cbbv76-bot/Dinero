/**
 * Campos comunes de las calculadoras de nómina (situación personal y familiar, contrato…).
 * La cifra principal (bruto o neto) la pone cada calculadora como `children`.
 */
import type { ComponentChildren } from 'preact';
import { AÑO_NOMINA, type EstadoNomina } from '@/lib/formulario-nomina';
import { TERRITORIOS } from '@/motor/comun/territorios';
import { formatearEuros, formatearPorcentaje } from '@/motor/comun/formato';
import { euros } from '@/motor/comun/dinero';
import { PARAMETROS_2026 as P } from '@/motor/parametros/2026';
import { CampoNumero } from '../ui/CampoNumero';
import { ListaAnios } from '../ui/ListaAnios';
import { Interruptor, Segmentado, Selector } from '../ui/Selector';

/** Campos comunes (todos menos la cifra principal). */
type Comunes = Omit<EstadoNomina, 'bruto'>;

/** Cambia un campo común. Cada calculadora tiene su propio estado, que incluye todos estos campos. */
export type CambiarComunes = <K extends keyof Comunes>(clave: K, valor: Comunes[K]) => void;

interface Props {
  estado: Comunes;
  cambiar: CambiarComunes;
  children: ComponentChildren;
  /** Prefijo de los id (por si hay varias calculadoras en la misma página). */
  id?: string;
}

const R = P.retenciones;
const T = P.seguridadSocial.tipos;
/** Importe en euros con formato español, sin decimales si es entero. */
const eur = (x: number) => formatearEuros(euros(x), { decimalesSiHace: true });
const pct = (x: number) => formatearPorcentaje(x, Number.isInteger(x) ? 0 : 2);
const CONYUGE = eur(R.rentasMaximasConyugeSituacion2.valor);
const FAMILIAR = eur(R.rentasMaximasFamiliarACargo.valor);

export function FormularioNomina({ estado: s, cambiar, children, id = 'n' }: Props) {
  return (
    <form class="formulario tarjeta" onSubmit={(e) => e.preventDefault()} aria-label="Datos del cálculo">
      {children}
      <Segmentado
        nombre={`${id}-pagas`}
        etiqueta="Número de pagas al año"
        valor={s.pagas}
        onCambio={(v) => cambiar('pagas', v)}
        opciones={[
          { valor: '12', texto: '12 pagas' },
          { valor: '14', texto: '14 pagas' },
        ]}
      />
      {s.pagas === '14' && (
        <Interruptor
          id={`${id}-prorrateo`}
          etiqueta="Las pagas extra se cobran prorrateadas"
          descripcion="Si cada mes cobras una parte de las pagas extra, en vez de cobrarlas en junio y diciembre."
          valor={s.prorrateo}
          onCambio={(v) => cambiar('prorrateo', v)}
        />
      )}
      <div class="formulario__fila formulario__fila--2">
        <Selector
          id={`${id}-ccaa`}
          etiqueta="Dónde vives"
          valor={s.ccaa}
          onCambio={(v) => cambiar('ccaa', v)}
          opciones={TERRITORIOS.map((t) => ({ valor: t.codigo, texto: t.nombre }))}
          ayuda={
            <p>
              La retención de la nómina es la misma en toda España salvo en Ceuta y Melilla (que tienen una
              bonificación) y en el País Vasco y Navarra (que tienen sus propias tablas). La comunidad sí
              cambia lo que pagas al final en la declaración de la renta.
            </p>
          }
        />
        <CampoNumero
          id={`${id}-edad`}
          etiqueta="Tu edad"
          valor={s.edad}
          onCambio={(v) => cambiar('edad', v)}
          entero
          min={16}
          max={100}
          unidad="años"
          ayuda={
            <p>La que tendrás el 31 de diciembre. A partir de 65 y de 75 años el mínimo personal es mayor.</p>
          }
        />
      </div>
      <Selector
        id={`${id}-contrato`}
        etiqueta="Tipo de contrato"
        valor={s.contrato}
        onCambio={(v) => cambiar('contrato', v)}
        opciones={[
          { valor: 'indefinido', texto: 'Indefinido' },
          { valor: 'temporal-largo', texto: 'Temporal de un año o más' },
          { valor: 'temporal-corto', texto: 'Temporal de menos de un año' },
        ]}
        ayuda={
          <p>
            Con contrato temporal pagas algo más por desempleo ({pct(T.desempleoTemporal.valor.trabajador)} en
            lugar de {pct(T.desempleoIndefinido.valor.trabajador)}). Si dura menos de un año, la retención de
            IRPF no puede ser inferior al {pct(R.tipoMinimoInferiorAño.valor)}.
          </p>
        }
      />

      <fieldset class="formulario__grupo">
        <legend>Tu familia</legend>
        <Selector
          id={`${id}-familia`}
          etiqueta="Situación familiar"
          valor={s.familia}
          onCambio={(v) => cambiar('familia', v)}
          opciones={[
            { valor: '3', texto: 'Soltero/a u otras situaciones' },
            { valor: '2', texto: `Casado/a, cónyuge con ≤ ${CONYUGE}` },
            { valor: '1', texto: 'Familia monoparental' },
          ]}
          ayuda={
            <>
              <p>
                <strong>Monoparental:</strong> soltero, viudo, divorciado o separado que vive solo con sus
                hijos.
              </p>
              <p>
                <strong>Cónyuge con {CONYUGE} o menos:</strong> casado y no separado legalmente, y tu pareja
                gana como mucho {CONYUGE} al año (sin contar rentas exentas).
              </p>
              <p>
                <strong>Otras situaciones:</strong> soltero sin hijos, casado con cónyuge que gana más de{' '}
                {CONYUGE}, o si prefieres no indicarlo.
              </p>
            </>
          }
        />
        <ListaAnios
          id={`${id}-hijos`}
          etiqueta="Hijos que viven contigo"
          elemento="Hijo"
          años={s.hijos}
          onCambio={(v) => cambiar('hijos', v)}
          añoNuevo={AÑO_NOMINA - 5}
          añoMin={1920}
          añoMax={AÑO_NOMINA}
          maximo={12}
          ayuda={`Menores de ${R.edadMaximaDescendiente.valor} años (o con discapacidad) que no ganen más de ${FAMILIAR} al año.`}
        />
        {s.hijos.some((a) => AÑO_NOMINA - a >= R.edadMaximaDescendiente.valor) && (
          <p class="aviso aviso--atencion" role="status">
            Los hijos que cumplen {R.edadMaximaDescendiente.valor} años o más en {AÑO_NOMINA} no cuentan
            (salvo que tengan discapacidad), así que no se tienen en cuenta en el cálculo.
          </p>
        )}
        {s.hijos.length > 0 && s.familia !== '1' && (
          <Interruptor
            id={`${id}-hijos-mitad`}
            etiqueta="Los hijos viven también con el otro progenitor"
            descripcion="Si también conviven con tu pareja o expareja, el mínimo por hijos se reparte a medias."
            valor={s.hijosMitad}
            onCambio={(v) => cambiar('hijosMitad', v)}
          />
        )}
        <ListaAnios
          id={`${id}-mayores`}
          etiqueta="Ascendientes a tu cargo"
          elemento="Ascendiente"
          años={s.mayores}
          onCambio={(v) => cambiar('mayores', v)}
          añoNuevo={AÑO_NOMINA - 75}
          añoMin={1900}
          añoMax={AÑO_NOMINA}
          maximo={6}
          ayuda={`Padres o abuelos mayores de 65 años que viven contigo y no ganan más de ${FAMILIAR} al año.`}
        />
        {s.mayores.length > 0 && (
          <CampoNumero
            id={`${id}-mayores-conviven`}
            etiqueta="¿Con cuántos hijos o nietos conviven (contándote a ti)?"
            valor={s.mayoresConviven}
            onCambio={(v) => cambiar('mayoresConviven', v)}
            entero
            min={1}
            max={10}
            ayuda={<p>Si conviven también con un hermano tuyo, el mínimo se reparte entre los dos.</p>}
          />
        )}
      </fieldset>

      <details class="formulario__mas">
        <summary>Más opciones (discapacidad, movilidad, pensiones…)</summary>
        <div>
          <Selector
            id={`${id}-discapacidad`}
            etiqueta="Grado de discapacidad"
            valor={s.discapacidad}
            onCambio={(v) => cambiar('discapacidad', v)}
            opciones={[
              { valor: 'no', texto: 'Sin discapacidad (o menos del 33 %)' },
              { valor: 'de33a65', texto: 'Del 33 % al 64 %' },
              { valor: 'desde65', texto: '65 % o más' },
            ]}
          />
          {s.discapacidad !== 'no' && (
            <Interruptor
              id={`${id}-ayuda`}
              etiqueta="Necesitas ayuda de otra persona o tienes movilidad reducida"
              valor={s.ayuda}
              onCambio={(v) => cambiar('ayuda', v)}
            />
          )}
          <Selector
            id={`${id}-grupo`}
            etiqueta="Grupo de cotización"
            valor={s.grupo}
            onCambio={(v) => cambiar('grupo', v)}
            opciones={[
              { valor: '4', texto: 'Grupos 4 a 7 (oficiales, administrativos, peones…)' },
              { valor: '3', texto: 'Grupo 3 (jefes administrativos y de taller)' },
              { valor: '2', texto: 'Grupo 2 (ingenieros técnicos, peritos)' },
              { valor: '1', texto: 'Grupo 1 (ingenieros y licenciados)' },
            ]}
            ayuda={
              <p>
                Figura en tu nómina. Solo importa si tu sueldo es bajo: cada grupo tiene una base mínima de
                cotización distinta.
              </p>
            }
          />
          <Interruptor
            id={`${id}-movilidad`}
            etiqueta="Te has mudado de municipio por este trabajo"
            descripcion={`Movilidad geográfica: si estabas en el paro y aceptaste un empleo que te obligó a cambiar de residencia, tienes ${eur(R.incrementoMovilidadGeografica.valor)} más de gastos deducibles este año y el siguiente.`}
            valor={s.movilidad}
            onCambio={(v) => cambiar('movilidad', v)}
          />
          <CampoNumero
            id={`${id}-pension`}
            etiqueta="Pensión compensatoria que pagas a tu ex cónyuge"
            valor={s.pension}
            onCambio={(v) => cambiar('pension', v)}
            min={0}
            max={1_000_000}
            unidad="€/año"
            ayuda={<p>Solo si la fija una sentencia judicial. Reduce la base de la retención.</p>}
          />
          <CampoNumero
            id={`${id}-alimentos`}
            etiqueta="Pensión de alimentos que pagas a tus hijos"
            valor={s.alimentos}
            onCambio={(v) => cambiar('alimentos', v)}
            min={0}
            max={1_000_000}
            unidad="€/año"
            ayuda={<p>Solo si la fija una sentencia judicial. Esos hijos no se incluyen arriba.</p>}
          />
          <Interruptor
            id={`${id}-vivienda`}
            etiqueta="Pagas una hipoteca de vivienda habitual comprada antes de 2013"
            descripcion={`Y lo has comunicado a tu empresa en el modelo 145. Solo cuenta si ganas menos de ${eur(R.minoracionViviendaLimiteRetribuciones.valor)} al año.`}
            valor={s.vivienda}
            onCambio={(v) => cambiar('vivienda', v)}
          />
        </div>
      </details>
    </form>
  );
}
