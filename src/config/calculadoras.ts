/**
 * Catálogo único de calculadoras. El menú, el buscador, el sitemap y las «relacionadas» salen de aquí.
 * `estado: 'proximamente'` → no tiene página todavía (se muestra en el inicio como «Próximamente», sin enlace).
 */

export type Bloque = 'trabajo' | 'autonomos' | 'vivienda' | 'finanzas' | 'utilidades';
export type EstadoCalculadora = 'disponible' | 'beta' | 'proximamente';

export interface Calculadora {
  readonly slug: string;
  readonly titulo: string;
  /** Frase corta para listados y buscador. */
  readonly resumen: string;
  readonly bloque: Bloque;
  readonly estado: EstadoCalculadora;
  /** Palabras extra para el buscador (sinónimos). */
  readonly claves?: readonly string[];
  readonly relacionadas?: readonly string[];
}

export const BLOQUES: Record<Bloque, { titulo: string; descripcion: string }> = {
  trabajo: {
    titulo: 'Trabajo y nómina',
    descripcion: 'Sueldo neto, finiquito, despido, paro, bajas y pensiones.',
  },
  autonomos: {
    titulo: 'Autónomos e impuestos',
    descripcion: 'Cuota de autónomos, facturas, IVA, renta y otros impuestos.',
  },
  vivienda: { titulo: 'Vivienda', descripcion: 'Hipotecas, gastos de compraventa, alquiler y rentabilidad.' },
  finanzas: {
    titulo: 'Finanzas personales',
    descripcion: 'Ahorro, interés compuesto, inflación, préstamos y presupuesto.',
  },
  utilidades: { titulo: 'Utilidades', descripcion: 'Días hábiles, plazos, edades, viajes en coche y más.' },
};

const c = (
  slug: string,
  titulo: string,
  resumen: string,
  bloque: Bloque,
  claves: readonly string[] = [],
  estado: EstadoCalculadora = 'proximamente',
): Calculadora => ({ slug, titulo, resumen, bloque, estado, claves });

export const CALCULADORAS: readonly Calculadora[] = [
  // Bloque A — Trabajo y nómina
  c(
    'sueldo-neto',
    'Sueldo bruto a neto',
    'Cuánto cobrarás limpio al mes y al año.',
    'trabajo',
    ['nomina', 'salario', 'irpf', 'neto'],
    'disponible',
  ),
  c(
    'sueldo-bruto',
    'Sueldo neto a bruto',
    'Qué bruto necesitas para cobrar un neto concreto.',
    'trabajo',
    ['inverso', 'salario', 'negociar'],
    'disponible',
  ),
  c(
    'retencion-irpf',
    'Retención de IRPF en nómina',
    'El porcentaje de IRPF que te deben retener.',
    'trabajo',
    ['irpf', 'retencion', 'nomina'],
    'disponible',
  ),
  c('finiquito', 'Finiquito', 'Salario pendiente, vacaciones y pagas extra al dejar un trabajo.', 'trabajo', [
    'baja voluntaria',
    'liquidacion',
  ]),
  c(
    'indemnizacion-despido',
    'Indemnización por despido',
    'Improcedente, objetivo, fin de contrato o ERE.',
    'trabajo',
    ['despido', 'improcedente', 'ere'],
  ),
  c('paro', 'Prestación por desempleo', 'Cuánto cobrarás de paro y durante cuánto tiempo.', 'trabajo', [
    'desempleo',
    'sepe',
    'paro',
  ]),
  c(
    'coste-trabajador',
    'Coste de un trabajador para la empresa',
    'Salario más cotizaciones a cargo de la empresa.',
    'trabajo',
    ['empresa', 'seguridad social'],
  ),
  c(
    'horas-extra',
    'Horas extra, nocturnidad y precio por hora',
    'Cuánto vale tu hora normal, extra y nocturna.',
    'trabajo',
    ['hora', 'nocturnidad'],
  ),
  c(
    'baja-incapacidad-temporal',
    'Baja por incapacidad temporal',
    'Cuánto cobras cada día de baja médica.',
    'trabajo',
    ['baja medica', 'it', 'enfermedad'],
  ),
  c(
    'pension-jubilacion',
    'Pensión de jubilación',
    'Pensión estimada y edad legal de jubilación.',
    'trabajo',
    ['jubilacion', 'pension'],
  ),
  c('dias-vacaciones', 'Días de vacaciones', 'Cuántos días de vacaciones te corresponden.', 'trabajo', [
    'vacaciones',
  ]),
  // Bloque B — Autónomos e impuestos
  c(
    'cuota-autonomos',
    'Cuota de autónomos',
    'Tu cuota según rendimientos netos, con tarifa plana.',
    'autonomos',
    ['reta', 'autonomo', 'tarifa plana'],
  ),
  c(
    'factura-autonomo',
    'Factura de autónomo',
    'Base, IVA, retención de IRPF y total a cobrar.',
    'autonomos',
    ['factura', 'iva', 'irpf'],
  ),
  c(
    'autonomo-o-asalariado',
    'Autónomo o asalariado',
    'Qué te queda neto en cada caso con el mismo bruto.',
    'autonomos',
    ['comparar'],
  ),
  c(
    'declaracion-renta',
    'Declaración de la renta',
    'Estimación de si te sale a pagar o a devolver.',
    'autonomos',
    ['renta', 'irpf', 'hacienda'],
  ),
  c('iva', 'Calculadora de IVA', 'Añade o quita el IVA en todos los tipos.', 'autonomos', [
    'iva',
    'impuesto',
  ]),
  c(
    'ganancias-patrimoniales',
    'Impuestos por venta de acciones, fondos y cripto',
    'Lo que pagarás por tus ganancias.',
    'autonomos',
    ['acciones', 'criptomonedas', 'ahorro'],
  ),
  c(
    'itp-ajd',
    'ITP y AJD',
    'Impuesto de Transmisiones Patrimoniales y Actos Jurídicos Documentados por comunidad.',
    'autonomos',
    ['transmisiones', 'itp'],
  ),
  c(
    'plusvalia-municipal',
    'Plusvalía municipal',
    'Método objetivo y real, y cuál te conviene.',
    'autonomos',
    ['iivtnu', 'plusvalia'],
  ),
  c(
    'sucesiones-donaciones',
    'Impuesto de Sucesiones y Donaciones',
    'Estimación por comunidad autónoma.',
    'autonomos',
    ['herencia', 'donacion'],
  ),
  // Bloque C — Vivienda
  c('hipoteca', 'Calculadora de hipoteca', 'Cuota, cuadro de amortización y TAE.', 'vivienda', [
    'hipoteca',
    'cuota',
    'euribor',
  ]),
  c('amortizacion-anticipada', 'Amortización anticipada', '¿Reducir cuota o reducir plazo?', 'vivienda', [
    'amortizar',
    'hipoteca',
  ]),
  c(
    'gastos-compraventa',
    'Gastos de compraventa de vivienda',
    'Impuestos, notaría, registro y gestoría.',
    'vivienda',
    ['gastos', 'notaria', 'comprar piso'],
  ),
  c('cuanta-hipoteca', '¿Cuánta hipoteca puedo pedir?', 'Tu capacidad de endeudamiento.', 'vivienda', [
    'endeudamiento',
  ]),
  c('comprar-o-alquilar', '¿Comprar o alquilar?', 'Comparativa a 10, 20 y 30 años.', 'vivienda', [
    'alquiler',
    'compra',
  ]),
  c(
    'actualizacion-alquiler',
    'Actualización de la renta del alquiler',
    'Cuánto puede subir tu alquiler este año.',
    'vivienda',
    ['ipc', 'alquiler'],
  ),
  c(
    'rentabilidad-alquiler',
    'Rentabilidad de un piso en alquiler',
    'Rentabilidad bruta y neta de una inversión.',
    'vivienda',
    ['inversion', 'alquiler'],
  ),
  // Bloque D — Finanzas personales
  c('interes-compuesto', 'Interés compuesto', 'Cuánto crecerán tus ahorros con aportaciones.', 'finanzas', [
    'ahorro',
    'inversion',
  ]),
  c('objetivo-ahorro', 'Objetivo de ahorro', 'Cuánto ahorrar al mes para conseguir una meta.', 'finanzas', [
    'ahorrar',
  ]),
  c('fondo-emergencia', 'Fondo de emergencia', 'Cuánto dinero deberías tener de colchón.', 'finanzas', [
    'colchon',
  ]),
  c('inflacion', 'Efecto de la inflación', 'Cuánto ha perdido tu dinero con el IPC.', 'finanzas', [
    'ipc',
    'poder adquisitivo',
  ]),
  c('prestamo-personal', 'Préstamo personal', 'Cuota, TIN, TAE y coste total.', 'finanzas', [
    'credito',
    'prestamo',
  ]),
  c(
    'presupuesto-50-30-20',
    'Presupuesto 50/30/20',
    'Reparte tus ingresos entre necesidades, deseos y ahorro.',
    'finanzas',
    ['presupuesto'],
  ),
  c(
    'independencia-financiera',
    'Independencia financiera (FIRE)',
    'Cuándo podrías vivir de tus inversiones.',
    'finanzas',
    ['fire', 'jubilacion anticipada'],
  ),
  // Bloque E — Utilidades
  c(
    'dias-habiles',
    'Días hábiles entre fechas',
    'Con festivos nacionales, autonómicos y locales.',
    'utilidades',
    ['laborables', 'festivos'],
  ),
  c(
    'plazos-administrativos',
    'Plazos administrativos y judiciales',
    'Fecha de vencimiento de un plazo en días hábiles.',
    'utilidades',
    ['plazo', 'recurso'],
  ),
  c(
    'edad-y-dias-entre-fechas',
    'Edad exacta y días entre fechas',
    'Años, meses y días entre dos fechas.',
    'utilidades',
    ['edad', 'fechas'],
  ),
  c(
    'coste-viaje-coche',
    'Coste de un viaje en coche',
    'Combustible, peajes y coste real por kilómetro.',
    'utilidades',
    ['gasolina', 'viaje'],
  ),
  c('electrico-o-combustion', 'Coche eléctrico o de combustión', 'Coste total a varios años.', 'utilidades', [
    'coche electrico',
  ]),
];

export function calculadora(slug: string): Calculadora {
  const encontrada = CALCULADORAS.find((x) => x.slug === slug);
  if (!encontrada) throw new Error(`Calculadora desconocida: ${slug}`);
  return encontrada;
}

export function publicadas(): Calculadora[] {
  return CALCULADORAS.filter((x) => x.estado !== 'proximamente');
}
