import { num } from '../elements'
import { precipitation, massBalance, conductivity } from './models'
import {
  accepts,
  optionsFor,
  controls,
  type Conditions,
  type Experiment,
  type Salt,
  type Range,
} from './conditions'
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
  sourceTitle?: string
}
const openstax = 'https://openstax.org/books/chemistry-2e/pages/'
export const experiments: Record<Experiment, Setup> = {
  precipitacion: {
    defaults: [8, 40, 25],
    controls: controls.precipitacion,
    axis: 'Sólido (µg)',
    target: 'Encuentra el volumen al que empieza a precipitar la sal y compara cloruro y bromuro.',
    theory:
      'Los iones Ag⁺ y el haluro X⁻ se combinan en proporción 1 a 1. Al mezclar, el volumen aumenta y ambos reactivos se diluyen. Si Q supera Kₚₛ se forma sólido hasta que el producto de las concentraciones libres vuelve a Kₚₛ. Na⁺ y NO₃⁻ son iones espectadores. Suponemos actividades ideales, volúmenes aditivos y equilibrio a 25 °C, sin complejos ni otras reacciones. El sedimento se muestra ampliado.',
    equation: 'Ag⁺ + X⁻ ⇌ AgX(s)  ·  Q = [Ag⁺]₀ [X⁻]₀',
    question: '¿Qué ocurre si Q coincide con Kₚₛ y al inicio no hay sólido?',
    answers: [
      'Precipita todo el haluro',
      'La mezcla está saturada, sin precipitado neto',
      'Se consume toda la plata',
    ],
    correct: 1,
    reason: 'La precipitación neta requiere que Q supere Kₚₛ. En el límite la mezcla ya está saturada.',
    source: openstax + 'j-solubility-products',
    sourceTitle: 'OpenStax · Productos de solubilidad',
  },
  masa: {
    defaults: [75, 2, 40],
    controls: controls.masa,
    axis: 'Balanza (g)',
    target:
      'Compara la lectura del matraz abierto y cerrado con el mismo avance. Localiza el CO₂ que falta en la balanza.',
    theory:
      'El ácido acético y el bicarbonato de sodio producen acetato de sodio, agua y dióxido de carbono. Los átomos se reagrupan. El avance es una fracción de la reacción máxima posible según el reactivo limitante. El modelo supone que todo el CO₂ pasa a gas. En el sistema cerrado lo recoge un globo. En el abierto escapa. Se descuenta la tara del material y se omiten evaporación y empuje del aire. El avance no mide el tiempo.',
    equation: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂',
    question: '¿Cómo reconstruyes la masa inicial del sistema abierto?',
    answers: [
      'Sumo el CO₂ que escapó a la lectura',
      'Resto la masa del agua formada',
      'Sumo otra vez el bicarbonato',
    ],
    correct: 0,
    reason:
      'La balanza registra solo lo que queda sobre ella. Al incluir el gas que cruzó el límite se recupera la masa inicial.',
    source: openstax + '4-1-writing-and-balancing-chemical-equations',
  },
  conductividad: {
    defaults: [25, 1, 1],
    controls: controls.conductividad,
    axis: 'κ (µS/cm)',
    target:
      'Separa las placas sin cambiar la muestra ni la temperatura. Compara qué pasa con la conductancia G y la conductividad κ.',
    theory:
      'Los iones móviles transportan carga en el líquido. La conductividad κ depende de la muestra y la temperatura. La conductancia G también depende de la geometría. Para placas paralelas ideales, K = d/A. Se ignoran efectos de borde y polarización. Los patrones de KCl se expresan en moles por kilogramo de agua. El agua de referencia está en equilibrio con el CO₂ del aire y también conduce. Los signos del dibujo representan iones del KCl de forma cualitativa.',
    equation: 'κ = G · d/A  ·  G = 1/R',
    question: 'Si duplicas la separación con área, muestra y temperatura fijas, ¿qué cambia?',
    answers: ['κ se duplica', 'G se duplica', 'G se reduce a la mitad'],
    correct: 2,
    reason:
      'Al duplicar d, la constante de celda se duplica y G baja a la mitad. La conductividad de la muestra se mantiene.',
    source: 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication260-142.pdf#page=20',
    sourceTitle: 'NIST · Tabla 3 (PDF)',
  },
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
export function defaults(kind: Experiment, option?: string): Conditions {
  const variant = option ?? Object.keys(optionsFor(kind)?.values ?? {})[0] ?? ''
  if (!accepts(kind, variant)) throw Error('Opción inválida.')
  const [x, y, z] = experiments[kind].defaults
  return { x, y, z, variant }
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
export const smallAmount = (n: number) =>
  n > 0 && n < 0.001 ? n.toExponential(2).replace('.', ',') : display(n, 4)
function ratioLabel(ratio: number) {
  const diff = Math.abs(ratio - 1)
  if (diff > 1e-12 && diff < 1e-5) return ratio > 1 ? '> 1' : '< 1'
  return display(ratio, 5)
}
type Metric = [string, string]
export type Reading = { value: number; mark?: number; metrics: Metric[]; message: string }
export function measure(kind: Experiment, p: Conditions): Reading {
  const { x, y, z, variant } = p
  if (!accepts(kind, variant)) throw Error('Opción inválida.')
  if (
    !experiments[kind].controls.every(({ min, max }, i) => {
      const value = [x, y, z][i]
      return Number.isFinite(value) && value >= min && value <= max
    })
  )
    throw Error('Valor fuera del intervalo de la simulación.')
  switch (kind) {
    case 'precipitacion': {
      const m = precipitation(p)
      return {
        value: m.mass,
        mark: m.threshold,
        metrics: [
          [m.crystal + ' sólido', smallAmount(m.mass) + ' µg'],
          ['Q / Kₚₛ', ratioLabel(m.ratio)],
          ['Ag⁺ libre', smallAmount(m.silver) + ' µmol/L'],
          [m.ion + ' libre', smallAmount(m.halide) + ' µmol/L'],
        ],
        message:
          m.state === 'saturado'
            ? 'Q = Kₚₛ. La mezcla está justo en el límite de saturación.'
            : m.state === 'precipitado'
              ? 'Q > Kₚₛ. Se forma ' + m.crystal + ' y quedan iones libres en equilibrio.'
              : 'Q < Kₚₛ. ' +
                (m.threshold === undefined
                  ? 'No se alcanza la saturación en este intervalo.'
                  : 'La mezcla sigue insaturada. No hay sólido.'),
      }
    }
    case 'masa': {
      const m = massBalance(p)
      return {
        value: m.reading,
        metrics: [
          ['Masa inicial', display(m.initial) + ' g'],
          ['Balanza', display(m.reading, 4) + ' g'],
          ['CO₂ retenido', display(m.trapped, 4) + ' g'],
          ['CO₂ liberado', display(m.escaped, 4) + ' g'],
          ['Masa total', display(m.total, 4) + ' g'],
        ],
        message: !x
          ? 'La mezcla aún no ha reaccionado. La balanza marca la masa inicial.'
          : variant === 'cerrado'
            ? 'El globo retiene el CO₂. La balanza sigue marcando ' + display(m.initial) + ' g.'
            : 'Han salido ' +
              display(m.escaped, 4) +
              ' g de CO₂. Al sumarlos a la lectura se recuperan ' +
              display(m.total) +
              ' g.',
      }
    }
    case 'conductividad': {
      const c = conductivity(p)
      return {
        value: c.kappa,
        mark: 25,
        metrics: [
          ['Conductividad κ', display(c.kappa, 3) + ' µS/cm'],
          ['Conductancia G', display(c.conductance, 3) + ' µS'],
          ['Resistencia R', display(c.resistance, 3) + ' Ω'],
          ['Constante K', display(c.cell, 4) + ' cm⁻¹'],
        ],
        message:
          (c.interpolated ? 'Interpolación' : 'Referencia NIST') +
          ' a ' +
          display(x) +
          ' °C. ' +
          (x === 25
            ? 'Cambia la separación y observa G.'
            : 'A 25 °C la misma muestra da ' + display(c.at25, 2) + ' µS/cm.'),
      }
    }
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
      const salt = variant as Salt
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
  if (kind === 'conductividad') x.push(18, 20, 25, 30, 35, 40, 45)
  x.push(state.x)
  return [...new Set(x)]
    .sort((a, b) => a - b)
    .map((v) => {
      const p = { ...state, x: v }
      // El trazado solo necesita el valor numérico de cada muestra.
      if (kind === 'precipitacion') return { x: v, y: precipitation(p).mass }
      if (kind === 'masa') return { x: v, y: massBalance(p).reading }
      if (kind === 'conductividad') return { x: v, y: conductivity(p).kappa }
      return { x: v, y: measure(kind, p).value }
    })
}
