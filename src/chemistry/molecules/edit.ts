import { bySymbol } from '../elements'
import {
  distance,
  validate,
  neighbors,
  type Graph,
  type Site,
  type Point,
  capacity,
  siteInfo,
} from './graph'

const blank: Site = { s: 'C', q: 0, x: 0, y: 0, z: 0, u: 0, v: 0 }
function direction(g: Graph, i: number, order: number, r: number) {
  const a = g.atoms[i],
    near = neighbors(g, i)
  const vectors = near.map(({ index }) => {
    const b = g.atoms[index],
      d = distance(a, b)
    return { x: (b.x - a.x) / d, y: (b.y - a.y) / d, z: (b.z - a.z) / d }
  })
  const pi = Math.PI
  // Guía local de colocación. No se minimiza la energía de la estructura.
  const multiple = near.filter((b) => b.order > 1)
  const degrees =
    order === 3 || near.some((b) => b.order === 3) || (order === 2 && multiple.length)
      ? 180
      : order === 2 || multiple.length || a.s === 'B'
        ? 120
        : a.s === 'O'
          ? 104.5
          : a.s === 'N' && a.q === 0
            ? 107
            : 109.47
  const angle = (degrees * pi) / 180,
    cos = Math.cos(angle)
  let best = { x: 1, y: 0, z: 0 },
    score = Infinity
  function consider(unit: Point) {
    const pos = { x: a.x + r * unit.x, y: a.y + r * unit.y, z: a.z + r * unit.z }
    let cost = vectors.reduce((n, b) => n + (unit.x * b.x + unit.y * b.y + unit.z * b.z - cos) ** 2, 0)
    g.atoms.forEach((b, j) => {
      if (i !== j) cost += 40 * Math.max(0, 1.12 - distance(pos, b)) ** 2
    })
    if (cost < score) {
      best = unit
      score = cost
    }
  }
  consider(best)
  if (vectors.length === 1) {
    const { x, y, z } = vectors[0],
      d = Math.hypot(x, y)
    const side = d ? { x: -y / d, y: x / d, z: 0 } : { x: 1, y: 0, z: 0 }
    consider({
      x: x * cos + side.x * Math.sin(angle),
      y: y * cos + side.y * Math.sin(angle),
      z: z * cos,
    })
  }
  for (let j = 0; j < 480 && score > 1e-10; j++) {
    const z = (2 * (j + 0.5)) / 480 - 1,
      t = j * pi * (3 - Math.sqrt(5)),
      radius = Math.sqrt(1 - z * z)
    consider({ x: radius * Math.cos(t), y: radius * Math.sin(t), z })
  }
  return { x: a.x + r * best.x, y: a.y + r * best.y, z: a.z + r * best.z }
}
function planar(g: Graph, i: number) {
  const a = g.atoms[i]
  let best = { u: a.u + 1.5, v: a.v },
    clearance = -1
  for (let j = 0; j < 24; j++) {
    const t = (j * Math.PI) / 12,
      u = a.u + 1.5 * Math.cos(t),
      v = a.v + 1.5 * Math.sin(t)
    const d = Math.min(...g.atoms.map((b, k) => (k === i ? Infinity : Math.hypot(u - b.u, v - b.v))))
    if (d > clearance) {
      clearance = d
      best = { u, v }
    }
  }
  return best
}
export function addSite(g: Graph, i: number, s: string, order = 1) {
  const a = g.atoms[i],
    at = g.atoms.length
  if (!bySymbol.has(s)) throw Error('Símbolo no admitido.')
  let spot: Site = { ...blank, s }
  if (a && order) {
    const r1 = bySymbol.get(a.s)!.covalent ?? 80,
      r2 = bySymbol.get(s)!.covalent ?? 80
    const r = ((r1 + r2) / 100) * (order === 3 ? 0.81 : order === 2 ? 0.89 : 1)
    spot = { ...spot, ...direction(g, i, order, r), ...planar(g, i) }
  } else if (at) {
    spot.x = Math.max(...g.atoms.map((k) => k.x)) + 2.5
    spot.u = Math.max(...g.atoms.map((k) => k.u)) + 2.5
  }
  const bonds = a && order ? [...g.bonds, { a: i, b: at, order }] : g.bonds
  return validate({ atoms: [...g.atoms, spot], bonds })
}
export function fillHydrogens(g: Graph) {
  let next = g
  for (const [i, a] of g.atoms.entries()) {
    if (!['C', 'O', 'N', 'B', 'Si'].includes(a.s)) continue
    let n = capacity(a) - siteInfo(g, i).used
    while (n-- > 0) next = addSite(next, i, 'H')
  }
  if (next === g) throw Error('No hay posiciones libres en C, O, N, B o Si.')
  return next
}

export type Draft = { graph: Graph; name: string; cid?: number }
export type History = { past: Draft[]; current: Draft; future: Draft[] }
export function step(h: History, action: Draft | 'undo' | 'redo'): History {
  const { past, current, future } = h
  if (action === 'undo')
    return past.length
      ? { past: past.slice(0, -1), current: past.at(-1)!, future: [current, ...future] }
      : h
  if (action === 'redo')
    return future.length ? { past: [...past, current], current: future[0], future: future.slice(1) } : h
  return { past: [...past.slice(-39), current], current: action, future: [] }
}
export function decode(input: unknown): Draft {
  const d = input as Draft
  if (!d || typeof d.name !== 'string' || d.name.length > 80 || !d.name.trim() || /[\r\n]/.test(d.name))
    throw Error('Nombre de estructura inválido.')
  const { atoms, bonds } = validate(d.graph)
  if (!atoms.length) throw Error('El modelo está vacío.')
  // No se importan afirmaciones de procedencia externas.
  return {
    name: d.name,
    graph: {
      atoms: atoms.map(({ s, q, x, y, z, u, v }) => ({ s, q, x, y, z, u, v })),
      bonds: bonds.map(({ a, b, order }) => ({ a, b, order })),
    },
  }
}
export function sdf({ graph, name }: Draft) {
  const { atoms, bonds } = validate(graph)
  const field = (n: number) => String(n).padStart(3)
  const coord = (n: number) => n.toFixed(4).padStart(10)
  const lines = [
    name.replace(/[\r\n]/g, ' ').slice(0, 80),
    '  ELEMENTX          3D',
    '',
    field(atoms.length) + field(bonds.length) + '  0  0  0  0  0  0  0  0999 V2000',
  ]
  for (const a of atoms)
    lines.push(
      coord(a.x) + coord(a.y) + coord(a.z) + ' ' + a.s.padEnd(3) + ' 0  0  0  0  0  0  0  0  0  0  0  0',
    )
  for (const b of bonds) lines.push(field(b.a + 1) + field(b.b + 1) + field(b.order) + '  0  0  0  0')
  const charges = atoms.flatMap((a, i) =>
    a.q ? [field(i + 1).padStart(4) + field(a.q).padStart(4)] : [],
  )
  for (let i = 0; i < charges.length; i += 8) {
    const chunk = charges.slice(i, i + 8)
    lines.push('M  CHG' + field(chunk.length) + chunk.join(''))
  }
  return [...lines, 'M  END', '$$$$', ''].join('\n')
}
