import { describe, it, expect } from 'vitest'
import { defaults, measure, series } from '../chemistry/lab/experiments'
import { conductivity, massBalance, molar, precipitation } from '../chemistry/lab/models'
import { readNotebook, variants } from '../chemistry/lab/conditions'
import { validate, defaults as blank } from '../storage/profile'

describe('Precipitación en equilibrio ideal', () => {
  const initial = defaults('precipitacion')
  it.each([
    [0, 'insaturado'],
    [2.49, 'insaturado'],
    [2.5, 'saturado'],
    [2.51, 'precipitado'],
  ] as const)('diluye antes de comparar el producto iónico para %s mL', (x, state) => {
    const m = precipitation({ ...initial, x })
    expect(m.threshold).toBeCloseTo(2.5, 12)
    expect(m.state).toBe(state)
    expect(m.solid > 0).toBe(x > 2.5)
    if (x === 2.5) {
      expect(m.initialSilver).toBe(32)
      expect(m.initialHalide).toBe(5)
      expect(m.q).toBeCloseTo(1.6e-10, 21)
    }
  })
  it('distingue un umbral tangente de una disolución siempre insaturada', () => {
    expect(precipitation({ ...initial, z: 15 }).threshold).toBeUndefined()
    const m = precipitation({ ...initial, z: 16, x: 10 })
    expect(m.threshold).toBe(10)
    expect(m.state).toBe('saturado')
    expect(m.mass).toBe(0)
  })
  it.each([
    ['NaCl', 1.6e-10, 7.3557],
    ['NaBr', 5e-13, 37.4033],
  ] as const)('%s conserva ambos iones y satisface Kₚₛ', (variant, ksp, mass) => {
    expect(precipitation({ ...initial, variant }).mass).toBeCloseTo(mass, 4)
    for (const x of [0, 0.01, 2.5, 10])
      for (const y of [10, 40, 250])
        for (const z of [10, 25, 250]) {
          const m = precipitation({ x, y, z, variant })
          expect(Math.min(m.silver, m.halide, m.solid)).toBeGreaterThanOrEqual(0)
          expect(m.silver * m.volume + m.solid).toBeCloseTo(y * 10, 10)
          expect(m.halide * m.volume + m.solid).toBeCloseTo(z * x, 10)
          expect(m.silver * m.halide * 1e-12).toBeCloseTo(Math.min(m.q, ksp), 20)
          expect(m.mass > 0).toBe(m.ratio > 1 + 1e-12)
        }
  })
  it('conserva y comunica masas positivas muy cerca del umbral', () => {
    const m = measure('precipitacion', { ...initial, x: 1.22, y: 127, z: 13 })
    expect(m.value).toBeGreaterThan(0)
    expect(m.value).toBeLessThan(0.00005)
    expect(m.metrics[0][1]).not.toBe('0 µg')
    expect(m.metrics[1][1]).toBe('> 1')
  })
})

describe('Reacción, tara y límite del sistema', () => {
  const p = defaults('masa')
  it('equilibra los productos y predice el CO₂ generado en el caso inicial', () => {
    expect(molar.acid + molar.base).toBeCloseTo(molar.acetate + molar.water + molar.gas, 12)
    expect(massBalance(p).gas).toBeCloseTo(0.7858, 4)
    expect(massBalance({ ...p, variant: 'abierto' }).reading).toBeCloseTo(41.2142, 4)
  })
  it.each([
    [5, 10, 'CH₃COOH'],
    [0.2, 80, 'NaHCO₃'],
    [2, 40, 'NaHCO₃'],
  ] as const)('limita el avance con %s g y %s g', (y, z, limiting) => {
    for (const x of [0, 1, 50, 99, 100]) {
      const c = massBalance({ ...p, x, y, z })
      const a = massBalance({ x, y, z, variant: 'abierto' })
      expect(a.limiting).toBe(limiting)
      expect(a.initial).toBe(y + z)
      expect(c.reading).toBeCloseTo(y + z, 11)
      expect(a.total).toBeCloseTo(c.reading, 11)
      expect(c.reading - a.reading).toBeCloseTo(a.gas, 11)
      expect(c.trapped).toBe(a.escaped)
      expect(a.trapped + c.escaped).toBe(0)
      expect(a.gas === 0).toBe(x === 0)
      expect(a.water - 0.95 * z).toBeCloseTo(a.extent * molar.water, 11)
      if (x === 100) expect(limiting === 'NaHCO₃' ? a.baseLeft : a.acidLeft).toBeCloseTo(0, 12)
    }
  })
  it('la lectura abierta decrece y la cerrada permanece constante', () => {
    const closed = series('masa', p),
      open = series('masa', { ...p, variant: 'abierto' })
    expect(closed.every((pt) => Math.abs(pt.y - 42) < 1e-10)).toBe(true)
    expect(open.every((pt, i) => !i || pt.y < open[i - 1].y)).toBe(true)
  })
})

describe('Patrones molales · NIST SP 260-142 (tabla 3)', () => {
  it.each([
    ['agua', 25, 0, 1.1],
    ['KCl-01', 15, 1141.45, 0.89],
    ['KCl-01', 25, 1408.23, 1.1],
    ['KCl-1', 18, 11140.6, 0.95],
    ['KCl-1', 25, 12824.6, 1.1],
    ['KCl-10', 25, 108620, 1.1],
    ['KCl-10', 50, 157670, 1.61],
  ] as const)('%s a %s °C incorpora el aporte del agua una vez', (variant, x, solute, solvent) => {
    const c = conductivity({ variant, x, y: 1, z: 1 })
    expect(c.interpolated).toBe(false)
    expect(c.solute).toBe(solute)
    expect(c.solvent).toBe(solvent)
    expect(c.kappa).toBeCloseTo(solute + solvent, 7)
    expect(c.kappa).toBe(c.conductance)
  })
  it('interpola cada columna por separado cuando falta un dato a 18 °C', () => {
    const c = conductivity({ variant: 'KCl-10', x: 18, y: 1, z: 1 })
    expect(c.interpolated).toBe(true)
    expect(c.solvent).toBe(0.95)
    expect(c.kappa).toBeCloseTo(95462.95, 6)
    expect(c.at25).toBeCloseTo(108621.1, 6)
  })
  it('separa κ, G, R y la constante de celda', () => {
    const p = defaults('conductividad')
    const a = conductivity(p),
      b = conductivity({ ...p, y: 2 }),
      c = conductivity({ ...p, z: 2 })
    expect(a.kappa).toBe(b.kappa)
    expect(a.kappa).toBe(c.kappa)
    expect(b.conductance).toBe(a.conductance / 2)
    expect(c.conductance).toBe(a.conductance * 2)
    expect(b.conductance * b.resistance).toBeCloseTo(1e6, 8)
    expect(b.cell).toBe(2)
    expect(c.cell).toBe(0.5)
  })
  it('no extrapola ni admite geometrías degeneradas', () => {
    for (const v of [{ x: 14 }, { x: 51 }, { z: 0 }, { y: -2 }]) {
      expect(() => conductivity({ ...defaults('conductividad'), ...v })).toThrow()
    }
  })
})

describe('Lecturas y copias de seguridad', () => {
  it('convierte las cuatro prácticas de 0.4 y conserva la sal y el orden', () => {
    const old = (['titulacion', 'sales', 'dilucion', 'gases'] as const).map((kind) => {
      const { x, y, z } = defaults(kind)
      return { kind, p: { x, y, z, salt: 'KCl' } }
    })
    const data = validate({ ...blank, version: 2, notebook: old })
    expect(data.version).toBe(3)
    expect(data.notebook.map((row) => row.p.variant)).toEqual(['', 'KCl', '', ''])
    for (const { kind, p } of data.notebook)
      expect(p).toEqual(defaults(kind, kind === 'sales' ? 'KCl' : undefined))
    expect(validate(data)).toEqual(data)
    expect(() =>
      readNotebook([{ kind: 'masa', p: { ...defaults('masa'), salt: 'NaCl' } }], true),
    ).toThrow()
    expect(() => readNotebook([{ kind: 'sales', p: { ...old[1].p, salt: 'NaBr' } }], true)).toThrow()
  })
  it.each(['precipitacion', 'masa', 'conductividad'] as const)(
    '%s valida cada variante y conserva sus unidades',
    (kind) => {
      for (const option of Object.keys(variants[kind].values)) {
        const p = defaults(kind, option)
        const [row] = readNotebook([{ kind, p, result: 123 }])
        expect(row).toEqual({ kind, p })
        const r = measure(kind, p)
        expect(series(row.kind, row.p)).toContainEqual({ x: p.x, y: r.value })
      }
      for (const v of [
        { variant: 'KCl' },
        { variant: 'constructor' },
        { variant: '' },
        { variant: 42 },
        { x: 0.001 },
      ]) {
        expect(() => readNotebook([{ kind, p: { ...defaults(kind), ...v } }])).toThrow()
      }
    },
  )
})
