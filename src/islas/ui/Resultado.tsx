import type { ComponentChildren } from 'preact';
import type { Centimos } from '@/motor/comun/dinero';
import { formatearEuros } from '@/motor/comun/formato';

interface PropsResultado {
  etiqueta: string;
  importe?: Centimos;
  /** Cifra ya formateada (p. ej. un porcentaje), en lugar de `importe`. */
  cifra?: string;
  /** Línea secundaria, p. ej. «al año en 14 pagas». */
  detalle?: ComponentChildren;
  children?: ComponentChildren;
}

/** Resultado principal, grande y destacado. Se anuncia a lectores de pantalla cuando cambia. */
export function Resultado({ etiqueta, importe, cifra, detalle, children }: PropsResultado) {
  return (
    <section class="resultado" aria-label="Resultado">
      <p class="resultado__etiqueta">{etiqueta}</p>
      <p class="resultado__cifra cifra" aria-live="polite" aria-atomic="true">
        {cifra ?? (importe !== undefined ? formatearEuros(importe) : '')}
      </p>
      {detalle && <p class="resultado__detalle">{detalle}</p>}
      {children}
    </section>
  );
}

export interface LineaDesglose {
  concepto: string;
  importe: Centimos;
  /** Texto auxiliar: tipo aplicado, base… */
  nota?: string;
  tipo?: 'suma' | 'resta' | 'total' | 'info';
}

interface PropsDesglose {
  titulo: string;
  lineas: readonly LineaDesglose[];
}

/** Desglose línea a línea en forma de tabla (legible por lectores de pantalla). */
export function Desglose({ titulo, lineas }: PropsDesglose) {
  return (
    <div class="tabla-desplazable" tabindex={0} role="region" aria-label={titulo}>
      <table class="tabla desglose">
        <caption>{titulo}</caption>
        <thead>
          <tr>
            <th scope="col">Concepto</th>
            <th scope="col" class="num">
              Importe
            </th>
          </tr>
        </thead>
        <tbody>
          {lineas.map((l) => (
            <tr key={l.concepto} class={`desglose__${l.tipo ?? 'info'}`}>
              <th scope="row">
                {l.concepto}
                {l.nota && <span class="desglose__nota">{l.nota}</span>}
              </th>
              <td class="num">
                {l.tipo === 'resta' ? '−' : ''}
                {formatearEuros((l.tipo === 'resta' ? Math.abs(l.importe) : l.importe) as Centimos)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
