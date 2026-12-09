/**
 * Barra fija inferior (solo móvil) con la cifra principal, visible mientras el resultado completo no está en
 * pantalla. Así la persona ve cómo cambia el resultado mientras rellena el formulario.
 */
import type { RefObject } from 'preact';
import { useEffect, useState } from 'preact/hooks';

interface Props {
  objetivo: RefObject<HTMLElement | null>;
  etiqueta: string;
  cifra: string;
}

export function BarraResultado({ objetivo, etiqueta, cifra }: Props) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = objetivo.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) =>
      setVisible(!e!.isIntersecting && e!.boundingClientRect.top > 0),
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [objetivo]);
  return (
    <a
      href="#resultado"
      class={`barra-resultado${visible ? ' es-visible' : ''}`}
      aria-hidden={!visible}
      tabindex={visible ? 0 : -1}
    >
      <span class="barra-resultado__etiqueta">{etiqueta}</span>
      <span class="barra-resultado__cifra cifra">{cifra}</span>
      <span class="barra-resultado__ver">Ver desglose ↓</span>
    </a>
  );
}
