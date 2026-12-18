import { useState, useRef } from 'react'
import {
  siteInfo,
  chargeLabel,
  chemicalText,
  palette,
  type Graph,
} from '../../chemistry/molecules/graph'

export type Style2D = 'developed' | 'condensed' | 'lewis'
export type Selection = { graph: Graph; active: number; select: (index: number) => void }
export function Diagram({
  graph: g,
  active,
  select,
  style,
  zoom,
  allocation,
}: Selection & {
  style: Style2D
  zoom: number
  allocation?: {
    free: number[]
    charges: number[]
    bonds: Graph['bonds']
    average?: number[]
    skeleton?: boolean
  }
}) {
  const [offset, pan] = useState({ x: 0, y: 0 })
  const start = useRef<{ x: number; y: number; scale: number } | null>(null)
  const info = g.atoms.map((_, i) => siteInfo(g, i))
  const sites = g.atoms.map((a, i) => {
    const attached = info[i].near
    const grouped =
      style === 'condensed' &&
      a.s === 'H' &&
      attached.length === 1 &&
      g.atoms[attached[0].index].s !== 'H'
    const n =
      style === 'condensed'
        ? attached.filter((b) => g.atoms[b.index].s === 'H' && a.s !== 'H').length
        : 0
    return {
      ...a,
      x: a.u,
      y: -a.v,
      grouped,
      label:
        a.s +
        (n ? 'H' + (n > 1 ? chemicalText(String(n)) : '') : '') +
        chargeLabel(allocation?.charges[i] ?? a.q),
    }
  })
  const shown = sites.filter((a) => !a.grouped)
  const xx = shown.map((a) => a.x),
    yy = shown.map((a) => a.y)
  const cx = (Math.max(...xx) + Math.min(...xx)) / 2 + offset.x
  const cy = (Math.max(...yy) + Math.min(...yy)) / 2 + offset.y
  const w = Math.max(4.5, Math.max(...xx) - Math.min(...xx) + 2) / zoom
  const h = Math.max(3.4, Math.max(...yy) - Math.min(...yy) + 2.4) / zoom
  return (
    <svg
      className="mDiagram"
      viewBox={[cx - w / 2, cy - h / 2, w, h].join(' ')}
      aria-label="Diagrama estructural"
      onPointerDown={(e) => {
        if (e.target !== e.currentTarget) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { x: e.clientX, y: e.clientY, scale: e.currentTarget.getScreenCTM()?.a || 1 }
      }}
      onPointerMove={(e) => {
        if (!start.current) return
        const { x, y, scale } = start.current
        pan({ x: offset.x + (x - e.clientX) / scale, y: offset.y + (y - e.clientY) / scale })
        start.current = { x: e.clientX, y: e.clientY, scale }
      }}
      onLostPointerCapture={() => {
        start.current = null
      }}
    >
      {(allocation?.bonds ?? g.bonds).map(({ a, b, order }, index) => {
        const target = allocation?.average?.[index] ?? order
        const count = allocation?.skeleton ? 1 : Math.ceil(target)
        const p = sites[a],
          q = sites[b]
        if (p.grouped || q.grouped) return null
        const t = Math.atan2(q.y - p.y, q.x - p.x)
        return (
          <g key={a + '-' + b}>
            {Array.from({ length: count }, (_, j) => {
              const shift = (j - (count - 1) / 2) * 0.138,
                dx = Math.sin(t) * shift,
                dy = -Math.cos(t) * shift
              return (
                <line
                  key={j}
                  x1={p.x + dx}
                  y1={p.y + dy}
                  x2={q.x + dx}
                  y2={q.y + dy}
                  stroke={allocation?.average && !Number.isInteger(target) ? '#64e4de' : '#b2c8e7'}
                  strokeDasharray={
                    allocation?.skeleton || (j >= target - 1 && target < count) ? '.09 .085' : undefined
                  }
                  strokeWidth=".05"
                />
              )
            })}
          </g>
        )
      })}
      {sites.map((a, i) => {
        if (a.grouped) return null
        const half = Math.max(0.31, 0.122 * a.label.length + 0.09)
        const n = allocation?.average ? 0 : (allocation?.free[i] ?? info[i].nonbond)
        const bonds = info[i].near.map((b) => Math.atan2(sites[b.index].y - a.y, sites[b.index].x - a.x))
        const directions: number[] = []
        // Repartir pares y electrones sin cruzar las direcciones de enlace.
        for (let j = 0; j < Math.ceil(n / 2) && style === 'lewis'; j++) {
          let best = 0,
            min = Infinity
          for (let k = 0; k < 48; k++) {
            const t = (k * Math.PI) / 24
            const dot = Math.max(-1, ...bonds.concat(directions).map((b) => Math.cos(t - b)))
            if (dot < min) {
              best = t
              min = dot
            }
          }
          directions.push(best)
        }
        return (
          <g
            key={i}
            transform={'translate(' + a.x + ' ' + a.y + ')'}
            onClick={() => select(i)}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={-half}
              y="-.31"
              width={half * 2}
              height=".62"
              rx=".31"
              fill="#14233e"
              stroke={i === active ? '#70ecff' : palette[a.s].color}
              strokeWidth={i === active ? 0.055 : 0.028}
            />
            <text
              textAnchor="middle"
              y="12"
              fontSize="35.5"
              transform="scale(.01)"
              fontWeight="600"
              fill="#f4f8ff"
            >
              {a.label}
            </text>
            {directions.map((t, k) => (
              <g key={k} transform={'rotate(' + (t * 180) / Math.PI + ')'} fill="#f3d07b">
                <circle
                  cx={0.46 + (half - 0.31) * Math.abs(Math.cos(t))}
                  cy={n === k * 2 + 1 ? 0 : -0.075}
                  r=".049"
                />
                {n > k * 2 + 1 && (
                  <circle cx={0.46 + (half - 0.31) * Math.abs(Math.cos(t))} cy=".075" r=".049" />
                )}
              </g>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
