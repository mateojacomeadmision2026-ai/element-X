import { expect, it } from 'vitest'
import { byZ, elements, subshells } from '../chemistry/elements'
import { provenance, metrics } from '../chemistry/properties'
import { checkBoxes, valence, boxesFor } from '../chemistry/occupation'
import { isotopeFacts, precise } from '../features/element-detail/Facts'
import { context } from '../data/context'
import science from '../data/science.json'

it('vincula 118 fichas y sus isótopos por Z y A', () => {
  expect(science.map((d) => d.z)).toEqual(elements.map((e) => e.z))
  expect(Object.keys(context)).toHaveLength(118)
  expect(science.filter((d) => d.heat !== null)).toHaveLength(85)
  expect(science.flatMap((d) => d.isotopes.map((i) => i.a))).toHaveLength(326)
  expect(science.flatMap((d) => d.energies)).toHaveLength(426)
  for (const e of elements) {
    const row = science[e.z - 1]
    expect(context[e.symbol].every((note) => note.length > 8)).toBe(true)
    expect(row.isotopes.map((i) => i.a)).toEqual(e.isotopes.map((i) => i.a))
    expect(row.heat === null || row.heat > 0).toBe(true)
    for (const iso of row.isotopes) {
      expect(Math.abs(iso.mass - iso.a)).toBeLessThan(0.5)
      expect(iso.error).toBeGreaterThanOrEqual(0)
      expect(iso.a).toBeLessThanOrEqual(320)
      if (iso.modes.length) expect(e.isotopes.find((i) => i.a === iso.a)?.radioactive).toBe(true)
    }
  }
})
it('conserva incertidumbres, orden y origen de las ionizaciones', () => {
  for (const e of elements) {
    const levels = science[e.z - 1].energies
    if (e.ionization !== null) {
      expect(levels[0].energy).toBeCloseTo(e.ionization, 5)
      expect(levels[0].kind).toBe(e.ionType)
    }
    for (const [index, v] of levels.entries()) {
      expect(v.charge).toBe(index)
      expect(v.charge).toBeLessThan(e.z)
      expect(v.energy).toBeGreaterThan(levels[index - 1]?.energy ?? 0)
      if (v.error !== null) expect(v.error).toBeGreaterThanOrEqual(0)
    }
  }
})
it('da contexto a valores ausentes y estados térmicos excepcionales', () => {
  for (const e of elements)
    for (const k of metrics) {
      const ref = provenance(e, k, e[k])
      expect(ref.url).toMatch(/^https:/)
      if (e[k] === null) expect(ref.status).toContain('Sin valor')
    }
  expect(provenance(byZ(6), 'boiling', null).conditions).toContain('sublimación')
  expect(provenance(byZ(2), 'melting', null).conditions).toContain('no solidifica')
  expect(provenance(byZ(118), 'density', null).conditions).toContain('excluyen')
  expect(provenance(byZ(15), 'melting', byZ(15).melting).conditions).toContain('fósforo blanco')
})
it('mantiene masa exacta de carbono-12, errores pequeños y datos ausentes', () => {
  expect(precise(12, 0)).toBe('12 (exacta)')
  expect(precise(13.618055, 0.000007)).toBe('13,618055 ± 0,000007')
  expect(isotopeFacts(byZ(6), 14).flat().join(' ')).toContain('β⁻')
  expect(isotopeFacts(byZ(1), 3).flat()).toContain('Sin datos')
  expect(isotopeFacts(byZ(118), 294).flat().join(' ')).not.toContain('espontánea')
})
it('reserva los símbolos de Lewis a las capas externas s y p', () => {
  expect([1, 2, 6, 8, 10, 26, 58, 79, 118].map((z) => valence(byZ(z)))).toEqual([
    1,
    2,
    4,
    6,
    8,
    null,
    null,
    null,
    8,
  ])
})
it('distingue exclusión, apareamiento prematuro, conteo y espines no paralelos', () => {
  const sub = subshells(byZ(8)).at(-1)!
  expect(checkBoxes(sub, [5, 1, 1])).toContain('Pauli')
  expect(checkBoxes(sub, [3, 0, 3])).toContain('vacías')
  expect(checkBoxes(sub, [3, 1, 2])).toContain('paralelos')
  expect(checkBoxes(sub, [3, 2, 2])).toContain('Correcto')
  expect(checkBoxes(sub, [1, 1, 3])).toContain('Correcto')
  expect(checkBoxes(sub, [1, 0, 1])).toContain('faltan')
  expect(() => checkBoxes(sub, [3, 2])).toThrow()
})
it('acepta configuraciones de referencia completas, incluido Cr y Cu', () => {
  for (const e of elements)
    for (const sub of subshells(e)) {
      const size = boxesFor(sub)
      const row = Array.from({ length: size }, (_, i) =>
        sub.count > size + i ? 3 : sub.count > i ? 1 : 0,
      )
      expect(checkBoxes(sub, row)).toContain('Correcto')
    }
})
