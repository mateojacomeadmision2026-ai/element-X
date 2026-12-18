import { useId } from 'react'
import { shells, type Atom } from '../chemistry/elements'

// Schematic projection for the table. The atlas has a separate, on-demand renderer.
export function AtomArt({ e }: { e: Atom }) {
  const id = useId().replace(/:/g, '')
  const url = (s: string) => 'url(#' + id + s + ')'
  const levels = shells(e)
  const size = e.isotope.a
  const r = Math.min(14, 24 / Math.cbrt(size))
  const core = Array.from({ length: size }, (_, i) => {
    const a = i * 2.39996
    const dist = size === 1 ? 0 : Math.sqrt((i + 0.3) / size) * r * Math.cbrt(size) * 0.94
    const z = (Math.sin(i * 8.73) * Math.sqrt(size - i)) / Math.sqrt(size)
    return {
      x: Math.cos(a) * dist,
      y: Math.sin(a) * dist,
      z,
      proton: Math.floor(((i + 1) * e.z) / size) > Math.floor((i * e.z) / size),
    }
  }).sort((a, b) => a.z - b.z)
  return (
    <svg
      className="atomArt"
      viewBox="-143 -103 286 206"
      role="img"
      aria-label={e.name + '-' + size + '. Electrones por nivel, ' + levels.join(', ')}
    >
      <defs>
        <radialGradient id={id + 'a'}>
          <stop stopColor="#1780fe" stopOpacity=".45" />
          <stop offset=".5" stopColor="#1553e8" stopOpacity=".13" />
          <stop offset="1" stopColor="#2054d8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'b'} cx=".3" cy=".24" r=".78">
          <stop stopColor="#efffff" />
          <stop offset=".26" stopColor="#87eaff" />
          <stop offset=".62" stopColor="#228bff" />
          <stop offset="1" stopColor="#093ca4" />
        </radialGradient>
        <radialGradient id={id + 'v'} cx=".32" cy=".24" r=".8">
          <stop stopColor="#faf8ff" />
          <stop offset=".23" stopColor="#b8adff" />
          <stop offset=".63" stopColor="#7465ed" />
          <stop offset="1" stopColor="#29189c" />
        </radialGradient>
        <radialGradient id={id + 'e'}>
          <stop stopColor="white" />
          <stop offset=".18" stopColor="#a5ffff" />
          <stop offset=".32" stopColor="#32dfff" />
          <stop offset=".5" stopColor="#089bff" stopOpacity=".45" />
          <stop offset="1" stopColor="#1675ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'o'} x1="0" y1="0" x2="1" y2=".5">
          <stop stopColor="#8ffcff" />
          <stop offset=".4" stopColor="#4395ff" stopOpacity=".5" />
          <stop offset=".8" stopColor="#4076ff" />
          <stop offset="1" stopColor="#99ebff" />
        </linearGradient>
      </defs>
      <ellipse rx="143" ry="102" fill={url('a')} />
      {Array.from({ length: 108 }, (_, i) => (
        <circle
          key={i}
          cx={127 * Math.cos(147 * i) * Math.sin(i * 12)}
          cy={91 * Math.sin(i * 67) * Math.cos(12 * i)}
          r={i % 7 === 0 ? 1.2 : 0.6}
          opacity={0.17 + (i % 5) * 0.1}
          fill="#6bcfff"
        />
      ))}
      {levels.map((n, i) => {
        const radius = levels.length === 1 ? 91 : 56 + (52 * i) / (levels.length - 1)
        const height = radius * (i % 2 ? 0.37 : 0.55)
        const angle = levels.length === 2 ? (i === 0 ? 53 : -28) : i * 137 - 28
        return (
          <g key={i} transform={'rotate(' + angle + ')'}>
            <ellipse
              rx={radius}
              ry={height}
              stroke="#257ffc"
              strokeWidth="5"
              opacity=".09"
              fill="none"
            />
            <ellipse
              rx={radius}
              ry={height}
              stroke={url('o')}
              strokeWidth={levels.length > 4 ? 0.8 : 1.35}
              fill="none"
            />
            {Array.from({ length: n }, (_, j) => {
              const a = (j * 2 * Math.PI) / n + (i % 2 ? 0.38 : 0.32)
              return (
                <g
                  key={j}
                  transform={'translate(' + radius * Math.cos(a) + ' ' + height * Math.sin(a) + ')'}
                >
                  <circle r={n > 10 ? 8 : 14} fill={url('e')} />
                  <circle r={n > 10 ? 1.6 : 3} fill="white" />
                </g>
              )
            })}
          </g>
        )
      })}
      {core.map(({ x, y, z, proton }, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r * (1 + 0.2 * z)}
          fill={url(proton ? 'b' : 'v')}
          stroke="#61a4ff"
          strokeOpacity=".4"
          strokeWidth=".5"
        />
      ))}
    </svg>
  )
}
