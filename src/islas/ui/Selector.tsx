import type { ComponentChildren } from 'preact';
import { Campo, describedBy } from './Campo';

export interface Opcion<T extends string> {
  valor: T;
  texto: string;
}

interface Props<T extends string> {
  id: string;
  etiqueta: string;
  valor: T;
  opciones: readonly Opcion<T>[];
  onCambio: (valor: T) => void;
  ayuda?: ComponentChildren;
  pista?: string;
}

/** Desplegable nativo (el más accesible y cómodo en móvil). */
export function Selector<T extends string>(p: Props<T>) {
  return (
    <Campo id={p.id} etiqueta={p.etiqueta} ayuda={p.ayuda} {...(p.pista ? { pista: p.pista } : {})}>
      <div class="campo__control campo__control--selector">
        <select
          id={p.id}
          value={p.valor}
          aria-describedby={describedBy(p.id, null, p.pista)}
          onChange={(ev) => p.onCambio(ev.currentTarget.value as T)}
        >
          {p.opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
      </div>
    </Campo>
  );
}

interface PropsSegmentado<T extends string> {
  nombre: string;
  etiqueta: string;
  valor: T;
  opciones: readonly Opcion<T>[];
  onCambio: (valor: T) => void;
}

/** Botones de opción excluyentes (para 2–4 opciones cortas, p. ej. «12 pagas / 14 pagas»). */
export function Segmentado<T extends string>(p: PropsSegmentado<T>) {
  return (
    <fieldset class="segmentado">
      <legend class="campo__etiqueta">{p.etiqueta}</legend>
      <div class="segmentado__opciones">
        {p.opciones.map((o) => (
          <label key={o.valor} class={`segmentado__opcion${o.valor === p.valor ? ' es-activa' : ''}`}>
            <input
              type="radio"
              name={p.nombre}
              value={o.valor}
              checked={o.valor === p.valor}
              onChange={() => p.onCambio(o.valor)}
            />
            <span>{o.texto}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface PropsInterruptor {
  id: string;
  etiqueta: string;
  valor: boolean;
  onCambio: (valor: boolean) => void;
  descripcion?: string;
}

/** Casilla de verificación grande. */
export function Interruptor(p: PropsInterruptor) {
  return (
    <div class="interruptor">
      <input
        id={p.id}
        type="checkbox"
        checked={p.valor}
        onChange={(ev) => p.onCambio(ev.currentTarget.checked)}
        aria-describedby={p.descripcion ? `${p.id}-desc` : undefined}
      />
      <label for={p.id}>
        {p.etiqueta}
        {p.descripcion && (
          <span id={`${p.id}-desc`} class="interruptor__desc">
            {p.descripcion}
          </span>
        )}
      </label>
    </div>
  );
}
