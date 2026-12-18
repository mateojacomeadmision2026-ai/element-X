import { it, expect } from 'vitest'
import {
  harmonics,
  wave,
  distribution,
  energy,
  radial,
  assertOrbital,
} from '../chemistry/quantum/hydrogen'
import { sampleCloud } from '../chemistry/quantum/cloud'
import { isosurface } from '../chemistry/quantum/surface'

it('valida las 16 orientaciones y los límites del modelo', () => {
  expect([0, 1, 2, 3].map((l) => harmonics.filter((h) => h.l === l).length)).toEqual([1, 3, 5, 7])
  for (const [n, index] of [
    [0, 0],
    [1, 1],
    [3, 10],
    [8, 0],
    [1, 99],
    [2.5, 1],
  ])
    expect(() => assertOrbital({ n, index })).toThrow()
})
it('1s reproduce ψ, su máximo radial, la mediana y la energía', () => {
  const o = { n: 1, index: 0 },
    d = distribution(o)
  expect(wave(o)(0, 0, 0)).toBeCloseTo(1 / Math.sqrt(Math.PI), 10)
  expect(wave(o)(1, 0, 0)).toBeCloseTo(Math.exp(-1) / Math.sqrt(Math.PI), 10)
  expect(d.mode).toBeCloseTo(1, 2)
  expect(d.quantile(0.5)).toBeCloseTo(1.33703, 4)
  expect(energy(1)).toBeCloseTo(-13.6057, 4)
  expect(energy(2)).toBeCloseTo(-3.40142, 4)
})
it('comprueba todos los niveles radiales por cuadratura independiente', () => {
  for (let n = 1; n <= 7; n++)
    for (let l = 0; l <= Math.min(3, n - 1); l++) {
      const o = { n, index: harmonics.findIndex((h) => h.l === l) }
      const R = radial(o),
        step = 0.0125
      let norm = 0,
        mean = 0
      for (let r = step / 2; r <= 240; r += step) {
        const p = (r * R(r)) ** 2 * step
        norm += p
        mean += r * p
      }
      expect(norm).toBeCloseTo(1, 6)
      expect(mean).toBeCloseTo((3 * n * n - l * (l + 1)) / 2, 6)
      const d = distribution(o)
      expect(d.integral).toBeCloseTo(1, 6)
      expect(d.nodes.length).toBe(n - l - 1)
      d.nodes.forEach((x) => expect(Math.abs(R(x))).toBeLessThan(1e-9))
    }
})
it('normalización y ortogonalidad de todos los armónicos por integración esférica', () => {
  const inner = harmonics.map(() => harmonics.map(() => 0)),
    count = 16000
  for (let i = 0; i < count; i++) {
    const z = ((i + 0.5) * 2) / count - 1,
      t = i * Math.PI * (3 - Math.sqrt(5)),
      r = Math.sqrt(1 - z * z)
    const values = harmonics.map((h) => h.angular(r * Math.cos(t), r * Math.sin(t), z))
    for (let a = 0; a < 16; a++)
      for (let b = 0; b <= a; b++) inner[a][b] += (values[a] * values[b]) / count
  }
  inner.forEach((row, a) =>
    row.slice(0, a + 1).forEach((v, b) => expect(v).toBeCloseTo(a === b ? 1 : 0, 4)),
  )
})
it('ubica nodos y cambios de fase en 2s, 2pₓ, 3d y 4f', () => {
  const s = wave({ n: 2, index: 0 }),
    p = wave({ n: 2, index: 1 })
  expect(s(2, 0, 0)).toBe(0)
  expect(s(1, 0, 0) * s(3, 0, 0)).toBeLessThan(0)
  expect(p(0, 1, 0)).toBe(0)
  expect(p(2, 0, 0)).toBe(-p(-2, 0, 0))
  expect(wave({ n: 3, index: 7 })(1, 1, 2)).toBe(0)
  expect(wave({ n: 4, index: 9 })(3, 2, 0)).toBe(0)
})
it('muestrea la ley radial de 1s y el momento angular de 2pₓ', () => {
  const s = sampleCloud({ n: 1, index: 0 }, 20000),
    p = sampleCloud({ n: 2, index: 1 }, 20000)
  let r = 0,
    m = 0
  for (let i = 0; i < 60000; i += 3) {
    r += Math.hypot(...s.points.subarray(i, i + 3))
    m += (p.points[i] / Math.hypot(...p.points.subarray(i, i + 3))) ** 2
  }
  expect(Math.abs(r / 20000 - 1.5)).toBeLessThan(0.03)
  expect(Math.abs(m / 20000 - 0.6)).toBeLessThan(0.02)
})
it('la isosuperficie 1s tiene el radio analítico del umbral', () => {
  const o = { n: 1, index: 0 },
    rho = Math.exp(-4) / Math.PI
  const mesh = isosurface(o, 4, rho, 48)
  expect(mesh.faces.length).toBeGreaterThan(0)
  let error = 0
  for (let j = 0; j < mesh.vertices.length; j += 3)
    error = Math.max(error, Math.abs(2 - Math.hypot(...mesh.vertices.subarray(j, j + 3))))
  expect(error).toBeLessThan(0.015)
})
it.each(harmonics.map((h, index) => [h.name, h.l + 1, index] as const))(
  'malla sin índices inválidos ni caras abiertas para %s',
  (_, n, index) => {
    const o = { n, index },
      c = sampleCloud(o, 2500)
    const { faces, vertices, phase } = isosurface(o, c.extent, c.threshold, 36)
    expect(phase.length).toBeGreaterThan(0)
    expect(vertices.every(Number.isFinite)).toBe(true)
    expect(faces.every((v) => v < phase.length)).toBe(true)
    expect(phase.some((v) => v < 0)).toBe(index !== 0)
    const edges = new Map<string, number>(),
      directions = new Set<string>()
    for (let i = 0; i < faces.length; i++) {
      const a = faces[i],
        b = faces[i % 3 === 2 ? i - 2 : i + 1],
        edge = [Math.min(a, b), Math.max(a, b)].join(':')
      directions.add(a + ':' + b)
      edges.set(edge, 1 + (edges.get(edge) ?? 0))
    }
    expect(directions.size).toBe(faces.length)
    expect([...edges.values()].every((n) => n === 2)).toBe(true)
  },
)
it('la superficie de 1s selecciona cerca del 80 % por integración analítica', () => {
  const o = { n: 1, index: 0 }
  const { threshold } = sampleCloud(o, 24000)
  const r = -Math.log(Math.PI * threshold) / 2
  const inside = 1 - Math.exp(-2 * r) * (1 + 2 * r + 2 * r * r)
  expect(Math.abs(inside - 0.8)).toBeLessThan(0.01)
})
it('genera las 78 combinaciones permitidas sin posiciones inválidas ni mezclar signos en una cara', () => {
  let count = 0
  for (let n = 1; n <= 7; n++)
    for (const [index, h] of harmonics.entries()) {
      if (h.l >= n) continue
      const o = { n, index }
      const cloud = sampleCloud(o, 1300)
      const mesh = isosurface(o, cloud.extent, cloud.threshold, 32)
      expect(mesh.faces.length).toBeGreaterThan(0)
      expect(mesh.vertices.every(Number.isFinite)).toBe(true)
      const sign = mesh.phase
      expect(mesh.faces.every((v, i, faces) => sign[v] === sign[faces[i - (i % 3)]])).toBe(true)
      count++
    }
  expect(count).toBe(78)
}, 20000)
