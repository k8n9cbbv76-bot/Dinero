/**
 * Contenedor de un campo de formulario: etiqueta, ayuda (i) desplegable y mensaje de error.
 * La ayuda es un botón que despliega el texto (funciona igual en móvil que con teclado; nada de tooltips al pasar el ratón).
 */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';

interface Props {
  id: string;
  etiqueta: string;
  ayuda?: ComponentChildren;
  error?: string | null;
  /** Texto breve bajo el campo (no es la ayuda desplegable). */
  pista?: string;
  children: ComponentChildren;
}

export function Campo({ id, etiqueta, ayuda, error, pista, children }: Props) {
  const [abierta, setAbierta] = useState(false);
  return (
    <div class={`campo${error ? ' campo--error' : ''}`}>
      <div class="campo__cabecera">
        <label for={id} class="campo__etiqueta">
          {etiqueta}
        </label>
        {ayuda && (
          <button
            type="button"
            class="campo__info"
            aria-expanded={abierta}
            aria-controls={`${id}-ayuda`}
            onClick={() => setAbierta(!abierta)}
          >
            <span aria-hidden="true">i</span>
            <span class="solo-lector">Ayuda sobre «{etiqueta}»</span>
          </button>
        )}
      </div>
      {ayuda && (
        <div id={`${id}-ayuda`} class="campo__ayuda" hidden={!abierta}>
          {ayuda}
        </div>
      )}
      {children}
      {pista && !error && (
        <p id={`${id}-pista`} class="campo__pista">
          {pista}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} class="campo__mensaje-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** ids para aria-describedby según el estado del campo. */
export function describedBy(id: string, error?: string | null, pista?: string): string | undefined {
  const ids = [error ? `${id}-error` : pista ? `${id}-pista` : null].filter(Boolean);
  return ids.length ? ids.join(' ') : undefined;
}
