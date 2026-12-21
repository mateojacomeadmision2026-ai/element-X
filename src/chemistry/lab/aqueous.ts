import { controls, type Salt, type Conditions, type AqueousKind } from './conditions'
import type { Reading, Setup } from './experiments'
import type { Plot } from './reactionPlots'
import { fmt } from './reactionPractices'
// g de sal por 100 mL de agua entre 0 y 80 °C. Tabla y unidades en SCIENTIFIC_SOURCES.
const table: Record<Salt, (number | null)[]> = {
  NaCl: [35.65, 35.72, 35.89, 36.09, 36.37, 36.69, 37.04, 37.46, 37.93],
  KCl: [28, 31.2, 34.2, 37.2, 40.1, 42.6, 45.8, null, 51.3],
}
export function solubility(salt: Salt, temp: number) {
  if (!Number.isFinite(temp) || temp < 0 || temp > 80)
    throw Error('Usa una temperatura entre 0 y 80 °C.')
  const rows = table[salt]
  let i = Math.min(7, Math.floor(temp / 10)),
    j = i + 1
  while (rows[i] === null) i--
  while (rows[j] === null) j++
  return rows[i]! + ((rows[j]! - rows[i]!) * (temp / 10 - i)) / (j - i)
}

const book = 'https://openstax.org/books/chemistry-2e/pages/'
const titration = book + '14-7-acid-base-titrations'
export const aqueousSetups: Record<AqueousKind, Setup> = {
  saturacion: {
    controls: controls.saturacion,
    defaults: [20, 40, 100],
    axis: 'Masa disuelta (g)',
    target:
      'Enfría una solución de KCl y localiza la temperatura a la que aparece sólido. Repite con NaCl.',
    theory:
      'En una solución saturada con cristales, la incorporación de iones al sólido y su separación de la red se compensan. La capacidad del agua cambia con la temperatura. El modelo usa equilibrio instantáneo y volumen de agua constante.',
    equation: 'mₘₐₓ = S(T) · Vagua / 100    ·    mₛ = mtotal − mdisuelta',
    question:
      'Si enfrías KCl saturado de 60 a 20 °C sin evaporación, ¿dónde están los iones que dejan de estar disueltos?',
    answers: ['En el vapor', 'En los cristales', 'En otro compuesto'],
    correct: 1,
    reason:
      'Al enfriar disminuye la solubilidad del KCl y parte de la sal cristaliza. La masa total se conserva.',
    source: 'https://en.wikipedia.org/w/index.php?oldid=1351761616',
    sourceTitle: 'Tabla de solubilidad',
  },
  concentracion: {
    controls: controls.concentracion,
    defaults: [50, 10, 100],
    axis: 'Concentración (mol/L)',
    target:
      'Compara dos estados de la misma muestra. Retira disolvente y luego añádelo hasta recuperar la concentración inicial.',
    theory:
      'En el modelo, el soluto es no volátil y permanece disuelto. Retirar solo agua deja el mismo número de partículas repartidas en un volumen menor. Los dos vasos representan momentos distintos.',
    equation: 'C = n / V    ·    Cf / Ci = Vi / Vf',
    question: 'Si duplicas el volumen sin perder soluto, ¿qué magnitud se conserva?',
    answers: ['La molaridad', 'El volumen', 'Los moles de soluto'],
    correct: 2,
    reason: 'La cantidad n permanece constante mientras C disminuye a la mitad.',
    source: book + '3-3-molarity',
  },
  ph: {
    controls: controls.ph,
    defaults: [3, 10, 10],
    axis: 'pH final',
    target:
      'Diluye muestras ácidas y básicas. Acércate al pH neutro y comprueba cuándo deja de funcionar la regla de una unidad por década.',
    theory:
      'A 25 °C, el agua aporta H₃O⁺ y OH⁻ incluso en disoluciones muy diluidas. Su producto permanece en 10⁻¹⁴ en este modelo ideal. Se diluye el exceso neto de ácido o base fuerte sin tampones.',
    equation: 'pH = −log₁₀ a(H₃O⁺)    ·    Δf = ([H₃O⁺]ᵢ − [OH⁻]ᵢ) / F',
    question: '¿Qué cambio de actividad del hidronio corresponde a pasar de pH 3 a 5?',
    answers: ['Cien veces menor', 'Dos veces menor', 'Cien veces mayor'],
    correct: 0,
    reason: 'El pH es logarítmico. La razón de actividades es 10⁻⁵ / 10⁻³ = 0,01.',
    source: book + '14-2-ph-and-poh',
  },
  neutralizacion: {
    controls: controls.neutralizacion,
    defaults: [3, 5, 200],
    axis: 'pH de la mezcla',
    target:
      'Combina cantidades de ácido y base a volumen final fijo. Compara qué sobra antes, en y después de la proporción 1 a 1.',
    theory:
      'En agua, HCl y NaOH se disocian. Por cada par de iones H₃O⁺ y OH⁻ que reacciona se forman dos moléculas de agua. Na⁺ y Cl⁻ son espectadores. Cada ajuste representa una nueva mezcla ideal a 25 °C.',
    equation: 'H₃O⁺ + OH⁻ → 2 H₂O    ·    Δ = (nácido − nbase) / V',
    question: '¿Qué queda en la fase acuosa al neutralizar cantidades iguales?',
    answers: ['Solo agua', 'Na⁺ y Cl⁻ en agua', 'HCl sin reaccionar'],
    correct: 1,
    reason:
      'Los iones espectadores permanecen disueltos. El agua mantiene su equilibrio de autoionización.',
    source: titration,
  },
  indicadores: {
    controls: controls.indicadores,
    defaults: [3.4, 6, 10],
    axis: 'Forma básica (%)',
    target:
      'Ajusta el pH de la muestra y compárala con una referencia. Busca la zona de viraje del indicador.',
    theory:
      'Las formas protonada HIn y desprotonada In⁻ absorben la luz de forma distinta. El pH impuesto fija la proporción entre ellas. Los colores son orientativos. El indicador es una traza y el medio mantiene constante su pH.',
    equation: 'HIn ⇌ H⁺ + In⁻    ·    [In⁻] / [HIn] = 10^(pH − pK)',
    question: 'A pH igual al pK del indicador, ¿qué fracción está desprotonada?',
    answers: ['10 %', '90 %', '50 %'],
    correct: 2,
    reason: 'La razón entre las formas vale 1. La mitad de las moléculas está en cada estado.',
    source: titration,
  },
}

export function saturation({ x, y, z, variant }: Conditions) {
  const s = solubility(variant as Salt, x),
    limit = (s * z) / 100
  const solid = Math.max(0, y - limit)
  return { s, limit, solid, dissolved: y - solid }
}
export function concentration({ x, y, z }: Conditions) {
  return { initial: y / z, final: y / x, ratio: z / x }
}
// Solución positiva de h² − Δh − Kw = 0, sin cancelación cuando sobra base.
export function waterIons(excess: number) {
  const kw = 1e-14,
    t = (Math.hypot(excess, 2e-7) + Math.abs(excess)) / 2
  const h = excess >= 0 ? t : kw / t
  const ph = -Math.log10(h)
  return { h, oh: kw / h, kw, ph, poh: 14 - ph }
}
export function scale({ x, y, z }: Conditions) {
  const start = 10 ** -x,
    excess = (start - 1e-14 / start) / y
  return { ...waterIons(excess), start, volume: z * y }
}
export function neutral({ x, y, z }: Conditions) {
  const excess = (y - x) / z
  return {
    ...waterIons(excess),
    reacted: Math.min(x, y),
    acid: Math.max(0, y - x),
    base: Math.max(0, x - y),
    excess,
  }
}
// Para naranja de metilo, Ka = 4,0 × 10⁻⁴. Usamos el pK a la resolución del dial.
export const dyes = {
  naranja: { pk: 3.4, from: [230, 40, 61], to: [255, 222, 64] },
  verde: { pk: 7, from: [255, 230, 64], to: [47, 140, 255] },
  rosa: { pk: 9, from: [217, 231, 250], to: [248, 68, 163] },
}
export function indicator({ x, y, z, variant }: Conditions) {
  const dye = dyes[variant as keyof typeof dyes]
  if (!dye) throw Error('Indicador desconocido.')
  const at = (ph: number) => {
    const ratio = 10 ** (ph - dye.pk),
      base = ratio / (1 + ratio)
    const color = 'rgb(' + dye.from.map((c, i) => Math.round(c + (dye.to[i] - c) * base)).join(',') + ')'
    return { base, acid: 1 / (1 + ratio), color, amount: base * z }
  }
  return { pk: dye.pk, sample: at(x), reference: at(y) }
}
export function aqueousReading(kind: AqueousKind, p: Conditions): Reading {
  const { x, y, z } = p
  switch (kind) {
    case 'saturacion': {
      const m = saturation(p)
      return {
        value: m.dissolved,
        metrics: [
          ['Disuelta', fmt(m.dissolved, 4) + ' g'],
          ['Cristales', fmt(m.solid, 4) + ' g'],
          ['Capacidad', fmt(m.limit, 4) + ' g'],
          ['Solubilidad', fmt(m.s) + ' g/100 mL'],
        ],
        message:
          m.solid > 1e-8
            ? 'Solución saturada con cristales. Al calentar puede disolverse más sal.'
            : m.limit - y > 1e-8
              ? 'Solución insaturada. Aún admite ' + fmt(m.limit - y, 4) + ' g de sal.'
              : 'Saturación exacta. Toda la sal está disuelta.',
      }
    }
    case 'concentracion': {
      const m = concentration(p)
      return {
        value: m.final,
        mark: z,
        metrics: [
          ['Inicial', fmt(m.initial, 5) + ' mol/L'],
          ['Final', fmt(m.final, 5) + ' mol/L'],
          ['Cambio de volumen', fmt(x - z) + ' mL'],
          ['Razón final / inicial', fmt(m.ratio, 4) + ' ×'],
        ],
        message:
          (x < z
            ? 'Al retirar agua sube la concentración.'
            : x > z
              ? 'Al añadir agua baja la concentración.'
              : 'Has recuperado la concentración inicial.') +
          ' Se conservan ' +
          y +
          ' mmol.',
      }
    }
    case 'ph': {
      const m = scale(p)
      return {
        value: m.ph,
        mark: 7,
        metrics: [
          ['pH final', fmt(m.ph, 4)],
          ['pOH final', fmt(m.poh, 4)],
          ['H₃O⁺', fmt(m.h, 5) + ' mol/L'],
          ['OH⁻', fmt(m.oh, 5) + ' mol/L'],
          ['Volumen final', m.volume + ' mL'],
        ],
        message:
          x === 7
            ? 'La muestra neutra sigue a pH 7.'
            : y === 1
              ? 'El factor 1 conserva la muestra inicial.'
              : 'La muestra sigue siendo ' +
                (x < 7 ? 'ácida' : 'básica') +
                '. El pH se acerca a 7 sin cruzarlo.',
      }
    }
    case 'neutralizacion': {
      const m = neutral(p)
      return {
        value: m.ph,
        mark: y,
        metrics: [
          ['pH', fmt(m.ph, 4)],
          ['HCl en exceso', fmt(m.acid) + ' mmol'],
          ['NaOH en exceso', fmt(m.base) + ' mmol'],
          ['Pares neutralizados', fmt(m.reacted) + ' mmol'],
        ],
        message:
          x === y
            ? 'Proporción exacta. La mezcla es neutra a 25 °C.'
            : 'Queda ' + fmt(Math.abs(x - y)) + ' mmol de ' + (x < y ? 'ácido' : 'base') + ' en exceso.',
      }
    }
    case 'indicadores': {
      const { sample: s, reference: r, pk } = indicator(p)
      return {
        value: s.base * 100,
        mark: pk,
        metrics: [
          ['pK', fmt(pk)],
          ['HIn', fmt(s.acid * 100, 2) + ' %'],
          ['In⁻', fmt(s.base * 100, 2) + ' %'],
          ['In⁻ en muestra', fmt(s.amount, 4) + ' µmol/L'],
          ['In⁻ en referencia', fmt(r.amount, 4) + ' µmol/L'],
        ],
        message:
          (Math.abs(x - pk) <= 1
            ? 'Zona de viraje. Coexisten ambas formas.'
            : x > pk
              ? 'Predomina la forma básica In⁻.'
              : 'Predomina la forma ácida HIn.') + ' El color es esquemático.',
      }
    }
  }
}
export function aqueousPlots(kind: AqueousKind, p: Conditions): Plot[] {
  const { axis } = aqueousSetups[kind]
  switch (kind) {
    case 'saturacion':
      return [
        {
          label: 'Fases',
          axis: 'Masa (g)',
          primary: 'Disuelta',
          secondary: 'Cristales',
          at: (x) => {
            const m = saturation({ ...p, x })
            return [m.dissolved, m.solid]
          },
        },
        {
          label: 'Límite',
          axis: 'Masa (g)',
          primary: 'Capacidad',
          secondary: 'Sal total',
          at: (x) => [saturation({ ...p, x }).limit, p.y],
        },
      ]
    case 'concentracion':
      return [
        {
          label: 'Molaridad',
          axis,
          primary: 'Final',
          secondary: 'Inicial',
          at: (x) => [p.y / x, p.y / p.z],
        },
        {
          label: 'Proporción',
          axis: 'Concentración relativa',
          primary: 'Final / inicial',
          at: (x) => [p.z / x],
        },
      ]
    case 'ph':
      return [
        {
          label: 'Dilución',
          axis: 'pH',
          primary: 'Final',
          secondary: 'Inicial',
          at: (x) => [scale({ ...p, x }).ph, x],
        },
        {
          label: 'Escalas',
          axis: 'Escala logarítmica',
          primary: 'pH final',
          secondary: 'pOH final',
          at: (x) => {
            const m = scale({ ...p, x })
            return [m.ph, m.poh]
          },
        },
      ]
    case 'neutralizacion':
      return [
        { label: 'Acidez', axis, primary: 'pH', at: (x) => [neutral({ ...p, x }).ph] },
        {
          label: 'Exceso',
          axis: 'Cantidad (mmol)',
          primary: 'Ácido',
          secondary: 'Base',
          at: (x) => [Math.max(p.y - x, 0), Math.max(x - p.y, 0)],
        },
      ]
    case 'indicadores':
      return [
        {
          label: 'Formas',
          axis: 'Fracción (%)',
          primary: 'In⁻',
          secondary: 'HIn',
          at: (x) => {
            const m = indicator({ ...p, x })
            return [100 * m.sample.base, 100 * m.sample.acid]
          },
        },
        {
          label: 'Comparar',
          axis: 'In⁻ (µmol/L)',
          primary: 'Muestra',
          secondary: 'Referencia',
          at: (x) => {
            const m = indicator({ ...p, x })
            return [m.sample.amount, m.reference.amount]
          },
        },
      ]
  }
}
export function aqueousKnots(kind: AqueousKind, p: Conditions) {
  if (kind === 'neutralizacion')
    return [p.y, ...[0.1, 0.01, 0.001, 0.0001, 0.00001, 0.000001].flatMap((d) => [p.y - d, p.y + d])]
  if (kind === 'saturacion') {
    const points: number[] = []
    for (let t = 0; t < 80; t += 10) {
      const a = saturation({ ...p, x: t }).limit,
        b = saturation({ ...p, x: t + 10 }).limit
      points.push(t)
      if (p.y > a && p.y < b) points.push(t + ((p.y - a) * 10) / (b - a))
    }
    return points
  }
  if (kind === 'indicadores') return [indicator(p).pk, p.y]
  if (kind === 'concentracion') return [p.z]
  return [7]
}
