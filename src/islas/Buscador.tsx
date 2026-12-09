/**
 * Buscador global de calculadoras. Se abre con el botón, con «/» o con Ctrl/Cmd + K.
 * Usa <dialog> nativo (accesible, cierra con Escape) y navegación con flechas.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { buscar } from '@/lib/busqueda';

export interface EntradaBuscador {
  slug: string;
  titulo: string;
  resumen: string;
  bloque: string;
  claves: readonly string[];
  disponible: boolean;
}

interface Props {
  entradas: readonly EntradaBuscador[];
}

const SUGERENCIAS = ['sueldo-neto', 'finiquito', 'paro', 'hipoteca', 'cuota-autonomos', 'iva'];

export default function Buscador({ entradas }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [consulta, setConsulta] = useState('');
  const [activo, setActivo] = useState(0);

  const resultados = useMemo(() => {
    if (consulta.trim() === '') {
      return SUGERENCIAS.map((s) => entradas.find((e) => e.slug === s)).filter(
        (e): e is EntradaBuscador => e !== undefined,
      );
    }
    return buscar(entradas, consulta, 8);
  }, [consulta, entradas]);

  const abrir = () => {
    setConsulta('');
    setActivo(0);
    dialogo.current?.showModal();
    campo.current?.focus();
  };

  useEffect(() => {
    const alPulsar = (ev: KeyboardEvent) => {
      const objetivo = ev.target as HTMLElement | null;
      const escribiendo =
        objetivo !== null &&
        (objetivo.tagName === 'INPUT' || objetivo.tagName === 'TEXTAREA' || objetivo.isContentEditable);
      if ((ev.key === 'k' || ev.key === 'K') && (ev.ctrlKey || ev.metaKey)) {
        ev.preventDefault();
        abrir();
      } else if (ev.key === '/' && !escribiendo && !dialogo.current?.open) {
        ev.preventDefault();
        abrir();
      }
    };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, []);

  const ir = (e: EntradaBuscador | undefined) => {
    if (e?.disponible) window.location.href = `/${e.slug}`;
  };

  const alTeclear = (ev: KeyboardEvent) => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      setActivo((a) => Math.min(a + 1, resultados.length - 1));
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      setActivo((a) => Math.max(a - 1, 0));
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      ir(resultados[activo]);
    }
  };

  const idActivo = resultados[activo] ? `buscador-opcion-${resultados[activo].slug}` : undefined;

  return (
    <>
      <button
        type="button"
        class="buscador__boton"
        onClick={abrir}
        aria-haspopup="dialog"
        aria-label="Buscar calculadora (atajo: tecla /)"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        <span class="buscador__texto">Buscar calculadora</span>
        <kbd class="buscador__atajo" aria-hidden="true">
          /
        </kbd>
      </button>
      <dialog
        ref={dialogo}
        class="buscador__dialogo"
        aria-label="Buscar calculadora"
        onClick={(ev) => {
          if (ev.target === dialogo.current) dialogo.current?.close();
        }}
      >
        <div class="buscador__caja">
          <label for="buscador-campo" class="solo-lector">
            Buscar calculadora
          </label>
          <input
            ref={campo}
            id="buscador-campo"
            type="text"
            enterKeyHint="go"
            role="combobox"
            list={undefined}
            aria-expanded="true"
            aria-controls="buscador-lista"
            aria-activedescendant={idActivo}
            aria-autocomplete="list"
            autocomplete="off"
            placeholder="Ej.: sueldo neto, paro, hipoteca…"
            value={consulta}
            onInput={(ev) => {
              setConsulta(ev.currentTarget.value);
              setActivo(0);
            }}
            onKeyDown={alTeclear}
          />
          <p class="buscador__ayuda" aria-live="polite">
            {consulta.trim() === ''
              ? 'Más buscadas'
              : resultados.length === 0
                ? 'No hay calculadoras que coincidan.'
                : `${resultados.length} resultado${resultados.length === 1 ? '' : 's'}`}
          </p>
          <ul id="buscador-lista" role="listbox" class="buscador__lista">
            {resultados.map((e, i) => (
              <li
                key={e.slug}
                id={`buscador-opcion-${e.slug}`}
                role="option"
                aria-selected={i === activo}
                aria-disabled={!e.disponible}
                class={`buscador__opcion${i === activo ? ' es-activa' : ''}${e.disponible ? '' : ' es-proxima'}`}
                onMouseEnter={() => setActivo(i)}
                onClick={() => ir(e)}
              >
                <span class="buscador__titulo">{e.titulo}</span>
                <span class="buscador__resumen">
                  {e.disponible ? e.resumen : `Próximamente · ${e.bloque}`}
                </span>
              </li>
            ))}
          </ul>
          <button type="button" class="boton buscador__cerrar" onClick={() => dialogo.current?.close()}>
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
