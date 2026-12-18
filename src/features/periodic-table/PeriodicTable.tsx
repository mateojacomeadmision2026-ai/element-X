import { useState, useRef, useEffect, type CSSProperties, type KeyboardEvent } from 'react'
import {
  SlidersHorizontal,
  Maximize,
  Minimize,
  Columns2,
  Layers,
  Grid2X2,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react'
import {
  byZ,
  elements,
  position,
  massLabel,
  matches,
  families,
  num,
  configuration,
  type Atom,
} from '../../chemistry/elements'
import { phase, metrics, properties, scale, type Metric } from '../../chemistry/properties'
import { Select, IconButton, List, Modal } from '../../components/UI'
import { ElementPreview } from './ElementPreview'
import { Temperature } from './Temperature'
import type { Store } from '../../storage/profile'

type Props = {
  store: Store
  open: (z: number) => void
  atlas: (z: number) => void
  expanded: boolean
  expand: (f: boolean) => void
  compare: () => void
  term: string
  clear: () => void
}
const types = ['Sólido', 'Líquido', 'Gas', 'Sin datos', 'Transición', 'Fuera del modelo']
const initial = { group: '', period: '', block: '', state: '', favorites: false }
const seq = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const layouts = ['Clásica', 'Compacta', 'Extendida', 'Lista', 'Práctica']
const modes = ['Familias', 'Bloques', 'Estado físico', 'Configuración']
export default function PeriodicTable({
  store,
  open,
  atlas,
  expanded,
  expand,
  compare,
  term,
  clear,
}: Props) {
  const [mode, setMode] = useState('Familias')
  const [layout, setLayout] = useState(() =>
    matchMedia('(max-width:720px)').matches ? 'Compacta' : 'Clásica',
  )
  const [mobile, setMobile] = useState(() => matchMedia('(max-width:720px)').matches)
  useEffect(() => {
    const media = matchMedia('(max-width:720px)')
    const adapt = () => {
      setMobile(media.matches)
      setLayout((value) =>
        ['Compacta', 'Clásica'].includes(value) ? (media.matches ? 'Compacta' : 'Clásica') : value,
      )
    }
    media.addEventListener('change', adapt)
    return () => media.removeEventListener('change', adapt)
  }, [])
  const [hover, preview] = useState<number | null>(null)
  const [filters, showFilters] = useState(false)
  const [filter, setFilter] = useState(initial)
  const [highlight, choose] = useState<number[]>([])
  const [zoom, setZoom] = useState(1)
  const [temp, heat] = useState(298.15)
  const [revealed, reveal] = useState<number[]>([])
  const viewport = useRef<HTMLDivElement>(null)
  const key = mode as Metric
  const heatMap = metrics.includes(key)
  const levels = heatMap ? scale(key) : null
  const extended = layout === 'Extendida'
  const practice = layout === 'Práctica'
  const cols = extended ? 32 : 18
  const groups =
    mode === 'Bloques'
      ? ['Bloque s', 'Bloque p', 'Bloque d', 'Bloque f']
      : mode === 'Estado físico'
        ? types
        : families
  function category(e: Atom) {
    return mode === 'Bloques'
      ? 'spdf'.indexOf(e.block)
      : mode === 'Estado físico'
        ? types.indexOf(phase(e, temp))
        : e.familyId
  }
  function color(i: number) {
    return (
      'f' +
      (mode === 'Bloques' ? [5, 7, 2, 1][i] : mode === 'Estado físico' ? [2, 5, 7, 10, 1, 0][i] : i)
    )
  }
  const shown = elements.filter(
    (e) =>
      matches(e, term) &&
      (!highlight.length || highlight.includes(category(e))) &&
      (!filter.block || filter.block === e.block) &&
      (!filter.period || +filter.period === e.period) &&
      (!filter.group || +filter.group === e.group) &&
      (!filter.state || filter.state === phase(e, temp)) &&
      (!filter.favorites || store.profile.favorites.includes(e.z)),
  )
  const active = Object.values(filter).filter(Boolean).length + highlight.length
  const selected = byZ(hover ?? store.profile.last)
  const e = shown.includes(selected) ? selected : (shown[0] ?? selected)
  const toggle = (i: number) => choose((h) => (h.includes(i) ? h.filter((x) => x !== i) : [...h, i]))
  function reset() {
    setFilter(initial)
    choose([])
    preview(null)
    clear()
  }
  function move(ev: KeyboardEvent, entry: Atom) {
    const dir = (
      { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<
        string,
        number[]
      >
    )[ev.key]
    if (!dir) return
    ev.preventDefault()
    let { col, row } = position(entry, extended)
    while (col > 0 && col <= cols && row > 0 && row <= 9) {
      col += dir[0]
      row += dir[1]
      const next = shown.find((a) => {
        const p = position(a, extended)
        return p.col === col && p.row === row
      })
      if (next) {
        document.getElementById('atom-' + next.z)?.focus()
        break
      }
    }
  }
  function chooseLayout(value: string) {
    preview(null)
    setLayout(value)
    setZoom(1)
    reveal([])
    viewport.current?.scrollTo(0, 0)
  }
  const hero = <ElementPreview {...{ e, temp, store, open, atlas }} metric={heatMap ? key : null} />
  return (
    <>
      <div className="toolbar">
        <div className="title">
          <h1>Tabla periódica</h1>
          <span aria-live="polite">
            {shown.length} {shown.length === 1 ? 'elemento' : 'elementos'}
          </span>
        </div>
        <div className="controls">
          <Select
            icon={<Grid2X2 />}
            label="Vista"
            value={layout}
            onChange={(ev) => chooseLayout(ev.target.value)}
          >
            {layouts.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
          <Select
            icon={<Layers />}
            label="Color y propiedad"
            value={mode}
            onChange={(ev) => {
              setMode(ev.target.value)
              choose([])
            }}
          >
            {modes.map((x) => (
              <option key={x}>{x}</option>
            ))}
            <optgroup label="Mapas de calor">
              {metrics.map((k) => (
                <option key={k} value={k}>
                  {properties[k][0]}
                </option>
              ))}
            </optgroup>
          </Select>
          <button className="control" aria-label="Filtros" onClick={() => showFilters(true)}>
            <SlidersHorizontal />
            <span>Filtros</span>
            {!!active && <b>{active}</b>}
          </button>
          <button className="primary" aria-label="Comparar" onClick={compare}>
            <Columns2 />
            <span>Comparar</span>
          </button>
          <IconButton
            label={expanded ? 'Salir de pantalla completa' : 'Pantalla completa'}
            onClick={() => expand(!expanded)}
          >
            {expanded ? <Minimize /> : <Maximize />}
          </IconButton>
        </div>
      </div>
      {mode === 'Estado físico' && <Temperature temp={temp} heat={heat} />}
      {(active > 0 || !!term || temp !== 298.15) && (
        <div className="row filterSummary">
          {active > 0 || term ? (
            <button className="link" onClick={reset}>
              Limpiar filtros <X size={15} />
            </button>
          ) : null}
          {temp !== 298.15 && (
            <button className="link" onClick={() => heat(298.15)}>
              {num(temp)} K <RotateCcw size={15} />
            </button>
          )}
          {!shown.length && <span>Sin coincidencias</span>}
        </div>
      )}
      {practice && (
        <div className="row">
          <p>Recuerda el símbolo de cada número y toca la casilla para comprobarlo.</p>
          <button className="link" onClick={() => reveal([])}>
            Reiniciar
          </button>
        </div>
      )}
      {layout === 'Lista' ? (
        <List items={shown} open={open} store={store} />
      ) : (
        <>
          {!practice && mobile && <div className="mobileHero">{hero}</div>}
          <div
            ref={viewport}
            className={
              'viewport ' +
              (extended ? 'extended ' : '') +
              (layout === 'Compacta' ? 'compact ' : '') +
              (zoom !== 1 ? 'zoomed' : '')
            }
          >
            <div
              className="periodic"
              style={{ '--cols': cols, '--zoom': zoom } as CSSProperties}
              onMouseLeave={() => preview(null)}
            >
              {seq(cols).map((i) => {
                const group = extended ? (i <= 3 ? i : i > 17 ? i - 14 : null) : i
                if (!group) return null
                const start = group === 18 || group === 1 ? 1 : group === 2 || group > 12 ? 2 : 4
                return (
                  <span className="group" key={i} style={{ gridColumn: i + 1, gridRow: start }}>
                    {group}
                  </span>
                )
              })}
              {seq(7).map((p) => (
                <span className="period" key={p} style={{ gridColumn: 1, gridRow: p }}>
                  {p}
                </span>
              ))}
              {!practice && !extended && !mobile && <div className="heroArea">{hero}</div>}
              {elements.map((item) => {
                const { z, symbol, name } = item
                const { col, row } = position(item, extended)
                const visible = shown.includes(item)
                const hidden = practice && !revealed.includes(z)
                const value = heatMap ? item[key] : null
                const fraction = levels && value !== null ? levels.fraction(value) : 0
                const custom =
                  heatMap && value !== null
                    ? {
                        '--tone': 'hsl(' + (219 - 231 * fraction) + ' 92% 74%)',
                        '--darkTone': 'hsl(' + (219 - 231 * fraction) + ' 85% 31%)',
                      }
                    : {}
                return (
                  <button
                    key={z}
                    id={'atom-' + z}
                    className={
                      'cell ' +
                      (heatMap ? (value === null ? 'missing f10' : 'heat') : color(category(item))) +
                      (visible && !hidden && e.z === z ? ' chosen' : '') +
                      (row > 7 ? ' detached' : '')
                    }
                    style={
                      {
                        gridRow: row > 7 ? row + 1 : row,
                        gridColumn: col + 1,
                        ...custom,
                      } as CSSProperties
                    }
                    aria-label={hidden ? 'Número ' + z : name + ' · ' + symbol + ' · ' + z}
                    disabled={!visible}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse' && !hidden && visible) preview(z)
                    }}
                    onFocus={(event) => {
                      if (!hidden && event.currentTarget.matches(':focus-visible')) preview(z)
                    }}
                    onKeyDown={(ev) => move(ev, item)}
                    onClick={() => {
                      if (hidden) reveal((r) => [...r, z])
                      else {
                        preview(null)
                        open(z)
                      }
                    }}
                  >
                    <span className="number">{z}</span>
                    {store.profile.favorites.includes(z) && <span className="favoriteDot" />}
                    <strong>{hidden ? '?' : symbol}</strong>
                    {!hidden && (
                      <>
                        <span className="name">
                          {heatMap
                            ? num(value)
                            : mode === 'Configuración'
                              ? configuration(item).split(' ').at(-1)
                              : name}
                        </span>
                        <span className="mass">{massLabel(item)}</span>
                      </>
                    )}
                  </button>
                )
              })}
              {!extended &&
                [0, 1].map((i) => (
                  <div
                    key={i}
                    className={'placeholder f' + (8 + i)}
                    style={{ gridColumn: 4, gridRow: 6 + i }}
                  >
                    <b>{i === 0 ? '57–71' : '89–103'}</b>
                    <span>{i === 0 ? 'La–Lu' : 'Ac–Lr'}</span>
                  </div>
                ))}
              {!extended &&
                [0, 1].map((i) => (
                  <span
                    className={'series f' + (8 + i)}
                    key={i}
                    style={{ gridRow: 9 + i, gridColumn: '2 / 5' }}
                  >
                    {families[8 + i]}
                    <span />
                  </span>
                ))}
            </div>
          </div>
        </>
      )}
      <div className="bottomBar">
        {levels ? (
          <div className="scale">
            <div className="row">
              <strong>
                {properties[key][0]} ({properties[key][1]})
              </strong>
              {num(levels.min)}
              <i />
              {num(levels.max)}
              <span>▧ Sin datos</span>
            </div>
            <p>{properties[key][2]}</p>
          </div>
        ) : (
          <div className="legend">
            {groups.map((name, i) => (
              <button
                key={name}
                className={color(i)}
                onClick={() => toggle(i)}
                aria-pressed={highlight.includes(i)}
              >
                <i />
                {name}
              </button>
            ))}
          </div>
        )}
        {layout !== 'Lista' && (
          <div className="zoom row">
            <IconButton label="Reducir" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.25)}>
              <Minus />
            </IconButton>
            <button
              onClick={() => {
                setZoom(1)
                viewport.current?.scrollTo(0, 0)
              }}
              aria-label="Restablecer vista"
            >
              {Math.round(zoom * 100)}%
            </button>
            <IconButton label="Ampliar" disabled={zoom >= 2} onClick={() => setZoom(zoom + 0.25)}>
              <Plus />
            </IconButton>
          </div>
        )}
      </div>
      {filters && (
        <Modal title="Filtros" close={() => showFilters(false)}>
          <div className="filterGrid">
            {(
              [
                ['group', 'Grupo', seq(18)],
                ['period', 'Período', seq(7)],
                ['block', 'Bloque', ['s', 'p', 'd', 'f']],
                ['state', 'Estado a ' + num(temp) + ' K', types],
              ] as const
            ).map(([k, label, options]) => (
              <div key={k}>
                <small>{label}</small>
                <Select
                  label={label}
                  value={filter[k]}
                  onChange={(ev) => setFilter({ ...filter, [k]: ev.target.value })}
                >
                  <option value="">Todos</option>
                  {options.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </Select>
              </div>
            ))}
          </div>
          <label className="row check">
            <input
              type="checkbox"
              checked={filter.favorites}
              onChange={(ev) => setFilter({ ...filter, favorites: ev.target.checked })}
            />
            Solo favoritos
          </label>
          <div className="row">
            <button className="subtle" onClick={reset}>
              Restablecer
            </button>
            <button className="primary" onClick={() => showFilters(false)}>
              Ver resultados ({shown.length})
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
