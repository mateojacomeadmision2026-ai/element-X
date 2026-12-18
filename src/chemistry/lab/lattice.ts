import { composition } from '../formula'
type Family = 'halita' | 'cesio' | 'fluorita' | 'blenda'
export type Mineral = {
  id: string
  name: string
  family: Family
  a: number
  positive: string
  negative: string
  cation: number
  anion: number
  url: string
}
const mineral = (
  id: string,
  name: string,
  family: Family,
  a: number,
  positive: string,
  negative: string,
  cation: number,
  anion: number,
  source: string,
): Mineral => ({
  id,
  name,
  family,
  a,
  positive,
  negative,
  cation,
  anion,
  url: source.startsWith('https') ? source : 'https://webmineral.com/data/' + source + '.shtml',
})
export const minerals = [
  mineral('NaCl', 'Cloruro de sodio', 'halita', 5.6402, 'Na', 'Cl', 1, -1, 'Halite'),
  mineral('KCl', 'Cloruro de potasio', 'halita', 6.2931, 'K', 'Cl', 1, -1, 'Sylvite'),
  mineral('MgO', 'Óxido de magnesio', 'halita', 4.203, 'Mg', 'O', 2, -2, 'Periclase'),
  mineral(
    'CsCl',
    'Cloruro de cesio',
    'cesio',
    4.119,
    'Cs',
    'Cl',
    1,
    -1,
    'https://en.wikipedia.org/w/index.php?oldid=1385771434',
  ),
  mineral('CaF2', 'Fluoruro de calcio', 'fluorita', 5.463, 'Ca', 'F', 2, -1, 'Fluorite'),
  mineral('ZnS', 'Sulfuro de zinc', 'blenda', 5.406, 'Zn', 'S', 2, -2, 'Sphalerite'),
]
export const types = {
  halita: [
    'Halita',
    'Fm3̅m · 225',
    'Dos subredes cúbicas centradas en las caras se desplazan media arista una respecto a la otra.',
  ],
  cesio: [
    'Tipo CsCl',
    'Pm3̅m · 221',
    'Una especie ocupa los vértices y la otra el centro. Al ser especies distintas, la red de Bravais es cúbica primitiva.',
  ],
  fluorita: [
    'Fluorita',
    'Fm3̅m · 225',
    'El calcio ocupa una subred cúbica centrada en las caras. Los fluoruros ocupan los ocho huecos tetraédricos.',
  ],
  blenda: [
    'Blenda de zinc',
    'F4̅3m · 216',
    'En la fase cúbica, el zinc ocupa la mitad de los huecos tetraédricos de la subred de azufre. Las cargas enteras son formales. El enlace tiene carácter covalente apreciable.',
  ],
}
export type Ion = { x: number; y: number; z: number; positive: boolean }
const fcc = [
  [0, 0, 0],
  [0, 2, 2],
  [2, 0, 2],
  [2, 2, 0],
]
const translate = (points: number[][], shift: number) => points.map((p) => p.map((x) => (x + shift) % 4))
function basis(family: Family) {
  // Coordenadas en cuartos de arista. Cada sitio aparece una vez en [0,1)³.
  const emit = (positive: boolean, rows: number[][]) =>
    rows.map(([x, y, z]) => ({ x: x / 4, y: y / 4, z: z / 4, positive }))
  switch (family) {
    case 'halita':
      return [...emit(false, fcc), ...emit(true, translate(fcc, 2))]
    case 'cesio':
      return [...emit(false, [[0, 0, 0]]), ...emit(true, [[2, 2, 2]])]
    case 'fluorita':
      return [...emit(true, fcc), ...emit(false, [...translate(fcc, 1), ...translate(fcc, 3)])]
    case 'blenda':
      return [...emit(false, fcc), ...emit(true, translate(fcc, 1))]
  }
}
function repeat(family: Family, min: number, max: number) {
  const atoms: Ion[] = []
  const base = basis(family)
  for (let x = min; x <= max; x++)
    for (let y = min; y <= max; y++)
      for (let z = min; z <= max; z++)
        for (const b of base) atoms.push({ x: b.x + x, y: b.y + y, z: b.z + z, positive: b.positive })
  return atoms
}
export function crystal(family: Family, n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 3) throw Error('Usa entre una y tres celdas por eje.')
  return repeat(family, 0, n).filter((p) => p.x <= n && p.y <= n && p.z <= n)
}
export function share(p: Ion, n = 1) {
  return 1 / 2 ** [p.x, p.y, p.z].filter((e) => e === 0 || e === n).length
}
export function shell(m: Mineral, positive: boolean) {
  const center = basis(m.family).find((p) => p.positive === positive)!
  const sites = repeat(m.family, -1, 1)
    .filter((p) => p.positive !== positive)
    .map((p) => ({ ...p, x: p.x - center.x, y: p.y - center.y, z: p.z - center.z }))
  const length = (p: Ion) => Math.hypot(p.x, p.y, p.z)
  const r = Math.min(...sites.map(length))
  const around = sites.filter((p) => Math.abs(length(p) - r) < 1e-8)
  return {
    neighbors: around,
    distance: m.a * r,
    count: around.length,
    shape: around.length === 4 ? 'Tetraédrica' : around.length === 6 ? 'Octaédrica' : 'Cúbica',
  }
}
export function cellFacts(m: Mineral) {
  const sites = crystal(m.family, 1)
  const count = (sign: boolean) =>
    sites.filter((p) => p.positive === sign).reduce((s, p) => s + share(p), 0)
  const plus = count(true),
    minus = count(false)
  const { rows, total } = composition(m.id)
  const z = plus / rows.find((r) => r.symbol === m.positive)!.count
  const density = (z * total) / (6.02214076e23 * m.a ** 3 * 1e-24)
  return { plus, minus, z, total, density, volume: m.a ** 3, charge: plus * m.cation + minus * m.anion }
}
