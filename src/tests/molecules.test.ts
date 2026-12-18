import { describe, it, expect } from 'vitest'
import {
  library,
  graphOf,
  geometry,
  focusAtom,
  validate,
  inspect,
  empty,
  connect,
  removeSite,
  updateSite,
} from '../chemistry/molecules/graph'
import { addSite, fillHydrogens, step, decode, sdf, type History } from '../chemistry/molecules/edit'
import { parseFormula } from '../chemistry/formula'
const get = (cid: number) => graphOf(library.find((e) => e.cid === cid)!)
describe('Biblioteca de referencia', () => {
  it('89 identidades diferentes', () => {
    expect(new Set(library.map((e) => e.key)).size).toBe(89)
    expect(new Set(library.map((e) => e.cid)).size).toBe(89)
    expect(library.filter((e) => e.ideal)).toHaveLength(8)
  })
  it.each(library)('$name · CID $cid', (entry) => {
    const g = validate(graphOf(entry)),
      x = inspect(g)
    const ref = parseFormula(entry.formula)
    expect(parseFormula(x.f).counts).toEqual(ref.counts)
    expect(x.charge).toBe(ref.charge)
    expect(x.fragments).toBe(1)
    expect(x.open).toBe(0)
    expect(x.rows.reduce((n, r) => n + r.percent, 0)).toBeCloseTo(100)
  })
  it.each([
    [280, 'Lineal'],
    [962, 'Angular'],
    [6356, 'Trigonal plana'],
    [222, 'Piramidal trigonal'],
    [297, 'Tetraédrica'],
    [24295, 'Bipiramidal trigonal'],
    [17358, 'Octaédrica'],
    [123324, 'Cuadrada plana'],
    [24555, 'Balancín'],
    [24637, 'Forma de T'],
  ] as const)('%i · %s', (cid, expected) => {
    const graph = get(cid)
    expect(geometry(graph, focusAtom(graph))?.name).toBe(expected)
  })
  it('conserva notación convencional de ácidos, hidruros y fluoruros', () => {
    expect(inspect(get(1118)).display).toBe('H₂SO₄')
    expect(inspect(get(222)).display).toBe('NH₃')
    expect(inspect(get(123324)).display).toBe('XeF₄')
  })
  it('distingue ángulos de coordenadas y entornos electrónicos', () => {
    const water = geometry(get(962), 0)!
    expect(water.electronic).toBe('Tetraédrica')
    expect(water.pairs).toBe(2)
    expect(water.angles[0]).toBeCloseTo(104.5, 1)
  })
})
describe('Editor', () => {
  const c = addSite(empty, 0, 'C'),
    cc = addSite(c, 0, 'C')
  it('conserva el original, completa los hidrógenos y controla la valencia', () => {
    const methane = fillHydrogens(c)
    expect(c.atoms).toHaveLength(1)
    expect(inspect(methane).display).toBe('CH₄')
    expect(() => addSite(methane, 0, 'H')).toThrow(/valencia/)
    expect(geometry(methane, 0)?.name).toBe('Tetraédrica')
    expect(inspect(removeSite(methane, 0)).fragments).toBe(4)
    expect(inspect(connect(cc, 0, 1, 0)).fragments).toBe(2)
    expect(inspect(fillHydrogens(connect(cc, 0, 1, 3))).f).toBe('C2H2')
    expect(inspect(fillHydrogens(connect(cc, 0, 1, 2))).f).toBe('C2H4')
    expect(() => updateSite(cc, 1, { x: 0, y: 0, z: 0 })).toThrow(/superpuestos/)
  })
  it('carga formal y formato V2000', () => {
    const nh4 = fillHydrogens(updateSite(addSite(empty, 0, 'N'), 0, { q: 1 }))
    expect(inspect(nh4)).toMatchObject({ display: 'NH₄⁺', charge: 1, valence: 8 })
    const file = sdf({ name: 'Amonio', graph: nh4 })
    expect(file).toContain('M  CHG  1   1   1')
    expect(file).toContain('  5  4')
  })
  it('deshacer, rehacer y bifurcar sin mutar la pila anterior', () => {
    const h: History = { current: { graph: c, name: 'C' }, past: [], future: [] }
    const h2 = step(h, { name: 'CC', graph: cc }),
      h3 = step(h2, 'undo')
    expect(step(h3, 'redo')).toEqual(h2)
    expect(step(h3, h.current).future).toHaveLength(0)
    expect(h.current.graph.atoms).toHaveLength(1)
  })
  it('rechaza archivos corruptos y elimina la atribución externa', () => {
    const d = { graph: cc, name: 'Par', cid: 702 }
    expect(decode(d).cid).toBeUndefined()
    for (const graph of [
      empty,
      { ...cc, bonds: [...cc.bonds, ...cc.bonds] },
      { ...cc, bonds: [{ a: 0, b: 2, order: 1 }] },
      { ...cc, atoms: [{ ...c.atoms[0], s: 'constructor' }] },
      { ...cc, atoms: Array(81).fill(c.atoms[0]) },
    ])
      expect(() => decode({ ...d, graph })).toThrow()
  })
})
