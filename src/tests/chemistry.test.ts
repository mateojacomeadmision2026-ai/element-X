import { describe, it, expect } from 'vitest'
import {
  elements,
  byZ,
  position,
  configuration,
  shells,
  subshells,
  search,
  validQuantum,
} from '../chemistry/elements'
import { composition, parseFormula } from '../chemistry/formula'
import { kelvin, temperature, phase, scale, metrics } from '../chemistry/properties'
describe('Datos locales', () => {
  it('incluye las 118 identidades en orden sin duplicados', () => {
    expect(elements.map((e) => e.z)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1))
    expect(new Set(elements.map((e) => e.symbol)).size).toBe(118)
    expect(new Set(elements.map((e) => e.name)).size).toBe(118)
    expect(elements.map((e) => e.symbol).join(' ')).toBe(
      'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
    )
  })
  it.each([
    [1, 'H', 'Hidrógeno'],
    [8, 'O', 'Oxígeno'],
    [26, 'Fe', 'Hierro'],
    [47, 'Ag', 'Plata'],
    [79, 'Au', 'Oro'],
    [74, 'W', 'Wolframio'],
    [118, 'Og', 'Oganesón'],
  ] as const)('reconoce Z=%i', (z, symbol, name) => {
    expect(byZ(z)).toMatchObject({ symbol, name })
    expect(search(symbol)[0].z).toBe(z)
    expect(search(String(z))[0].name).toBe(name)
  })
  it('admite tildes omitidas y nombres alternativos', () => {
    expect(search('oxigeno')[0].z).toBe(8)
    expect(search('tungsteno')[0].z).toBe(74)
  })
  it.each([false, true])('no superpone posiciones, extendida %s', (ext) => {
    const cells = elements.map((e) => position(e, ext))
    expect(new Set(cells.map((c) => c.col + '-' + c.row)).size).toBe(118)
    expect(Math.max(...cells.map((c) => c.col))).toBe(ext ? 32 : 18)
  })
  it('no mezcla números másicos con pesos atómicos', () => {
    expect(elements.filter((e) => e.mass !== null)).toHaveLength(84)
    for (const e of elements) {
      expect(e.isotope.a).toBeGreaterThanOrEqual(e.z)
      expect(e.mass === null).toBe(e.ref !== null)
      if (e.ref) expect(e.isotope.a).toBe(e.ref)
    }
    expect(byZ(17).isotope.a).toBe(35)
    expect(byZ(1).weight).toBe('[1.00784,1.00811]')
    expect(byZ(118).density).toBeNull()
  })
  it('comprueba ocupación, capacidades y estado neutro', () => {
    for (const e of elements) {
      expect(shells(e).reduce((a, b) => a + b, 0)).toBe(e.z)
      for (const o of subshells(e))
        expect(o.count).toBeLessThanOrEqual([2, 6, 10, 14]['spdf'.indexOf(o.orbital)])
    }
    expect(shells(byZ(46))).toEqual([2, 8, 18, 18])
  })
  it.each([
    [1, '1s¹'],
    [2, '1s²'],
    [6, '1s² 2s² 2p²'],
    [11, '[Ne] 3s¹'],
    [24, '[Ar] 3d⁵ 4s¹'],
    [26, '[Ar] 3d⁶ 4s²'],
    [29, '[Ar] 3d¹⁰ 4s¹'],
    [103, '[Rn] 5f¹⁴ 7s² 7p¹'],
  ] as const)('configuración de Z=%i', (z, c) => expect(configuration(byZ(z), z === 6)).toBe(c))
  it('limita números cuánticos', () => {
    expect(validQuantum(3, 2, -2, 0.5)).toBe(true)
    expect(validQuantum(2, 2, 0, 0.5)).toBe(false)
    expect(validQuantum(2, 1, 2, -0.5)).toBe(false)
    expect(validQuantum(1, 0, 0, 0)).toBe(false)
  })
  it('mantiene escalas finitas', () => {
    for (const key of metrics) {
      const s = scale(key)
      expect(s.fraction(s.min)).toBe(0)
      expect(s.fraction(s.max)).toBe(1)
    }
  })
  it('convierte unidades y respeta las excepciones de fase', () => {
    expect(kelvin(32, '°F')).toBeCloseTo(273.15)
    expect(temperature(298.15, '°C')).toBeCloseTo(25)
    expect(phase(byZ(6), 500)).toBe('Sin datos')
    expect(phase(byZ(2), 2)).toBe('Líquido')
    expect(phase(byZ(8), 80)).toBe('Líquido')
    expect(phase(byZ(80), 298.15)).toBe('Líquido')
    expect(phase(byZ(2), -1)).toBe('Fuera del modelo')
  })
})
describe('Cálculos', () => {
  it.each([
    ['H2O', 18.015],
    ['CO2', 44.01],
    ['NaCl', 58.44],
    ['Ca(OH)2', 74.09],
    ['Al2(SO4)3', 342.15],
    ['CuSO4·5H2O', 249.68],
    ['K4[Fe(CN)6]', 368.35],
  ] as const)('masa de %s', (s, m) => {
    const { total, rows } = composition(s)
    expect(Math.abs(total - m)).toBeLessThan(0.03)
    expect(rows.reduce((a, r) => a + r.percent, 0)).toBeCloseTo(100)
  })
  it('interpreta coeficientes, cargas y subíndices', () => {
    expect(parseFormula('2NH₄+').charge).toBe(2)
    expect(parseFormula('[Fe(CN)6]^3-').charge).toBe(-3)
    expect(parseFormula('2Ca(OH)2').counts.get('H')).toBe(4)
  })
  it.each([
    '',
    ' ',
    'Na0',
    'Xx',
    '[Na)',
    'H..O',
    'CuSO4·',
    '(H',
    '()',
    'h2o',
    'H1.5',
    'Og',
    'H0001',
    'H100000000000',
    'alert(1)',
  ])('rechaza %s', (s) => expect(() => composition(s)).toThrow())
})
