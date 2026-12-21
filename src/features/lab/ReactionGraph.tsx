import { useMemo, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import {
  controls,
  optionsFor,
  titles,
  type ChartKind,
  type Conditions,
} from '../../chemistry/lab/conditions'
import { reactionPlots, reactionPoints } from '../../chemistry/lab/reactionPlots'
import { fmt } from '../../chemistry/lab/reactionPractices'
import { kinetics, observations } from '../../chemistry/lab/reactions'
import { download } from '../../storage/profile'

type Props = { kind: ChartKind; p: Conditions; mark?: number; change: (value: number) => void }
const csvNumber = (value: number) => Number(value.toPrecision(10)).toString().replace('.', ',')
const axisNumber = (value: number) =>
  Math.abs(value) < 1e-10 ? '0' : fmt(value, Math.abs(value) < 1 ? 4 : 2)
export default function ReactionGraph({ kind, p, mark, change }: Props) {
  const [view, select] = useState(0)
  const { x, y, z, variant } = p
  const [axis, a, b] = controls[kind]
  const { min, max } = axis
  const plots = reactionPlots(kind, p),
    mode = view < plots.length ? view : 0,
    plot = plots[mode]
  const chart = useMemo(() => {
    const rows = reactionPoints(kind, { x: min, y, z, variant }, mode, false)
    const values = rows.flatMap(({ y, other, third }) => [y, other ?? y, third ?? y])
    if (kind === 'activacion') values.push(...observations.map((o) => o.k))
    const top = Math.max(...values),
      bottom = Math.min(...values)
    const temp =
      (kind === 'pilas' && mode === 0) ||
      (mode === 1 && (kind === 'exotermicas' || kind === 'endotermicas'))
    const lo = temp ? bottom - (top - bottom) * 0.08 : Math.min(0, bottom * 1.05)
    const hi = temp ? top + (top - bottom) * 0.08 : Math.max(1e-6, top * 1.05)
    const px = (v: number) => 74 + ((v - min) / (max - min)) * 394
    const py = (v: number) => 150 - ((v - lo) / (hi - lo)) * 116
    const path = (key: 'y' | 'other' | 'third') =>
      rows.map((r) => px(r.x).toFixed(2) + ',' + py(r[key] ?? 0).toFixed(2)).join(' ')
    return {
      lo,
      hi,
      px,
      py,
      primary: path('y'),
      secondary: rows[0].other === undefined ? '' : path('other'),
      tertiary: rows[0].third === undefined ? '' : path('third'),
    }
  }, [kind, mode, y, z, variant, min, max])
  const { lo, hi, px, py, primary, secondary, tertiary } = chart
  const [first, second, third] = plot.at(x)
  const drag = useRef<number | null>(null)
  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (drag.current !== e.pointerId) return
    const matrix = e.currentTarget.getScreenCTM()
    if (!matrix) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    change(min + ((pt.x - 74) / 394) * (max - min))
  }
  function save() {
    const label = titles[kind] + (variant ? ' · ' + optionsFor(kind)?.values[variant] : '')
    const records = reactionPoints(kind, p, mode)
    const header = [
      'Práctica',
      a.label + ' (' + (a.unit || 'K') + ')',
      b.label + ' (' + (b.unit || 'K') + ')',
      axis.label + ' (' + axis.unit + ')',
      plot.primary + ' · ' + plot.axis,
    ]
    if (plot.secondary) header.push(plot.secondary + ' · ' + plot.axis)
    if (plot.tertiary) header.push(plot.tertiary + ' · ' + plot.axis)
    if (kind === 'activacion') header.push('Dato de HI · ' + plot.axis)
    const firstValue = kind === 'activacion' ? observations[y - 1].t : y
    const lastValue = kind === 'activacion' ? observations[z - 1].t : z
    const rows = records.map((r) => {
      const row = [label, csvNumber(firstValue), csvNumber(lastValue), csvNumber(r.x), csvNumber(r.y)]
      if (r.other !== undefined) row.push(csvNumber(r.other))
      if (r.third !== undefined) row.push(csvNumber(r.third))
      if (kind === 'activacion') {
        const v = observations.find((o) => o.t === r.x)
        row.push(v ? csvNumber(v.k) : '')
      }
      return row
    })
    const csv = [header, ...rows]
      .map((row) => row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(';'))
      .join('\r\n')
    download('element-x-' + kind + '-' + (mode + 1) + '.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8')
  }
  const interval = kind === 'velocidad' && !tertiary ? kinetics(p) : null
  return (
    <div className="xChart rxChart">
      <div className="rxLegend">
        <span>
          {plot.primary}
          {tertiary && ' · ' + fmt(first, 4)}
        </span>
        {secondary && (
          <span>
            {plot.secondary}
            {tertiary && second !== undefined && ' · ' + fmt(second, 4)}
          </span>
        )}
        {tertiary && third !== undefined && (
          <span>
            {plot.tertiary} · {fmt(third, 4)}
          </span>
        )}
        {kind === 'activacion' && <span>Datos de HI</span>}
      </div>
      <svg
        role="img"
        aria-label={plot.axis + ' según ' + axis.label.toLowerCase()}
        viewBox="0 0 506 204"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          const matrix = e.currentTarget.getScreenCTM()
          if (!matrix) return
          const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
          if (pt.x < 62 || pt.x > 480 || pt.y < 21 || pt.y > 159) return
          drag.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={move}
        onPointerUp={(e) => {
          move(e)
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <text x="74" y="17">
          {plot.axis}
        </text>
        {Array.from({ length: 5 }, (_, i) => {
          const t = min + ((max - min) * i) / 4,
            v = lo + ((hi - lo) * i) / 4
          return (
            <g key={i}>
              <path d={'M74 ' + py(v) + 'h394'} stroke="currentColor" opacity=".22" />
              <text x="67" textAnchor="end" y={py(v) + 4}>
                {kind === 'pilas' && !mode
                  ? fmt(v, 4)
                  : hi - lo < 0.1 && lo > 0
                    ? fmt(v, 3)
                    : axisNumber(v)}
              </text>
              <text x={px(t)} y="169" textAnchor="middle">
                {fmt(t, kind === 'avogadro' ? 4 : 2)}
              </text>
            </g>
          )
        })}
        {interval && (
          <rect
            x={px(interval.left)}
            width={px(interval.right) - px(interval.left)}
            y="34"
            height="116"
            fill="var(--link)"
            opacity=".13"
          />
        )}
        <text x="271" y="196" textAnchor="middle">
          {axis.label} ({axis.unit})
        </text>
        {lo < 0 && <path d={'M74 ' + py(0) + 'h394'} stroke="currentColor" opacity=".5" />}
        <polyline points={primary} stroke="var(--link)" strokeWidth="2.8" fill="none" />
        {secondary && (
          <polyline
            points={secondary}
            className="xOther"
            strokeDasharray="6 4"
            strokeWidth="2.6"
            fill="none"
          />
        )}
        {tertiary && (
          <polyline
            points={tertiary}
            stroke="var(--order)"
            strokeDasharray="1 5"
            strokeLinecap="round"
            strokeWidth="3"
            fill="none"
          />
        )}
        {kind === 'activacion' &&
          observations.map((o) => (
            <circle key={o.t} cx={px(o.t)} cy={py(o.k)} r="4.8" className="rxDot" />
          ))}
        {interval && !mode && (
          <g stroke="var(--text)" strokeWidth="1.7" fill="var(--text)">
            <line
              x1={px(interval.left)}
              y1={py(interval.begin)}
              x2={px(interval.right)}
              y2={py(interval.end)}
            />
            <circle cx={px(interval.left)} cy={py(interval.begin)} r="2.4" />
            <circle cx={px(interval.right)} cy={py(interval.end)} r="2.4" />
          </g>
        )}
        {mark !== undefined && mark <= max && (
          <line
            x1={px(mark)}
            x2={px(mark)}
            y1="30"
            y2="150"
            stroke="var(--link)"
            strokeDasharray="4 4"
          />
        )}
        <line x1={px(x)} x2={px(x)} y1="32" y2="150" stroke="var(--text)" opacity=".4" />
        {third !== undefined && <circle cx={px(x)} cy={py(third)} r="5" fill="var(--order)" />}
        {second !== undefined && <circle cx={px(x)} cy={py(second)} r="5" className="rxDot" />}
        <circle
          cx={px(x)}
          cy={py(first)}
          r="5"
          fill="var(--text)"
          stroke="var(--action)"
          strokeWidth="2"
        />
      </svg>
      <div className="xAxis">
        {plots.length > 1 &&
          plots.map((v, i) => (
            <button key={v.label} type="button" aria-pressed={i === mode} onClick={() => select(i)}>
              {v.label}
            </button>
          ))}
        <button type="button" className="control" onClick={save} aria-label="Descargar curva CSV">
          <Download />
          Curva CSV
        </button>
      </div>
      <small>
        Toca la gráfica para mover la lectura.{' '}
        {tertiary
          ? 'Concentraciones de A en mol/L al mismo tiempo. La vertical discontinua indica la vida media del orden seleccionado.'
          : interval
            ? 'La franja marca el intervalo de medida y la vertical discontinua, la vida media.'
            : kind === 'difusion' && mark !== undefined && mark <= max
              ? 'La vertical discontinua indica cuándo se duplica σ.'
              : kind === 'osmosis' && mark !== undefined && mark <= max
                ? 'La vertical discontinua marca la concentración de equilibrio.'
                : ['boyle', 'charles', 'gaylussac', 'avogadro'].includes(kind)
                  ? 'La vertical discontinua señala el estado de referencia.'
                  : kind === 'catalizadores' && mark !== undefined && mark <= max
                    ? 'La vertical discontinua señala el 95 % del cambio en la ruta activa.'
                    : ''}
      </small>
    </div>
  )
}
