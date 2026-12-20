import { describe, it, expect } from 'vitest'
import { defaults, series, measure, type Conditions } from '../chemistry/lab/experiments'
import { phaseChange, heating, limits, calorimetry } from '../chemistry/lab/thermal'
import { validate, defaults as profile } from '../storage/profile'

describe('Cambios de estado del agua a 1 atm', () => {
  it.each([
    ['fusion', 0, 33400],
    ['solidificacion', 0, -33400],
    ['vaporizacion', 100, 225600],
    ['condensacion', 100, -225600],
  ] as const)('%s a temperatura constante, calor en J y tiempo en s', (variant, t, joules) => {
    const p = defaults('estados', variant)
    for (const x of [0, 0.1, 50, 99.9, 100]) {
      const m = phaseChange({ ...p, x })
      expect(m.temperature).toBe(t)
      expect(m.converted + m.remaining).toBeCloseTo(100, 10)
      expect(m.heat).toBeCloseTo((joules * x) / 100, 8)
      expect(m.seconds).toBeCloseTo(Math.abs(m.heat) / 200, 10)
      expect(m.duration).toBeCloseTo(Math.abs(joules) / 200, 10)
      expect(m.ice + m.liquid + m.steam).toBeCloseTo(1, 12)
      expect(m.heat / 1000).toBe(measure('estados', { ...p, x }).value)
    }
  })
  it.each([
    ['fusion', 'solidificacion'],
    ['vaporizacion', 'condensacion'],
  ])('revierte %s sin perder masa ni energía', (forward, reverse) => {
    const a = phaseChange({ ...defaults('estados', forward), x: 31 })
    const b = phaseChange({ ...defaults('estados', reverse), x: 69 })
    expect(a.ice).toBeCloseTo(b.ice)
    expect(a.steam).toBeCloseTo(b.steam)
    expect(a.liquid).toBeCloseTo(b.liquid)
    const c = phaseChange({ ...defaults('estados', reverse), x: 31 })
    expect(a.heat + c.heat).toBeCloseTo(0)
    expect(a.seconds).toBe(c.seconds)
  })
  it('duplicar la masa y la potencia conserva la duración y duplica el calor', () => {
    const p = defaults('estados')
    const a = phaseChange(p),
      b = phaseChange({ ...p, y: 200, z: 400 })
    expect(a.duration).toBe(b.duration)
    expect(b.heat).toBe(2 * a.heat)
    expect(b.seconds).toBe(a.seconds)
  })
})

describe('Curva de calentamiento', () => {
  const p = defaults('calentamiento')
  it.each([
    [0, -20, 0, 0],
    [41.8, 0, 0, 1],
    [208.8, 0, 167, 1],
    [375.8, 0, 334, 2],
    [585.1, 50, 334, 2],
    [794.4, 100, 334, 3],
    [1922.4, 100, 1462, 3],
    [3050.4, 100, 2590, 4],
    [3090.8, 120, 2590, 4],
  ])('q = %s J/g · T = %s °C', (x, t, latent, stage) => {
    const m = heating({ ...p, x })
    expect(m.temperature).toBeCloseTo(t, 9)
    expect(m.latent / p.y).toBeCloseTo(latent, 9)
    expect(m.stage).toBe(stage)
    expect(m.heat).toBeCloseTo(x * 100, 8)
    expect(m.seconds).toBeCloseTo(x / 2, 9)
  })
  it('resuelve las esquinas exactas en la curva trazada', () => {
    expect(limits).toEqual([0, 41.8, 375.8, 794.4, 3050.4, 3090.8])
    expect(series('calentamiento', p).map((pt) => pt.x)).toEqual([
      0, 41.8, 375.8, 585.1, 794.4, 3050.4, 3090.8,
    ])
    expect(() => heating({ ...p, x: 3090.9 })).toThrow()
    expect(() => heating({ ...p, x: -0.1 })).toThrow()
  })
  it('comprueba los 30 909 pasos con balances independientes', () => {
    let previous = -20
    for (let i = 0; i <= 30908; i++) {
      const m = heating({ ...p, x: i / 10 })
      const t = m.temperature
      const sensible =
        2.09 * (20 + Math.min(0, t)) +
        4.186 * Math.min(100, Math.max(0, t)) +
        2.02 * Math.max(0, t - 100)
      const latent = 334 * m.liquid + (334 + 2256) * m.steam
      if (
        t < previous ||
        Math.min(m.liquid, m.steam, m.ice) < 0 ||
        Math.abs(m.liquid + m.ice + m.steam - 1) > 1e-10 ||
        Math.abs(m.heat - (sensible + latent) * 100) > 1e-8 ||
        Math.abs(sensible * 100 - m.sensible) > 1e-8 ||
        Math.abs(m.heat - 200 * m.seconds) > 1e-8
      )
        throw Error('Balance térmico incorrecto en el paso ' + i)
      previous = t
    }
    expect(previous).toBeCloseTo(120, 9)
  })
  it('durante cada meseta coincide con la celda a mitad de la transición', () => {
    for (const [variant, x, q0] of [
      ['fusion', 208.8, 41.8],
      ['vaporizacion', 1922.4, 794.4],
    ] as const) {
      const m = heating({ ...p, x })
      const a = phaseChange(defaults('estados', variant))
      expect(m.heat - 100 * q0).toBeCloseTo(a.heat, 8)
      expect(m.temperature).toBe(a.temperature)
      expect(m.liquid).toBeCloseTo(a.liquid)
      expect(m.seconds - (100 * q0) / 200).toBeCloseTo(a.seconds, 9)
    }
  })
  it('la potencia cambia el tiempo sin cambiar la temperatura a igual energía', () => {
    const a = heating(p),
      b = heating({ ...p, z: 400 })
    expect(b.heat).toBe(a.heat)
    expect(b.temperature).toBe(a.temperature)
    expect(b.seconds * 2).toBe(a.seconds)
    expect(b.duration * 2).toBe(a.duration)
  })
})

describe('Calorímetro adiabático', () => {
  it.each([
    ['cobre', 0.387],
    ['hierro', 0.452],
    ['aluminio', 0.9],
    ['agua', 4.186],
  ] as const)('conservación, signo y temperatura final para %s', (variant, c) => {
    for (const x of [0, 19, 20, 21, 80, 100])
      for (const y of [10, 100, 300])
        for (const z of [50, 100, 300]) {
          const m = calorimetry({ x, y, z, variant })
          expect(m.final).toBeCloseTo((x * y * c + 20 * z * 4.186) / (y * c + z * 4.186), 9)
          expect(m.sampleHeat).toBeCloseTo(y * c * (m.final - x), 8)
          expect(m.waterHeat).toBeCloseTo(z * 4.186 * (m.final - 20), 8)
          expect(m.sampleHeat + m.waterHeat).toBeCloseTo(0, 8)
          expect(Math.sign(m.waterHeat)).toBe(Math.sign(x - 20))
          expect(m.final).toBeGreaterThanOrEqual(Math.min(x, 20))
          expect(m.final).toBeLessThanOrEqual(Math.max(x, 20))
        }
  })
  it('a iguales capacidades la media aritmética es exacta', () => {
    const m = calorimetry(defaults('calorimetria', 'agua'))
    expect(m.final).toBe(50)
    expect(m.waterHeat).toBeCloseTo(12558, 9)
  })
})

describe('Condiciones reproducibles', () => {
  it('las lecturas de la 0.5 y las térmicas usan el mismo perfil v3', () => {
    const notebook = [
      { kind: 'conductividad', p: defaults('conductividad', 'agua') },
      { kind: 'estados', p: defaults('estados', 'condensacion') },
      { kind: 'calentamiento', p: { ...defaults('calentamiento'), x: 3050.4 } },
      { kind: 'calorimetria', p: defaults('calorimetria', 'agua') },
    ]
    expect(validate(JSON.parse(JSON.stringify({ ...profile, notebook }))).notebook).toEqual(notebook)
  })
  it.each(['estados', 'calentamiento', 'calorimetria'] as const)(
    'rechaza pasos, límites y opciones incorrectas de %s',
    (kind) => {
      const p = defaults(kind)
      const read = (fields: Partial<Conditions>) =>
        validate({ ...profile, notebook: [{ kind, p: { ...p, ...fields } }] })
      for (const v of [{ x: 0.01 }, { x: NaN }, { y: 0 }, { z: 0 }, { z: 501 }])
        expect(() => read(v)).toThrow()
      expect(() => read({ variant: 'NaBr' })).toThrow()
      expect(() => measure(kind, { ...p, variant: 'abierto' })).toThrow()
      expect(() => defaults(kind, '__proto__')).toThrow()
    },
  )
})
