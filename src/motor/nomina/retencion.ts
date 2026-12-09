/**
 * Tipo de retención de IRPF sobre rendimientos del trabajo.
 *
 * Reproduce el «Algoritmo de cálculo del tipo de retención a cuenta del IRPF para los rendimientos del trabajo
 * personal» que publica cada año la Agencia Tributaria (arts. 80 a 89 del Reglamento del IRPF, RD 439/2007).
 * Se implementa el cálculo inicial anual; la regularización a mitad de año (art. 87 RIRPF) queda fuera de alcance.
 *
 * Como indica el algoritmo, todas las variables se usan con el máximo número de decimales salvo donde se aplican
 * explícitamente REDONDEAR1 (al céntimo, 0,005 → 0,01) o TRUNCAR (al segundo decimal).
 */
import type { Parametros2026 } from '../parametros/2026';

export type SituacionFamiliar = 1 | 2 | 3;
export type Discapacidad = 'no' | 'de33a65' | 'desde65';
export type SituacionLaboral = 'activo' | 'pensionista' | 'desempleado' | 'otra';
export type TipoContrato = 'general' | 'inferior-año' | 'especial';

export interface Descendiente {
  /** Año de nacimiento. */
  añoNacimiento: number;
  /** Año de adopción o acogimiento, si procede. */
  añoAdopcion?: number;
  /** Se computa por entero (true) o a partes iguales con el otro progenitor (false). */
  porEntero: boolean;
  discapacidad: Discapacidad;
  /** Necesita ayuda de terceras personas o tiene movilidad reducida. */
  movilidadReducida?: boolean;
}

export interface Ascendiente {
  añoNacimiento: number;
  /** Número de descendientes con los que convive (para repartir el mínimo). Mínimo 1. */
  convivencia: number;
  discapacidad: Discapacidad;
  movilidadReducida?: boolean;
}

export interface EntradaRetencion {
  /** Año del cálculo (determina las edades). */
  año: number;
  añoNacimiento: number;
  /**
   * 1: soltero, viudo, divorciado o separado con hijos a su cargo exclusivo (familia monoparental).
   * 2: casado y no separado, con cónyuge que obtiene rentas anuales no superiores a 1.500 € (excluidas las exentas).
   * 3: resto de situaciones (incluida la de quien no desea comunicar su situación familiar).
   */
  situacionFamiliar: SituacionFamiliar;
  discapacidad: Discapacidad;
  movilidadReducida?: boolean;
  situacionLaboral: SituacionLaboral;
  contrato: TipoContrato;
  movilidadGeografica: boolean;
  /** Retribuciones íntegras anuales (dinerarias y en especie), en euros. */
  retribuciones: number;
  /** Cotizaciones a la Seguridad Social del trabajador (gastos deducibles del art. 19.2.a LIRPF), en euros/año. */
  cotizaciones: number;
  descendientes: readonly Descendiente[];
  ascendientes: readonly Ascendiente[];
  /** Pensión compensatoria al cónyuge fijada judicialmente (euros/año). */
  pensionCompensatoria?: number;
  /** Anualidades por alimentos a favor de los hijos fijadas judicialmente (euros/año). */
  anualidadesAlimentos?: number;
  /** Residencia habitual y efectiva y rendimientos obtenidos en Ceuta, Melilla o La Palma. */
  ceutaMelilla?: boolean;
  /** Ha comunicado pagos por préstamo de vivienda habitual con derecho a deducción (adquirida antes de 2013). */
  prestamoVivienda?: boolean;
}

export interface ResultadoRetencion {
  /** Tipo de retención en %, truncado a dos decimales. */
  tipo: number;
  /** Importe anual de las retenciones (euros, redondeado al céntimo). */
  importe: number;
  exento: boolean;
  detalle: {
    otrosGastos: number;
    gastosDeducibles: number;
    rendimientoNeto: number;
    reduccionTrabajo: number;
    rendimientoNetoReducido: number;
    reducciones: number;
    base: number;
    minimoPersonalFamiliar: number;
    minimoContribuyente: number;
    minimoDescendientes: number;
    minimoAscendientes: number;
    minimoDiscapacidad: number;
    cuota1: number;
    cuota2: number;
    cuotaAntesLimite: number;
    limiteCuota: number | null;
    cuota: number;
    minoracionVivienda: number;
    /** Límite excluyente aplicable (por debajo no se retiene), si existe. */
    limiteExcluyente: number | null;
    tipoMinimoAplicado: boolean;
  };
}

/** Limpia el ruido de coma flotante (p. ej. 15,959999999 → 15,96) antes de redondear o truncar. */
function limpiar(x: number): number {
  return Math.round(x * 1e9) / 1e9;
}

/** REDONDEAR1: redondeo al céntimo; 0,005 se redondea a 0,01. */
export function redondear1(x: number): number {
  const signo = x < 0 ? -1 : 1;
  return (signo * Math.floor(limpiar(Math.abs(x) * 100) + 0.5)) / 100;
}

/** TRUNCAR: trunca en el segundo decimal (17,85964523 → 17,85). */
export function truncar(x: number): number {
  const signo = x < 0 ? -1 : 1;
  return (signo * Math.floor(limpiar(Math.abs(x) * 100))) / 100;
}

/** Aplica una escala progresiva (tramos con «desde» y tipo en %) a una base. */
export function aplicarEscala(base: number, escala: readonly { desde: number; tipo: number }[]): number {
  if (base <= 0) return 0;
  let cuota = 0;
  for (let i = 0; i < escala.length; i++) {
    const tramo = escala[i]!;
    const siguiente = escala[i + 1];
    if (base <= tramo.desde) break;
    const techo = siguiente ? Math.min(base, siguiente.desde) : base;
    cuota += ((techo - tramo.desde) * tramo.tipo) / 100;
  }
  return cuota;
}

function numeroHijosTabla(n: number): 0 | 1 | 2 {
  return n === 0 ? 0 : n === 1 ? 1 : 2;
}

/** Límite excluyente de retención (art. 81 RIRPF) según situación y número de descendientes. */
export function limiteExcluyente(
  par: Parametros2026['retenciones'],
  situacion: SituacionFamiliar,
  numDescendientes: number,
): number | null {
  const tabla = par.limitesExcluyentes.valor;
  const fila = situacion === 1 ? tabla.situacion1 : situacion === 2 ? tabla.situacion2 : tabla.situacion3;
  return fila[numeroHijosTabla(numDescendientes)];
}

export function calcularRetencion(
  par: Parametros2026['retenciones'],
  e: EntradaRetencion,
): ResultadoRetencion {
  if (!(e.retribuciones > 0)) throw new RangeError('Las retribuciones deben ser mayores que cero');
  if (e.cotizaciones < 0) throw new RangeError('Las cotizaciones no pueden ser negativas');
  if (e.situacionFamiliar === 1 && e.descendientes.length === 0) {
    throw new RangeError('La situación familiar 1 exige tener descendientes');
  }

  const v = <T>(x: { valor: T }) => x.valor;
  const edad = (añoNac: number) => e.año - añoNac;

  // --- Descendientes (ordenados de mayor a menor edad) ---
  const descendientes = [...e.descendientes].sort((a, b) => a.añoNacimiento - b.añoNacimiento);
  const numDes = descendientes.length;
  const entero = (d: Descendiente) => (d.porEntero ? 1 : 0.5);

  // --- Otros gastos (art. 19.2.f LIRPF) ---
  let otrosGastos = v(par.gastosGenerales);
  if (e.movilidadGeografica && e.situacionLaboral === 'activo')
    otrosGastos += v(par.incrementoMovilidadGeografica);
  if (e.situacionLaboral === 'activo') {
    if (e.discapacidad === 'desde65' || (e.discapacidad === 'de33a65' && e.movilidadReducida)) {
      otrosGastos += v(par.incrementoDiscapacidadActivo65);
    } else if (e.discapacidad === 'de33a65') {
      otrosGastos += v(par.incrementoDiscapacidadActivo33);
    }
  }
  const neto = e.retribuciones - e.cotizaciones;
  if (neto < 0) otrosGastos = 0;
  if (otrosGastos > neto) otrosGastos = Math.max(neto, 0);
  const gastosDeducibles = e.cotizaciones + otrosGastos;

  // --- Rendimiento neto y reducción por obtención de rendimientos del trabajo (art. 20 LIRPF) ---
  const rnt = Math.max(e.retribuciones - e.cotizaciones, 0);
  const r = v(par.reduccionTrabajo);
  let red20: number;
  if (rnt <= r.limiteInferior) red20 = r.importeMaximo;
  else if (rnt <= r.limiteIntermedio) red20 = r.importeMaximo - r.coeficiente1 * (rnt - r.limiteInferior);
  else if (rnt < r.limiteSuperior) red20 = r.importeIntermedio - r.coeficiente2 * (rnt - r.limiteIntermedio);
  else red20 = 0;
  red20 = redondear1(red20);
  const rntReducido = Math.max(rnt - otrosGastos - red20, 0);

  // --- Otras reducciones ---
  const pension = e.situacionLaboral === 'pensionista' ? v(par.reduccionPensionista) : 0;
  const hijos = numDes > 2 ? v(par.reduccionMasDeDosDescendientes) : 0;
  const desem = e.situacionLaboral === 'desempleado' ? v(par.reduccionDesempleado) : 0;
  const conyuge = e.pensionCompensatoria ?? 0;
  const reducciones = pension + hijos + desem + conyuge;
  const base = rntReducido > reducciones ? rntReducido - reducciones : 0;

  // --- Mínimo personal y familiar (arts. 56 a 61 LIRPF) ---
  const edadPer = edad(e.añoNacimiento);
  const minCon =
    v(par.minimoContribuyente) +
    (edadPer > 64 ? v(par.incrementoMayor65) : 0) +
    (edadPer > 74 ? v(par.incrementoMayor75) : 0);

  const importesDes = v(par.minimoDescendientes);
  let minDesG = 0;
  let minDes3 = 0;
  descendientes.forEach((d, i) => {
    const importe = importesDes[Math.min(i, importesDes.length - 1)]!;
    minDesG += importe * entero(d);
    const añoLimite = e.año - 3; // nacidos o adoptados en los 3 últimos años (2026 → > 2023)
    if (d.añoNacimiento > añoLimite) minDes3 += v(par.incrementoDescendienteMenor3) * entero(d);
    else if (d.añoAdopcion !== undefined && d.añoAdopcion >= d.añoNacimiento && d.añoAdopcion > añoLimite) {
      minDes3 += v(par.incrementoDescendienteMenor3) * entero(d);
    }
  });
  const minDes = redondear1(minDesG) + redondear1(minDes3);

  let as65 = 0;
  let as75 = 0;
  for (const a of e.ascendientes) {
    if (!(a.convivencia >= 1)) throw new RangeError('La convivencia del ascendiente debe ser al menos 1');
    const ed = edad(a.añoNacimiento);
    const computa = ed > 64 || a.discapacidad !== 'no';
    if (computa) as65 += v(par.minimoAscendiente65) / a.convivencia;
    if (ed > 74) as75 += v(par.incrementoAscendiente75) / a.convivencia;
  }
  const minAs = redondear1(as65) + redondear1(as75);

  const importeDisc = (d: Discapacidad) =>
    d === 'desde65' ? v(par.minimoDiscapacidad65) : d === 'de33a65' ? v(par.minimoDiscapacidad33) : 0;
  const necesitaAsistencia = (d: Discapacidad, movilidad?: boolean) =>
    d === 'desde65' || (d === 'de33a65' && movilidad === true);

  const minDisc =
    importeDisc(e.discapacidad) +
    (necesitaAsistencia(e.discapacidad, e.movilidadReducida) ? v(par.gastosAsistencia) : 0);
  let disDes = 0;
  let asisDes = 0;
  for (const d of descendientes) {
    disDes += importeDisc(d.discapacidad) * entero(d);
    if (necesitaAsistencia(d.discapacidad, d.movilidadReducida))
      asisDes += v(par.gastosAsistencia) * entero(d);
  }
  let disAs = 0;
  let asisAs = 0;
  for (const a of e.ascendientes) {
    disAs += importeDisc(a.discapacidad) / a.convivencia;
    if (necesitaAsistencia(a.discapacidad, a.movilidadReducida))
      asisAs += v(par.gastosAsistencia) / a.convivencia;
  }
  const minDis = minDisc + redondear1(disDes) + redondear1(disAs) + redondear1(asisDes) + redondear1(asisAs);
  const minPerFa = minCon + minDes + minAs + minDis;

  // --- Límite excluyente (art. 81 RIRPF) ---
  const limite = limiteExcluyente(par, e.situacionFamiliar, numDes);
  const limiteAjustado = limite === null ? null : limite + pension + desem;
  const exento = limiteAjustado !== null && e.retribuciones <= limiteAjustado;

  const detalleBase = {
    otrosGastos,
    gastosDeducibles,
    rendimientoNeto: rnt,
    reduccionTrabajo: red20,
    rendimientoNetoReducido: rntReducido,
    reducciones,
    base,
    minimoPersonalFamiliar: minPerFa,
    minimoContribuyente: minCon,
    minimoDescendientes: minDes,
    minimoAscendientes: minAs,
    minimoDiscapacidad: minDis,
    limiteExcluyente: limiteAjustado,
  };

  if (exento) {
    return {
      tipo: 0,
      importe: 0,
      exento: true,
      detalle: {
        ...detalleBase,
        cuota1: 0,
        cuota2: 0,
        cuotaAntesLimite: 0,
        limiteCuota: null,
        cuota: 0,
        minoracionVivienda: 0,
        tipoMinimoAplicado: false,
      },
    };
  }

  // --- Cuota de retención (art. 85 RIRPF) ---
  const escala = v(par.escala);
  const anualidades = e.anualidadesAlimentos ?? 0;
  let cuota1: number;
  let cuota2: number;
  if (anualidades > 0 && base - anualidades > 0) {
    cuota1 = aplicarEscala(base - anualidades, escala) + aplicarEscala(anualidades, escala);
    cuota2 = aplicarEscala(minPerFa + v(par.incrementoMinimoAnualidades), escala);
  } else {
    cuota1 = aplicarEscala(base, escala);
    cuota2 = aplicarEscala(minPerFa, escala);
  }
  const cuotaAntesLimite = cuota1 > cuota2 ? cuota1 - cuota2 : 0;

  // Límite del 43 % (art. 85.3 RIRPF)
  let limiteCuota: number | null = null;
  if (e.retribuciones <= v(par.limiteCuotaRetribucionMaxima) && limiteAjustado !== null) {
    limiteCuota = ((e.retribuciones - limiteAjustado) * v(par.limiteCuotaPorcentaje)) / 100;
  }
  const cuota = limiteCuota !== null && cuotaAntesLimite > limiteCuota ? limiteCuota : cuotaAntesLimite;

  // --- Tipo de retención ---
  const ceme = e.ceutaMelilla === true;
  let minoracion = 0;
  if (e.prestamoVivienda && e.retribuciones < v(par.minoracionViviendaLimiteRetribuciones)) {
    minoracion = truncar((v(par.minoracionViviendaPorcentaje) / 100) * e.retribuciones);
  }
  let diferencia = (ceme ? cuota * v(par.factorCeutaMelilla) : cuota) - minoracion;
  if (diferencia < 0) diferencia = 0;

  let tipo = truncar((diferencia / e.retribuciones) * 100);
  let tipoMinimoAplicado = false;
  const minimo =
    e.contrato === 'especial'
      ? v(ceme ? par.tipoMinimoRelacionEspecialCeutaMelilla : par.tipoMinimoRelacionEspecial)
      : e.contrato === 'inferior-año'
        ? v(ceme ? par.tipoMinimoInferiorAñoCeutaMelilla : par.tipoMinimoInferiorAño)
        : 0;
  if (tipo < minimo) {
    tipo = minimo;
    tipoMinimoAplicado = true;
  }

  const importe = redondear1((e.retribuciones * tipo) / 100);

  return {
    tipo,
    importe,
    exento: false,
    detalle: {
      ...detalleBase,
      cuota1,
      cuota2,
      cuotaAntesLimite,
      limiteCuota,
      cuota,
      minoracionVivienda: minoracion,
      tipoMinimoAplicado,
    },
  };
}
