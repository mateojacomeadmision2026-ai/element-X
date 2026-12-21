import { cell, gasLaw } from '../lab/physical'
import { neutral, scale } from '../lab/aqueous'
import type { Entry } from '../lab/conditions'
import { labTools, type SavedCalc } from './catalog'
import { tools } from './index'
import { initial } from './engine'

export function fromReading({ kind, p }: Entry): SavedCalc | undefined {
  const id = labTools[kind]
  if (!id) return
  const load = (mode: number, numbers: number[], units?: string[]) => {
    const s = initial(id, tools[id][mode], mode)
    return {
      ...s,
      values: numbers.map((n) => String(+n.toPrecision(14)).replace('.', ',')),
      units: units ?? s.units,
    }
  }
  switch (kind) {
    case 'concentracion':
      return load(0, [p.y, p.x], ['mmol', 'mL'])
    case 'dilucion':
      return load(2, [p.z, p.y, p.y + p.x])
    case 'ph':
      return load(0, [scale(p).h])
    case 'neutralizacion':
      return load(0, [neutral(p).h])
    case 'pilas': {
      const m = cell(p)
      return load(0, [m.standard, 298.15, m.n, m.quotient])
    }
    case 'gases':
      return load(0, [p.z, p.y, p.x])
    case 'boyle':
    case 'gaylussac':
    case 'charles':
    case 'avogadro': {
      const m = gasLaw(kind, p)
      return load(m.pressureOutput ? 0 : 1, [m.n, m.temp, m.pressureOutput ? m.volume : m.pressure])
    }
  }
}
