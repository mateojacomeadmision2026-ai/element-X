import { useMemo } from 'react'
import { label, radialPlot, type Orbital } from '../../chemistry/quantum/hydrogen'
const fmt = (x: number) => x.toLocaleString('es-ES', { maximumFractionDigits: 2 })
export default function Radial({ o, other }: { o: Orbital; other?: Orbital }) {
  const a = useMemo(() => radialPlot(o), [o]),
    b = useMemo(() => other && radialPlot(other), [other])
  const max = Math.max(a.extent, b?.extent ?? 0),
    peak = Math.max(a.peak, b?.peak ?? 0)
  const x = (r: number) => (300 * r) / max
  function trace(series: typeof a) {
    return series.values
      .map(
        (v, i) =>
          (i ? 'L' : 'M') +
          x((i * series.extent) / 280).toFixed(2) +
          ' ' +
          (84 - (78 * v) / peak).toFixed(2),
      )
      .join('')
  }
  return (
    <div className="qPlot">
      <div className="qTitle">
        <b>Probabilidad radial</b>
        <small>r² |R(r)|²</small>
      </div>
      <svg
        role="img"
        aria-label={
          'Máximo radial en ' +
          fmt(a.mode) +
          ' radios de Bohr. Nodos en ' +
          (a.nodes.map(fmt).join(', ') || 'ningún radio positivo')
        }
        viewBox="-3 0 306 106"
      >
        <defs>
          <linearGradient id="qFill" x2="0" y2="1">
            <stop stopColor="var(--blue)" stopOpacity=".42" />
            <stop offset="1" stopColor="var(--blue)" stopOpacity=".04" />
          </linearGradient>
        </defs>
        {[12, 48, 84].map((h) => (
          <path key={h} d={'M0 ' + h + 'h300'} stroke="var(--border)" />
        ))}
        <path d={trace(a) + 'L' + x(a.extent) + ' 84H0Z'} fill="url(#qFill)" />
        {a.nodes.map((r) => (
          <path key={r} d={'M' + x(r) + ' 8V84'} stroke="var(--muted)" strokeDasharray="3 4" />
        ))}
        <path d={trace(a)} fill="none" stroke="var(--link)" strokeWidth="2.3" />
        {b && (
          <path
            d={trace(b)}
            fill="none"
            stroke="var(--comparison)"
            strokeDasharray="5 3"
            strokeWidth="2"
          />
        )}
        <circle cx={x(a.mode)} cy={84 - (78 * a.peak) / peak} r="3.5" fill="var(--link)" />
        {[0, 0.5, 1].map((t) => (
          <text
            key={t}
            x={x(max * t)}
            y="101"
            fontSize={11}
            textAnchor={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'}
            fill="var(--muted)"
          >
            {fmt(max * t)}
            {t === 1 ? ' a₀' : ''}
          </text>
        ))}
      </svg>
      <small>
        Radio más probable ·{' '}
        <b>
          {label(o)} {fmt(a.mode)} a₀
        </b>
        {other && b && (
          <>
            {' '}
            ·{' '}
            <strong>
              {label(other)} {fmt(b.mode)} a₀
            </strong>
          </>
        )}
      </small>
    </div>
  )
}
