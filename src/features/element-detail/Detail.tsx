import { useState } from 'react'
import { Atom as AtomIcon, Columns2, ArrowLeft, ArrowRight } from 'lucide-react'
import {
  type Atom,
  configuration,
  subshells,
  shells,
  massLabel,
  num,
  singular,
  halfLife,
} from '../../chemistry/elements'
import { propertiesRows, properties } from '../../chemistry/properties'
import { StarButton, IconButton } from '../../components/UI'
import { AtomArt } from '../../components/AtomArt'
import type { Store } from '../../storage/profile'
type Props = {
  e: Atom
  store: Store
  open: (z: number) => void
  atlas: (z: number) => void
  compare: (z: number) => void
}
function Facts({ rows }: { rows: string[][] }) {
  return (
    <dl>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export default function Detail({ e, open, store, atlas, compare }: Props) {
  const [tab, setTab] = useState('General')
  const [a, setA] = useState(e.isotope.a)
  const iso = e.isotopes.find((i) => i.a === a)!
  const note =
    e.z >= 103
      ? 'Configuración teórica o predicha para este elemento pesado.'
      : 'Configuración de referencia del átomo neutro en estado fundamental.'
  return (
    <section className={'detail f' + e.familyId}>
      <div className="intro row">
        <AtomArt e={{ ...e, isotope: iso }} />
        <div>
          <small>
            {e.symbol} · Z = {e.z}
          </small>
          <div className="row">
            <h2>{e.name}</h2>
            <StarButton store={store} e={e} />
          </div>
          <b>{singular[e.familyId]}</b>
        </div>
      </div>
      <div className="row navigate">
        <IconButton label="Elemento anterior" disabled={e.z === 1} onClick={() => open(e.z - 1)}>
          <ArrowLeft />
        </IconButton>
        <button className="primary" onClick={() => atlas(e.z)}>
          <AtomIcon />
          Atlas 3D
        </button>
        <button className="control" onClick={() => compare(e.z)}>
          <Columns2 />
          Comparar
        </button>
        <IconButton label="Elemento siguiente" disabled={e.z === 118} onClick={() => open(e.z + 1)}>
          <ArrowRight />
        </IconButton>
      </div>
      <div className="tabs">
        {['General', 'Estructura', 'Propiedades', 'Isótopos'].map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'General' && (
        <>
          <Facts
            rows={[
              ['Nombre en inglés', e.english],
              ['Período · grupo · bloque', [e.period, e.group ?? '—', e.block].join(' · ')],
              ['Estado a 25 °C y 1 atm', e.state],
              ['Configuración electrónica', configuration(e)],
              ['Estados de oxidación publicados', e.oxidation ?? 'Sin datos'],
              [
                'Descubrimiento según PubChem',
                e.year === 'Ancient' ? 'Antigüedad' : (e.year ?? 'Sin datos'),
              ],
              ...(e.mass !== null
                ? [
                    ['Peso atómico estándar', e.weight!.replace(',', ' – ').replaceAll('.', ',')],
                    ['Valor abreviado', massLabel(e) + ' ± ' + num(Number(e.uncertainty))],
                  ]
                : [['Isótopo de referencia', e.symbol + '-' + e.ref]]),
            ]}
          />
          <p>
            {e.mass !== null
              ? 'El peso atómico relativo es adimensional. La CIAAW usa intervalos cuando varía la composición isotópica natural. Los dígitos entre paréntesis expresan la incertidumbre en las últimas cifras.'
              : 'No hay peso atómico estándar. Los corchetes indican el número másico de un núcleo de referencia.'}
          </p>
          <p>
            {note} La fecha de descubrimiento puede diferir de la del aislamiento. Las familias de los
            superpesados se asignan por su posición.
          </p>
        </>
      )}
      {tab === 'Estructura' && (
        <>
          <Facts
            rows={[
              [e.symbol + '-' + a, 'Átomo neutro'],
              ['Protones', String(e.z)],
              ['Neutrones', String(a - e.z)],
              ['Electrones', String(e.z)],
              ['Electrones por nivel', shells(e).join(' · ')],
              ['Configuración abreviada', configuration(e)],
              ['Configuración completa', configuration(e, true)],
            ]}
          />
          <h3>Diagrama de orbitales</h3>
          <div className="orbitals">
            {subshells(e).map(({ level, orbital, count }) => {
              const boxes = 2 * 'spdf'.indexOf(orbital) + 1
              return (
                <div key={level + orbital}>
                  <small>
                    {level}
                    {orbital}
                  </small>
                  {Array.from({ length: boxes }, (_, i) => (
                    <span key={i}>
                      {count > i ? '↑' : ''}
                      {count > i + boxes ? '↓' : ''}
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
          <p>
            {note} Las flechas opuestas representan espines opuestos en el mismo orbital. El orden de las
            cajas dentro de cada subnivel es convencional.
          </p>
        </>
      )}
      {tab === 'Propiedades' && (
        <>
          <Facts rows={propertiesRows(e)} />
          <p>
            {properties.density[2]} Fusión y ebullición a 101,325 kPa. Conductividad a 25 °C. Primera
            ionización en fase gaseosa, {e.ionType?.toLowerCase() ?? 'sin datos'}. Solo se listan
            afinidades positivas. Los radios dependen de la definición.
          </p>
          <p>
            Fuentes de referencia · CIAAW 2024, PubChem y Mendeleev 1.4.0. Los valores tabulados pueden
            incluir estimaciones.
          </p>
        </>
      )}
      {tab === 'Isótopos' && (
        <>
          <h3>Isótopos seleccionados</h3>
          <div className="row chips">
            {e.isotopes.map((i) => (
              <button key={i.a} className="control" aria-pressed={a === i.a} onClick={() => setA(i.a)}>
                {e.symbol}-{i.a}
              </button>
            ))}
          </div>
          <Facts
            rows={[
              ['Número másico', String(a)],
              ['Neutrones', a + ' − ' + e.z + ' = ' + (a - e.z)],
              ['Abundancia natural', iso.abundance === null ? 'Sin datos' : num(iso.abundance) + ' %'],
              ['Estabilidad', iso.radioactive ? 'Radiactivo' : 'Estable según la tabla'],
              ['Semivida', iso.radioactive ? halfLife(iso.half) : 'No aplica'],
            ]}
          />
          <p>
            La identidad del elemento depende de los protones. Cambiar el número de neutrones modifica el
            isótopo. La abundancia es representativa y varía con la muestra. La unidad «a» indica años.
          </p>
        </>
      )}
    </section>
  )
}
