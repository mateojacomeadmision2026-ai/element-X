import { parseFormula } from '../formula'
import {
  palette,
  graphOf,
  library,
  formula,
  focusAtom,
  inspect,
  siteInfo,
  chargeLabel,
  chemicalText,
  type Graph,
} from '../molecules/graph'

// Cada plantilla fija la conectividad y los límites de capa, no los órdenes ni las cargas.
type Template = {
  name: string
  input: string
  center: string
  ends: string[]
  shell: number
  alternate?: number
  cid?: number
}
function star(
  input: string,
  name: string,
  center: string,
  end: string,
  n: number,
  cid?: number,
  shell = 8,
  alternate?: number,
): Template {
  return { input, name, center, ends: Array<string>(n).fill(end), shell, alternate, cid }
}
const templates: Template[] = [
  star('H2O', 'Agua', 'O', 'H', 2, 962),
  star('CO2', 'Dióxido de carbono', 'C', 'O', 2, 280),
  star('NH3', 'Amoníaco', 'N', 'H', 3, 222),
  star('CH4', 'Metano', 'C', 'H', 4, 297),
  star('O2', 'Oxígeno', 'O', 'O', 1, 977),
  star('N2', 'Nitrógeno', 'N', 'N', 1, 947),
  star('BF3', 'Trifluoruro de boro', 'B', 'F', 3, 6356, 6),
  star('SO2', 'Dióxido de azufre', 'S', 'O', 2, 1119, 8, 10),
  star('SO3', 'Trióxido de azufre', 'S', 'O', 3, undefined, 8, 12),
  star('NH4+', 'Ion amonio', 'N', 'H', 4, 223),
  star('NO3-', 'Ion nitrato', 'N', 'O', 3, 943),
  star('CO3^2-', 'Ion carbonato', 'C', 'O', 3, undefined),
  star('SO4^2-', 'Ion sulfato', 'S', 'O', 4, undefined, 12, 8),
  star('O3', 'Ozono', 'O', 'O', 2, 24823),
  star('NO2-', 'Ion nitrito', 'N', 'O', 2),
  star('NO2', 'Dióxido de nitrógeno', 'N', 'O', 2, undefined, 7),
  star('NO', 'Monóxido de nitrógeno', 'N', 'O', 1, undefined, 7),
  star('H3O+', 'Ion hidronio', 'O', 'H', 3),
  star('PO4^3-', 'Ion fosfato', 'P', 'O', 4, undefined, 10, 8),
  star('SO3^2-', 'Ion sulfito', 'S', 'O', 3, undefined, 10, 8),
  star('CO', 'Monóxido de carbono', 'C', 'O', 1, 281),
  star('CN-', 'Ion cianuro', 'C', 'N', 1),
  star('H2S', 'Sulfuro de hidrógeno', 'S', 'H', 2, 402),
  star('H2', 'Hidrógeno', 'H', 'H', 1, 783, 2),
  star('HCl', 'Cloruro de hidrógeno', 'Cl', 'H', 1),
  star('HF', 'Fluoruro de hidrógeno', 'F', 'H', 1),
  star('F2', 'Flúor', 'F', 'F', 1),
  star('CH3+', 'Catión metilo', 'C', 'H', 3, undefined, 6),
  star('CH3-', 'Anión metilo', 'C', 'H', 3),
  star('CH3', 'Radical metilo', 'C', 'H', 3, undefined, 7),
  star('PF5', 'Pentafluoruro de fósforo', 'P', 'F', 5, 24295, 10),
  star('SF6', 'Hexafluoruro de azufre', 'S', 'F', 6, 17358, 12),
  star('SF4', 'Tetrafluoruro de azufre', 'S', 'F', 4, 24555, 10),
  star('XeF4', 'Tetrafluoruro de xenón', 'Xe', 'F', 4, 123324, 12),
  star('ClF3', 'Trifluoruro de cloro', 'Cl', 'F', 3, 24637, 10),
  { input: 'HCN', name: 'Cianuro de hidrógeno', center: 'C', ends: ['H', 'N'], shell: 8 },
  { input: 'CH2O', name: 'Metanal', center: 'C', ends: ['H', 'H', 'O'], shell: 8, cid: 712 },
]
export function readLewis(input: string) {
  const raw = input
    .trim()
    .replace(/−/g, '-')
    .replace(
      /([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻+-])$/,
      (_, n: string, s: string) =>
        (n ? '^' + Array.from(n, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).join('') : '') +
        ('⁺+'.includes(s) ? '+' : '-'),
    )
    .replace(/([+-])([1-9])$/, '^$2$1')
  if (/^[0-9]|[·.]/.test(raw))
    throw Error('Escribe una sola especie, sin coeficientes ni componentes separados.')
  const { counts, charge } = parseFormula(raw)
  const key =
    [...counts]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([s, n]) => s + n)
      .join('/') +
    '@' +
    charge
  return { key, counts, charge }
}
function point(s: string, u: number, v: number, q = 0) {
  return { s, u, v, x: u, y: v, z: 0, q }
}
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
// Para una estrella, la suma de ocupaciones cuenta dos veces los electrones compartidos.
// Entre asignaciones de carga mínima, las permutaciones de ligandos idénticos son equivalentes.
function solve(t: Template, alternate: boolean): Graph[] {
  const { charge } = readLewis(t.input)
  const shell = alternate && t.alternate ? t.alternate : t.shell
  const symbols = [t.center, ...t.ends]
  const val = symbols.map((s) => palette[s].valence)
  const target = [shell, ...t.ends.map((s) => (s === 'H' ? 2 : 8))]
  const required = (sum(target) - (sum(val) - charge)) / 2
  const n = t.ends.length
  const bent = n === 2 && shell > required * 2
  const results: Graph[] = []
  let least = Infinity
  function visit(orders: number[], left: number) {
    const k = orders.length
    if (left < n - k || left > 3 * (n - k)) return
    if (k < n) {
      for (let j = 1; j <= (t.ends[k] === 'H' ? 1 : 3); j++) visit([...orders, j], left - j)
      return
    }
    const used = [required, ...orders]
    if (used.some((v, i) => target[i] < v * 2)) return
    const formal = used.map((v, i) => val[i] - target[i] + v)
    const score = sum(formal.map(Math.abs))
    if (score > least) return
    if (score < least) {
      least = score
      results.length = 0
    }
    const atoms = symbols.map((s, i) => {
      if (!i) return point(s, 0, 0, formal[i])
      const a =
        n === 1
          ? 0
          : bent
            ? Math.PI * (i === 1 ? 7 / 6 : 11 / 6)
            : n === 2
              ? (i - 1) * Math.PI
              : Math.PI * (0.5 + ((i - 1) * 2) / n)
      return point(s, 1.95 * Math.cos(a), 1.95 * Math.sin(a), formal[i])
    })
    results.push({ atoms, bonds: orders.map((order, j) => ({ a: 0, b: j + 1, order })) })
  }
  visit([], required)
  return results
}
function ether(): Graph {
  const atoms = [point('O', 0, 0), point('C', -1.75, 0), point('C', 1.75, 0)]
  for (const x of [-1.75, 1.75])
    atoms.push(point('H', x, 1.5), point('H', x, -1.5), point('H', 2 * x, 0))
  const bonds = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [1, 5],
    [2, 6],
    [2, 7],
    [2, 8],
  ].map(([a, b]) => ({ a, b, order: 1 }))
  return { atoms, bonds }
}
export type Lesson = {
  id: string
  key: string
  name: string
  input: string
  label: string
  cid?: number
  alternate?: number
  shell?: number
  build: (alternative: boolean) => Graph[]
}
function lesson(item: Omit<Lesson, 'key' | 'label'>): Lesson {
  const { key, charge } = readLewis(item.input)
  return {
    ...item,
    key,
    label: chemicalText(item.input.replace(/(\^\d+)?[+-]$/, '')) + chargeLabel(charge),
  }
}
export const lessons: Lesson[] = [
  ...templates.map((t) => lesson({ ...t, id: t.input, build: (alternative) => solve(t, alternative) })),
  ...library
    .filter((e) => !templates.some((t) => t.cid === e.cid))
    .map((e) => {
      const graph = graphOf(e)
      const input = formula(graph) + (e.formula.match(/[+-]$/)?.[0] ?? '')
      return lesson({
        input,
        id: 'cid-' + e.cid,
        cid: e.cid,
        name: e.name,
        build: () => {
          if (e.cid === 241)
            return [
              graph,
              {
                ...graph,
                bonds: graph.bonds.map((b) => ({
                  ...b,
                  order:
                    graph.atoms[b.a].s === 'C' && graph.atoms[b.b].s === 'C' ? 3 - b.order : b.order,
                })),
              },
            ]
          return [graph]
        },
      })
    }),
  lesson({ input: 'C2H6O', name: 'Éter dimetílico', id: 'ether', build: () => [ether()] }),
]
export function findLessons(input: string) {
  const { key } = readLewis(input)
  return lessons.filter((e) => e.key === key)
}
export const stepNames = [
  'Electrones de valencia',
  'Centro y conectividad',
  'Enlaces simples',
  'Pares libres',
  'Revisión de las capas',
  'Cargas formales',
  'Resonancia',
  'Estructura final',
  'Geometría molecular',
]
// Se obtiene una distribución inicial válida invirtiendo la formación de cada enlace múltiple.
// El átomo que cede el par se elige por conectividad. El presupuesto total se conserva.
export function explain(item: Lesson, alternative = false, form = 0) {
  const forms = item.build(alternative)
  const g = forms[form] ?? forms[0]
  const center = focusAtom(g)
  const model = inspect(g)
  const initial = model.info.map((a) => a.nonbond)
  let promotions = 0
  for (const { a, b, order } of g.bonds) {
    const donor =
      a === center ? b : b === center ? a : model.info[a].near.length < model.info[b].near.length ? a : b
    initial[donor] += 2 * (order - 1)
    promotions += order - 1
  }
  const singles = 2 * g.bonds.length
  const shared = singles + promotions * 2
  const average = g.bonds.map((_, i) => sum(forms.map((f) => f.bonds[i].order)) / forms.length)
  const meanCharge = g.atoms.map((_, i) => sum(forms.map((f) => f.atoms[i].q)) / forms.length)
  const changed = average.filter((_, i) =>
    forms.some((f) => f.bonds[i].order !== forms[0].bonds[i].order),
  )
  const { counts } = readLewis(item.input)
  const terms = Array.from(counts, ([s, n]) => ({ s, n, v: palette[s].valence }))
  return {
    forms,
    g,
    center,
    model,
    initial,
    promotions,
    singles,
    shared,
    average,
    meanCharge,
    changed,
    terms,
  }
}
export function snapshot(g: Graph, step: number, initial: number[]) {
  const info = g.atoms.map((_, i) => siteInfo(g, i))
  const bonds = g.bonds.map((b) => ({ ...b, order: step < 2 ? 0 : step < 4 ? 1 : b.order }))
  const free = info.map((v, i) => (step < 3 ? 0 : step === 3 ? initial[i] : v.nonbond))
  const charges = info.map((v) => (step < 5 ? 0 : v.formal))
  return { bonds, free, charges }
}
