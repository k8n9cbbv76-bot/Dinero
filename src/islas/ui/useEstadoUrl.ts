/**
 * Estado de una calculadora sincronizado con la URL (?bruto=30000&pagas=12…), para compartir un cálculo exacto.
 * En el servidor se pinta con los valores por defecto; al cargar en el navegador se leen los de la URL.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { escribirEstado, estadoPorDefecto, leerEstado, type Esquema, type Estado } from '@/lib/estado-url';

export function useEstadoUrl<E extends Esquema>(esquema: E) {
  const [estado, setEstado] = useState<Estado<E>>(() => estadoPorDefecto(esquema));
  const leido = useRef(false);
  /** Ya se ha leído la URL (hasta entonces el estado es el de ejemplo pintado en el servidor). */
  const [listo, setListo] = useState(false);

  useEffect(() => {
    setEstado(leerEstado(esquema, window.location.search));
    leido.current = true;
    setListo(true);
  }, []);

  useEffect(() => {
    if (!leido.current) return;
    const consulta = escribirEstado(esquema, estado);
    const url = `${window.location.pathname}${consulta ? `?${consulta}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', url);
  }, [estado]);

  const cambiar = <K extends keyof E>(clave: K, valor: Estado<E>[K]) =>
    setEstado((s) => ({ ...s, [clave]: valor }));
  return { estado, cambiar, setEstado, listo } as const;
}
