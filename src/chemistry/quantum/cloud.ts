import { assertOrbital, distribution, type Orbital } from './hydrogen'

// Cuantiles radiales y rechazo angular con cota de la identidad de adición de armónicos.
export function sampleCloud(o: Orbital, count: number, coverage = 0.8) {
  const { l, angular } = assertOrbital(o)
  const { R, quantile } = distribution(o)
  const points = new Float32Array(count * 3),
    sign = new Float32Array(count),
    density = new Float64Array(count)
  let state = 123456789
  function uniform() {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 4294967296
  }
  let i = 0
  while (i < count) {
    const z = 2 * uniform() - 1,
      phi = 2 * Math.PI * uniform(),
      xy = Math.sqrt(1 - z * z)
    const x = xy * Math.cos(phi),
      y = xy * Math.sin(phi)
    const h = angular(x, y, z)
    if (uniform() * (2 * l + 1) >= h * h) continue
    const r = quantile(uniform())
    const psi = (R(r) * h) / Math.sqrt(4 * Math.PI)
    points[3 * i] = r * x
    points[3 * i + 1] = r * y
    points[3 * i + 2] = r * z
    sign[i] = psi < 0 ? -1 : 1
    density[i] = psi * psi
    i++
  }
  density.sort()
  const threshold = density[Math.floor(count * (1 - coverage))]
  return { points, sign, threshold, extent: quantile(0.997) }
}
