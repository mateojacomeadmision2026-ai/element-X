import { useState } from 'react'
import { num, type Atom } from '../../chemistry/elements'

type Vertex = [number, number, number]
const corners: Vertex[] = Array.from({ length: 8 }, (_, n) => [n & 1, (n >> 1) & 1, (n >> 2) & 1])
const faces: Vertex[] = [
  [0, 0.5, 0.5],
  [1, 0.5, 0.5],
  [0.5, 0, 0.5],
  [0.5, 1, 0.5],
  [0.5, 0.5, 0],
  [0.5, 0.5, 1],
]
const basis: Vertex[] = [
  [0.25, 0.25, 0.25],
  [0.75, 0.75, 0.25],
  [0.75, 0.25, 0.75],
  [0.25, 0.75, 0.75],
]
const interior: Record<number, Vertex[]> = {
  229: [[0.5, 0.5, 0.5]],
  225: faces,
  227: [...faces, ...basis],
}
export default function Crystal({ element }: { element: Atom }) {
  const [angle, rotate] = useState(30)
  const c = element.crystal
  if (!c || !interior[c.group]) return null
  const t = (angle * Math.PI) / 180
  function project([x, y, z]: Vertex) {
    x -= 0.5
    y -= 0.5
    z -= 0.5
    const behind = z * Math.cos(t) - x * Math.sin(t)
    return {
      x: 130 + 123 * (x * Math.cos(t) + z * Math.sin(t)),
      y: 115 + 123 * (0.9165 * y - 0.4 * behind),
      depth: 0.9165 * behind + 0.4 * y,
    }
  }
  const vertices = corners.map(project)
  const sites = [...corners, ...interior[c.group]]
    .map((p, i) => ({ ...project(p), i }))
    .sort((a, b) => a.depth - b.depth)
  return (
    <details className="scientific">
      <summary>Celda cristalina · {element.symbol}</summary>
      <p>
        {c.kind} · {num(c.cell[0])} pm de arista. Proyección de una celda convencional. Las esferas
        marcan posiciones y tienen un tamaño ilustrativo.
      </p>
      <svg
        role="img"
        aria-label={'Celda de ' + element.name}
        viewBox="0 0 260 230"
        style={{ display: 'block', margin: '0 auto', maxWidth: 280 }}
      >
        {vertices.map((p, i) =>
          [1, 2, 4].map((bit) => {
            if (i & bit) return null
            const q = vertices[i | bit]
            return (
              <line
                key={i + '-' + bit}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                stroke="var(--muted)"
                strokeWidth="1.6"
                opacity=".72"
              />
            )
          }),
        )}
        {sites.map(({ x, y, depth, i }) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={9}
            stroke="var(--surface)"
            fill={i < 8 ? 'var(--link)' : i >= 14 ? '#fa9f55' : '#18bba4'}
            opacity={0.82 + depth * 0.23}
          />
        ))}
      </svg>
      <label className="row">
        Girar
        <input
          type="range"
          min="0"
          max="180"
          value={angle}
          onChange={(e) => rotate(+e.target.value)}
          style={{ flex: 1, minWidth: 0, minHeight: 44 }}
        />
        {angle}°
      </label>
      <p>
        Cada vértice aporta ⅛ de átomo.{' '}
        {c.group === 229
          ? 'El centro aporta uno entero. Total de 2 átomos por celda.'
          : 'Cada centro de cara aporta ½ átomo. ' +
            (c.group === 225
              ? 'Total de 4 átomos por celda.'
              : 'Hay cuatro posiciones interiores adicionales. Total de 8 átomos por celda.')}
      </p>
      <a
        href={'https://www.webelements.com/' + c.slug + '/crystal_structure.html'}
        target="_blank"
        rel="noreferrer"
      >
        WebElements · Grupo espacial {c.group} ↗
      </a>
    </details>
  )
}
