import { describe, it, expect } from 'vitest'
import { defaults, measure } from '../chemistry/lab/experiments'
import {
  controls,
  readNotebook,
  reactionTitles,
  optionsFor,
  type ReactionKind,
} from '../chemistry/lab/conditions'
import { reactionPlots, reactionPoints } from '../chemistry/lab/reactionPlots'
import {
  reactionHeat,
  kinetics,
  observations,
  arrhenius,
  reversible,
  catalysis,
  equilibrium,
  dimerK,
  reference,
  shift,
} from '../chemistry/lab/reactions'

describe('Balances del baño a presión constante', () => {
  it.each([
    ['cal', -64.47],
    ['amoniaco', -91.8],
    ['dioxido', -57.12],
  ] as const)('Entalpías de formación y reacción inversa · %s', (variant, h) => {
    const p = defaults('exotermicas', variant)
    const direct = reactionHeat('exotermicas', p),
      reverse = reactionHeat('endotermicas', p)
    expect(direct.delta).toBe(h)
    expect(reverse.delta).toBe(-h)
    expect(direct.reactants).toEqual(reverse.products)
    expect(direct.extent).toBe(15)
    expect(direct.heat).toBeCloseTo(h * 15, 10)
    expect(direct.heat + reverse.heat).toBeCloseTo(0, 10)
    expect(direct.temperature + reverse.temperature).toBeCloseTo(50, 10)
    expect(direct.rise * 200 * 4.186 + direct.heat).toBeCloseTo(0, 9)
    expect(reactionHeat('exotermicas', { ...p, z: 400 }).rise).toBeCloseTo(direct.rise / 2, 10)
    expect(reactionHeat('endotermicas', { ...p, x: 0 }).temperature).toBe(25)
  })
  it('Conserva coeficientes, fase y orientación', () => {
    expect(reactionHeat('endotermicas', defaults('endotermicas', 'amoniaco')).equation).toBe(
      '2 NH₃(g) → N₂(g) + 3 H₂(g)',
    )
    expect(reactionHeat('exotermicas', defaults('exotermicas')).heat).toBeCloseTo(-967.05, 8)
  })
})

describe('Velocidades de desaparición y curvas integradas', () => {
  it.each(['primero', 'cero', 'segundo', 'ciclobutano'])(
    'Conservación, vida media y derivada · %s',
    (variant) => {
      for (const y of [0.1, 0.5, 1.5]) {
        const p = { ...defaults('velocidad', variant), y }
        const at = (x: number) => kinetics({ ...p, x })
        const { half } = at(0)
        expect(at(half).a).toBeCloseTo(y / 2, 10)
        const t = half * 0.6
        expect((at(t - 0.001).a - at(t + 0.001).a) / 0.002).toBeCloseTo(at(t).rate, 8)
        for (const x of [0, t, half, 300]) {
          const m = at(x)
          expect(m.a + m.b / (variant === 'ciclobutano' ? 2 : 1)).toBeCloseTo(y, 12)
          expect(m.a).toBeGreaterThanOrEqual(0)
          expect(m.rate).toBeGreaterThanOrEqual(0)
          expect(m.mean).toBeGreaterThanOrEqual(0)
          expect(m.right - m.left).toBeCloseTo(p.z, 8)
          expect(m.left).toBeGreaterThanOrEqual(0)
          expect(m.right).toBeLessThanOrEqual(300)
          expect(m.mean * p.z).toBeCloseTo(at(m.left).a - at(m.right).a, 10)
        }
      }
    },
  )
  it('Tres órdenes comparables a 0,50 M', () => {
    for (const variant of ['cero', 'primero', 'segundo'])
      expect(kinetics({ ...defaults('velocidad', variant), x: 0 }).rate).toBeCloseTo(0.01, 12)
  })
  it('Superpone concentraciones de los tres órdenes y muestrea sus vidas medias', () => {
    const p = { ...defaults('velocidad'), y: 0.73 }
    const rows = reactionPoints('velocidad', p, 2)
    for (const variant of ['cero', 'primero', 'segundo'] as const) {
      const { order, half } = kinetics({ ...p, variant })
      const point = rows.find((r) => r.x === half)!
      expect([point.y, point.other, point.third][order]).toBeCloseTo(0.365, 10)
    }
    expect(reactionPlots('velocidad', defaults('velocidad', 'ciclobutano'))).toHaveLength(2)
  })
  it('El agotamiento en orden cero no anula el consumo previo del intervalo', () => {
    const p = { ...defaults('velocidad', 'cero'), x: 50 }
    const m = kinetics(p)
    expect(m.a).toBe(0)
    expect(m.rate).toBe(0)
    expect(m.mean).toBeCloseTo(0.005, 10)
    expect(kinetics({ ...p, x: 65 }).mean).toBe(0)
    expect(reactionPoints('velocidad', p, 1).some((r) => r.x === 50 && r.y === 0)).toBe(true)
  })
  it('Acortar el intervalo centrado acerca la secante a la derivada', () => {
    const p = defaults('velocidad')
    const m = kinetics(p)
    expect(Math.abs(kinetics({ ...p, z: 5 }).mean - m.rate)).toBeLessThan(Math.abs(m.mean - m.rate))
  })
  it('Caso de ciclobutano a 500 °C y 80 % de consumo', () => {
    const m = kinetics({ ...defaults('velocidad', 'ciclobutano'), x: 175 })
    expect(m.k).toBe(0.0092)
    expect(m.a / 0.5).toBeCloseTo(0.2, 3)
    expect(m.b).toBeCloseTo(0.8, 3)
  })
})

describe('Arrhenius · cinco observaciones de HI', () => {
  it.each([
    [1, 3],
    [1, 4],
    [1, 5],
    [2, 3],
    [2, 4],
    [2, 5],
  ])('El ajuste reproduce los datos %i y %i', (y, z) => {
    const p = { ...defaults('activacion'), y, z }
    const m = arrhenius(p)
    expect(m.slope).toBeLessThan(0)
    expect(m.ea).toBeGreaterThan(0)
    observations.forEach(({ t: x, k }, i) => {
      const fit = arrhenius({ ...p, x })
      if (i + 1 === y || i + 1 === z) expect(fit.k / k).toBeCloseTo(1, 10)
      expect(fit.outside).toBe(i + 1 < y || i + 1 > z)
    })
  })
  it('El ajuste extremo no suplanta el dato a 645 K', () => {
    const m = arrhenius(defaults('activacion'))
    expect(m.ea).toBeCloseTo(185.43, 2)
    expect(m.k).toBeCloseTo(0.00009587, 8)
    expect(observations[2].k).toBe(0.0000859)
  })
})
describe('Balance detallado y catálisis', () => {
  it.each([280, 300, 330])('A %i K la ruta cambia el tiempo, manteniendo K', (temp) => {
    const p = { ...defaults('catalizadores'), y: temp }
    const { plain, fast } = catalysis(p)
    expect(fast.kForward / plain.kForward).toBeCloseTo(fast.kReverse / plain.kReverse, 9)
    expect(fast.kForward / fast.kReverse).toBeCloseTo(plain.K, 10)
    expect(fast.target).toBe(plain.target)
    expect(fast.t95).toBeLessThan(plain.t95)
    expect(reversible(fast.t95, temp, 0, p.z).b).toBeCloseTo(0.95 * plain.target, 10)
    expect(reversible(plain.t95, temp, 0).b).toBeCloseTo(0.95 * plain.target, 10)
    expect(catalysis({ ...p, z: 0 }).fast).toEqual(plain)
    expect(catalysis({ ...p, variant: 'sin' }).selected).toEqual(plain)
  })
  it.each([0, 0.2, 0.8, 1])('Estado inicial B = %f mol/L', (initial) => {
    const start = reversible(0, 300, initial)
    expect(start.b).toBe(initial)
    expect(start.net).toBeCloseTo(start.forward - start.backward, 11)
    expect(Math.sign(start.net)).toBe(Math.sign(0.8 - initial))
    const end = reversible(1e5, 300, initial)
    expect(end.b).toBeCloseTo(0.8, 10)
    expect(end.forward).toBeCloseTo(0.002, 10)
    expect(end.backward).toBeCloseTo(0.002, 10)
    expect(end.a + end.b).toBeCloseTo(1, 10)
  })
  it('El calentamiento desfavorece B para el modelo exotérmico', () => {
    expect(equilibrium({ ...defaults('equilibrio'), z: 330 }).target).toBeLessThan(0.8)
  })
})

describe('Le Châtelier · 2 NO₂ ⇌ N₂O₄', () => {
  it('Termoquímica de gases a 1 bar coherente con el baño', () => {
    const m = shift(defaults('lechatelier'))
    expect(m.deltaH).toBeCloseTo(
      reactionHeat('exotermicas', defaults('exotermicas', 'dioxido')).delta,
      10,
    )
    expect(m.deltaS).toBeCloseTo(-175.7, 10)
    expect(dimerK(320)).toBeCloseTo(1.4004, 4)
  })
  it.each([
    [320, 5, 0, 'ninguno'],
    [320, 2.5, 0, 'derecha'],
    [320, 10, 0, 'izquierda'],
    [360, 5, 0, 'izquierda'],
    [320, 5, 10, 'derecha'],
    [298, 1, 20, 'derecha'],
    [370, 10, 0, 'izquierda'],
  ] as const)('%i K, %f L, adición de %i mmol', (x, y, z, direction) => {
    const m = shift({ x, y, z, variant: '' })
    expect(m.direction).toBe(direction)
    expect(m.before + 2 * reference.paired).toBeCloseTo(20 + z, 10)
    expect(m.monomer + 2 * m.paired).toBeCloseTo(20 + z, 10)
    expect(m.pressure).toBeCloseTo(((m.monomer + m.paired) * 0.001 * 0.08314462618 * x) / y, 10)
    expect(m.paired / (m.monomer ** 2 * m.scale)).toBeCloseTo(m.K, 10)
    if (direction === 'ninguno') expect(m.quotient).toBeCloseTo(m.K, 10)
    else expect(Math.sign(m.K - m.quotient)).toBe(Math.sign(m.difference))
  })
})

describe('Curvas y almacenamiento', () => {
  it.each(Object.keys(reactionTitles) as ReactionKind[])(
    '%s · todas las variantes y combinaciones límite',
    (kind) => {
      const variants = Object.keys(optionsFor(kind)?.values ?? { '': '' })
      for (const variant of variants) {
        const base = defaults(kind, variant)
        const [x, y, z] = controls[kind]
        const states = [base]
        for (const a of [x.min, x.max])
          for (const b of [y.min, y.max])
            for (const c of [z.min, z.max]) states.push({ ...base, x: a, y: b, z: c })
        for (const p of states) {
          expect(readNotebook([{ kind, p }])).toEqual([{ kind, p }])
          reactionPlots(kind, p).forEach((plot, i) => {
            const rows = reactionPoints(kind, p, i)
            expect(
              rows.every(
                (r, j) =>
                  r.x >= x.min &&
                  r.x <= x.max &&
                  (!j || rows[j - 1].x < r.x) &&
                  Number.isFinite(r.y) &&
                  (!plot.secondary || Number.isFinite(r.other)) &&
                  (!plot.tertiary || Number.isFinite(r.third)),
              ),
            ).toBe(true)
            if (i === 0) expect(rows.find((r) => r.x === p.x)?.y).toBe(measure(kind, p).value)
          })
        }
      }
    },
  )
  it('Impide elegir índices cruzados, rutas inventadas y pasos fuera de escala', () => {
    for (const [kind, p] of [
      ['activacion', { ...defaults('activacion'), y: 3 }],
      ['velocidad', { ...defaults('velocidad'), variant: 'sin' }],
      ['catalizadores', { ...defaults('catalizadores'), z: 0.1 }],
    ])
      expect(() => readNotebook([{ kind, p }])).toThrow()
  })
})
