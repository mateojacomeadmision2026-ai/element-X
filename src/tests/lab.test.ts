import { describe, it, expect } from 'vitest'
import { geometry, library, palette } from '../chemistry/molecules/graph'
import { lessons, findLessons, readLewis, explain, snapshot, stepNames } from '../chemistry/lab/lewis'
import { minerals, cellFacts, shell, share, crystal } from '../chemistry/lab/lattice'
import {
  defaults,
  measure,
  series,
  acidBase,
  gasConstant,
  solubility,
  experiments,
  type Experiment,
} from '../chemistry/lab/experiments'

const sum = (x: number[]) => x.reduce((a, b) => a + b, 0)
const solve = (formula: string, alt = false) => explain(findLessons(formula)[0], alt)
describe('Recorridos de Lewis', () => {
  it('incluye los modelos del constructor, con composición y carga inequívocas para cada CID', () => {
    expect(lessons).toHaveLength(107)
    expect(new Set(lessons.map((t) => t.key)).size).toBe(102)
    expect(new Set(lessons.map((t) => t.id)).size).toBe(lessons.length)
    expect(stepNames).toHaveLength(9)
    for (const e of library) {
      const results = lessons.filter((t) => t.cid === e.cid)
      expect(results).toHaveLength(1)
      expect(readLewis(e.formula).key).toBe(results[0].key)
    }
  })
  it.each(lessons)('$label · $name · electrones, carga y núcleos en cada paso', (item) => {
    expect(findLessons(item.label)).toContain(item)
    const { charge, counts } = readLewis(item.input)
    const valence = sum([...counts].map(([s, n]) => palette[s].valence * n)) - charge
    for (const alt of item.alternate ? [true, false] : [false]) {
      const { forms } = explain(item, alt)
      expect(forms.length).toBeGreaterThan(0)
      expect(new Set(forms.map((f) => JSON.stringify(f.bonds))).size).toBe(forms.length)
      for (const [j, g] of forms.entries()) {
        const d = explain(item, alt, j)
        expect(d.model.valence).toBe(valence)
        expect(d.model.charge).toBe(charge)
        expect(g.atoms.map(({ q, ...site }) => site)).toEqual(
          forms[0].atoms.map(({ q, ...site }) => site),
        )
        expect(g.bonds.map((b) => [b.a, b.b])).toEqual(forms[0].bonds.map((b) => [b.a, b.b]))
        expect(d.model.info.every((a) => a.nonbond >= 0)).toBe(true)
        if (item.shell) expect(d.model.info[0].around).toBe(alt ? item.alternate : item.shell)
        for (let step = 0; step < stepNames.length; step++) {
          const state = snapshot(g, step, d.initial)
          const shared = 2 * sum(state.bonds.map((b) => b.order))
          expect(shared).toBe(step < 2 ? 0 : step < 4 ? 2 * g.bonds.length : d.shared)
          expect(shared + sum(state.free)).toBe(step < 3 ? shared : valence)
          expect(sum(state.charges)).toBe(step < 5 ? 0 : charge)
          if (step === 5) expect(state.charges).toEqual(g.atoms.map((a) => a.q))
        }
      }
    }
  })
  it('resuelve los trece ejemplos de la sección 11', () => {
    const cases: [string, number, number, number][] = [
      ['H2O', 8, 4, 1],
      ['CO2', 16, 8, 1],
      ['NH3', 8, 6, 1],
      ['CH4', 8, 8, 1],
      ['O2', 12, 4, 1],
      ['N2', 10, 6, 1],
      ['BF3', 24, 6, 1],
      ['SO2', 18, 6, 2],
      ['SO3', 24, 8, 3],
      ['NH4+', 8, 8, 1],
      ['NO3-', 24, 8, 3],
      ['CO3²-', 24, 8, 3],
      ['SO₄²⁻', 32, 12, 6],
    ]
    for (const [input, total, shared, n] of cases) {
      const d = solve(input)
      expect([d.model.valence, d.shared, d.forms.length], input).toEqual([total, shared, n])
    }
  })
  it('distingue convenciones, duetos, sextetos y electrones impares', () => {
    expect(solve('H2').model.info.map((a) => a.around)).toEqual([2, 2])
    expect(solve('BF3').model.info[0].around).toBe(6)
    expect(solve('SO4-2', true).model.info[0].formal).toBe(2)
    expect(solve('SO4^2-').model.info[0].formal).toBe(0)
    expect(solve('SO3', true).forms).toHaveLength(1)
    expect(solve('SF6').model.info[0].around).toBe(12)
    for (const f of ['NO', 'NO2', 'CH3'])
      expect(solve(f).model.info.filter((a) => a.nonbond % 2 === 1)).toHaveLength(1)
    expect(geometry(solve('H2O').g, 0)?.notation).toBe('AX₂E₂')
    expect(geometry(solve('CO2').g, 0)?.notation).toBe('AX₂')
  })
  it('calcula promedios de enlaces equivalentes sin duplicar contribuyentes', () => {
    expect(lessons.filter((item) => explain(item).forms.length > 1)).toHaveLength(11)
    expect(solve('NO3-').meanCharge).toEqual([1, -2 / 3, -2 / 3, -2 / 3])
    for (const [input, avg, n] of [
      ['NO3-', 4 / 3, 3],
      ['O3', 1.5, 2],
      ['NO2-', 1.5, 2],
      ['SO4^2-', 1.5, 4],
      ['PO4^3-', 1.25, 4],
      ['C6H6', 1.5, 6],
    ] as const) {
      expect(sum(solve(input).meanCharge)).toBeCloseTo(readLewis(input).charge, 10)
      expect(solve(input).changed).toEqual(Array(n).fill(avg))
    }
  })
  it('pide elegir entre isómeros y admite solo una especie por consulta', () => {
    expect(findLessons('C2H6O')).toHaveLength(2)
    expect(findLessons('C6H14').length).toBeGreaterThan(1)
    expect(findLessons('NO3')).toEqual([])
    expect(findLessons('NaCl')).toEqual([])
    for (const s of ['', '2H2O', 'H2O·H2O', 'SO4^0-', 'Xx4', 'NO3--'])
      expect(() => readLewis(s)).toThrow()
  })
})
describe('Celdas periódicas', () => {
  const expected: Record<string, number[]> = {
    NaCl: [4, 4, 6, 6, 0.5],
    KCl: [4, 4, 6, 6, 0.5],
    MgO: [4, 4, 6, 6, 0.5],
    CsCl: [1, 1, 8, 8, Math.sqrt(3) / 2],
    CaF2: [4, 8, 8, 4, Math.sqrt(3) / 4],
    ZnS: [4, 4, 4, 4, Math.sqrt(3) / 4],
  }
  it.each(minerals)('$id · multiplicidades, distancias y vecindad periódica', (m) => {
    const [a, b, ca, cb, d] = expected[m.id]
    const facts = cellFacts(m)
    expect([facts.plus, facts.minus, facts.z, facts.charge]).toEqual([a, b, a, 0])
    expect(a * ca).toBe(b * cb)
    for (const sign of [true, false]) {
      const s = shell(m, sign)
      expect(s.count).toBe(sign ? ca : cb)
      expect(s.distance).toBeCloseTo(d * m.a, 8)
      expect(s.neighbors.every((p) => p.positive !== sign)).toBe(true)
    }
    for (const n of [1, 2, 3]) {
      const sites = crystal(m.family, n)
      expect(new Set(sites.map((p) => [p.x, p.y, p.z].join())).size).toBe(sites.length)
      for (const sign of [true, false])
        expect(sum(sites.filter((p) => p.positive === sign).map((p) => share(p, n)))).toBe(
          (sign ? a : b) * n ** 3,
        )
    }
  })
  it('comprueba la densidad de la halita y el límite de representación', () => {
    expect(cellFacts(minerals[0]).density).toBeCloseTo(2.163, 2)
    expect(crystal('fluorita', 3)).toHaveLength(388)
    for (const n of [0, 1.5, 4]) expect(() => crystal('halita', n)).toThrow()
  })
})
describe('Prácticas cuantitativas', () => {
  it('la titulación respeta la electroneutralidad y Kw cerca y lejos de la equivalencia', () => {
    for (const x of [0, 24.99, 24.9999999, 25, 25.0000001, 25.01, 60]) {
      const { ph, h, oh, excess, equivalent } = acidBase(x, 25, 0.1)
      expect(equivalent).toBe(25)
      expect(h - oh).toBeCloseTo(excess, 14)
      expect(h * oh).toBeCloseTo(1e-14, 25)
      expect(Math.sign(ph - 7)).toBe(Math.sign(x - 25))
    }
    expect(acidBase(30, 20, 0.15).ph).toBeCloseTo(7, 8)
    expect(acidBase(0, 25, 0.1).ph).toBeCloseTo(1, 8)
  })
  it('solubilidad tabulada, interpolación y conservación de la masa añadida', () => {
    expect(solubility('NaCl', 20)).toBe(35.89)
    expect(solubility('KCl', 70)).toBeCloseTo(48.55)
    expect(solubility('KCl', 80)).toBe(51.3)
    expect(solubility('KCl', 0)).toBe(28)
    expect(() => solubility('NaCl', 81)).toThrow()
    const p = defaults('sales', 'KCl')
    expect(measure('sales', p).value).toBe(34.2)
    expect(measure('sales', { ...p, y: 200 }).value).toBe(40)
    expect(measure('sales', { ...p, x: 10 }).value).toBe(10)
  })
  it('al duplicar el volumen se reducen a la mitad concentración o presión', () => {
    const p = defaults('dilucion')
    expect(measure('dilucion', p).value).toBe(p.z / 2)
    const gas = defaults('gases')
    const first = measure('gases', gas).value
    expect(first * gas.x).toBeCloseTo(gasConstant * gas.y * gas.z)
    expect(measure('gases', { ...gas, x: gas.x * 2 }).value).toBeCloseTo(first / 2)
  })
  it.each(Object.keys(experiments) as Experiment[])('%s · dominio y gráfica finita', (id) => {
    const { controls } = experiments[id]
    for (const k of ['min', 'max'] as const) {
      const p = { ...defaults(id), x: controls[0][k], y: controls[1][k], z: controls[2][k] }
      const curve = series(id, p)
      expect(curve.every((pt, i) => Number.isFinite(pt.y) && (!i || pt.x > curve[i - 1].x))).toBe(true)
      expect(curve).toContainEqual({ x: p.x, y: measure(id, p).value })
    }
    expect(() => measure(id, { ...defaults(id), x: NaN })).toThrow()
  })
})
