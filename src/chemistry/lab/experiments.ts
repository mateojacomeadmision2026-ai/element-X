import { num } from '../elements'
import { controls, type Conditions, type Experiment, type Salt, type Range } from './conditions'
export { titles, type Conditions, type Experiment, type Salt } from './conditions'
type Setup = {
  defaults: [number, number, number]
  controls: [Range, Range, Range]
  axis: string
  target: string
  theory: string
  equation: string
  question: string
  answers: string[]
  correct: number
  reason: string
  source: string
}
const openstax = 'https://openstax.org/books/chemistry-2e/pages/'
export const experiments: Record<Experiment, Setup> = {
  titulacion: {
    defaults: [20, 25, 0.1],
    controls: controls.titulacion,
    axis: 'pH',
    target: 'Localiza la equivalencia y observa cuánto cambia el pH cerca de ese volumen.',
    theory:
      'HCl y NaOH se consideran totalmente disociados a 25 °C. Los iones hidronio e hidróxido se neutralizan y forman agua. Se conserva el balance de carga y se incluye la autoionización del agua. Se suponen volúmenes aditivos, Kw = 10⁻¹⁴ para el producto iónico del agua y actividades ideales. El color representa de forma aproximada el intervalo 6,0–7,6 del azul de bromotimol.',
    equation: 'H₃O⁺ + OH⁻ → 2 H₂O  ·  pH = −log₁₀ a(H₃O⁺)',
    question: 'En la equivalencia de este modelo, ¿qué cantidades son iguales?',
    answers: [
      'Los mL de ambas disoluciones',
      'Los moles de HCl y NaOH',
      'Las concentraciones iniciales',
    ],
    correct: 1,
    reason:
      'La reacción es 1 a 1. Los volúmenes solo coinciden si las concentraciones iniciales son iguales.',
    source: openstax + '14-7-acid-base-titrations',
  },
  sales: {
    defaults: [40, 100, 20],
    controls: controls.sales,
    axis: 'Disuelta (g)',
    target: 'Distingue la masa añadida de la que se disuelve en el equilibrio.',
    theory:
      'Las moléculas polares de agua rodean a los iones. En presencia de exceso de sólido, disolución y cristalización se compensan. El límite se interpola linealmente entre datos a 1 atm cada 10 °C, salvo KCl entre 60 y 80 °C, donde faltan datos a 70 °C. Se usa el volumen del agua a la temperatura elegida, sin evaporación. La escala del vaso indica el volumen de agua. El dibujo de los cristales es cualitativo.',
    equation: 'm disuelta = mín(m añadida, S × V agua / 100 mL)',
    question:
      'Si queda sólido y se añade más sal a temperatura y volumen de agua constantes, ¿qué aumenta?',
    answers: ['La solubilidad', 'La masa disuelta', 'La masa del sólido'],
    correct: 2,
    reason: 'Al alcanzar el límite de solubilidad, la masa de sal adicional queda sin disolver.',
    source: 'https://en.wikipedia.org/w/index.php?oldid=1351761616',
  },
  dilucion: {
    defaults: [50, 50, 0.2],
    controls: controls.dilucion,
    axis: 'C (mol/L)',
    target: 'Reduce la concentración de un soluto azul a la mitad sin retirar soluto.',
    theory:
      'La pipeta selecciona una alícuota de una disolución ideal. Al añadir agua, el mismo número de partículas de soluto se distribuye en más volumen. Se suponen volúmenes aditivos, temperatura constante y ausencia de reacción. La intensidad de color es ilustrativa.',
    equation: 'C₁V₁ = C₂V₂  ·  V₂ = V₁ + V agua',
    question: 'Si duplicas el volumen total con agua, ¿qué se conserva?',
    answers: ['Los moles de soluto', 'La concentración', 'El volumen inicial'],
    correct: 0,
    reason: 'La cantidad de soluto se mantiene. La concentración final es la mitad de la inicial.',
    source: openstax + '3-3-molarity',
  },
  gases: {
    defaults: [5, 300, 0.2],
    controls: controls.gases,
    axis: 'P (kPa)',
    target: 'Comprueba la ley de Boyle. Comprime el gas manteniendo fijas la temperatura y la cantidad.',
    theory:
      'Las colisiones de las partículas contra la pared producen presión. Se supone un gas ideal en equilibrio, sin volumen propio ni atracciones. El dibujo de partículas es esquemático. A volumen fijo, la presión es proporcional a la temperatura absoluta. R = 8,314462618 kPa·L/(mol·K).',
    equation: 'PV = nRT  ·  P = nRT / V',
    question: 'A temperatura y cantidad constantes, ¿qué ocurre al reducir el volumen a la mitad?',
    answers: ['La presión se reduce a la mitad', 'La presión se duplica', 'La presión no cambia'],
    correct: 1,
    reason:
      'La presión varía en proporción inversa al volumen. El producto PV se conserva si n y T son constantes.',
    source: openstax + '9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law',
  },
}
export function defaults(kind: Experiment, salt: Salt = 'NaCl'): Conditions {
  const [x, y, z] = experiments[kind].defaults
  return { x, y, z, salt }
}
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
export function acidBase(base: number, acid: number, concentration: number) {
  const capacity = acid * concentration
  const excess = (capacity - 0.1 * base) / (acid + base)
  const kw = 1e-14
  // Raíz positiva de h² − exceso·h − Kw = 0, estable incluso en exceso de base.
  const t = (Math.sqrt(excess ** 2 + 4 * kw) + Math.abs(excess)) / 2
  const h = excess >= 0 ? t : kw / t
  return { ph: -Math.log10(h), h, oh: kw / h, equivalent: capacity / 0.1, excess }
}
export const gasConstant = 8.314462618
export const display = (v: number, d = 2) => num(Number(v.toFixed(d)))
type Metric = [string, string]
type Reading = { value: number; mark?: number; metrics: Metric[]; message: string }
export function measure(kind: Experiment, p: Conditions): Reading {
  const { x, y, z, salt } = p
  if (
    !experiments[kind].controls.every(({ min, max }, i) => {
      const value = [x, y, z][i]
      return Number.isFinite(value) && value >= min && value <= max
    })
  )
    throw Error('Valor fuera del intervalo de la simulación.')
  switch (kind) {
    case 'titulacion': {
      const { ph, equivalent, excess } = acidBase(x, y, z)
      return {
        value: ph,
        mark: equivalent,
        metrics: [
          ['pH', ph.toFixed(2).replace('.', ',')],
          ['Equivalencia', display(equivalent) + ' mL'],
          ['HCl inicial', display(y * z, 3) + ' mmol'],
          ['NaOH añadido', display(x * 0.1, 3) + ' mmol'],
        ],
        message:
          Math.abs(excess) < 1e-12
            ? 'Equivalencia. Los moles de ácido y base coinciden. El pH es 7 a 25 °C.'
            : excess > 0
              ? 'Exceso de ácido. Faltan ' +
                display(equivalent - x) +
                ' mL de base para llegar a la equivalencia.'
              : 'Exceso de base. Se han añadido ' +
                display(x - equivalent) +
                ' mL por encima de la equivalencia.',
      }
    }
    case 'sales': {
      const s = solubility(salt, z),
        limit = (s * y) / 100,
        dissolved = Math.min(limit, x)
      return {
        value: dissolved,
        mark: limit,
        metrics: [
          ['Disuelta', display(dissolved, 4) + ' g'],
          ['Sólido', display(x - dissolved, 4) + ' g'],
          ['Límite', display(limit, 4) + ' g'],
          ['Solubilidad', display(s) + ' g/100 mL'],
        ],
        message:
          x < limit - 1e-8
            ? 'Disolución insaturada. Todavía pueden disolverse ' +
              display(limit - x, 4) +
              ' g de ' +
              salt +
              '.'
            : x > limit + 1e-8
              ? 'Disolución saturada con sólido en el fondo. Solo se disuelven ' +
                display(limit, 4) +
                ' g.'
              : 'Se alcanzó la saturación sin exceso de sólido.',
      }
    }
    case 'dilucion': {
      const c = (z * y) / (x + y)
      return {
        value: c,
        mark: y,
        metrics: [
          ['Concentración', display(c, 4) + ' mol/L'],
          ['Cantidad', display(z * y) + ' mmol'],
          ['Volumen final', display(x + y) + ' mL'],
          ['Dilución', '× ' + display((x + y) / y)],
        ],
        message:
          x === 0
            ? 'La alícuota conserva su concentración original.'
            : x === y
              ? 'Se duplicó el volumen y la concentración bajó a la mitad.'
              : 'El soluto conserva sus ' +
                display(z * y) +
                ' mmol. La concentración es el ' +
                display((c / z) * 100, 1) +
                ' % de la inicial.',
      }
    }
    case 'gases': {
      const pressure = (z * gasConstant * y) / x
      return {
        value: pressure,
        metrics: [
          ['Presión', display(pressure) + ' kPa'],
          ['Volumen', display(x) + ' L'],
          ['Temperatura', y + ' K'],
          ['Producto PV', display(pressure * x) + ' J'],
        ],
        message:
          'A ' +
          y +
          ' K y ' +
          display(z) +
          ' mol, el producto PV se mantiene en ' +
          display(pressure * x) +
          ' J al desplazar el émbolo.',
      }
    }
  }
}
export function series(kind: Experiment, state: Conditions) {
  const axis = experiments[kind].controls[0]
  const { min, max } = axis
  const { mark } = measure(kind, state)
  const x = Array.from({ length: 121 }, (_, i) => min + ((max - min) * i) / 120)
  if (mark !== undefined)
    for (const delta of [0, 0.0001, 0.001, 0.01, 0.1]) {
      for (const sign of [-1, 1]) {
        const v = mark + sign * delta
        if (v >= min && v <= max) x.push(v)
      }
    }
  x.push(state.x)
  return [...new Set(x)]
    .sort((a, b) => a - b)
    .map((v) => ({ x: v, y: measure(kind, { ...state, x: v }).value }))
}
