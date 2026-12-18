import { useState } from 'react'
import { Columns2, Axis3D, SlidersHorizontal } from 'lucide-react'
import { Select } from '../../components/UI'
import { energy, harmonics, label, assertOrbital, type Orbital } from '../../chemistry/quantum/hydrogen'
import Stage, { useModel, type Sample } from './Stage'
import Radial from './Radial'
import type { Display } from './viewer'
import './lab.css'

const levels = [1, 2, 3, 4, 5, 6, 7]
const energyLabel = (n: number) => energy(n).toFixed(3).replace('.', ',') + ' eV'
function start(o: Orbital) {
  try {
    assertOrbital(o)
    return o
  } catch {
    return { n: 3, index: 4 }
  }
}

export default function Lab(initial: Orbital) {
  const [o, pick] = useState(() => start(initial))
  const [spin, flip] = useState(0.5)
  const [reference, pin] = useState<Sample>()
  const [display, set] = useState<Display>({
    mode: 'Mixta',
    density: 0.65,
    opacity: 0.78,
    cut: 'Completo',
    phase: true,
    axes: true,
  })
  const { sample, error, restart } = useModel(o)
  const h = harmonics[o.index],
    { l, order } = h
  function adjust(p: Partial<Display>) {
    set((v) => ({ ...v, ...p }))
  }
  function level(n: number) {
    pick({ n, index: l < n ? o.index : (n - 1) ** 2 })
  }
  function compare() {
    if (reference) pin(undefined)
    else if (sample) {
      pin(sample)
      level(o.n === 7 ? 6 : o.n + 1)
    }
  }
  return (
    <section className="quantum">
      <div className="qGrid">
        <div className="qLeft">
          <Stage {...{ sample, reference, display, error, restart }} />
          <div className="qTools">
            <div className="qSegment">
              {(['Mixta', 'Superficie', 'Nube'] as const).map((mode) => (
                <button key={mode} aria-pressed={display.mode === mode} onClick={() => adjust({ mode })}>
                  {mode}
                </button>
              ))}
            </div>
            <Select
              label="Plano de corte"
              value={display.cut}
              onChange={(ev) => adjust({ cut: ev.target.value })}
            >
              <option>Completo</option>
              {['X', 'Y', 'Z'].map((axis) => (
                <option value={axis} key={axis}>
                  Corte {axis} ≤ 0
                </option>
              ))}
            </Select>
            <button
              className="control"
              disabled={!reference && !sample}
              onClick={compare}
              aria-pressed={!!reference}
            >
              <Columns2 />
              {reference ? 'Quitar comparación' : 'Comparar'}
            </button>
          </div>
          <details className="qSettings">
            <summary>
              <SlidersHorizontal />
              Ajustes de visualización
            </summary>
            <div className="row chips">
              <label>
                Puntos · {Math.round(display.density * 24000)}
                <input
                  aria-label="Cantidad de puntos"
                  type="range"
                  min=".05"
                  max="1"
                  step=".05"
                  value={display.density}
                  onChange={(ev) => adjust({ density: +ev.target.value })}
                />
              </label>
              <label>
                Opacidad · {Math.round(display.opacity * 100)} %
                <input
                  aria-label="Opacidad de superficie"
                  type="range"
                  min=".1"
                  max="1"
                  step=".05"
                  value={display.opacity}
                  onChange={(ev) => adjust({ opacity: +ev.target.value })}
                />
              </label>
              <button
                className="control"
                aria-pressed={display.phase}
                onClick={() => adjust({ phase: !display.phase })}
              >
                Fases
              </button>
              <button
                className="control"
                aria-pressed={display.axes}
                onClick={() => adjust({ axes: !display.axes })}
              >
                <Axis3D /> Ejes
              </button>
            </div>
          </details>
          <small>
            {reference
              ? 'Izquierda fija. Cambia el orbital de la derecha. Cada figura se encuadra por separado y la gráfica usa una escala común.'
              : 'En 3D, arrastra para girar y pellizca para ampliar. Los colores indican el signo de ψ. La carga del electrón siempre es negativa.'}
          </small>
        </div>
        <div className="qRight">
          <div className="qTitle">
            <h2>{label(o)}</h2>
            <span>Hidrógeno · {energyLabel(o.n)}</span>
          </div>
          <small>Nivel principal · n</small>
          <div className="qSegment">
            {levels.map((n) => (
              <button
                key={n}
                aria-label={'Nivel ' + n}
                aria-pressed={o.n === n}
                onClick={() => level(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="qParams">
            <div>
              <small>Subnivel · ℓ = {l}</small>
              <div className="qSegment">
                {[...'spdf'].map((k, i) => (
                  <button
                    key={k}
                    aria-pressed={l === i}
                    disabled={i >= o.n}
                    onClick={() => pick({ ...o, index: i * i })}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <small>Espín · mₛ</small>
              <div className="qSegment">
                {[0.5, -0.5].map((s) => (
                  <button key={s} aria-pressed={spin === s} onClick={() => flip(s)}>
                    {s > 0 ? '↑ +½' : '↓ −½'}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="qTitle">
            <small>Orbital real</small>
            <small>{order ? 'Combina m = ±' + Math.abs(order) : 'm = 0'}</small>
          </div>
          <Select
            label="Orbital real"
            value={o.index}
            onChange={(ev) => pick({ ...o, index: +ev.target.value })}
          >
            {harmonics.map(
              (v, i) =>
                v.l === l && (
                  <option key={i} value={i}>
                    {label({ n: o.n, index: i })} · {v.shape}
                  </option>
                ),
            )}
          </Select>
          <div className="qNodes">
            <span>
              <b>{o.n - l - 1}</b> {o.n - l === 2 ? 'Nodo radial' : 'Nodos radiales'}
            </span>
            <span>
              <b>{l}</b> {l === 1 ? 'Nodo angular' : 'Nodos angulares'}
            </span>
          </div>
          <Radial o={o} other={reference?.o} />
        </div>
      </div>
      <details className="qReading">
        <summary>Cómo leer la nube y las ecuaciones</summary>
        <p>
          En hidrógeno, ψ = Rₙℓ(r) Y(θ, φ). La parte radial depende de la distancia y la parte angular de
          la dirección. Para {label(o)}, el factor angular es proporcional a {h.shape}
          {l > 0 ? ' sobre la esfera unidad' : ''}. Sus ceros marcan los nodos angulares.
        </p>
        <p>
          La nube muestrea la densidad |ψ|². Las dos fases pueden interferir. El umbral de densidad de la
          superficie se estima para encerrar el 80 % de la probabilidad. Durante el giro se muestra una
          selección de sus vértices y se recupera la superficie completa al soltar. La malla puede perder
          detalles internos a n alto. Usa el corte y la gráfica para explorar los nodos radiales marcados
          con líneas verticales.
        </p>
        <p>
          La probabilidad en una capa fina es r²|R(r)|² dr. El eje horizontal mide radios de Bohr (a₀ ≈
          52,92 pm). El área bajo la curva completa vale uno. La gráfica termina en el 99,9 % acumulado
          de cada distribución.
        </p>
        <p>
          ℓ va de 0 a n − 1. Aquí se exploran ℓ ≤ 3. En la base compleja, m toma valores enteros de −ℓ a
          +ℓ. En la base real, salvo m = 0, las orientaciones combinan dos valores opuestos de m. El
          espín elegido ({spin > 0 ? '+½' : '−½'}) no modifica la densidad espacial de este modelo.
        </p>
        <p>
          Se modela un electrón en hidrógeno con núcleo fijo, sin relatividad. En otros elementos la
          repulsión electrónica y el apantallamiento cambian la distribución y la energía. Abrir un
          subnivel desde una ficha muestra su análogo en hidrógeno.
        </p>
        <a href="https://dlmf.nist.gov/18.39" target="_blank" rel="noreferrer">
          NIST · Modelo de Coulomb
        </a>{' '}
        ·{' '}
        <a href="https://dlmf.nist.gov/14.30" target="_blank" rel="noreferrer">
          Armónicos esféricos
        </a>
      </details>
      <details className="qReading">
        <summary>Niveles de energía del hidrógeno</summary>
        <p>
          La energía Eₙ ≈ −13,606 eV / n² se aproxima a cero al aumentar n. Elige un nivel para
          explorarlo. Las barras muestran |Eₙ| en escala lineal.
        </p>
        {[...levels].reverse().map((n) => (
          <button key={n} className="qEnergy" aria-pressed={o.n === n} onClick={() => level(n)}>
            n = {n}
            <span>
              <i style={{ width: 100 / n ** 2 + '%' }} />
            </span>
            {energyLabel(n)}
          </button>
        ))}
      </details>
    </section>
  )
}
