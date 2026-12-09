/**
 * Datos del titular del sitio para el Aviso legal (art. 10 de la Ley 34/2002, LSSI) y la Política de privacidad (RGPD).
 * PENDIENTE (decisión D3): el propietario debe rellenarlos antes de publicar con dominio propio.
 * Mientras un campo sea null, la página muestra «[PENDIENTE]».
 */
export const TITULAR: {
  nombre: string | null;
  nif: string | null;
  domicilio: string | null;
  email: string | null;
} = {
  nombre: null,
  nif: null,
  domicilio: null,
  email: null,
};

export const PENDIENTE = '[PENDIENTE]';

export function dato(valor: string | null): string {
  return valor ?? PENDIENTE;
}

/** Fecha de la última actualización de los textos legales. */
export const ACTUALIZACION_LEGAL = '2026-12-09';
