import { superscript } from '../elements'
import { composition } from '../formula'
import records from '../../data/molecules.json'

export type Point = { x: number; y: number; z: number }
export type Site = Point & { s: string; q: number; u: number; v: number }
export type Bond = { a: number; b: number; order: number }
export type Graph = { atoms: Site[]; bonds: Bond[] }
export type Entry = (typeof records)[number]
export const library: Entry[] = records
export const empty: Graph = { atoms: [], bonds: [] }
export const maxSites = 80
// Radios de van der Waals en Å. Colores didácticos de alto contraste.
export const palette: Record<string, { color: string; vdw: number; valence: number; max: number }> = {
  C: { color: '#60789d', vdw: 1.7, valence: 4, max: 4 },
  H: { color: '#eef5ff', vdw: 1.2, valence: 1, max: 1 },
  O: { color: '#ff495d', vdw: 1.52, valence: 6, max: 3 },
  N: { color: '#4385ff', vdw: 1.55, valence: 5, max: 4 },
  S: { color: '#ffd247', vdw: 1.8, valence: 6, max: 6 },
  P: { color: '#ff903c', vdw: 1.8, valence: 5, max: 5 },
  F: { color: '#6aecc1', vdw: 1.47, valence: 7, max: 2 },
  Cl: { color: '#76db63', vdw: 1.75, valence: 7, max: 7 },
  B: { color: '#ffa4bd', vdw: 1.92, valence: 3, max: 4 },
  Si: { color: '#d7b79f', vdw: 2.1, valence: 4, max: 4 },
  Br: { color: '#cb6551', vdw: 1.85, valence: 7, max: 7 },
  I: { color: '#aa79f2', vdw: 1.98, valence: 7, max: 7 },
  Xe: { color: '#36cfdf', vdw: 2.16, valence: 8, max: 6 },
}
export function graphOf(entry: Entry): Graph {
  return {
    atoms: entry.atoms.map(([s, x, y, z, q, u, v]) => ({
      s: String(s),
      q: +q,
      x: +x,
      y: +y,
      z: +z,
      u: +u,
      v: +v,
    })),
    bonds: entry.bonds.map(([a, b, order]) => ({ a, b, order })),
  }
}
export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)
export function angle(a: Point, b: Point, c: Point) {
  const dot = (a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y) + (a.z - b.z) * (c.z - b.z)
  return (Math.acos(Math.min(1, Math.max(-1, dot / (distance(a, b) * distance(b, c))))) * 180) / Math.PI
}
export function neighbors(g: Graph, i: number) {
  return g.bonds
    .filter((b) => b.a === i || b.b === i)
    .map((b) => ({ index: b.a === i ? b.b : b.a, order: b.order }))
}
export function capacity(site: Site) {
  const { max, valence } = palette[site.s]
  const available = valence - site.q
  const shell = site.s === 'H' ? 2 : ['P', 'S', 'Cl', 'Br', 'I', 'Xe'].includes(site.s) ? 16 : 8
  return Math.min(max, available, shell - available)
}
export function siteInfo(g: Graph, i: number) {
  const site = g.atoms[i]
  const near = neighbors(g, i),
    used = near.reduce((n, b) => n + b.order, 0)
  const nonbond = palette[site.s].valence - site.q - used
  const pairs = Math.floor(nonbond / 2)
  const around = used * 2 + nonbond
  const target = site.s === 'H' ? 2 : site.s === 'B' && site.q === 0 ? 6 : 8
  const open = around < target || nonbond % 2 !== 0
  return { near, used, pairs, around, nonbond, open, formal: palette[site.s].valence - nonbond - used }
}
export function validate(g: Graph) {
  if (
    !g ||
    !Array.isArray(g.atoms) ||
    !Array.isArray(g.bonds) ||
    g.atoms.length > maxSites ||
    g.bonds.length > maxSites * 3
  )
    throw Error('El modelo admite hasta 80 átomos.')
  const seen = new Set<string>()
  for (const [i, a] of g.atoms.entries()) {
    if (
      !a ||
      typeof a.s !== 'string' ||
      !Object.hasOwn(palette, a.s) ||
      !Number.isInteger(a.q) ||
      Math.abs(a.q) > 1
    )
      throw Error('Elemento o carga fuera del modelo.')
    if (![a.x, a.y, a.z, a.u, a.v].every((k) => Number.isFinite(k) && Math.abs(k) < 100))
      throw Error('Coordenadas fuera del espacio de trabajo.')
    if (g.atoms.slice(0, i).some((b) => distance(a, b) < 0.35))
      throw Error('Hay dos átomos superpuestos. Sepáralos un poco más.')
  }
  for (const link of g.bonds) {
    if (
      !link ||
      ![link.a, link.b].every((k) => Number.isInteger(k) && k >= 0 && k < g.atoms.length) ||
      link.a === link.b ||
      ![1, 2, 3].includes(link.order)
    )
      throw Error('Enlace inválido.')
    const key = [link.a, link.b].sort().join('/')
    if (seen.has(key)) throw Error('Enlace repetido.')
    seen.add(key)
  }
  g.atoms.forEach((site, i) => {
    const { near, used } = siteInfo(g, i)
    if (used > capacity(site) || near.length > 6)
      throw Error(
        site.s +
          (i + 1) +
          ' supera el límite de valencia de este modelo. Reduce el orden o cambia la carga formal.',
      )
  })
  return g
}
export function bondBetween(g: Graph, a: number, b: number) {
  return g.bonds.find((k) => (k.a === a && k.b === b) || (k.a === b && k.b === a))
}
export function connect(g: Graph, a: number, b: number, order: number) {
  const old = bondBetween(g, a, b)
  const bonds = g.bonds.filter((k) => k !== old)
  if (order) bonds.push({ a, b, order })
  return validate({ ...g, bonds })
}
export function removeSite(g: Graph, i: number) {
  const shift = (k: number) => (k > i ? k - 1 : k)
  return validate({
    atoms: g.atoms.filter((_, j) => j !== i),
    bonds: g.bonds
      .filter((b) => b.a !== i && b.b !== i)
      .map((b) => ({ ...b, a: shift(b.a), b: shift(b.b) })),
  })
}
export function updateSite(g: Graph, i: number, changes: Partial<Site>) {
  return validate({ ...g, atoms: g.atoms.map((a, k) => (k === i ? { ...a, ...changes } : a)) })
}
export function formula(g: Graph) {
  const counts = new Map<string, number>()
  for (const a of g.atoms) counts.set(a.s, 1 + (counts.get(a.s) ?? 0))
  const keys = [...counts.keys()].sort()
  const first = counts.has('C')
    ? ['C', 'H']
    : counts.size === 2 && counts.has('H')
      ? ['B', 'Si', 'N', 'P', 'H']
      : ['H', 'Xe', 'P', 'S', 'Cl']
  const rank = (s: string) => (first.includes(s) ? first.indexOf(s) : first.length)
  keys.sort((a, b) => rank(a) - rank(b))
  return keys.map((k) => k + (counts.get(k) === 1 ? '' : counts.get(k))).join('')
}
export function chemicalText(value: string) {
  return value.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d])
}
export const chargeLabel = (q: number) =>
  q ? (Math.abs(q) > 1 ? superscript(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻') : ''
export function inspect(g: Graph) {
  const f = formula(g),
    charge = g.atoms.reduce((s, a) => s + a.q, 0)
  const { rows, total } = f ? composition(f) : { rows: [], total: 0 }
  const valence = g.atoms.reduce((s, a) => s + palette[a.s].valence, 0) - charge
  const info = g.atoms.map((_, i) => siteInfo(g, i))
  const visited = new Set<number>()
  let fragments = 0
  function visit(i: number) {
    if (visited.has(i)) return
    visited.add(i)
    info[i].near.forEach((b) => visit(b.index))
  }
  info.forEach((_, i) => {
    if (!visited.has(i)) {
      visit(i)
      fragments++
    }
  })
  return {
    f,
    display: chemicalText(f) + chargeLabel(charge),
    charge,
    rows,
    total,
    valence,
    info,
    fragments,
    open: info.filter((k) => k.open).length,
  }
}
const geometries: Record<string, string> = {
  '2/0': 'Lineal',
  '2/1': 'Angular',
  '2/2': 'Angular',
  '2/3': 'Lineal',
  '2/4': 'Lineal',
  '3/0': 'Trigonal plana',
  '3/1': 'Piramidal trigonal',
  '3/2': 'Forma de T',
  '3/3': 'Forma de T',
  '4/0': 'Tetraédrica',
  '4/1': 'Balancín',
  '4/2': 'Cuadrada plana',
  '5/0': 'Bipiramidal trigonal',
  '5/1': 'Piramidal cuadrada',
  '6/0': 'Octaédrica',
}
export function geometry(g: Graph, i: number) {
  const { near, pairs, open } = siteInfo(g, i)
  const n = near.length,
    domains = n + pairs
  const name = geometries[n + '/' + pairs]
  if (!name || open) return null
  const angles: number[] = []
  for (let j = 0; j < n; j++)
    for (let k = 0; k < j; k++)
      angles.push(angle(g.atoms[near[j].index], g.atoms[i], g.atoms[near[k].index]))
  return {
    name,
    electronic: geometries[domains + '/0'],
    pairs,
    domains,
    angles,
    notation:
      'AX' +
      chemicalText(String(n)) +
      (pairs ? 'E' + (pairs === 1 ? '' : chemicalText(String(pairs))) : ''),
  }
}
export const focusAtom = (g: Graph) =>
  g.atoms.reduce((best, _, i) => (neighbors(g, i).length > neighbors(g, best).length ? i : best), 0)
