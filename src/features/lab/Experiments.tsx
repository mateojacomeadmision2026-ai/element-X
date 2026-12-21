import { labTools } from '../../chemistry/calculators/catalog'
import { AqueousActions } from './Aqueous'
import { PhysicalActions, PhysicalHints } from './PhysicalLearning'
import { couple } from '../../chemistry/lab/physical'
import { ReactionActions, ReactionHints } from './ReactionLearning'
import ReactionGraph from './ReactionGraph'
import { observations, reactionHeat } from '../../chemistry/lab/reactions'
import {
  practiceGroups,
  isAqueous,
  isPhysical,
  isReaction,
  notebookLimit,
  optionsFor,
  accepts,
  type Entry as Row,
} from '../../chemistry/lab/conditions'
import { heating, limits, stages, phaseChange } from '../../chemistry/lab/thermal'
import { useEffect, useState, useMemo, useRef, type ReactNode } from 'react'
import { Play, Pause, Download, Minus, Plus, RotateCcw, NotebookPen, Trash2 } from 'lucide-react'
import { IconButton, Select } from '../../components/UI'
import { download, type Store } from '../../storage/profile'
import {
  experiments,
  defaults,
  measure,
  titles,
  display,
  type Experiment,
} from '../../chemistry/lab/experiments'
import Bench from './Bench'
import Curve from './Curve'
import { Explanation } from './Explanation'

// Tras arrastrar el instrumento, el navegador puede omitir el click de un toque rápido.
// Ejecutar al soltar dentro del botón y descartar solo el click de ese mismo toque.
function LabButton({
  onClick,
  children,
  ...props
}: {
  onClick: () => void
  children: ReactNode
  className: string
  disabled?: boolean
}) {
  const down = useRef<{ x: number; y: number; id: number } | null>(null)
  const handled = useRef(false)
  return (
    <button
      {...props}
      type="button"
      onPointerDown={(e) => {
        if (!e.isPrimary) return
        handled.current = false
        down.current = e.pointerType === 'touch' ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null
      }}
      onPointerCancel={() => {
        down.current = null
      }}
      onPointerUp={(e) => {
        const point = down.current
        if (!point || point.id !== e.pointerId || props.disabled) return
        down.current = null
        handled.current = true
        const { left, right, top, bottom } = e.currentTarget.getBoundingClientRect()
        const { clientX: x, clientY: y } = e
        if (
          x >= left &&
          x <= right &&
          y >= top &&
          y <= bottom &&
          Math.hypot(x - point.x, y - point.y) <= 10
        )
          onClick()
      }}
      onClick={(e) => {
        if (!handled.current || e.detail === 0) onClick()
        handled.current = false
      }}
    >
      {children}
    </button>
  )
}

function notes({ kind, p }: Row) {
  const values = [p.x, p.y, p.z]
  return [
    titles[kind] + (p.variant ? ' · ' + optionsFor(kind)?.values[p.variant] : ''),
    experiments[kind].controls
      .map((c, i) =>
        kind === 'activacion' && i > 0
          ? c.label + ' ' + observations[values[i] - 1].t + ' K'
          : c.label + ' ' + (c.unit === 'pH' ? display(values[i]) : display(values[i]) + ' ' + c.unit),
      )
      .join(' · '),
    measure(kind, p)
      .metrics.map(([k, v]) => k + ' ' + v)
      .join(' · '),
  ]
}
function Notebook({
  rows,
  clear,
  load,
  error,
}: {
  rows: Row[]
  clear: () => void
  load: (row: Row) => void
  error: boolean
}) {
  const data = useMemo(() => rows.map(notes), [rows])
  const [confirm, request] = useState(false)
  function save() {
    const header = [
      'Práctica',
      'Variables',
      'Resultados simulados',
      'Eje X',
      'Unidad X',
      'Valor X',
      'Eje Y',
      'Valor Y',
    ]
    const table = rows.map(({ kind, p }, i) => {
      const {
        axis,
        controls: [control],
      } = experiments[kind]
      return [
        ...data[i],
        control.label,
        control.unit,
        display(p.x),
        axis,
        kind === 'activacion'
          ? measure(kind, p).value.toExponential(7).replace('.', ',')
          : display(measure(kind, p).value, 7),
      ]
    })
    const file = [header, ...table]
      .map((line) => line.map((s) => '"' + s.replaceAll('"', '""') + '"').join(';'))
      .join('\r\n')
    download('element-x-laboratorio.csv', '\uFEFF' + file, 'text/csv;charset=utf-8')
  }
  return (
    <section className="xNotebook">
      <div className="row chips">
        <h3>Cuaderno · {data.length}</h3>
        <button className="control" disabled={!data.length} onClick={save}>
          <Download />
          CSV
        </button>
        {data.length > 0 &&
          (confirm ? (
            <>
              <button
                className="control"
                onClick={() => {
                  clear()
                  request(false)
                }}
              >
                Confirmar borrado
              </button>
              <button className="link" onClick={() => request(false)}>
                Cancelar
              </button>
            </>
          ) : (
            <IconButton label="Vaciar cuaderno" onClick={() => request(true)}>
              <Trash2 />
            </IconButton>
          ))}
      </div>
      <small>
        Hasta {notebookLimit} lecturas.{' '}
        {error
          ? 'Guardado temporal. Exporta el CSV antes de cerrar la app.'
          : 'Las lecturas se guardan en el perfil local y en su copia JSON.'}
      </small>
      {!!data.length && (
        <div className="xEntries">
          {data.map(([name, vars, result], i) => (
            <div key={i}>
              <b>
                {i + 1} · {name}
              </b>
              <small>{vars}</small>
              <span>{result}</span>
              <button className="link" onClick={() => load(rows[i])}>
                Recuperar lectura {i + 1}
              </button>
              {labTools[rows[i].kind] && (
                <a href={'#calculos/' + labTools[rows[i].kind] + '/' + (i + 1)}>
                  Calcular lectura {i + 1}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
const ids = Object.values(practiceGroups).flat()
export default function Experiments({
  initial,
  initialOption,
  store,
}: {
  initial?: string
  initialOption?: string
  store: Store
}) {
  const [kind, set] = useState<Experiment>(ids.find((id) => id === initial) ?? 'titulacion')
  const [p, update] = useState(() =>
    defaults(kind, accepts(kind, initialOption) ? initialOption : undefined),
  )
  const rows = store.profile.notebook
  const record = (notebook: Row[]) => store.patch({ notebook })
  const start = useRef<HTMLDivElement>(null)
  const [running, run] = useState(false)
  const [rate, setRate] = useState(10)
  const kineticClock =
    kind === 'difusion' || kind === 'velocidad' || kind === 'catalizadores' || kind === 'equilibrio'
  const timed = kineticClock || kind === 'estados' || kind === 'calentamiento'
  const duration = kineticClock
    ? experiments[kind].controls[0].max
    : kind === 'estados'
      ? phaseChange(p).duration
      : kind === 'calentamiento'
        ? heating(p).duration
        : 0
  const maximum = experiments[kind].controls[0].max
  const origin = useRef(0)
  // Cuenta tiempo real transcurrido, sin acumular redondeo ni avanzar en segundo plano.
  useEffect(() => {
    if (!running || !duration) return
    const start = performance.now()
    const tick = () => {
      const seconds = ((performance.now() - start) * rate) / 1000
      const x = Math.min(maximum, Number((origin.current + (seconds * maximum) / duration).toFixed(1)))
      update((cur) => (cur.x === x ? cur : { ...cur, x }))
      if (x === maximum) run(false)
    }
    const pause = () => {
      if (document.hidden) run(false)
    }
    const timer = window.setInterval(tick, 80)
    document.addEventListener('visibilitychange', pause)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [running, rate, maximum, duration])
  function play() {
    if (running) {
      run(false)
      return
    }
    origin.current = p.x === maximum ? 0 : p.x
    if (p.x === maximum) update({ ...p, x: 0 })
    run(true)
  }
  function recall(row: Row) {
    run(false)
    set(row.kind)
    update(row.p)
    pick(-1)
    start.current?.scrollIntoView({ block: 'start' })
    start.current?.querySelector('select')?.focus({ preventScroll: true })
  }
  const [answer, pick] = useState(-1)
  const setup = experiments[kind],
    r = measure(kind, p)
  function reset(id: Experiment) {
    run(false)
    set(id)
    update(defaults(id, id === kind ? p.variant : undefined))
    pick(-1)
  }
  function change(key: 'x' | 'y' | 'z', v: number) {
    run(false)
    const { min, max, step } = setup.controls[{ x: 0, y: 1, z: 2 }[key]]
    const value = +Math.max(min, Math.min(max, Math.round(v / step) * step)).toFixed(4)
    update((cur) => (cur[key] === value ? cur : { ...cur, [key]: value }))
  }
  const choice = optionsFor(kind)
  const next =
    kind === 'titulacion' ||
    kind === 'precipitacion' ||
    kind === 'ph' ||
    kind === 'indicadores' ||
    kind === 'neutralizacion'
      ? 1
      : kind === 'avogadro'
        ? 0.05
        : kind === 'boyle'
          ? 0.5
          : kind === 'charles' || kind === 'gaylussac'
            ? 25
            : kind === 'gases'
              ? -1
              : kind === 'conductividad'
                ? 5
                : 10
  const unit = setup.controls[0].unit
  const atLimit = kind === 'gases' ? p.x === setup.controls[0].min : p.x === setup.controls[0].max
  const labels: Record<Experiment, string> = {
    saturacion: 'A 20 °C',
    concentracion: 'Igualar volúmenes',
    ph: 'Punto neutro',
    neutralizacion: 'Sin exceso',
    indicadores: 'Mitad de cada forma',
    redox: p.x === 100 ? 'Al inicio' : 'Completar',
    pilas: p.x === 0 ? 'Al 50 %' : 'Al inicio',
    difusion: 'Duplicar σ',
    osmosis: 'A 50 mmol/L',
    boyle: 'A 4 L',
    charles: 'A 300 K',
    gaylussac: 'A 300 K',
    avogadro: 'A 0,2 mol',
    exotermicas: p.x === 100 ? 'Al inicio' : 'Completar',
    endotermicas: p.x === 100 ? 'Al inicio' : 'Completar',
    velocidad: 'Vida media',
    activacion: 'Dato central',
    catalizadores: '95 % del cambio',
    equilibrio: 'Al inicio',
    lechatelier: 'A 320 K',
    estados: p.x === maximum ? 'Al inicio' : 'Completar',
    calentamiento: p.x === maximum ? 'Al inicio' : 'Siguiente tramo',
    calorimetria: 'Igualar a 20 °C',
    titulacion: 'Equivalencia',
    dilucion: 'Duplicar volumen',
    sales: 'Saturar',
    gases: (Math.round(p.x * 10) % 2 ? '≈ ' : '') + 'Mitad del volumen',
    precipitacion: 'Umbral',
    masa: p.x === 100 ? 'Volver al inicio' : 'Completar',
    conductividad: 'A 25 °C',
  }
  const shortcuts: Partial<Record<Experiment, number>> = {
    saturacion: 20,
    redox: p.x === 100 ? 0 : 100,
    pilas: p.x === 0 ? 50 : 0,
    osmosis: 50,
    boyle: 4,
    charles: 300,
    gaylussac: 300,
    avogadro: 0.2,
    exotermicas: p.x === 100 ? 0 : 100,
    endotermicas: p.x === 100 ? 0 : 100,
    activacion: 645,
    equilibrio: 0,
    lechatelier: 320,
    calentamiento: limits.find((q) => q > p.x) ?? 0,
    estados: p.x === maximum ? 0 : maximum,
    masa: p.x === 100 ? 0 : 100,
    gases: p.x / 2,
  }
  const mark = shortcuts[kind] ?? r.mark
  function jump() {
    if (mark === undefined) return
    const step = setup.controls[0].step
    const roundUp = kind === 'sales' || kind === 'precipitacion'
    change('x', roundUp ? Math.ceil(mark / step - 1e-8) * step : mark)
  }
  return (
    <>
      <div className="row xControls" ref={start}>
        <Select label="Práctica" value={kind} onChange={(e) => reset(e.target.value as Experiment)}>
          {Object.entries(practiceGroups).map(([label, group]) => (
            <optgroup key={label} label={label}>
              {group.map((id) => (
                <option key={id} value={id}>
                  {titles[id]}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        {choice && (
          <Select
            label={choice.label}
            value={p.variant}
            onChange={(e) => {
              const v = e.target.value
              if (accepts(kind, v)) {
                run(false)
                update({ ...p, variant: v })
                pick(-1)
              }
            }}
          >
            {Object.entries(choice.values).map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </Select>
        )}
        <LabButton className="control" onClick={() => reset(kind)}>
          <RotateCcw />
          Repetir
        </LabButton>
        <LabButton
          className="primary"
          disabled={rows.length >= notebookLimit}
          onClick={() => {
            run(false)
            record([...rows, { kind, p }])
          }}
        >
          <NotebookPen />
          Anotar{rows.length ? ' · ' + rows.length : ''}
        </LabButton>
      </div>
      <div className="xSplit">
        <Bench key={kind} kind={kind} p={p} reading={r} change={change} />
        <div className="xPanel xParams">
          <h3>Controles</h3>
          {(['x', 'y', 'z'] as const).map((k, i) => {
            const { label, min, max, step, unit } = setup.controls[i]
            const output =
              kind === 'activacion' && k !== 'x'
                ? '#' + p[k] + ' · ' + observations[p[k] - 1].t + ' K'
                : unit === 'pH'
                  ? 'pH ' + display(p[k])
                  : display(p[k]) + ' ' + unit
            return (
              <div className="xDial" key={k}>
                <div>
                  <label htmlFor={'param-' + k}>{label}</label>
                  <b>{output}</b>
                </div>
                <div>
                  <IconButton
                    label={'Disminuir ' + label}
                    disabled={p[k] <= min}
                    onClick={() => change(k, p[k] - step)}
                  >
                    <Minus />
                  </IconButton>
                  <input
                    id={'param-' + k}
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={p[k]}
                    aria-valuetext={output}
                    onChange={(e) => change(k, +e.target.value)}
                  />
                  <IconButton
                    label={'Aumentar ' + label}
                    disabled={p[k] >= max}
                    onClick={() => change(k, p[k] + step)}
                  >
                    <Plus />
                  </IconButton>
                </div>
              </div>
            )
          })}
          <div className="row xPresets">
            {timed ? (
              <LabButton className="primary xPlay" onClick={play}>
                {running ? <Pause /> : <Play />}
                {running ? 'Pausar' : p.x === maximum ? 'Reiniciar' : 'Iniciar'}
              </LabButton>
            ) : (
              <LabButton className="control" disabled={atLimit} onClick={() => change('x', p.x + next)}>
                {next > 0 ? '+' : '−'}
                {Math.abs(next)} {unit}
              </LabButton>
            )}
            <LabButton
              className="control"
              disabled={
                mark === undefined || mark < setup.controls[0].min || mark > setup.controls[0].max
              }
              onClick={jump}
            >
              {labels[kind]}
            </LabButton>
          </div>
          {timed && (
            <div className="xSpeed">
              <span>Reloj</span>
              {[1, 10, 60].map((v) => (
                <button
                  key={v}
                  className="control"
                  type="button"
                  aria-label={'Velocidad ×' + v}
                  aria-pressed={rate === v}
                  onClick={() => {
                    if (rate !== v) {
                      origin.current = p.x
                      setRate(v)
                    }
                  }}
                >
                  {v}×
                </button>
              ))}
            </div>
          )}
          <p className="xReading" aria-live={running ? 'off' : 'polite'}>
            {r.message}
          </p>
        </div>
      </div>
      {kind === 'calentamiento' && (
        <div className="xStages" role="group" aria-label="Tramos de calentamiento">
          {stages.map((name, i) => (
            <button
              type="button"
              key={name}
              aria-pressed={heating(p).stage === i}
              onClick={() => change('x', (limits[i] + limits[i + 1]) / 2)}
            >
              <span>{i + 1}</span>
              {name}
            </button>
          ))}
        </div>
      )}
      {isAqueous(kind) && <AqueousActions kind={kind} p={p} apply={update} />}
      {isPhysical(kind) && (
        <PhysicalActions
          kind={kind}
          p={p}
          apply={(id, next) => {
            run(false)
            set(id)
            update(next)
            pick(-1)
          }}
        />
      )}
      {isReaction(kind) && (
        <ReactionActions
          kind={kind}
          p={p}
          apply={(id, next) => {
            run(false)
            set(id)
            update(next)
            pick(-1)
          }}
        />
      )}
      <div className="xNumbers">
        {r.metrics.map(([key, v]) => (
          <div key={key}>
            <small>{key}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className="xLearn">
        {isAqueous(kind) || isPhysical(kind) || isReaction(kind) ? (
          <ReactionGraph key={kind} kind={kind} p={p} mark={r.mark} change={(v) => change('x', v)} />
        ) : (
          <Curve key={kind} kind={kind} p={p} reading={r} change={(v) => change('x', v)} />
        )}
        <div>
          <h3>Objetivo</h3>
          <p>{setup.target}</p>
          <div className="lEquation">
            {kind === 'redox' || kind === 'pilas'
              ? couple(p.variant).equation
              : kind === 'exotermicas' || kind === 'endotermicas'
                ? reactionHeat(kind, p).equation
                : kind === 'velocidad'
                  ? (p.variant === 'ciclobutano' ? 'C₄H₈(g) → 2 C₂H₄(g)' : 'A → B') +
                    '   ·   ' +
                    setup.equation
                  : setup.equation}
          </div>
          {isPhysical(kind) && <PhysicalHints kind={kind} p={p} />}
          {isReaction(kind) && <ReactionHints kind={kind} p={p} />}
          {kind === 'estados' && (
            <small>
              Q es positivo cuando el agua recibe calor y negativo cuando lo entrega. El reloj indica
              tiempo simulado.
            </small>
          )}
          {kind === 'calentamiento' && (
            <small>
              Los cinco botones te llevan a la mitad de cada tramo. Siguiente tramo marca el inicio de la
              etapa siguiente.
            </small>
          )}
          {kind === 'calorimetria' && (
            <small>
              El termómetro de la izquierda muestra la temperatura inicial de la muestra. La sonda
              central mide el equilibrio.
            </small>
          )}
          {kind === 'masa' && (
            <small>
              La línea continua es la lectura de la balanza. Alterna entre abierto y cerrado en el
              selector Sistema.
            </small>
          )}
          {kind === 'precipitacion' && (
            <small>Prueba 2,50 mL de NaCl con los valores iniciales y añade 0,01 mL más.</small>
          )}
          {kind === 'conductividad' && (
            <small>Usa la misma muestra y elige 25 °C para comparar con la referencia del NIST.</small>
          )}
        </div>
      </div>
      <details className="xInfo" key={kind}>
        <summary>Qué ocurre a escala molecular</summary>
        <p>{setup.theory}</p>
        <Explanation kind={kind} p={p} />
        {kind === 'titulacion' && (
          <p>
            Con Δ = (CₐVₐ − CᵦVᵦ) / (Vₐ + Vᵦ), se resuelve h² − Δh − 10⁻¹⁴ = 0 para la concentración
            positiva h de H₃O⁺ en mol/L.
          </p>
        )}
        <div className="row xFoot">
          <a href={setup.source} target="_blank" rel="noreferrer">
            {setup.sourceTitle ??
              (kind === 'sales' ? 'Tabla de solubilidad' : 'OpenStax · Chemistry 2e')}{' '}
            →
          </a>
          {kind === 'sales' && <a href={'#redes/' + p.variant}>Ver red de {p.variant} →</a>}
        </div>
      </details>
      <section className="xQuiz">
        <h3>Comprueba lo aprendido</h3>
        <p>{setup.question}</p>
        <div className="row chips">
          {setup.answers.map((a, j) => (
            <button key={j} className="control" aria-pressed={answer === j} onClick={() => pick(j)}>
              {a}
            </button>
          ))}
        </div>
        {answer >= 0 && (
          <p role="status">
            <b>{setup.correct === answer ? 'Correcto.' : 'Revisa la respuesta.'}</b> {setup.reason}
          </p>
        )}
      </section>
      <Notebook error={store.error} load={recall} rows={rows} clear={() => record([])} />
    </>
  )
}
