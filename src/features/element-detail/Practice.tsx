import { useState } from 'react'
import { Eraser } from 'lucide-react'
import { subshells, type Atom } from '../../chemistry/elements'
import { boxesFor, checkBoxes, marks, valence } from '../../chemistry/occupation'
import { Select } from '../../components/UI'

export function Lewis({ e }: { e: Atom }) {
  const count = valence(e)
  if (count === null)
    return (
      <p>
        En los bloques d y f también pueden intervenir subniveles internos en los enlaces. Un símbolo de
        puntos simple no describe bien esta valencia.
      </p>
    )
  return (
    <div className="lewis">
      <svg
        viewBox="-40 -40 80 80"
        aria-label={'Símbolo de Lewis de ' + e.name + ' con ' + count + ' puntos'}
        role="img"
      >
        <text textAnchor="middle" y="8" fontSize="24" fill="currentColor">
          {e.symbol}
        </text>
        {Array.from({ length: count }, (_, i) => (
          <circle
            key={i}
            fill="currentColor"
            r="3.1"
            cy="-30"
            cx={i >= 4 ? 6 : i + 4 < count ? -6 : 0}
            transform={'rotate(' + 90 * (i % 4) + ')'}
          />
        ))}
      </svg>
      <div>
        <b>Símbolo de Lewis</b>
        <p>
          {count} {count === 1 ? 'electrón' : 'electrones'} de valencia en la capa externa del átomo
          neutro.
        </p>
      </div>
    </div>
  )
}

export default function Practice({ e }: { e: Atom }) {
  const subs = subshells(e)
  const [target, choose] = useState(() =>
    subs.reduce((prev, s, i) => (s.count < boxesFor(s) * 2 ? i : prev), subs.length - 1),
  )
  const [answers, write] = useState(() => subs.map((s) => Array<number>(boxesFor(s)).fill(0)))
  const [tool, pick] = useState('↑')
  const [feedback, report] = useState('')
  const all = target === -1
  const active = (i: number) => all || target === i
  const size = all ? e.z : subs[target].count
  const total = answers.reduce(
    (sum, row, i) => sum + (active(i) ? row.reduce((n, m) => n + marks[m].length, 0) : 0),
    0,
  )
  function change(i: number, j: number) {
    const current = marks[answers[i][j]]
    if (current.length === 2 && tool !== 'Borrar') {
      report('Solo caben dos electrones. Usa la goma para vaciar la caja.')
      return
    }
    const next = tool === 'Borrar' ? '' : (current + tool).replace('↓↑', '↑↓')
    write(
      answers.map((row, k) => (k === i ? row.map((v, c) => (c === j ? marks.indexOf(next) : v)) : row)),
    )
    report('')
  }
  function check() {
    for (let i = 0; i < subs.length; i++) {
      if (!active(i)) continue
      const sub = subs[i],
        message = checkBoxes(sub, answers[i])
      if (!message.startsWith('Correcto') || !all) {
        report(sub.level + sub.orbital + ' · ' + message)
        return
      }
    }
    report('Correcto. Has construido la configuración neutra completa de ' + e.name.toLowerCase() + '.')
  }
  return (
    <>
      <h3>Construye la configuración de {e.name.toLowerCase()}</h3>
      <p>
        Elige el espín y toca una caja para añadir un electrón. La goma vacía la caja. Puedes practicar
        un subnivel o la configuración completa.
      </p>
      <div className="row chips">
        <Select
          label="Ejercicio"
          value={target}
          onChange={(ev) => {
            choose(+ev.target.value)
            report('')
          }}
        >
          <option value="-1">Todos los subniveles</option>
          {subs.map((s, i) => (
            <option key={i} value={i}>
              {s.level}
              {s.orbital} · {s.count} e⁻
            </option>
          ))}
        </Select>
        <b>
          {total} / {size} e⁻
        </b>
      </div>
      <div className="row chips spinTools">
        {['↑', '↓', 'Borrar'].map((t) => (
          <button
            key={t}
            className="control"
            aria-label={t === 'Borrar' ? 'Borrar caja' : 'Espín ' + t}
            aria-pressed={tool === t}
            onClick={() => pick(t)}
          >
            {t === 'Borrar' ? <Eraser /> : t + (t === '↑' ? ' +½' : ' −½')}
          </button>
        ))}
      </div>
      <div className="exercise">
        {subs.map(
          (s, i) =>
            active(i) && (
              <div key={i}>
                <b>
                  {s.level}
                  {s.orbital}
                </b>
                {answers[i].map((v, j) => (
                  <button
                    key={j}
                    aria-label={s.level + s.orbital + ' caja ' + (j + 1) + ' ' + (marks[v] || 'vacía')}
                    onClick={() => change(i, j)}
                  >
                    {marks[v]}
                  </button>
                ))}
              </div>
            ),
        )}
      </div>
      <div className="row">
        <button className="primary" onClick={check}>
          Comprobar
        </button>
        <button
          className="subtle"
          onClick={() => {
            write(answers.map((row) => row.map(() => 0)))
            report('')
          }}
        >
          Reiniciar
        </button>
      </div>
      <p role="status">{feedback}</p>
      <details className="scientific">
        <summary>Aufbau, Pauli y Hund</summary>
        <p>
          Aufbau propone llenar primero los subniveles de menor energía. La secuencia aproximada 1s, 2s,
          2p, 3s, 3p, 4s, 3d… tiene excepciones, como Cr y Cu. Aquí se usan las ocupaciones de referencia
          de la ficha.
        </p>
        <p>
          Pauli permite como máximo dos electrones en un orbital, con espines opuestos. Según Hund,
          dentro de un subnivel degenerado se maximiza el número de electrones sin pareja y con espines
          paralelos.
        </p>
      </details>
    </>
  )
}
