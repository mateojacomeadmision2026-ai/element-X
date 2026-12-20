import { limits, heating, phaseChange } from '../../chemistry/lab/thermal'
import { useMemo, useRef, useState } from 'react'
import {
  display,
  experiments,
  type Reading,
  series,
  type Experiment,
  type Conditions,
} from '../../chemistry/lab/experiments'

const references: Partial<Record<Experiment, string>> = {
  calorimetria: 'la temperatura del baño antes del contacto',
  titulacion: 'la equivalencia',
  sales: 'la saturación',
  dilucion: 'el doble del volumen inicial',
  precipitacion: 'el umbral Q = Kₚₛ',
  conductividad: 'la referencia de 25 °C',
}

export default function Curve({
  kind,
  p,
  reading,
  change,
}: {
  kind: Experiment
  p: Conditions
  reading: Reading
  change: (value: number) => void
}) {
  const {
    controls: [{ label, unit, min, max }],
    axis,
  } = experiments[kind]
  // Separar las placas modifica G, pero no la curva κ(T).
  const { variant } = p
  const y = kind === 'conductividad' ? 1 : p.y
  const z = kind === 'conductividad' ? 1 : p.z
  const [clock, setClock] = useState(false)
  const duration =
    kind === 'calentamiento' ? heating(p).duration : kind === 'estados' ? phaseChange(p).duration : 0
  const mass = kind === 'masa'
  const scale = kind === 'conductividad' && variant !== 'agua' ? 1000 : 1
  const legend = scale === 1000 ? 'κ (mS/cm)' : axis
  const chart = useMemo(() => {
    const state = { x: min, y, z, variant }
    const a = series(kind, state)
    const b = mass
      ? series(kind, { ...state, variant: variant === 'cerrado' ? 'abierto' : 'cerrado' })
      : []
    const values = a.concat(b).map((pt) => pt.y)
    const top = Math.max(...values),
      bottom = Math.min(...values)
    const span = top - bottom
    const floor =
      kind === 'calentamiento'
        ? -20
        : kind === 'estados'
          ? Math.min(bottom, 0)
          : mass || kind === 'calorimetria'
            ? bottom - 0.08 * span
            : 0
    const ceiling =
      kind === 'calentamiento'
        ? 120
        : kind === 'estados'
          ? Math.max(top, 0)
          : kind === 'titulacion'
            ? 14
            : mass || kind === 'calorimetria'
              ? top + 0.08 * span
              : Math.max(top * 1.08, 0.001)
    const px = (v: number) => 74 + ((v - min) / (max - min)) * 390
    const py = (v: number) => 145 - ((v - floor) / (ceiling - floor)) * 116
    const line = (points: typeof a) =>
      points.map((pt) => px(pt.x).toFixed(2) + ',' + py(pt.y).toFixed(2)).join(' ')
    return { floor, ceiling, px, py, path: line(a), other: line(b) }
  }, [min, max, kind, mass, y, z, variant])
  const { floor, ceiling, px, py, path, other } = chart
  const decimals = Math.max(0, Math.min(6, 1 - Math.floor(Math.log10((ceiling - floor) / scale))))
  const drag = useRef<number | null>(null)
  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (e.pointerId !== drag.current) return
    const matrix = e.currentTarget.getScreenCTM()
    if (matrix) {
      const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
      change(min + ((point.x - 74) / 390) * (max - min))
    }
  }
  return (
    <div className="xChart">
      <svg
        role="img"
        aria-label={legend + ' según ' + label.toLowerCase()}
        viewBox="0 0 494 200"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          const matrix = e.currentTarget.getScreenCTM()
          if (!matrix) return
          const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
          if (point.x < 65 || point.x > 475 || point.y < 16 || point.y > 157) return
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
        <text x="74" y="15">
          {legend}
        </text>
        {kind === 'calentamiento' &&
          [1, 3].map((i) => (
            <rect
              key={i}
              x={px(limits[i])}
              width={px(limits[i + 1]) - px(limits[i])}
              y="29"
              height="116"
              fill={i === 1 ? '#36bfe5' : '#f69745'}
              opacity=".16"
            />
          ))}
        {Array.from({ length: 5 }, (_, i) => {
          const value =
              kind === 'calentamiento' ? [-20, 0, 50, 100, 120][i] : floor + ((ceiling - floor) * i) / 4,
            position = min + ((max - min) * i) / 4
          return (
            <g key={i}>
              <line x1="74" x2="464" y1={py(value)} y2={py(value)} stroke="currentColor" opacity=".17" />
              <text x="65" textAnchor="end" y={py(value) + 4}>
                {display(value / scale, decimals)}
              </text>
              <text x={px(position)} y="166" textAnchor="middle">
                {clock ? display((duration * i) / 4, duration > 100 ? 1 : 2) : display(position)}
              </text>
            </g>
          )
        })}
        <text x="269" textAnchor="middle" y="191">
          {clock ? 'Tiempo (s)' : label + ' (' + unit + ')'}
        </text>
        <polygon
          points={
            '74,' + py(ceiling === 0 ? 0 : floor) + ' ' + path + ' 464,' + py(ceiling === 0 ? 0 : floor)
          }
          fill="var(--blue)"
          opacity=".1"
        />
        {other && (
          <polyline
            points={other}
            className="xOther"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            fill="none"
          />
        )}
        <polyline
          points={path}
          stroke="var(--link)"
          strokeWidth="2.7"
          fill="none"
          strokeLinejoin="round"
        />
        {reading.mark !== undefined && reading.mark <= max && (
          <line
            x1={px(reading.mark)}
            x2={px(reading.mark)}
            y1="23"
            y2="145"
            stroke="var(--link)"
            strokeDasharray="5 5"
          />
        )}
        <line
          x1={px(p.x)}
          x2={px(p.x)}
          y1={py(reading.value)}
          y2="145"
          stroke="var(--text)"
          opacity=".48"
        />
        <circle
          cx={px(p.x)}
          cy={py(reading.value)}
          r="5.5"
          fill="var(--text)"
          stroke="var(--action)"
          strokeWidth="2"
        />
      </svg>
      {duration > 0 && (
        <div className="xAxis" role="group" aria-label="Eje horizontal">
          <button aria-pressed={!clock} onClick={() => setClock(false)}>
            {label}
          </button>
          <button aria-pressed={clock} onClick={() => setClock(true)}>
            Tiempo
          </button>
        </div>
      )}
      <small>
        Toca la curva o arrastra el punto.{' '}
        {kind === 'calentamiento'
          ? 'Las franjas marcan la fusión a 0 °C y la ebullición a 100 °C.'
          : mass
            ? 'La línea discontinua muestra el sistema ' +
              (variant === 'abierto' ? 'cerrado.' : 'abierto.')
            : reading.mark !== undefined && reading.mark <= max
              ? 'La línea discontinua indica ' + references[kind] + '.'
              : ''}
      </small>
    </div>
  )
}
