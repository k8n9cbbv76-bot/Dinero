/**
 * Campo numérico con formato español (1.234,56). Teclado numérico en móvil (inputmode="decimal").
 * Acepta lo que escriba la persona («25000», «25.000», «25 000 €») y lo valida con mensajes amables.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { formatearNumero, leerNumero } from '@/motor/comun/formato';
import { Campo, describedBy } from './Campo';

interface Props {
  id: string;
  etiqueta: string;
  valor: number;
  onCambio: (valor: number) => void;
  min?: number;
  max?: number;
  decimales?: number;
  unidad?: '€' | '%' | 'años' | 'meses' | 'días' | 'horas' | string;
  ayuda?: ComponentChildren;
  pista?: string;
  /** Solo enteros (teclado numérico sin coma). */
  entero?: boolean;
  /** Sin separador de miles (para años: 2018, no 2.018). */
  sinMiles?: boolean;
}

function texto(valor: number, decimales: number, sinMiles = false): string {
  if (sinMiles) return String(valor);
  const conDecimales = Number.isInteger(valor) ? 0 : decimales;
  return formatearNumero(valor, conDecimales);
}

export function CampoNumero(p: Props) {
  const decimales = p.entero ? 0 : (p.decimales ?? 2);
  const [entrada, setEntrada] = useState(() => texto(p.valor, decimales, p.sinMiles));
  const [error, setError] = useState<string | null>(null);

  // Si el valor cambia desde fuera (p. ej. al cargar un ejemplo), actualiza el texto.
  useEffect(() => {
    const actual = leerNumero(entrada);
    if (actual === null || Math.abs(actual - p.valor) > 1e-9) {
      setEntrada(texto(p.valor, decimales, p.sinMiles));
      setError(null);
    }
  }, [p.valor]);

  const validar = (t: string): number | null => {
    const n = leerNumero(t);
    if (n === null) {
      setError(
        t.trim() === '' ? 'Escribe una cantidad.' : 'Escribe solo números, por ejemplo 25.000 o 1.234,56.',
      );
      return null;
    }
    if (p.entero && !Number.isInteger(n)) {
      setError('Escribe un número entero, sin decimales.');
      return null;
    }
    if (p.min !== undefined && n < p.min) {
      setError(
        `El valor mínimo es ${formatearNumero(p.min, Number.isInteger(p.min) ? 0 : 2)}${p.unidad ? ` ${p.unidad}` : ''}.`,
      );
      return null;
    }
    if (p.max !== undefined && n > p.max) {
      setError(
        `El valor máximo es ${formatearNumero(p.max, Number.isInteger(p.max) ? 0 : 2)}${p.unidad ? ` ${p.unidad}` : ''}.`,
      );
      return null;
    }
    setError(null);
    return n;
  };

  return (
    <Campo
      id={p.id}
      etiqueta={p.etiqueta}
      ayuda={p.ayuda}
      error={error}
      {...(p.pista ? { pista: p.pista } : {})}
    >
      <div class="campo__control campo__control--numero">
        <input
          id={p.id}
          type="text"
          inputMode={p.entero ? 'numeric' : 'decimal'}
          autoComplete="off"
          spellcheck={false}
          value={entrada}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(p.id, error, p.pista)}
          onInput={(ev) => {
            const t = ev.currentTarget.value;
            setEntrada(t);
            const n = validar(t);
            if (n !== null) p.onCambio(n);
          }}
          onBlur={() => {
            const n = leerNumero(entrada);
            if (n !== null && !error) setEntrada(texto(n, decimales, p.sinMiles));
          }}
        />
        {p.unidad && (
          <span class="campo__unidad" aria-hidden="true">
            {p.unidad}
          </span>
        )}
      </div>
    </Campo>
  );
}
