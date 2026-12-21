import { it, expect, describe } from 'vitest'
import { defaults, measure, experiments, titles, type Experiment } from '../chemistry/lab/experiments'
import {
  controls,
  optionsFor,
  readNotebook,
  practiceGroups,
  aqueousTitles,
  type AqueousKind,
} from '../chemistry/lab/conditions'
import { saturation, concentration, scale, indicator, neutral } from '../chemistry/lab/aqueous'
import { reactionPlots, reactionPoints } from '../chemistry/lab/reactionPlots'
import { labTools } from '../chemistry/calculators/catalog'
import { fromReading } from '../chemistry/calculators/bridge'
import { tools } from '../chemistry/calculators'
import { calculate } from '../chemistry/calculators/engine'
describe('Laboratorio completo', () => {
  const sequence =
    'sales saturacion dilucion concentracion ph neutralizacion titulacion indicadores precipitacion masa boyle charles gaylussac avogadro gases difusion osmosis estados calentamiento calorimetria exotermicas endotermicas velocidad activacion catalizadores equilibrio lechatelier redox pilas conductividad'.split(
      ' ',
    ) as Experiment[]
  it('30 prácticas independientes en el orden de la sección 12', () => {
    expect(sequence).toHaveLength(30)
    expect(Object.values(practiceGroups).flat()).toEqual(sequence)
    for (const map of [titles, controls, experiments])
      expect(Object.keys(map).sort()).toEqual([...sequence].sort())
    expect(new Set(sequence.map((id) => experiments[id].target)).size).toBe(30)
    expect(new Set(sequence.map((id) => experiments[id].question)).size).toBe(30)
  })
  it.each(sequence)('%s · información científica, pregunta y lectura persistente', (kind) => {
    const e = experiments[kind]
    for (const text of [
      e.target,
      e.equation,
      e.theory,
      e.question,
      e.answers[e.correct],
      e.reason,
      e.source,
    ])
      expect(text?.length).toBeGreaterThan(0)
    expect(e.answers.length).toBeGreaterThanOrEqual(2)
    for (const variant of Object.keys(optionsFor(kind)?.values ?? { '': '' })) {
      const p = defaults(kind, variant)
      expect(readNotebook([{ kind, p }])).toEqual([{ kind, p }])
      const reading = measure(kind, p)
      expect(reading.message).toBeTruthy()
      expect(reading.metrics.length).toBeGreaterThan(1)
    }
  })
  it.each(Object.keys(labTools) as Experiment[])('%s pasa la misma lectura a Cálculos', (kind) => {
    for (const variant of Object.keys(optionsFor(kind)?.values ?? { '': '' })) {
      for (const x of [defaults(kind).x, controls[kind][0].min, controls[kind][0].max]) {
        const p = { ...defaults(kind, variant), x }
        const s = fromReading({ kind, p })!
        expect(s.id).toBe(labTools[kind])
        expect(calculate(tools[s.id][s.mode], s).value).toBeCloseTo(measure(kind, p).value, 8)
      }
    }
  })
})
describe('Disoluciones', () => {
  it.each(Object.keys(aqueousTitles) as AqueousKind[])(
    '%s · ambos ejes, variantes y límites',
    (kind) => {
      const [a, b, c] = controls[kind]
      for (const variant of Object.keys(optionsFor(kind)?.values ?? { '': '' }))
        for (const x of [a.min, a.max])
          for (const y of [b.min, b.max])
            for (const z of [c.min, c.max]) {
              const p = { ...defaults(kind, variant), x, y, z }
              const plots = reactionPlots(kind, p)
              expect(plots[0].at(x)[0]).toBeCloseTo(measure(kind, p).value, 10)
              for (let i = 0; i < plots.length; i++) {
                const pts = reactionPoints(kind, p, i)
                expect(
                  pts.every(
                    (r, j) => Object.values(r).every(Number.isFinite) && (!j || r.x > pts[j - 1].x),
                  ),
                ).toBe(true)
                expect(pts[0].x).toBe(a.min)
                expect(pts.at(-1)?.x).toBe(a.max)
              }
            }
    },
  )
  it('respeta el cambio de fase dentro de un tramo tabulado', () => {
    const p = defaults('saturacion')
    expect(saturation(p).solid).toBeCloseTo(5.8)
    expect(saturation({ ...p, x: 60 }).solid).toBe(0)
    expect(reactionPoints('saturacion', p).some((r) => Math.abs(r.x - (30 + 28 / 2.9)) < 1e-8)).toBe(
      true,
    )
    for (let x = 0; x <= 80; x += 0.25) {
      const m = saturation({ ...p, x })
      expect(m.dissolved + m.solid).toBeCloseTo(p.y, 10)
      expect(m.dissolved).toBeLessThanOrEqual(m.limit + 1e-10)
    }
  })
  it('conserva cantidad al concentrar y diluir', () => {
    const p = defaults('concentracion')
    for (const x of [25, 50, 100, 200, 250]) {
      const m = concentration({ ...p, x })
      expect(m.initial * p.z).toBeCloseTo(m.final * x)
      expect(m.final / m.initial).toBeCloseTo(m.ratio)
    }
  })
  it('diluir acerca a la neutralidad sin cambiar el signo del exceso', () => {
    for (const x of [0, 3, 6.9, 7, 7.1, 14])
      for (const y of [1, 10, 100]) {
        const m = scale({ ...defaults('ph'), x, y })
        expect(Math.abs(m.ph - 7)).toBeLessThanOrEqual(Math.abs(x - 7) + 1e-10)
        expect(Math.sign(m.ph - 7)).toBe(Math.sign(x - 7))
        expect(m.oh * m.h).toBeCloseTo(1e-14, 26)
        expect(m.ph + m.poh).toBeCloseTo(14)
      }
  })
  it('conserva los equivalentes y la carga antes y después de neutralizar', () => {
    for (const x of [0, 4.99, 5, 5.01, 10]) {
      const m = neutral({ ...defaults('neutralizacion'), x })
      expect(m.acid + m.reacted).toBeCloseTo(5)
      expect(m.base + m.reacted).toBeCloseTo(x)
      expect(m.h - m.oh).toBeCloseTo((5 - x) / 200, 13)
      expect(Math.sign(m.ph - 7)).toBe(Math.sign(x - 5))
    }
  })
  it.each(['naranja', 'verde', 'rosa'])('%s · fracción desprotonada a pK ± 1', (v) => {
    const p = defaults('indicadores', v),
      { pk } = indicator(p)
    for (const d of [-1, 0, 1]) {
      const { sample: s } = indicator({ ...p, x: pk + d })
      expect(s.base + s.acid).toBeCloseTo(1, 12)
      expect(s.base / s.acid).toBeCloseTo(10 ** d, 10)
      expect(s.amount).toBeCloseTo(s.base * p.z)
    }
  })
})
