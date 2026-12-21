import { describe, it, expect } from 'vitest'
import { defaults as blank, validate } from '../storage/profile'
import { defaults, measure, experiments, type Experiment } from '../chemistry/lab/experiments'
import {
  controls,
  readNotebook,
  optionsFor,
  physicalTitles,
  gasTitles,
  type GasKind,
  type PhysicalKind,
} from '../chemistry/lab/conditions'
import { cell, couple, redox, diffusion, osmosis, gasLaw, gasReference } from '../chemistry/lab/physical'
import { physicalPlots, physicalSetups } from '../chemistry/lab/physicalPractices'
import { reactionPoints } from '../chemistry/lab/reactionPlots'
import { composition } from '../chemistry/formula'

const pairs = [
  ['ZnCu', 1.0988, 1],
  ['FeCu', 0.784, 1],
  ['CuAg', 0.4626, 2],
  ['ZnAg', 1.5614, 2],
] as const
describe('Redox por desplazamiento', () => {
  it.each(pairs)('%s · conservación de carga y balance de masa', (variant, standard, nu) => {
    const pair = couple(variant)
    expect(pair.standard).toBeCloseTo(standard, 10)
    expect(pair.nu).toBe(nu)
    expect(pair.c.charge * nu).toBe(pair.a.charge)
    for (const y of [1, 5, 20])
      for (const z of [1, 10, 20])
        for (const x of [0, 31, 100]) {
          const m = redox({ variant, x, y, z })
          expect(m.remaining + m.extent).toBeCloseTo(y, 10)
          expect(m.ions + m.used).toBeCloseTo(z, 10)
          expect(m.ions * m.c.charge + m.extent * m.a.charge).toBeCloseTo(z * m.c.charge, 10)
          expect(m.loss).toBeCloseTo(composition(pair.a.symbol).total * (y - m.remaining), 8)
          expect(m.gain).toBeCloseTo(composition(pair.c.symbol).total * (z - m.ions), 8)
          expect(m.electrons).toBeCloseTo(m.used * pair.c.charge, 10)
          expect(m.charge).toBeCloseTo(m.electrons * 96.485, 10)
          if (x === 100) expect(Math.min(m.remaining, m.ions)).toBe(0)
        }
  })
  it('Se ajusta la plata sin multiplicar el potencial estándar', () => {
    const m = redox({ ...defaults('redox', 'CuAg'), x: 100 })
    expect(m.equation).toBe('Cu(s) + 2 Ag⁺(ac) → Cu²⁺(ac) + 2 Ag(s)')
    expect(m.limiting).toBe('Ag⁺')
    expect(m.electrons).toBe(12)
    expect(m.remaining).toBe(4)
    expect(m.charge).toBeCloseTo(1157.82, 7)
  })
  it('Distingue la proporción estequiométrica', () => {
    expect(redox({ x: 100, y: 5, z: 10, variant: 'ZnAg' }).limiting).toBe('Ambos')
  })
})

describe('Pilas ideales a 298,15 K', () => {
  it.each(pairs)('%s · cociente de reacción y signo', (variant, standard, nu) => {
    const p = defaults('pilas', variant)
    const origin = cell(p)
    expect(origin.voltage).toBeCloseTo(standard, 10)
    expect(origin.quotient).toBe(1)
    expect(origin.freeEnergy).toBeCloseTo(-2 * 96.485 * standard, 7)
    expect(cell({ ...p, y: 100 }).voltage - standard).toBeCloseTo(0.02958, 5)
    expect(standard - cell({ ...p, z: 100 }).voltage).toBeCloseTo(nu * 0.02958, 5)
    for (const y of [1, 1000])
      for (const z of [1, 1000]) {
        let previous = Infinity
        for (const x of [0, 10, 50, 99]) {
          const m = cell({ variant, x, y, z })
          expect(m.cathode).toBeGreaterThan(0)
          expect(m.anode - y).toBeCloseTo((z - m.cathode) / nu, 9)
          expect(m.voltage).toBeLessThan(previous)
          expect(m.voltage).toBeGreaterThan(0)
          expect(m.charge).toBeCloseTo((z - m.cathode) * m.c.charge * 96.485, 8)
          previous = m.voltage
        }
      }
  })
  it('Impide el logaritmo de actividad cero', () => {
    expect(() => cell({ ...defaults('pilas'), x: 100 })).toThrow()
    expect(() => measure('pilas', { ...defaults('pilas'), x: 100 })).toThrow()
  })
  it('El avance de la pila de Daniell actualiza las dos cámaras', () => {
    const m = cell({ ...defaults('pilas'), x: 50 })
    expect([m.anode, m.cathode, m.quotient]).toEqual([1500, 500, 3])
    expect(m.voltage).toBeCloseTo(1.084687, 5)
  })
})

describe('Difusión en un eje', () => {
  it.each([
    ['glucosa', 670],
    ['oxigeno', 1000],
    ['hemoglobina', 69],
  ] as const)('%s · área y varianza', (variant, D) => {
    const p = defaults('difusion', variant)
    for (const x of [0, 60, 600]) {
      const m = diffusion({ ...p, x })
      expect(m.D).toBe(D)
      expect(m.width ** 2).toBeCloseTo(200 ** 2 + 2 * D * x, 7)
      expect(m.at(-p.z)).toBe(m.probe)
      expect(m.width * m.peak).toBeCloseTo(200, 10)
      expect(m.rms ** 2).toBeCloseTo(2 * D * x, 7)
      expect(diffusion({ ...p, x: m.double }).width).toBeCloseTo(400, 9)
      let integral = 0
      for (let i = -900; i <= 900; i++) integral += (m.at((m.width * i) / 100) * m.width) / 100
      expect(integral).toBeCloseTo(200 * Math.sqrt(2 * Math.PI), 7)
    }
  })
  it('El perfil satisface la segunda ley de Fick', () => {
    const p = defaults('difusion')
    const m = diffusion(p)
    const dt =
      (diffusion({ ...p, x: p.x + 0.01 }).probe - diffusion({ ...p, x: p.x - 0.01 }).probe) / 0.02
    expect(dt).toBeCloseTo(m.D * (m.at(p.z + 1) + m.at(p.z - 1) - 2 * m.probe), 7)
  })
  it('La concentración a distancia llega a su máximo cuando σ alcanza la sonda', () => {
    const p = defaults('difusion', 'oxigeno')
    const m = diffusion(p)
    expect(m.width).toBe(p.z)
    for (const x of [0, 30, 70, 600]) expect(diffusion({ ...p, x }).probe).toBeLessThan(m.probe)
  })
})
describe('Membrana semipermeable', () => {
  it.each([
    ['sacarosa', 1],
    ['sal', 2],
    ['calcio', 3],
  ] as const)('%s · compensación y presión inversa', (variant, i) => {
    const p = defaults('osmosis', variant)
    const m = osmosis(p)
    expect(m.pressure).toBeCloseTo(124.71693927 * i, 7)
    expect(m.direction).toBe('directa')
    const balanced = osmosis({ ...p, z: +m.pressure.toFixed(2) })
    expect(balanced.direction).toBe('equilibrio')
    expect(balanced.threshold).toBeCloseTo(p.x, 2)
    expect(osmosis({ ...p, z: m.pressure + 40 }).direction).toBe('inversa')
    expect(osmosis({ ...p, x: 0 }).direction).toBe('equilibrio')
    expect(osmosis({ ...p, x: 100, y: 320 }).pressure + 40).toBeLessThan(850)
  })
  it('A igual i y T, π crece en proporción a c', () => {
    const p = defaults('osmosis')
    expect(osmosis({ ...p, x: 100 }).pressure).toBeCloseTo(2 * osmosis(p).pressure, 9)
  })
})
describe('Relaciones del gas ideal', () => {
  it.each(Object.keys(gasTitles) as GasKind[])('%s · presión absoluta y referencia', (kind) => {
    const p = defaults(kind),
      base = gasLaw(kind, p)
    expect(base.value).toBeCloseTo(base.original, 10)
    for (const factor of [0.5, 1, 1.25, 2]) {
      const m = gasLaw(kind, { ...p, x: gasReference[kind] * factor })
      expect(m.invariant).toBeCloseTo(base.invariant, 10)
      expect(m.value / m.original).toBeCloseTo(kind === 'boyle' ? 1 / factor : factor, 10)
      expect(m.pressure * m.volume).toBeCloseTo(m.n * 8.314462618 * m.temp, 8)
    }
  })
  it('Boyle coincide con el montaje de gases anterior a la actualización', () => {
    const p = defaults('boyle')
    expect(gasLaw('boyle', p).pressure).toBe(measure('gases', p).value)
  })
})

describe('Escalas, curvas y cuaderno v3', () => {
  it('Importar la copia JSON con un cuaderno lleno recupera todas las prácticas', () => {
    const kinds = Object.keys(experiments) as Experiment[]
    const notebook = Array.from({ length: 50 }, (_, i) => {
      const kind = kinds[i % kinds.length]
      const options = Object.keys(optionsFor(kind)?.values ?? { '': '' })
      const chosen = defaults(kind, options.at(-1))
      return i < kinds.length
        ? { kind, p: defaults(kind) }
        : { kind, p: { ...chosen, x: controls[kind][0].max } }
    })
    const profile = { ...blank, notebook }
    const loaded = validate(JSON.parse(JSON.stringify(profile)))
    expect(loaded.notebook).toHaveLength(50)
    expect(loaded).toEqual(profile)
    for (const [i, row] of loaded.notebook.entries())
      expect(measure(row.kind, row.p)).toEqual(measure(notebook[i].kind, notebook[i].p))
  })
  it.each(Object.keys(physicalTitles) as PhysicalKind[])(
    '%s · señales finitas en todas las esquinas',
    (kind) => {
      const opts = Object.keys(optionsFor(kind)?.values ?? { '': '' })
      const [a, b, c] = controls[kind]
      const setup = physicalSetups[kind]
      expect(setup.answers[setup.correct]).toBeTruthy()
      expect(setup.source.startsWith('https://openstax.org/')).toBe(true)
      for (const option of opts) {
        const base = defaults(kind, option)
        for (const x of [a.min, a.max])
          for (const y of [b.min, b.max])
            for (const z of [c.min, c.max]) {
              const p = { ...base, x, y, z }
              expect(readNotebook([{ kind, p }])).toEqual([{ kind, p }])
              const reading = measure(kind, p)
              expect(reading.metrics.every(([, v]) => !/(NaN|Infinity|undefined)/.test(v))).toBe(true)
              physicalPlots(kind, p).forEach((plot, i) => {
                const rows = reactionPoints(kind, p, i)
                expect(
                  rows.every(
                    (r, j) =>
                      r.x >= a.min &&
                      r.x <= a.max &&
                      (!j || r.x > rows[j - 1].x) &&
                      Number.isFinite(r.y) &&
                      (!plot.secondary || Number.isFinite(r.other)),
                  ),
                ).toBe(true)
                if (!i) expect(rows.find((r) => r.x === x)?.y).toBe(reading.value)
              })
            }
      }
    },
  )
  it('Rechaza combinaciones de reactivos, opciones ajenas y pasos imposibles', () => {
    for (const [kind, p] of [
      ['redox', { ...defaults('redox'), variant: 'ZnAu' }],
      ['pilas', defaults('osmosis')],
      ['osmosis', { ...defaults('osmosis'), z: 0.003 }],
      ['difusion', { ...defaults('difusion'), z: 1510 }],
    ]) {
      expect(() => readNotebook([{ kind, p }])).toThrow()
    }
  })
})
