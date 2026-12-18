import { useState } from 'react'
import { balance } from '../../chemistry/balance'
import type { Store } from '../../storage/profile'

const examples = [
  'H2 + O2 → H2O',
  'Fe + O2 → Fe2O3',
  'CH4 + O2 → CO2 + H2O',
  'Fe^2+ + Ce^4+ → Fe^3+ + Ce^3+',
]
export default function BalancePane({ store }: { store: Store }) {
  const [input, write] = useState(examples[0])
  const [result, set] = useState<ReturnType<typeof balance>>()
  const [error, warn] = useState('')
  function change(s: string) {
    write(s)
    warn('')
    set(undefined)
  }
  function solve(s: string) {
    change(s)
    try {
      set(balance(s))
      store.patch({ history: [s, ...store.profile.history.filter((f) => f !== s)].slice(0, 30) })
    } catch (err) {
      warn((err as Error).message)
    }
  }
  const history = store.profile.history.filter(
    (s) => s.includes('>') || s.includes('→') || s.includes('='),
  )
  return (
    <>
      <form
        onSubmit={(ev) => {
          ev.preventDefault()
          solve(input.trim())
        }}
      >
        <label>
          Ecuación sin coeficientes
          <input
            maxLength={256}
            className="input"
            spellCheck="false"
            value={input}
            onChange={(ev) => change(ev.target.value)}
          />
        </label>
        <div className="row calcSettings">
          <button className="primary">Balancear</button>
          <button type="button" className="link" onClick={() => change('')}>
            Limpiar
          </button>
        </div>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && (
        <section className="result" aria-live="polite">
          <h2>{result.equation}</h2>
          <p>
            1. Asigna una incógnita a cada especie. Para cada elemento, iguala el recuento de ambos
            lados. Incluye también la carga de los iones.
          </p>
          <p>
            2. La eliminación de Gauss da los coeficientes {result.coefficients.join(', ')} en el orden
            escrito, reducidos a enteros mínimos.
          </p>
          <p>3. Multiplica cada subíndice por el coeficiente de su especie y suma por lado.</p>
          <table>
            <thead>
              <tr>
                <th>Balance</th>
                <th>Reactivos</th>
                <th>Productos</th>
              </tr>
            </thead>
            <tbody>
              {result.check.map((r) => (
                <tr key={r.key}>
                  <th>{r.key}</th>
                  <td>{r.left}</td>
                  <td>{r.right}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <h3>Ejemplos resueltos</h3>
      <div className="row chips">
        {examples.map((s) => (
          <button key={s} className="control" onClick={() => solve(s)}>
            {s}
          </button>
        ))}
      </div>
      <p>
        Usa + entre especies, → o = entre lados, e- para electrones y ^2+ para una carga doble. El
        resultado conserva átomos y carga. No predice si la reacción ocurre ni completa especies
        ausentes.
      </p>
      {!!history.length && (
        <>
          <h3>Historial local</h3>
          <div className="row chips">
            {history.map((s) => (
              <button key={s} className="control" onClick={() => solve(s)}>
                {s}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
