import { expect, it } from 'vitest'
import { configuration, byZ, shells } from '../chemistry/elements'
import { ion, ions } from '../chemistry/ions'
it('conserva núcleos y carga para todas las especies seleccionables', () => {
  expect(Object.values(ions).flatMap((states) => Object.values(states))).toHaveLength(27)
  for (const [z, entries] of Object.entries(ions))
    for (const q of Object.keys(entries)) {
      const atom = ion(byZ(+z), +q)
      expect(atom.z).toBe(+z)
      expect(atom.isotopes).toBe(byZ(+z).isotopes)
      expect(shells(atom).reduce((a, b) => a + b, 0)).toBe(+z - Number(q))
    }
})
it('retira antes los electrones 4s en Fe y Cu y reconoce Cl⁻', () => {
  expect(configuration(ion(byZ(26), 3))).toBe('[Ar] 3d⁵')
  expect(configuration(ion(byZ(29), 1))).toBe('[Ar] 3d¹⁰')
  expect(shells(ion(byZ(17), -1))).toEqual([2, 8, 8])
  expect(() => ion(byZ(8), -4)).toThrow()
})
