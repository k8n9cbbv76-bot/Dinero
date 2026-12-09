/**
 * Demostración visual para elegir la dirección de diseño (decisión D2).
 * NO calcula nada: las cifras son ficticias y fijas.
 */
import { useState } from 'preact/hooks';
import { centimos } from '@/motor/comun/dinero';
import { CampoNumero } from './ui/CampoNumero';
import { Segmentado, Selector, Interruptor } from './ui/Selector';
import { Desglose, Resultado } from './ui/Resultado';
import { GraficoDonut } from './ui/GraficoDonut';

export default function DemoDiseno() {
  const [bruto, setBruto] = useState(30000);
  const [pagas, setPagas] = useState<'12' | '14'>('14');
  const [ccaa, setCcaa] = useState('madrid');
  const [hijos, setHijos] = useState(0);
  const [temporal, setTemporal] = useState(false);
  return (
    <div class="calc">
      <form
        class="formulario tarjeta"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Datos del cálculo (demostración)"
      >
        <CampoNumero
          id="demo-bruto"
          etiqueta="Sueldo bruto anual"
          valor={bruto}
          onCambio={setBruto}
          min={0}
          max={10_000_000}
          unidad="€"
          ayuda={<p>Lo que figura en tu contrato antes de impuestos y cotizaciones.</p>}
        />
        <Segmentado
          nombre="demo-pagas"
          etiqueta="Número de pagas"
          valor={pagas}
          onCambio={setPagas}
          opciones={[
            { valor: '12', texto: '12 pagas' },
            { valor: '14', texto: '14 pagas' },
          ]}
        />
        <div class="formulario__fila formulario__fila--2">
          <Selector
            id="demo-ccaa"
            etiqueta="Comunidad autónoma"
            valor={ccaa}
            onCambio={setCcaa}
            opciones={[
              { valor: 'madrid', texto: 'Comunidad de Madrid' },
              { valor: 'valencia', texto: 'Comunitat Valenciana' },
              { valor: 'andalucia', texto: 'Andalucía' },
            ]}
          />
          <CampoNumero
            id="demo-hijos"
            etiqueta="Hijos"
            valor={hijos}
            onCambio={setHijos}
            entero
            min={0}
            max={20}
          />
        </div>
        <Interruptor
          id="demo-temporal"
          etiqueta="Contrato temporal"
          descripcion="Cambia el tipo de cotización por desempleo."
          valor={temporal}
          onCambio={setTemporal}
        />
      </form>
      <div class="calc__resultado tarjeta">
        <Resultado
          etiqueta="Sueldo neto mensual"
          importe={centimos(184321)}
          detalle="en 14 pagas · cifras ficticias"
        >
          <dl class="resultado__secundarios">
            <div>
              <dt>Neto anual</dt>
              <dd>25.804,94 €</dd>
            </div>
            <div>
              <dt>Retención IRPF</dt>
              <dd>12,35 %</dd>
            </div>
          </dl>
        </Resultado>
        <Desglose
          titulo="Desglose anual (ejemplo)"
          lineas={[
            { concepto: 'Sueldo bruto', importe: centimos(3000000), tipo: 'suma' },
            {
              concepto: 'Seguridad Social',
              importe: centimos(195000),
              tipo: 'resta',
              nota: 'Cifra ficticia',
            },
            {
              concepto: 'Retención de IRPF',
              importe: centimos(300006),
              tipo: 'resta',
              nota: 'Cifra ficticia',
            },
            { concepto: 'Sueldo neto', importe: centimos(2504994), tipo: 'total' },
          ]}
        />
        <GraficoDonut
          titulo="¿A dónde va tu sueldo bruto?"
          porciones={[
            { etiqueta: 'Neto para ti', importe: centimos(2504994), color: 1 },
            { etiqueta: 'Seguridad Social', importe: centimos(195000), color: 2 },
            { etiqueta: 'IRPF', importe: centimos(300006), color: 3 },
          ]}
        />
      </div>
    </div>
  );
}
