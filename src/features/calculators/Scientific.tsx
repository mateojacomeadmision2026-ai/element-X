import { useState } from 'react'
import { BookOpenCheck, FlaskConical, History, Equal } from 'lucide-react'
import { Select } from '../../components/UI'
import { tools } from '../../chemistry/calculators'
import { calculate, formula, initial } from '../../chemistry/calculators/engine'
import { choices } from '../../chemistry/calculators/units'
import { type ScientificId, type SavedCalc, labTools } from '../../chemistry/calculators/catalog'
import { titles } from '../../chemistry/lab/conditions'
import { fromReading } from '../../chemistry/calculators/bridge'
import type { Store } from '../../storage/profile'

function replaceAt(values: string[], i: number, value: string) {
  return values.map((v, j) => (i === j ? value : v))
}
export default function Scientific({ store, id, row }: { store: Store; id: ScientificId; row: number }) {
  const modes = tools[id]
  const entries = store.profile.notebook
  const source = entries[row]
  const linked = source && labTools[source.kind] === id ? fromReading(source) : undefined
  const [state, set] = useState(() => linked ?? initial(id, modes[0]))
  const [visible, show] = useState(!!linked)
  const [feedback, report] = useState(
    linked
      ? 'Lectura ' + (row + 1) + ' · ' + titles[source.kind]
      : Number.isInteger(row)
        ? 'Lectura no disponible. Se muestra el ejemplo.'
        : '',
  )
  const { mode, digits, values, units, output } = state
  const t = modes[mode]
  const history = store.profile.calculations.filter((item) => item.id === id && modes[item.mode])
  function edit(patch: Partial<SavedCalc>, keep = false) {
    set({ ...state, ...patch })
    if (!keep) {
      show(false)
      report('')
    }
  }
  function run(s: SavedCalc, caption = '') {
    try {
      calculate(modes[s.mode], s)
      set(s)
      show(true)
      report(caption)
      const record = JSON.stringify(s)
      const records = [
        s,
        ...store.profile.calculations.filter((item) => JSON.stringify(item) !== record),
      ].slice(0, 30)
      while (JSON.stringify(records).length > 24000) records.pop()
      store.patch({ calculations: records })
    } catch (error) {
      show(false)
      report((error as Error).message)
    }
  }
  const labels = choices(t.output)
  const result = visible ? calculate(t, state) : null
  return (
    <>
      {modes.length > 1 && (
        <div className="scMode">
          <span>{id === 'unidades' ? 'Magnitud' : 'Operación'}</span>
          <Select
            label={id === 'unidades' ? 'Magnitud' : 'Operación'}
            value={mode}
            onChange={(e) => {
              const next = +e.target.value
              edit(initial(id, modes[next], next, digits))
            }}
          >
            {modes.map(({ name }, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      )}
      <div className="scFormula">
        <span>Fórmula</span>
        <b>{formula(t)}</b>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(state)
        }}
      >
        <div className="scFields">
          {t.fields.map(({ label, dim }, i) => {
            const list = choices(dim)
            return (
              <div key={label} className={dim === 'text' ? 'scText' : ''}>
                <label htmlFor={'sci-' + i}>{label}</label>
                <div>
                  <input
                    id={'sci-' + i}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="input"
                    maxLength={dim === 'text' ? 256 : 50}
                    placeholder={dim === 'text' ? t.fields[i].example : '0'}
                    value={values[i]}
                    onChange={(e) => edit({ values: replaceAt(values, i, e.target.value) })}
                  />
                  {list.length > 1 ? (
                    <Select
                      label={'Unidad de ' + label}
                      value={units[i]}
                      onChange={(e) => edit({ units: replaceAt(units, i, e.target.value) })}
                    >
                      {list.map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </Select>
                  ) : (
                    units[i] && units[i] !== '1' && <small>{units[i]}</small>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <div className="scBar">
          {labels.length > 1 && (
            <div>
              <small>Resultado en</small>
              <Select
                label="Unidad del resultado"
                value={output}
                onChange={(e) => edit({ output: e.target.value }, true)}
              >
                {labels.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </Select>
            </div>
          )}
          {id !== 'empirica' && id !== 'molecular' && (
            <div>
              <small>Precisión</small>
              <Select
                label="Cifras significativas"
                value={digits}
                onChange={(e) => edit({ digits: +e.target.value }, true)}
              >
                {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>
                    {n} cifras
                  </option>
                ))}
              </Select>
            </div>
          )}
          <button className="primary" type="submit">
            <Equal />
            Calcular
          </button>
          <button type="button" className="link" onClick={() => edit({ values: values.map(() => '') })}>
            Limpiar
          </button>
        </div>
      </form>
      {feedback && <p role={visible ? 'status' : 'alert'}>{feedback}</p>}
      {result && (
        <section className="result scResult" aria-live="polite">
          <small>Resultado</small>
          <h2>{result.answer}</h2>
          <h3>Procedimiento</h3>
          <ol>
            {result.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
      )}
      <div className="scExtras">
        <button
          className="control"
          onClick={() => run(initial(id, t, mode, digits), 'Ejemplo resuelto · ' + t.name)}
        >
          <BookOpenCheck />
          Ejemplo resuelto
        </button>
        {entries.some((e) => labTools[e.kind] === id) && (
          <Select
            label="Cargar lectura"
            icon={<FlaskConical />}
            value=""
            onChange={(e) => {
              const index = Number(e.target.value),
                source = entries[index]
              const data = source && fromReading(source)
              if (data && data.id === id)
                run({ ...data, digits }, 'Lectura ' + (index + 1) + ' · ' + titles[source.kind])
            }}
          >
            <option value="" disabled>
              Del cuaderno
            </option>
            {entries.map(
              ({ kind }, i) =>
                labTools[kind] === id && (
                  <option key={i} value={i}>
                    {i + 1} · {titles[kind]}
                  </option>
                ),
            )}
          </Select>
        )}
      </div>
      <p className="scLimit">{t.limit}</p>
      <small>
        Admite coma o punto decimal y notación como 2e-4. Las cifras elegidas redondean la respuesta. El
        cálculo usa los datos sin redondear.
      </small>
      {!!history.length && (
        <section className="scHistory">
          <h3>
            <History />
            Historial local
          </h3>
          {history.map((item, i) => (
            <button key={i} onClick={() => run(item, 'Cálculo recuperado')}>
              <span>{modes[item.mode].name}</span>
              <b>
                {item.values
                  .map((v, j) => v + ' ' + (item.units[j] === '1' ? '' : item.units[j]))
                  .join(' · ')}
              </b>
            </button>
          ))}
        </section>
      )}
    </>
  )
}
