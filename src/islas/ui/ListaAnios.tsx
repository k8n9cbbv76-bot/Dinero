/**
 * Lista de personas identificadas por su año de nacimiento (hijos, ascendientes…).
 * Primero se elige cuántas hay (botones − y +, cómodos en móvil) y después el año de cada una.
 */
import type { ComponentChildren } from 'preact';
import { CampoNumero } from './CampoNumero';

interface Props {
  id: string;
  etiqueta: string;
  /** Nombre en singular para cada elemento: «Hijo», «Ascendiente»… */
  elemento: string;
  años: readonly number[];
  onCambio: (años: number[]) => void;
  /** Año que se propone al añadir un elemento nuevo. */
  añoNuevo: number;
  añoMin: number;
  añoMax: number;
  maximo: number;
  ayuda?: ComponentChildren;
}

export function ListaAnios(p: Props) {
  const n = p.años.length;
  const fijar = (i: number, año: number) => p.onCambio(p.años.map((a, j) => (j === i ? año : a)));
  return (
    <fieldset class="lista-anios">
      <legend class="campo__etiqueta">{p.etiqueta}</legend>
      {p.ayuda && <div class="campo__pista">{p.ayuda}</div>}
      <div class="contador">
        <button
          type="button"
          class="contador__boton"
          aria-label={`Quitar ${p.elemento.toLowerCase()}`}
          disabled={n === 0}
          onClick={() => p.onCambio(p.años.slice(0, -1))}
        >
          −
        </button>
        <output class="contador__valor" id={`${p.id}-n`} aria-live="polite">
          {n}
        </output>
        <button
          type="button"
          class="contador__boton"
          aria-label={`Añadir ${p.elemento.toLowerCase()}`}
          disabled={n >= p.maximo}
          onClick={() => p.onCambio([...p.años, p.añoNuevo])}
        >
          +
        </button>
      </div>
      {n > 0 && (
        <div class="lista-anios__años">
          {p.años.map((año, i) => (
            <CampoNumero
              key={i}
              id={`${p.id}-${i}`}
              etiqueta={`${p.elemento} ${i + 1}: año de nacimiento`}
              valor={año}
              onCambio={(v) => fijar(i, v)}
              entero
              sinMiles
              min={p.añoMin}
              max={p.añoMax}
            />
          ))}
        </div>
      )}
    </fieldset>
  );
}
