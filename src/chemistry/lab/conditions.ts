import { maxEnergy } from './thermal'

export const reactionTitles = {
  exotermicas: 'Reacciones exotérmicas',
  endotermicas: 'Reacciones endotérmicas',
  velocidad: 'Velocidad de reacción',
  activacion: 'Energía de activación',
  catalizadores: 'Catalizadores',
  equilibrio: 'Equilibrio químico',
  lechatelier: 'Principio de Le Châtelier',
}
export type ReactionKind = keyof typeof reactionTitles
export function isReaction(kind: Experiment): kind is ReactionKind {
  return Object.hasOwn(reactionTitles, kind)
}

export const gasTitles = {
  boyle: 'Ley de Boyle',
  charles: 'Ley de Charles',
  gaylussac: 'Ley de Gay-Lussac',
  avogadro: 'Ley de Avogadro',
}
export type GasKind = keyof typeof gasTitles
export const physicalTitles = {
  redox: 'Oxidación y reducción',
  pilas: 'Pilas electroquímicas',
  difusion: 'Difusión molecular',
  osmosis: 'Presión osmótica',
  ...gasTitles,
}
export type PhysicalKind = keyof typeof physicalTitles
export function isPhysical(kind: Experiment): kind is PhysicalKind {
  return Object.hasOwn(physicalTitles, kind)
}
export const aqueousTitles = {
  saturacion: 'Saturación de soluciones',
  concentracion: 'Cambios de concentración',
  ph: 'Escala de pH',
  neutralizacion: 'Neutralización ácido-base',
  indicadores: 'Indicadores de pH',
}
export type AqueousKind = keyof typeof aqueousTitles
export function isAqueous(kind: Experiment): kind is AqueousKind {
  return Object.hasOwn(aqueousTitles, kind)
}
export type ChartKind = PhysicalKind | ReactionKind | AqueousKind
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
  ...reactionTitles,
  ...physicalTitles,
  ...aqueousTitles,
}
export type Experiment = keyof typeof titles
export const practiceGroups: Record<string, Experiment[]> = {
  Disoluciones: ['sales', 'saturacion', 'dilucion', 'concentracion'],
  'Ácidos y bases': ['ph', 'neutralizacion', 'titulacion', 'indicadores'],
  'Reacciones y masa': ['precipitacion', 'masa'],
  Gases: ['boyle', 'charles', 'gaylussac', 'avogadro', 'gases'],
  Transporte: ['difusion', 'osmosis'],
  'Energía y estados': ['estados', 'calentamiento', 'calorimetria', 'exotermicas', 'endotermicas'],
  'Cinética y equilibrio': ['velocidad', 'activacion', 'catalizadores', 'equilibrio', 'lechatelier'],
  Electroquímica: ['redox', 'pilas', 'conductividad'],
}
export type Salt = 'NaCl' | 'KCl'
const pairs = {
  label: 'Par redox',
  values: { ZnCu: 'Zinc y cobre', CuAg: 'Cobre y plata', FeCu: 'Hierro y cobre', ZnAg: 'Zinc y plata' },
} as const
export const variants = {
  saturacion: { label: 'Sal', values: { KCl: 'KCl', NaCl: 'NaCl' } },
  indicadores: {
    label: 'Indicador',
    values: { naranja: 'Naranja de metilo', verde: 'Modelo · pK 7', rosa: 'Modelo · pK 9' },
  },
  redox: pairs,
  pilas: pairs,
  difusion: {
    label: 'Soluto en agua',
    values: { glucosa: 'Glucosa', oxigeno: 'Oxígeno', hemoglobina: 'Hemoglobina' },
  },
  osmosis: {
    label: 'Soluto',
    values: { sacarosa: 'Sacarosa', sal: 'Cloruro de sodio', calcio: 'Cloruro de calcio' },
  },
  exotermicas: {
    label: 'Reacción',
    values: { cal: 'Hidratación de CaO', amoniaco: 'Síntesis de NH₃', dioxido: 'Dimerización de NO₂' },
  },
  endotermicas: {
    label: 'Reacción',
    values: {
      cal: 'Descomposición de Ca(OH)₂',
      amoniaco: 'Disociación de NH₃',
      dioxido: 'Disociación de N₂O₄',
    },
  },
  velocidad: {
    label: 'Ley de velocidad',
    values: {
      primero: 'Primer orden',
      cero: 'Orden cero',
      segundo: 'Segundo orden',
      ciclobutano: 'Ciclobutano · 500 °C',
    },
  },
  catalizadores: { label: 'Ruta activa', values: { con: 'Con catalizador', sin: 'Sin catalizador' } },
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
const reactionHeat: [Range, Range, Range] = [
  control('Conversión', '%', 0, 100, 1),
  control('Avance máximo', 'mmol', 1, 50, 1),
  control('Masa del baño', 'g', 100, 500, 10),
]
export const controls: Record<Experiment, [Range, Range, Range]> = {
  saturacion: [
    control('Temperatura', '°C', 0, 80, 0.1),
    control('Masa de sal', 'g', 5, 80, 0.1),
    control('Agua', 'mL', 50, 150, 5),
  ],
  concentracion: [
    control('Volumen final', 'mL', 25, 250, 1),
    control('Soluto', 'mmol', 1, 25, 1),
    control('Volumen inicial', 'mL', 50, 124, 2),
  ],
  ph: [
    control('pH inicial', 'pH', 0, 14, 0.1),
    control('Factor de dilución', '×', 1, 100, 1),
    control('Muestra', 'mL', 5, 50, 5),
  ],
  neutralizacion: [
    control('NaOH', 'mmol', 0, 10, 0.01),
    control('HCl', 'mmol', 1, 9, 0.1),
    control('Volumen final', 'mL', 100, 500, 10),
  ],
  indicadores: [
    control('Muestra', 'pH', 0, 14, 0.1),
    control('Referencia', 'pH', 0, 14, 0.1),
    control('Indicador total', 'µmol/L', 1, 50, 1),
  ],
  redox: [
    control('Avance', '%', 0, 100, 1),
    control('Metal inicial', 'mmol', 1, 20, 1),
    control('Ion oxidante inicial', 'mmol', 1, 20, 1),
  ],
  pilas: [
    control('Ion catódico consumido', '%', 0, 99, 0.1),
    control('Ion anódico inicial', 'mmol/L', 1, 1000, 1),
    control('Ion catódico inicial', 'mmol/L', 1, 1000, 1),
  ],
  difusion: [
    control('Tiempo', 's', 0, 600, 0.1),
    control('Anchura inicial σ₀', 'µm', 50, 400, 10),
    control('Posición de la sonda', 'µm', 0, 1500, 10),
  ],
  osmosis: [
    control('Concentración', 'mmol/L', 0, 100, 1),
    control('Temperatura', 'K', 280, 320, 1),
    control('Presión aplicada', 'kPa', 0, 850, 0.01),
  ],
  boyle: [
    control('Volumen', 'L', 1, 10, 0.1),
    control('Temperatura fija', 'K', 200, 500, 1),
    control('Cantidad fija', 'mol', 0.05, 0.5, 0.01),
  ],
  charles: [
    control('Temperatura', 'K', 150, 600, 1),
    control('Presión fija', 'kPa', 50, 200, 1),
    control('Cantidad fija', 'mol', 0.05, 0.5, 0.01),
  ],
  gaylussac: [
    control('Temperatura', 'K', 150, 600, 1),
    control('Volumen fijo', 'L', 1, 10, 0.1),
    control('Cantidad fija', 'mol', 0.05, 0.5, 0.01),
  ],
  avogadro: [
    control('Cantidad de gas', 'mol', 0.05, 0.5, 0.01),
    control('Presión fija', 'kPa', 50, 200, 1),
    control('Temperatura fija', 'K', 200, 500, 1),
  ],
  exotermicas: reactionHeat,
  endotermicas: reactionHeat,
  velocidad: [
    control('Tiempo', 's', 0, 300, 0.1),
    control('Concentración inicial', 'mol/L', 0.1, 1.5, 0.01),
    control('Intervalo de medida', 's', 5, 90, 5),
  ],
  activacion: [
    control('Temperatura', 'K', 555, 781, 1),
    control('Dato inicial', '', 1, 2, 1),
    control('Dato final', '', 3, 5, 1),
  ],
  catalizadores: [
    control('Tiempo', 's', 0, 300, 0.1),
    control('Temperatura', 'K', 280, 330, 1),
    control('Reducción de barrera', 'kJ/mol', 0, 12, 0.5),
  ],
  equilibrio: [
    control('Tiempo', 's', 0, 900, 0.1),
    control('Fracción inicial de B', '%', 0, 100, 1),
    control('Temperatura', 'K', 280, 330, 1),
  ],
  lechatelier: [
    control('Temperatura', 'K', 298, 370, 1),
    control('Volumen', 'L', 1, 10, 0.1),
    control('NO₂ añadido', 'mmol', 0, 20, 0.5),
  ],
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
