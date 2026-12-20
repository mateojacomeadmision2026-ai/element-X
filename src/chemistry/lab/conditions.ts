import { maxEnergy } from './thermal'

export const titles = {
  titulacion: 'Titulación ácido-base',
  sales: 'Disolución y saturación',
  dilucion: 'Dilución',
  gases: 'Gases ideales',
  precipitacion: 'Precipitación',
  masa: 'Conservación de la masa',
  conductividad: 'Conductividad de soluciones',
  estados: 'Cambios de estado',
  calentamiento: 'Curva de calentamiento',
  calorimetria: 'Calorimetría',
}
export type Experiment = keyof typeof titles
export type Salt = 'NaCl' | 'KCl'
export const variants = {
  estados: {
    label: 'Proceso',
    values: {
      fusion: 'Fusión',
      solidificacion: 'Solidificación',
      vaporizacion: 'Vaporización',
      condensacion: 'Condensación',
    },
  },
  calorimetria: {
    label: 'Muestra',
    values: {
      cobre: 'Cobre · Cu',
      aluminio: 'Aluminio · Al',
      hierro: 'Hierro · Fe',
      agua: 'Agua · H₂O',
    },
  },
  sales: { label: 'Sal', values: { NaCl: 'NaCl', KCl: 'KCl' } },
  precipitacion: { label: 'Reactivo', values: { NaCl: 'NaCl · Cloruro', NaBr: 'NaBr · Bromuro' } },
  masa: { label: 'Sistema', values: { cerrado: 'Cerrado · Con globo', abierto: 'Abierto · Sin globo' } },
  conductividad: {
    label: 'Muestra',
    values: {
      'KCl-01': 'KCl · 0,01 mol/kg',
      'KCl-1': 'KCl · 0,1 mol/kg',
      'KCl-10': 'KCl · 1 mol/kg',
      agua: 'Agua de referencia',
    },
  },
} as const
export type Variant =
  { [K in keyof typeof variants]: keyof (typeof variants)[K]['values'] }[keyof typeof variants] | ''
export type Conditions = { x: number; y: number; z: number; variant: Variant }
export function optionsFor(
  kind: Experiment,
): { label: string; values: Record<string, string> } | undefined {
  return Object.hasOwn(variants, kind) ? variants[kind as keyof typeof variants] : undefined
}
export function accepts(kind: Experiment, variant: unknown): variant is Variant {
  const opt = optionsFor(kind)
  return typeof variant === 'string' && (opt ? Object.hasOwn(opt.values, variant) : variant === '')
}
export type Range = { label: string; unit: string; min: number; max: number; step: number }
const control = (label: string, unit: string, min: number, max: number, step: number): Range => ({
  label,
  unit,
  min,
  max,
  step,
})
export const controls: Record<Experiment, [Range, Range, Range]> = {
  estados: [
    control('Avance', '%', 0, 100, 0.1),
    control('Masa de agua', 'g', 10, 200, 5),
    control('Potencia', 'W', 50, 500, 10),
  ],
  calentamiento: [
    control('Energía por gramo', 'J/g', 0, maxEnergy, 0.1),
    control('Masa de agua', 'g', 10, 200, 5),
    control('Potencia', 'W', 50, 500, 10),
  ],
  calorimetria: [
    control('Temperatura inicial', '°C', 0, 100, 1),
    control('Masa de la muestra', 'g', 10, 300, 5),
    control('Masa del baño', 'g', 50, 300, 5),
  ],
  titulacion: [
    control('NaOH añadido', 'mL', 0, 60, 0.01),
    control('Volumen inicial de HCl', 'mL', 10, 30, 1),
    control('Concentración de HCl', 'mol/L', 0.05, 0.15, 0.01),
  ],
  sales: [
    control('Masa de sal', 'g', 0, 100, 0.1),
    control('Volumen de agua', 'mL', 50, 200, 5),
    control('Temperatura', '°C', 0, 80, 1),
  ],
  dilucion: [
    control('Agua añadida', 'mL', 0, 200, 1),
    control('Alícuota inicial', 'mL', 10, 50, 1),
    control('Concentración inicial', 'mol/L', 0.05, 1, 0.05),
  ],
  gases: [
    control('Volumen', 'L', 1, 10, 0.1),
    control('Temperatura', 'K', 200, 500, 1),
    control('Cantidad de gas', 'mol', 0.05, 0.5, 0.01),
  ],
  precipitacion: [
    control('Volumen añadido', 'mL', 0, 10, 0.01),
    control('AgNO₃ inicial', 'µmol/L', 10, 250, 1),
    control('Haluro en la probeta', 'µmol/L', 10, 250, 1),
  ],
  masa: [
    control('Avance relativo', '%', 0, 100, 1),
    control('Bicarbonato', 'g', 0.2, 5, 0.1),
    control('Disolución al 5 %', 'g', 10, 80, 1),
  ],
  conductividad: [
    control('Temperatura', '°C', 15, 50, 1),
    control('Separación de placas', 'cm', 0.5, 2, 0.05),
    control('Área por placa', 'cm²', 0.5, 2, 0.05),
  ],
}
export type Entry = { kind: Experiment; p: Conditions }
export const notebookLimit = 50
export function readNotebook(raw: unknown, legacy = false): Entry[] {
  if (!Array.isArray(raw) || raw.length > notebookLimit) throw Error('Cuaderno incompatible.')
  return raw.map((row) => {
    if (!row || typeof row !== 'object') throw Error('Lectura inválida.')
    const { kind, p } = row as Entry
    if (typeof kind !== 'string' || !Object.hasOwn(controls, kind) || !p)
      throw Error('Práctica desconocida.')
    const { x, y, z } = p
    const oldSalt = (p as { salt?: unknown }).salt
    if (
      legacy &&
      (!['titulacion', 'sales', 'dilucion', 'gases'].includes(kind) ||
        (oldSalt !== 'NaCl' && oldSalt !== 'KCl'))
    )
      throw Error('Lectura antigua inválida.')
    const variant = legacy ? (kind === 'sales' ? oldSalt : '') : p.variant
    if (!accepts(kind, variant)) throw Error('Opción incompatible con la práctica.')
    controls[kind].forEach(({ min, max, step }, i) => {
      const v = [x, y, z][i]
      const ticks = (v - min) / step
      if (!Number.isFinite(v) || v < min || v > max || Math.abs(ticks - Math.round(ticks)) > 1e-7)
        throw Error('Lectura fuera de escala.')
    })
    return { kind, p: { x, y, z, variant } }
  })
}
