import { appearance } from '../../data/appearance'
import { useState, lazy, Suspense } from 'react'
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
import { mendeleev } from '../../chemistry/properties'
import { context } from '../../data/context'
import { Facts, Properties, isotopeFacts } from './Facts'
import Practice, { Lewis } from './Practice'
import './detail.css'
import { StarButton, IconButton } from '../../components/UI'
import { AtomArt } from '../../components/AtomArt'
import type { Store } from '../../storage/profile'
const Gallery = lazy(() => import('./Gallery'))
type Props = {
  e: Atom
  store: Store
  open: (z: number) => void
  atlas: (z: number) => void
  compare: (z: number) => void
  orbitals: (n: number, index: number) => void
}
export default function Detail({ e, open, store, atlas, compare, orbitals }: Props) {
  const [tab, setTab] = useState('General')
  const [a, setA] = useState(e.isotope.a)
  const iso = e.isotopes.find((i) => i.a === a)!
  const [origin, use] = context[e.symbol]
  const slug = e.z === 13 ? 'aluminium' : e.z === 55 ? 'caesium' : e.english.toLowerCase()
  const reference = 'https://periodic-table.rsc.org/element/' + e.z + '/' + slug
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
        {['General', 'Estructura', 'Propiedades', 'Isótopos', 'Usos', 'Galería', 'Practica'].map((t) => (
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
              ['Apariencia · RSC', appearance[e.symbol] ?? 'Sin descripción verificada'],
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
          <div className="elementNote">
            <small>Origen del nombre o símbolo</small>
            <p>{origin}</p>
            <a href={reference} target="_blank" rel="noreferrer">
              Royal Society of Chemistry ↗
            </a>
          </div>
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
              ['Estados de oxidación', e.oxidation ?? 'Sin datos'],
            ]}
          />
          <Lewis e={e} />
          <h3>Diagrama de orbitales</h3>
          <p>Selecciona un subnivel para ver su orbital equivalente en el modelo de hidrógeno.</p>
          <div className="orbitals">
            {subshells(e).map(({ level, orbital, count }) => {
              const boxes = 2 * 'spdf'.indexOf(orbital) + 1
              return (
                <button
                  aria-label={'Explorar ' + level + orbital + ' en hidrógeno'}
                  key={level + orbital}
                  onClick={() => orbitals(level, 'spdf'.indexOf(orbital) ** 2)}
                >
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
                </button>
              )
            })}
          </div>
          <p>
            {note} Las flechas opuestas representan espines opuestos en el mismo orbital. El orden de las
            cajas dentro de cada subnivel es convencional.
          </p>
        </>
      )}
      {tab === 'Propiedades' && <Properties e={e} />}
      {tab === 'Galería' && (
        <Suspense fallback={<p>Cargando galería…</p>}>
          <Gallery element={e} />
        </Suspense>
      )}
      {tab === 'Usos' && (
        <>
          <div className="elementNote">
            <small>Aplicaciones e investigación</small>
            <p>{use}</p>
          </div>
          <h3>Para profundizar</h3>
          <p>
            Los usos de una sustancia dependen de su forma química y, en algunos casos, del isótopo. El
            elemento libre y sus compuestos pueden tener propiedades muy distintas.
          </p>
          <p>
            <a href={reference} target="_blank" rel="noreferrer">
              Royal Society of Chemistry · {e.english} ↗
            </a>
          </p>
          <p>
            <a href={'https://pubchem.ncbi.nlm.nih.gov/element/' + e.z} target="_blank" rel="noreferrer">
              PubChem · {e.symbol} ↗
            </a>
          </p>
        </>
      )}
      {tab === 'Practica' && <Practice e={e} />}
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
              ...isotopeFacts(e, a),
              ['Estabilidad', iso.radioactive ? 'Radiactivo' : 'Estable según la tabla'],
              ['Semivida', iso.radioactive ? halfLife(iso.half) : 'No aplica'],
            ]}
          />
          <p>
            La identidad del elemento depende de los protones. Cambiar el número de neutrones modifica el
            isótopo. La abundancia es representativa y varía con la muestra. La unidad «a» indica años. ±
            expresa la incertidumbre tabulada. Las vías son una selección sin proporciones de
            ramificación.{' '}
            <a href={mendeleev} target="_blank" rel="noreferrer">
              Mendeleev 1.4.0
            </a>
          </p>
        </>
      )}
    </section>
  )
}
