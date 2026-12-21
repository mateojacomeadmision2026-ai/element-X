import BalancePane from './BalancePane'
import { useState, useLayoutEffect, useRef } from 'react'
import { composition } from '../../chemistry/formula'
import { num } from '../../chemistry/elements'
import type { Store } from '../../storage/profile'
import { Select } from '../../components/UI'

import { Search, ChevronRight, Calculator } from 'lucide-react'
import { normalize } from '../../chemistry/elements'
import { calcIds, catalog, categories, specialized } from '../../chemistry/calculators/catalog'
import Scientific from './Scientific'
import './calculators.css'
export default function CalculatorPane({ store, path }: { store: Store; path: string }) {
  const [, key, reading] = path.split('/')
  const id = calcIds.find((id) => id === key) ?? 'masa'
  const [q, query] = useState('')
  const menu = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const panel = menu.current
    if (!panel) return
    const item = panel.querySelector<HTMLElement>('[aria-current]')
    if (item && panel.clientHeight) {
      const delta = item.getBoundingClientRect().top - panel.getBoundingClientRect().top
      if (delta < 0 || delta + item.offsetHeight > panel.clientHeight)
        panel.scrollTop += delta - panel.clientHeight / 2
    }
    const dialog = panel.closest('dialog')
    if (dialog) dialog.scrollTop = 0
  }, [path])
  const formulas = store.profile.history.filter((f) => !/[>=→]/.test(f))
  const groups = categories
    .map(({ label, ids }) => ({
      label,
      ids: ids.filter((k) =>
        normalize(catalog[k] + ' ' + k + ' ' + label).includes(normalize(q.trim())),
      ),
    }))
    .filter((g) => g.ids.length)
  const group = categories.find((g) => g.ids.includes(id))!
  return (
    <div className="sci">
      <aside className="scDirectory">
        <label>
          <Search />
          <input
            aria-label="Buscar calculadora"
            placeholder="Buscar entre 40"
            type="search"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </label>
        <div className="scList" role="navigation" ref={menu} aria-label="Herramientas científicas">
          {groups.map(({ label, ids }) => (
            <section key={label}>
              <h3>{label}</h3>
              {ids.map((k) => (
                <a key={k} href={'#calculos/' + k} aria-current={id === k ? 'page' : undefined}>
                  {catalog[k]}
                  {id === k && <ChevronRight />}
                </a>
              ))}
            </section>
          ))}
          {!groups.length && <p>Sin coincidencias.</p>}
        </div>
      </aside>
      <div className="scMain" key={id}>
        <div className="scTop">
          <span>
            <Calculator />
            {group.label}
          </span>
          <small>
            {calcIds.indexOf(id) + 1} / {calcIds.length}
          </small>
        </div>
        <div className="scHeading">
          <h2>{catalog[id]}</h2>
          <Select
            label="Calculadora"
            value={id}
            onChange={(e) => (location.hash = 'calculos/' + e.target.value)}
          >
            {categories.map(({ label, ids }) => (
              <optgroup label={label} key={label}>
                {ids.map((k) => (
                  <option value={k} key={k}>
                    {catalog[k]}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </div>
        {id === 'balanceo' ? (
          <BalancePane store={store} />
        ) : specialized(id) ? (
          <Scientific store={store} id={id} row={Number(reading) - 1} key={path} />
        ) : (
          <>
            <div className="scShortcuts">
              <button
                className="control"
                onClick={() => (location.hash = 'calculos/' + (id === 'masa' ? 'composicion' : 'masa'))}
              >
                {id === 'masa' ? 'Composición porcentual' : 'Masa molar'}
              </button>
              <button className="control" onClick={() => (location.hash = 'calculos/balanceo')}>
                Balanceo
              </button>
            </div>
            <MassPane store={store} formulas={formulas} percentages={id === 'composicion'} />
          </>
        )}
      </div>
    </div>
  )
}
function MassPane({
  store,
  formulas,
  percentages,
}: {
  store: Store
  formulas: string[]
  percentages: boolean
}) {
  const [formula, edit] = useState('H2O')
  const [result, save] = useState<ReturnType<typeof composition> | null>(null)
  const [error, warn] = useState('')
  const [unit, units] = useState('g/mol')
  const [digits, precision] = useState(5)
  const factor = unit === 'kg/mol' ? 0.001 : 1
  const format = (value: number) => value.toPrecision(digits).replace('.', ',')
  function change(v: string) {
    edit(v)
    save(null)
    warn('')
  }
  function calculate(s: string) {
    change(s)
    try {
      save(composition(s))
      store.patch({ history: [s, ...store.profile.history.filter((f) => f !== s)].slice(0, 30) })
    } catch (e) {
      warn((e as Error).message)
    }
  }
  return (
    <>
      <form
        onSubmit={(ev) => {
          ev.preventDefault()
          calculate(formula.trim())
        }}
      >
        <label>
          Fórmula química
          <input
            className="input"
            autoComplete="off"
            spellCheck="false"
            value={formula}
            maxLength={256}
            placeholder="Ej. Ca(OH)2"
            onChange={(ev) => change(ev.target.value)}
          />
        </label>
        <div className="row calcSettings">
          <Select label="Unidad" value={unit} onChange={(ev) => units(ev.target.value)}>
            <option>g/mol</option>
            <option>kg/mol</option>
          </Select>
          <Select
            label="Cifras significativas"
            value={digits}
            onChange={(ev) => precision(+ev.target.value)}
          >
            {[2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                {n} cifras
              </option>
            ))}
          </Select>
          <button type="submit" className="primary">
            Calcular
          </button>
          <button type="button" className="link" onClick={() => change('')}>
            Limpiar
          </button>
        </div>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && (
        <section className="result" aria-live="polite">
          {percentages && (
            <div className="scComposition">
              <small>Fracción en masa</small>
              {result.rows.map((r) => (
                <div key={r.symbol}>
                  <b>{r.symbol}</b>
                  <span>
                    <i style={{ width: r.percent + '%' }} />
                  </span>
                  <strong>{format(r.percent)} %</strong>
                </div>
              ))}
            </div>
          )}
          <small>Masa por mol de la fórmula escrita</small>
          <h2>
            {format(result.total * factor)} {unit}
          </h2>
          <p>1. Cuenta los átomos y multiplica cada cantidad por su masa molar en g/mol.</p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Átomo</th>
                  <th>n × M</th>
                  <th>g/mol</th>
                  <th>% masa</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.symbol}>
                    <th>{r.symbol}</th>
                    <td>
                      {r.count} × {num(r.mass)}
                    </td>
                    <td>{num(r.subtotal)}</td>
                    <td>{format(r.percent)} %</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            2. Suma las contribuciones. M = Σ nᵢ Mᵢ ={' '}
            {result.rows.map((r) => num(r.subtotal)).join(' + ')} = {num(result.total)} g/mol.
            {factor !== 1 && ' Divide entre 1000 para convertir a kg/mol.'}
          </p>
          <p>
            3. Para cada elemento calcula 100 × nᵢ Mᵢ / M. La suma de los porcentajes puede desviarse de
            100 por redondeo.
          </p>
          {result.charge !== 0 && (
            <p>
              Carga neta {result.charge > 0 ? '+' : ''}
              {result.charge}. Se desprecia la masa de los electrones ganados o perdidos.
            </p>
          )}
        </section>
      )}
      <h3>Ejemplos resueltos</h3>
      <div className="row chips">
        {['H2O', 'Ca(OH)2', 'CuSO4·5H2O', 'K4[Fe(CN)6]', 'SO4^2-'].map((f) => (
          <button className="control" key={f} onClick={() => calculate(f)}>
            {f}
          </button>
        ))}
      </div>
      <p>
        Escribe los símbolos respetando mayúsculas. Usa · para hidratos y ^2− o ^3+ para cargas
        múltiples. Un signo solo indica carga unitaria. Un coeficiente multiplica el término que le sigue
        hasta el punto separador.
      </p>
      <p>
        Se usan pesos abreviados de CIAAW 2024. Las cifras elegidas controlan la presentación, sin
        aumentar la precisión de los datos.
      </p>
      {!!formulas.length && (
        <>
          <h3>Historial local</h3>
          <div className="row chips">
            {formulas.map((f) => (
              <button className="control" key={f} onClick={() => calculate(f)}>
                {f}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
