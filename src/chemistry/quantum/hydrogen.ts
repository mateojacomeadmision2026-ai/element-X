import { validQuantum } from './numbers'

type Angular = (x: number, y: number, z: number) => number
function basis(l: number, order: number, name: string, shape: string, angular: Angular) {
  return { l, order, name, shape, angular }
}
// Armónicos reales sobre la esfera unidad. Se extrae 1/√(4π) de todos los términos.
// El signo de order distingue componentes coseno y seno, no un autovalor de Lz.
const root = Math.sqrt
export const harmonics = [
  basis(0, 0, 's', '1', () => 1),
  basis(1, 1, 'pₓ', 'x', (x) => root(3) * x),
  basis(1, -1, 'pᵧ', 'y', (_, y) => root(3) * y),
  basis(1, 0, 'pz', 'z', (_, __, z) => root(3) * z),
  basis(2, -2, 'dₓᵧ', 'xy', (x, y) => root(15) * x * y),
  basis(2, 1, 'dₓz', 'xz', (x, _, z) => root(15) * x * z),
  basis(2, -1, 'dᵧz', 'yz', (_, y, z) => root(15) * y * z),
  basis(2, 2, 'dₓ²₋ᵧ²', 'x² − y²', (x, y) => (root(15) / 2) * (x * x - y * y)),
  basis(2, 0, 'dz²', '3z² − r²', (_, __, z) => (root(5) / 2) * (3 * z * z - 1)),
  basis(3, -2, 'fₓᵧz', 'xyz', (x, y, z) => root(105) * x * y * z),
  basis(3, 0, 'fz³', 'z(5z² − 3r²)', (_, __, z) => (root(7) / 2) * z * (5 * z * z - 3)),
  basis(3, 1, 'fₓz²', 'x(5z² − r²)', (x, _, z) => root(21 / 8) * x * (5 * z * z - 1)),
  basis(3, -1, 'fᵧz²', 'y(5z² − r²)', (_, y, z) => root(21 / 8) * y * (5 * z * z - 1)),
  basis(3, 2, 'fz₍ₓ²₋ᵧ²₎', 'z(x² − y²)', (x, y, z) => (root(105) / 2) * z * (x * x - y * y)),
  basis(3, 3, 'fₓ₍ₓ²₋₃ᵧ²₎', 'x(x² − 3y²)', (x, y) => root(35 / 8) * x * (x * x - 3 * y * y)),
  basis(3, -3, 'fᵧ₍₃ₓ²₋ᵧ²₎', 'y(3x² − y²)', (x, y) => root(35 / 8) * y * (3 * x * x - y * y)),
]
export type Orbital = { n: number; index: number }
export function label({ n, index }: Orbital) {
  return n + harmonics[index].name
}
export function assertOrbital({ n, index }: Orbital) {
  const h = harmonics[index]
  if (!h || n > 7 || !validQuantum(n, h.l, h.order, 0.5)) throw RangeError('Orbital fuera del modelo.')
  return h
}
function factorial(x: number) {
  let f = 1
  for (let i = 2; i <= x; i++) f *= i
  return f
}
function laguerre(k: number, a: number, t: number) {
  let prev = 1,
    current = 1 + a - t
  if (!k) return prev
  for (let j = 2; j <= k; j++)
    [prev, current] = [current, ((2 * j - 1 + a - t) * current - (j - 1 + a) * prev) / j]
  return current
}
// Hidrógeno no relativista, núcleo fijo. r se mide en radios de Bohr.
export function radial({ n, index }: Orbital) {
  const { l } = assertOrbital({ n, index })
  const k = n - l - 1
  const norm = root(((2 / n) ** 3 * factorial(k)) / (2 * n * factorial(n + l)))
  return (r: number) => {
    const t = (2 * r) / n
    return norm * Math.exp(-t / 2) * t ** l * laguerre(k, 2 * l + 1, t)
  }
}
export function wave(o: Orbital) {
  const R = radial(o)
  const { angular } = harmonics[o.index]
  return (x: number, y: number, z: number) => {
    const r = root(x * x + y * y + z * z),
      d = r || 1
    return (R(r) * angular(x / d, y / d, z / d)) / root(4 * Math.PI)
  }
}
export const energy = (n: number) => -13.605693 / (n * n)
export function distribution(o: Orbital, steps = 4096) {
  const R = radial(o)
  const limit = 3 * o.n * o.n + 12 * o.n,
    dr = limit / steps
  const cdf = new Float64Array(steps + 1),
    nodes: number[] = []
  let previous = R(0),
    p0 = 0,
    peak = 0,
    mode = 0
  for (let i = 1; i <= steps; i++) {
    const r = i * dr,
      f = R(r),
      p = (r * f) ** 2
    if ((previous < 0 && f >= 0) || (previous > 0 && f <= 0)) {
      let a = r - dr,
        b = r
      for (let j = 0; j < 36; j++) {
        const mid = (a + b) / 2
        if (R(mid) * previous > 0) a = mid
        else b = mid
      }
      nodes.push((a + b) / 2)
    }
    if (p > peak) {
      peak = p
      mode = r
    }
    cdf[i] = cdf[i - 1] + (dr * (p + p0)) / 2
    previous = f
    p0 = p
  }
  function quantile(q: number) {
    let a = 0,
      b = steps
    const target = q * cdf[steps]
    while (b - a > 1) {
      const mid = (a + b) >> 1
      if (cdf[mid] < target) a = mid
      else b = mid
    }
    return dr * (a + (target - cdf[a]) / (cdf[b] - cdf[a] || 1))
  }
  return { nodes, mode, peak, quantile, integral: cdf[steps], R }
}
export function radialPlot(o: Orbital) {
  const { R, nodes, quantile, mode, peak } = distribution(o)
  const extent = quantile(0.999)
  const values = Array.from({ length: 281 }, (_, i) => {
    const r = (extent * i) / 280
    return (r * R(r)) ** 2
  })
  return { nodes, extent, mode, values, peak }
}
