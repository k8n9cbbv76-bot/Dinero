/**
 * Gráfico de anillo (donut) en SVG, sin librerías. Accesible: el SVG se oculta a lectores de pantalla y
 * se ofrece una tabla equivalente (visible al desplegar «Ver datos en tabla»).
 */
import type { Centimos } from '@/motor/comun/dinero';
import { formatearEuros, formatearPorcentaje } from '@/motor/comun/formato';

export interface Porcion {
  etiqueta: string;
  importe: Centimos;
  /** Índice de color de la paleta de gráficos (1–5). */
  color: 1 | 2 | 3 | 4 | 5;
}

interface Props {
  titulo: string;
  porciones: readonly Porcion[];
}

const RADIO = 42;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

export function GraficoDonut({ titulo, porciones }: Props) {
  const positivas = porciones.filter((p) => p.importe > 0);
  const total = positivas.reduce((s, p) => s + p.importe, 0);
  let acumulado = 0;
  return (
    <figure class="grafico">
      <figcaption class="grafico__titulo">{titulo}</figcaption>
      <div class="grafico__cuerpo">
        <svg viewBox="0 0 100 100" class="grafico__donut" aria-hidden="true" focusable="false">
          <circle cx="50" cy="50" r={RADIO} fill="none" stroke="var(--c-superficie-2)" stroke-width="14" />
          {total > 0 &&
            positivas.map((p) => {
              const fraccion = p.importe / total;
              const largo = fraccion * CIRCUNFERENCIA;
              const desfase = -acumulado * CIRCUNFERENCIA;
              acumulado += fraccion;
              return (
                <circle
                  key={p.etiqueta}
                  cx="50"
                  cy="50"
                  r={RADIO}
                  fill="none"
                  stroke={`var(--c-grafico-${p.color})`}
                  stroke-width="14"
                  stroke-dasharray={`${largo} ${CIRCUNFERENCIA - largo}`}
                  stroke-dashoffset={desfase}
                  transform="rotate(-90 50 50)"
                />
              );
            })}
        </svg>
        <ul class="grafico__leyenda" aria-hidden="true">
          {positivas.map((p) => (
            <li key={p.etiqueta}>
              <span class="grafico__muestra" style={{ background: `var(--c-grafico-${p.color})` }} />
              <span>{p.etiqueta}</span>
              <span class="cifra grafico__pct">{formatearPorcentaje((p.importe / total) * 100, 1)}</span>
            </li>
          ))}
        </ul>
      </div>
      <details class="grafico__datos">
        <summary>Ver datos en tabla</summary>
        <table class="tabla">
          <caption class="solo-lector">{titulo}</caption>
          <thead>
            <tr>
              <th scope="col">Concepto</th>
              <th scope="col" class="num">
                Importe
              </th>
              <th scope="col" class="num">
                Porcentaje
              </th>
            </tr>
          </thead>
          <tbody>
            {positivas.map((p) => (
              <tr key={p.etiqueta}>
                <th scope="row">{p.etiqueta}</th>
                <td class="num">{formatearEuros(p.importe)}</td>
                <td class="num">{formatearPorcentaje((p.importe / total) * 100, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
