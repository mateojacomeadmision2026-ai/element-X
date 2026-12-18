import { expect, it } from 'vitest'
import { balance } from '../chemistry/balance'
it.each([
  ['H2 + O2 → H2O', '2H2 + O2 → 2H2O'],
  ['Fe+O2=Fe2O3', '4Fe + 3O2 → 2Fe2O3'],
  ['CH4 + O2 -> CO2 + H2O', 'CH4 + 2O2 → CO2 + 2H2O'],
  ['Al + HCl = AlCl3 + H2', '2Al + 6HCl → 2AlCl3 + 3H2'],
  ['Fe^3+ + e- → Fe^2+', 'Fe^3+ + e- → Fe^2+'],
  ['Fe^2+ + Ce^4+ → Fe^3+ + Ce^3+', 'Fe^2+ + Ce^4+ → Fe^3+ + Ce^3+'],
  ['Na+ + SO4^2- → Na2SO4', '2Na+ + SO4^2- → Na2SO4'],
])('balance exacto de %s', (s, expected) => {
  const result = balance(s)
  expect(result.equation).toBe(expected)
  expect(result.check.every((r) => r.left === r.right)).toBe(true)
})
it.each([
  'H2 = CO2',
  'C + O2 → CO + CO2',
  'H+ → H',
  'H2 → H2 + O2',
  'H2',
  'H2 → O2 → H2O',
  'Fe^3+ → Fe^2+',
  '2H2 + O2 → H2O',
])('detecta ecuación inválida o ambigua %s', (s) => expect(() => balance(s)).toThrow())
