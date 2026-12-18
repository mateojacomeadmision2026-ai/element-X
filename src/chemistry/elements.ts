import materials from '../data/materials.json'
import data from '../data/elements.json'

export const families = [
  'Alcalinos',
  'Alcalinotérreos',
  'Metales de transición',
  'Metales postransición',
  'Metaloides',
  'Otros no metales',
  'Halógenos',
  'Gases nobles',
  'Lantánidos',
  'Actínidos',
]
export const singular = [
  'Metal alcalino',
  'Alcalinotérreo',
  'Metal de transición',
  'Metal postransición',
  'Metaloide',
  'No metal',
  'Halógeno',
  'Gas noble',
  'Lantánido',
  'Actínido',
]
type Entry = (typeof data)[number]
function family({ z, group: g }: Entry) {
  if (z >= 57 && z <= 71) return 8
  if (z >= 89 && z <= 103) return 9
  if (z === 1 || [6, 7, 8, 15, 16, 34].includes(z)) return 5
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 4
  if (g === 18) return 7
  if (g === 17) return 6
  if (g === 1) return 0
  if (g === 2) return 1
  return g && g < 13 ? 2 : 3
}
export const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
const aliases: Record<string, string> = {
  16: 'sulphur',
  30: 'cinc',
  36: 'kriptón',
  40: 'zirconio',
  53: 'iodo',
  73: 'tantalio',
  74: 'tungsteno',
  103: 'laurencio',
  110: 'darmstadtio',
  111: 'roentgenio',
}
export const elements = data.map((e) => {
  const familyId = family(e)
  const { rho, mohs, crystal, magnetic } = materials[e.symbol as keyof typeof materials]
  // ρ en nΩ·m. σ = 1/ρ, en MS/m. Se muestran tres cifras significativas como máximo.
  const conductivity = rho === null ? null : Number((1000 / rho).toPrecision(3))
  return {
    ...e,
    familyId,
    rho,
    mohs,
    crystal,
    magnetic,
    conductivity,
    search: normalize([e.name, e.english, aliases[e.z]].join(' ')),
    isotope: e.isotopes.reduce((a, b) => ((b.abundance ?? 0) > (a.abundance ?? 0) ? b : a)),
  }
})
export type Atom = (typeof elements)[number]
export const byZ = (z: number) => elements[z - 1]
export const bySymbol = new Map(elements.map((e) => [e.symbol, e]))
export function matches(e: Atom, term: string) {
  const q = normalize(term)
  return !q || e.symbol.toLowerCase() === q || String(e.z) === q || e.search.includes(q)
}
export function search(term: string) {
  const score = (e: Atom) =>
    e.symbol.toLowerCase() === normalize(term) ? 0 : e.search.startsWith(normalize(term)) ? 1 : 2
  return elements.filter((e) => matches(e, term)).sort((a, b) => score(a) - score(b))
}
export function position(e: Atom, extended = false) {
  const series = e.familyId >= 8
  if (extended)
    return {
      col: series
        ? e.z - (e.period === 6 ? 54 : 86)
        : e.group! + (e.group! > 3 || (e.period < 6 && e.group === 3) ? 14 : 0),
      row: e.period,
    }
  return series
    ? { col: e.z - (e.period === 6 ? 53 : 85), row: e.period + 2 }
    : { col: e.group!, row: e.period }
}
export const superscript = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])
export function configuration(e: Atom, full = false): string {
  return e.config
    .replace(/\[(\w+)\]/, (_, core) =>
      full ? configuration(bySymbol.get(core)!, true) : '[' + core + ']',
    )
    .replace(/(\d[spdf])(\d*)(?= |$)/g, (_, orbit, n) => orbit + superscript(Number(n) || 1))
}
export function subshells(e: Atom): { level: number; orbital: string; count: number }[] {
  const core = e.config.match(/\[(\w+)\]/)
  const inner = core ? subshells(bySymbol.get(core[1])!) : []
  return inner.concat(
    Array.from(e.config.matchAll(/(\d)([spdf])(\d*)/g), ([, level, orbital, n]) => ({
      level: +level,
      orbital,
      count: Number(n) || 1,
    })),
  )
}
export function shells(e: Atom) {
  const levels: number[] = []
  for (const { level, count } of subshells(e)) levels[level - 1] = (levels[level - 1] || 0) + count
  return levels
}
export { validQuantum } from './quantum/numbers'
export function num(value: number | null) {
  if (value === null) return '—'
  if (value !== 0 && Math.abs(value) < 0.0001) return value.toExponential(2).replace('.', ',')
  return Number(value.toPrecision(7)).toString().replace('.', ',')
}
export function massLabel(e: Atom) {
  return e.mass === null ? '[' + e.ref + ']' : num(e.mass)
}
export function halfLife(s: string | null) {
  if (!s) return 'Sin datos'
  const [v, unit] = s.split(' ')
  return (
    num(+v) +
    ' ' +
    unit
      .replace('year', 'a')
      .replace('sec', 's')
      .replace('minute', 'min')
      .replace('hour', 'h')
      .replace('day', 'd')
  )
}
