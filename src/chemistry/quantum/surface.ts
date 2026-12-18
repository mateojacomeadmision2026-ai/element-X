import { wave, type Orbital } from './hydrogen'

// Seis tetraedros por cubo con la misma diagonal en cada cara compartida.
// Se extraen ψ=±√ρ por separado para no unir lóbulos de distinto signo.
export function isosurface(o: Orbital, extent: number, threshold: number, resolution: number) {
  const psi = wave(o)
  const size = resolution + 1,
    plane = size * size
  // Concentrar muestras cerca del origen si hay varios nodos radiales.
  const bend = Math.min(0.86, Math.max(0, (o.n - 2) * 0.19))
  const axis = Array.from({ length: size }, (_, i) => {
    const t = (2 * i) / resolution - 1
    return extent * t * (1 - bend + bend * t * t)
  })
  const field = new Float32Array(size ** 3)
  let n = 0
  for (let z = 0; z < size; z++)
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) field[n++] = psi(axis[x], axis[y], axis[z])
  const corners = [0, 1, size, size + 1, plane, plane + 1, plane + size, plane + size + 1]
  const ring = [1, 3, 2, 6, 4, 5, 1]
  const vertices: number[] = [],
    phase: number[] = [],
    faces: number[] = []
  const iso = Math.sqrt(threshold)
  for (const s of [1, -1]) {
    const ids = new Map<number, number>()
    function cross(a: number, b: number) {
      const key = Math.min(a, b) * field.length + Math.max(a, b)
      const found = ids.get(key)
      if (found !== undefined) return found
      const t = (s * iso - field[a]) / (field[b] - field[a]),
        index = phase.length
      ids.set(key, index)
      for (const step of [1, size, plane]) {
        const u = Math.floor(a / step) % size,
          v = Math.floor(b / step) % size
        vertices.push(axis[u] + (axis[v] - axis[u]) * t)
      }
      phase.push(s)
      return index
    }
    for (let z = 0; z < resolution; z++)
      for (let y = 0; y < resolution; y++)
        for (let x = 0; x < resolution; x++) {
          const a = x + y * size + z * plane
          let mask = 0
          for (let c = 0; c < 8; c++) if (field[a + corners[c]] * s >= iso) mask |= 1 << c
          if (mask === 0 || mask === 255) continue
          for (let i = 0; i < 6; i++) {
            const inside: number[] = [],
              outside: number[] = []
            let swaps = 0
            for (const k of [0, ring[i], ring[i + 1], 7]) {
              if (mask & (1 << k)) {
                inside.push(a + corners[k])
                swaps += outside.length
              } else outside.push(a + corners[k])
            }
            if (!inside.length || !outside.length) continue
            const flip = swaps % 2 !== 0
            const [u, v, w] = inside,
              [p, q, r] = outside
            const A = cross(u, p)
            if (inside.length === 2) {
              const B = cross(u, q),
                C = cross(v, q),
                D = cross(v, p)
              if (!flip) faces.push(A, B, C, A, C, D)
              else faces.push(A, D, C, A, C, B)
            } else {
              const B = inside.length === 1 ? cross(u, q) : cross(v, p)
              const C = inside.length === 1 ? cross(u, r) : cross(w, p)
              if (flip) faces.push(A, C, B)
              else faces.push(A, B, C)
            }
          }
        }
  }
  return {
    vertices: new Float32Array(vertices),
    phase: new Float32Array(phase),
    faces: new Uint32Array(faces),
  }
}
