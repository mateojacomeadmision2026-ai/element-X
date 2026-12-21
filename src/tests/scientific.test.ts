import { describe, it, expect } from 'vitest'
import { tools } from '../chemistry/calculators'
import {
  calcIds,
  categories,
  specialized,
  readCalculations,
  type ScientificId,
} from '../chemistry/calculators/catalog'
import { initial, calculate, formula } from '../chemistry/calculators/engine'
import {
  choices,
  dimensions,
  fromBase,
  toBase,
  converters,
  numberIn,
  type Dim,
} from '../chemistry/calculators/units'
import { validate, defaults } from '../storage/profile'
const run = (id: ScientificId, values?: string[], mode = 0, units?: string[]) => {
  const t = tools[id][mode],
    s = initial(id, t, mode)
  return calculate(t, { ...s, values: values ?? s.values, units: units ?? s.units })
}
describe('Cobertura de las 40 operaciones', () => {
  it('cada operación pertenece a un único grupo y tiene una ruta', () => {
    expect(calcIds).toHaveLength(40)
    expect(categories.flatMap((group) => group.ids)).toEqual(calcIds)
    expect(Object.keys(tools).sort()).toEqual(calcIds.filter(specialized).sort())
  })
  const cases = Object.entries(tools).flatMap(([id, list]) =>
    list.map((tool, i) => ({ id: id as ScientificId, name: tool.name, tool, i })),
  )
  it.each(cases)('$id · $name · ejemplo, unidades, validación y recuperación', ({ id, tool: t, i }) => {
    const s = initial(id, t, i)
    const r = calculate(t, s)
    expect(r.answer).not.toMatch(/NaN|Infinity|undefined|@\d/)
    expect(r.steps.length).toBeGreaterThanOrEqual(2)
    expect(formula(t)).not.toContain('@')
    expect(t.limit.length).toBeGreaterThan(20)
    for (const [index] of t.fields.entries()) {
      const copy = structuredClone(s)
      copy.values[index] = ''
      expect(() => calculate(t, copy)).toThrow()
      copy.values[index] = s.values[index]
      copy.units[index] = 'bogus'
      expect(() => calculate(t, copy)).toThrow()
    }
    expect(() => calculate(t, { ...s, output: 'bogus' })).toThrow()
    const backup = JSON.parse(JSON.stringify({ ...defaults, calculations: [s] }))
    const [loaded] = validate(backup).calculations
    expect(calculate(t, loaded)).toEqual(r)
  })
  it('acepta datos anteriores y rechaza historiales inesperados', () => {
    const record = initial('gibbs', tools.gibbs[0])
    expect(readCalculations(undefined)).toEqual([])
    expect(readCalculations(Array(30).fill(record))).toHaveLength(30)
    for (const invalid of [
      null,
      {},
      Array(31).fill(record),
      [{ ...record, values: [1] }],
      [{ ...record, id: '__proto__' }],
      [{ ...record, digits: 0 }],
      [{ ...record, mode: -1 }],
      [{ ...record, units: [] }],
    ]) {
      expect(() => readCalculations(invalid)).toThrow()
    }
  })
})
describe('Referencias y resultados reproducibles', () => {
  const targets: Record<ScientificId, number | string> = {
    moles: 1,
    particulas: 1.50553519e23,
    avogadro: 1,
    empirica: 'CH2O',
    molecular: 'C6H12O6',
    estequiometria: 'NH3 · 2,0000 mol',
    limitante: 'H2',
    exceso: 'N2 · 0,50000 mol',
    rendimiento: 80,
    pureza: 80,
    molaridad: 0.5,
    molalidad: 0.5,
    normalidad: 1,
    fraccion: 0.4,
    masamasa: 2.5,
    masavolumen: 1,
    volumenvolumen: 4,
    ppm: 5,
    dilucion: 250,
    ph: 3,
    poh: 3,
    ka: 1.71225937e-5,
    kb: 1.71225937e-5,
    tampon: 5.0610299957,
    ideales: 101.32667196,
    combinada: 3,
    parciales: 21.27825,
    densidad: 1.25,
    calor: 4.184,
    entalpia: -890.2,
    entropia: 14.03320476,
    gibbs: -33.1663,
    equilibrio: 9.99996167,
    kps: 3.2e-11,
    nernst: 1.06922,
    decaimiento: 100,
    unidades: 1000,
  }
  it.each(calcIds.filter(specialized))('%s · referencia numérica', (id) => {
    const out = run(id).value,
      ref = targets[id]
    if (typeof ref === 'string') expect(out).toEqual(ref)
    else expect(Number(out) / ref).toBeCloseTo(1, 4)
  })
  it('la fórmula empírica recupera fracciones y no acepta proporciones arbitrarias', () => {
    expect(run('empirica', ['Fe 111,69; O 47,997'], 1).answer).toBe('Fe2O3')
    expect(() => run('empirica', ['H 100; H 1'])).toThrow()
    expect(() => run('empirica', ['C 85; H 5'])).toThrow()
    expect(() => run('molecular', ['C2H4', '56'])).toThrow()
    expect(() => run('molecular', ['CH2O', '160'])).toThrow()
  })
  it('el avance está limitado por todos los reactivos y admite múltiples productos', () => {
    const eq = 'CH4 + O2 → CO2 + H2O'
    expect(run('limitante', [eq, '1 2']).answer).toBe('CH4 + O2')
    expect(run('exceso', [eq, '1 2']).answer).toBe('Sin exceso')
    expect(run('exceso', [eq, '2 2']).answer).toBe('CH4 · 1,0000 mol')
    expect(run('estequiometria', [eq, '3']).answer).toBe('CO2 · 3,0000 mol · H2O · 6,0000 mol')
    expect(run('exceso', ['N2 + H2 → NH3', '28,014 3,024'], 1).answer).toBe('N2 · 14,007 g')
    expect(() => run('exceso', [eq, '1'])).toThrow()
    expect(() => run('limitante', ['C + O2 → CO + CO2', '1 2'])).toThrow()
  })
  it('retorna a las condiciones originales en los cálculos inversos', () => {
    expect(run('dilucion', ['2', '25', '250'], 2).value).toBe(0.2)
    expect(run('dilucion', undefined, 1).value).toBe(25)
    expect(run('kps', undefined, 1).value).toBeCloseTo(2e-4, 11)
    expect(run('equilibrio', [String(run('equilibrio').value), '298.15'], 1).value).toBeCloseTo(
      -5.708,
      11,
    )
    expect(run('ph', ['11'], 1).value).toBe(3)
    expect(run('poh', ['6'], 2).value).toBe(1e-6)
    expect(run('moles', ['H2O', '1'], 1).value).toBeCloseTo(18.015)
    expect(run('nernst', ['1,2', '298', '2', '1']).value).toBe(1.2)
    expect(run('decaimiento', ['10', '1', '60'], 1, ['kBq', 'h', 'min']).value).toBe(5000)
  })
  it.each([
    ['pureza', ['13', '10']],
    ['fraccion', ['0', '0']],
    ['molaridad', ['1', '0']],
    ['normalidad', ['2', '0']],
    ['calor', ['2', '1', '-1']],
    ['ph', ['0']],
    ['ppm', ['2', '1'], 0, ['kg', 'kg']],
    ['nernst', ['1', '0', '2', '1']],
    ['kps', ['1', '2.5', '3']],
    ['equilibrio', ['-5000', '1']],
    ['decaimiento', ['5', '10000', '1']],
    ['ka', ['.1', '.2'], 1],
    ['ideales', ['1', '-274', '2'], 0, ['mol', '°C', 'L']],
    ['tampon', ['3', '0', '1']],
    ['dilucion', ['1', '5', '2']],
  ] as [ScientificId, string[], number?, string[]?][])(
    '%s rechaza un caso fuera del dominio',
    (id, values, mode, units) => expect(() => run(id, values, mode, units)).toThrow(),
  )
})
describe('Unidades y análisis decimal', () => {
  it.each(Object.keys(dimensions) as Dim[])('%s · todos los factores se invierten', (dim) => {
    for (const unit of choices(dim))
      expect(fromBase(toBase(42, dim, unit), dim, unit)).toBeCloseTo(42, 10)
  })
  it('las magnitudes con varias unidades tienen una conversión clara', () => {
    expect(Object.keys(converters)).toHaveLength(20)
    expect(toBase(32, 'temp', '°F')).toBeCloseTo(273.15, 10)
    expect(toBase(18, 'delta', 'Δ°F')).toBe(10)
    expect(toBase(760, 'pressure', 'Torr')).toBeCloseTo(101.325, 10)
    expect(toBase(1, 'activity', 'Ci')).toBe(3.7e10)
    expect(toBase(1, 'energy', 'cal')).toBe(4.184)
    expect(toBase(1, 'density', 'g/cm³')).toBe(1000)
    expect(() => toBase(-460, 'temp', '°F')).toThrow()
    expect(numberIn('−3,21E-2', 'a')).toBe(-0.0321)
    for (const raw of ['', '1.3,2', '0x10', '1e', '1e999', '2e-500', 'NaN', '1+2', '∞', '3 kg'])
      expect(() => numberIn(raw, 'a')).toThrow()
  })
})
