import { controls, type Conditions, type PhysicalKind, type GasKind } from './conditions'
import type { Setup, Reading } from './experiments'
import { couple, cell, redox, diffusion, osmosis, gasLaw, gasReference } from './physical'
import { fmt } from './reactionPractices'
import type { Plot } from './reactionPlots'

const book = 'https://openstax.org/books/chemistry-2e/pages/'
export const gasUnits = {
  boyle: ['PV', 'J'],
  charles: ['V/T', 'L/K'],
  gaylussac: ['P/T', 'kPa/K'],
  avogadro: ['V/n', 'L/mol'],
}
function law(
  kind: GasKind,
  fixed: [number, number],
  target: string,
  theory: string,
  question: string,
  answers: string[],
  correct: number,
  reason: string,
): Setup {
  const output = kind === 'boyle' || kind === 'gaylussac' ? 'Presión (kPa)' : 'Volumen (L)'
  return {
    controls: controls[kind],
    defaults: [gasReference[kind], ...fixed],
    target,
    theory,
    question,
    answers,
    correct,
    reason,
    axis: output,
    equation: 'PV = nRT   ·   ' + gasUnits[kind][0] + ' = constante',
    source: book + '9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law',
    sourceTitle: 'OpenStax · Leyes de los gases',
  }
}
export const physicalSetups: Record<PhysicalKind, Setup> = {
  redox: {
    defaults: [50, 10, 12],
    controls: controls.redox,
    axis: 'Electrones transferidos (mmol)',
    target:
      'Identifica qué metal se oxida. Compara los electrones cedidos y aceptados al cambiar de cobre a plata como producto.',
    theory:
      'Un átomo del metal reductor pierde dos electrones. El ion oxidante los acepta y se deposita como metal. Para un ion monoatómico, el número de oxidación coincide con su carga en unidades elementales. En el metal puro es cero. La carga formal de Lewis sigue otra convención.',
    equation: 'Electrones cedidos = electrones aceptados',
    question:
      '¿Cuántos iones Ag⁺ se necesitan para aceptar los electrones de un átomo que pasa de Cu a Cu²⁺?',
    answers: ['Uno', 'Dos', 'Cuatro'],
    correct: 1,
    reason: 'Cada Ag⁺ gana un electrón. Un átomo de Cu pierde dos al formar Cu²⁺.',
    source: book + '17-1-review-of-redox-chemistry',
    sourceTitle: 'OpenStax · Reacciones redox',
  },
  pilas: {
    defaults: [0, 1000, 1000],
    controls: controls.pilas,
    axis: 'Potencial de la pila (V)',
    target:
      'Compara la pila en condiciones estándar y al diluir cada semicelda. Observa qué ocurre con E cuando avanza la reacción.',
    theory:
      'El ánodo negativo se oxida y el cátodo positivo se reduce en estas pilas galvánicas. Durante la descarga, los electrones recorren el circuito exterior y el puente salino permite el paso de iones para mantener la electroneutralidad. El voltímetro ideal mide la diferencia de potencial en circuito abierto en cada estado.',
    equation: 'E = E° − RT ln Q / (nF)',
    question: '¿Cómo se obtiene E° de la pila con una tabla de potenciales de reducción?',
    answers: ['Sumando ambos potenciales', 'Ánodo menos cátodo', 'Cátodo menos ánodo'],
    correct: 2,
    reason:
      'Al invertir la semirreacción del ánodo se cambia el signo de su potencial. Los potenciales son magnitudes intensivas.',
    source: book + '17-4-potential-free-energy-and-equilibrium',
    sourceTitle: 'OpenStax · Ecuación de Nernst',
  },
  difusion: {
    defaults: [60, 200, 400],
    controls: controls.difusion,
    axis: 'Concentración local (mmol/L)',
    target:
      'Mueve la sonda desde el centro hacia un extremo. Compara la llegada de diferentes solutos al mismo punto del agua.',
    theory:
      'El movimiento térmico aleatorio ensancha una banda de soluto. El flujo neto va hacia las zonas de menor concentración. En agua en reposo, una banda gaussiana conserva su área y aumenta su varianza en 2Dt a lo largo de un eje.',
    equation: 'σ² = σ₀² + 2Dt   ·   ∂c/∂t = D ∂²c/∂s²',
    question:
      '¿Qué ocurre con el desplazamiento cuadrático medio ⟨Δs²⟩ si se duplica el tiempo a D constante?',
    answers: ['Se duplica', 'Se cuadruplica', 'Se mantiene'],
    correct: 0,
    reason: 'En un eje, ⟨Δs²⟩ = 2Dt. La raíz de ese promedio aumenta por un factor √2.',
    source:
      'https://openstax.org/books/college-physics-2e/pages/12-7-molecular-transport-phenomena-diffusion-osmosis-and-related-processes',
    sourceTitle: 'OpenStax · Difusión y tabla 12.2',
  },
  osmosis: {
    defaults: [50, 300, 0],
    controls: controls.osmosis,
    axis: 'Presión osmótica (kPa)',
    target:
      'Compara tres solutos a igual concentración y temperatura. Aplica presión sobre la disolución hasta detener e invertir el flujo de agua.',
    theory:
      'La membrana deja pasar agua y retiene el soluto. Ante agua pura y a igual presión, el agua entra en la disolución. La presión osmótica es la diferencia de presión que detiene el flujo neto. Al superarla se produce ósmosis inversa.',
    equation: 'π = i c R T   ·   ΔP = P disolución − P agua',
    question: '¿Qué ocurre cuando ΔP iguala la presión osmótica?',
    answers: [
      'El agua deja de moverse a nivel molecular',
      'El flujo neto de agua se anula',
      'El soluto atraviesa la membrana',
    ],
    correct: 1,
    reason: 'Las moléculas de agua siguen cruzando en ambos sentidos. Cada flujo compensa al otro.',
    source: book + '11-4-colligative-properties',
    sourceTitle: 'OpenStax · Propiedades coligativas',
  },
  boyle: law(
    'boyle',
    [300, 0.2],
    'Comprime el gas desde 4 L hasta 2 L y mide la presión. Compara el producto PV para ambos estados.',
    'Con la misma cantidad de gas a temperatura constante, las moléculas recorren menos distancia entre choques al comprimir. Aumenta la frecuencia de impactos por unidad de área y sube la presión.',
    'Si el volumen se reduce a la mitad, ¿cómo cambia la presión a temperatura y cantidad fijas?',
    ['Se duplica', 'Se reduce a la mitad', 'Se mantiene'],
    0,
    'El producto PV permanece constante.',
  ),
  charles: law(
    'charles',
    [100, 0.2],
    'Compara el volumen a 150, 300 y 600 K mientras el pistón mantiene la presión.',
    'Al aumentar la temperatura absoluta, aumenta la energía cinética media. El émbolo se desplaza hasta recuperar la presión externa. La cantidad de gas se conserva.',
    '¿Qué magnitud es proporcional al volumen a presión y cantidad constantes?',
    ['La temperatura en °C', 'La temperatura en K', 'La presión'],
    1,
    'V/T permanece constante si T se mide desde el cero absoluto.',
  ),
  gaylussac: law(
    'gaylussac',
    [4, 0.2],
    'Calienta el recipiente rígido de 300 a 600 K. Comprueba qué cambia al bloquear el volumen.',
    'La temperatura aumenta la energía cinética media. En un recipiente rígido los choques con la pared son más frecuentes e intensos. Aumenta la presión.',
    '¿Qué se mantiene fijo además de la cantidad de gas en esta ley?',
    ['La presión', 'La temperatura', 'El volumen'],
    2,
    'En un depósito rígido y cerrado, P/T permanece constante.',
  ),
  avogadro: law(
    'avogadro',
    [100, 300],
    'Añade gas sin cambiar la presión ni la temperatura y compara el volumen por mol.',
    'Al añadir moléculas, el émbolo se desplaza para mantener la misma densidad de partículas a presión y temperatura constantes. El volumen es proporcional al número de moles.',
    'Al duplicar los moles con T y P fijas, ¿qué ocurre con V/n?',
    ['Se conserva', 'Se duplica', 'Se reduce a la mitad'],
    0,
    'El volumen y la cantidad se duplican juntos. V/n = RT/P.',
  ),
}

export function physicalReading(kind: PhysicalKind, p: Conditions): Reading {
  switch (kind) {
    case 'redox': {
      const m = redox(p)
      return {
        value: m.electrons,
        metrics: [
          ['Electrones', fmt(m.electrons) + ' mmol'],
          [m.a.symbol + ' restante', fmt(m.remaining) + ' mmol'],
          [m.c.ion + ' restante', fmt(m.ions) + ' mmol'],
          [m.c.symbol + ' depositado', fmt(m.gain, 2) + ' mg'],
          ['Carga equivalente', fmt(m.charge, 2) + ' C'],
        ],
        message:
          (m.limiting === 'Ambos'
            ? 'Mezcla estequiométrica.'
            : 'Reactivo limitante · ' + m.limiting + '.') +
          ' Por cada ' +
          m.a.symbol +
          (m.nu === 1 ? ' oxidado se reduce un ion ' : ' oxidado se reducen dos iones ') +
          m.c.ion +
          '.',
      }
    }
    case 'pilas': {
      const m = cell(p)
      return {
        value: m.voltage,
        metrics: [
          ['Potencial E', fmt(m.voltage, 4) + ' V'],
          ['Estándar E°', fmt(m.standard, 4) + ' V'],
          ['Cociente Q', fmt(m.quotient, 5)],
          ['ΔᵣG', fmt(m.freeEnergy, 2) + ' kJ/mol'],
          ['Carga transferida', fmt(m.charge, 2) + ' C'],
        ],
        message:
          'Durante la descarga los electrones van de ' +
          m.a.symbol +
          ' a ' +
          m.c.symbol +
          '. ' +
          (Math.abs(m.quotient - 1) < 1e-12
            ? 'Q = 1 y E = E°.'
            : m.quotient > 1
              ? 'Q > 1 y E < E°.'
              : 'Q < 1 y E > E°.'),
      }
    }
    case 'difusion': {
      const m = diffusion(p)
      return {
        value: m.probe,
        mark: m.double,
        metrics: [
          ['En la sonda', fmt(m.probe, 5) + ' mmol/L'],
          ['En el centro', fmt(m.peak, 5) + ' mmol/L'],
          ['Anchura σ', fmt(m.width, 1) + ' µm'],
          ['Raíz de ⟨Δs²⟩', fmt(m.rms, 1) + ' µm'],
          ['Difusividad D', m.D + ' µm²/s'],
        ],
        message:
          (p.z > m.width
            ? 'La concentración en la sonda aumenta.'
            : p.z === m.width
              ? 'La sonda registra el máximo local en el tiempo.'
              : 'La concentración en la sonda disminuye.') + ' La banda conserva la cantidad de soluto.',
      }
    }
    case 'osmosis': {
      const m = osmosis(p)
      return {
        value: m.pressure,
        mark: m.threshold,
        metrics: [
          ['Presión π', fmt(m.pressure, 2) + ' kPa'],
          ['Presión aplicada', fmt(p.z, 2) + ' kPa'],
          ['π − ΔP', m.direction === 'equilibrio' ? '≈ 0 kPa' : fmt(m.balance, 2) + ' kPa'],
          ['Factor i', String(m.i)],
          ['Partículas', fmt(p.x * m.i) + ' mmol/L'],
        ],
        message:
          m.direction === 'equilibrio'
            ? 'Sin flujo neto detectable a 0,01 kPa de resolución.'
            : m.direction === 'directa'
              ? 'Ósmosis directa. El agua entra en la disolución.'
              : 'Ósmosis inversa. El agua sale de la disolución.',
      }
    }
    default: {
      const g = gasLaw(kind, p)
      return {
        value: g.value,
        mark: g.baseline,
        metrics: [
          ['Presión', fmt(g.pressure, 2) + ' kPa'],
          ['Volumen', fmt(g.volume, 3) + ' L'],
          ['Temperatura', g.temp + ' K'],
          ['Cantidad', fmt(g.n) + ' mol'],
          [gasUnits[kind][0], fmt(g.invariant, 5) + ' ' + gasUnits[kind][1]],
        ],
        message:
          'Respecto a ' +
          g.baseline.toString().replace('.', ',') +
          ' ' +
          controls[kind][0].unit +
          ', ' +
          (g.pressureOutput ? 'la presión' : 'el volumen') +
          ' pasa de ' +
          fmt(g.original, 3) +
          ' a ' +
          fmt(g.value, 3) +
          (g.pressureOutput ? ' kPa.' : ' L.'),
      }
    }
  }
}

export function physicalPlots(kind: PhysicalKind, p: Conditions): Plot[] {
  const axis = physicalSetups[kind].axis
  switch (kind) {
    case 'redox': {
      const { a, c } = couple(p.variant)
      return [
        {
          label: 'Transferencia',
          primary: 'Electrones',
          axis,
          at: (x) => [redox({ ...p, x }).electrons],
        },
        {
          label: 'Reactivos',
          axis: 'Cantidad restante (mmol)',
          primary: a.symbol,
          secondary: c.ion,
          at: (x) => {
            const m = redox({ ...p, x })
            return [m.remaining, m.ions]
          },
        },
        {
          label: 'Masas',
          axis: 'Cambio de masa (mg)',
          primary: a.symbol,
          secondary: c.symbol,
          at: (x) => {
            const m = redox({ ...p, x })
            return [-m.loss, m.gain]
          },
        },
      ]
    }
    case 'pilas': {
      const { a, c } = couple(p.variant)
      return [
        {
          label: 'Voltaje',
          axis,
          primary: 'E',
          secondary: 'E°',
          at: (x) => {
            const m = cell({ ...p, x })
            return [m.voltage, m.standard]
          },
        },
        {
          label: 'Iones',
          axis: 'Concentración (mmol/L)',
          primary: a.ion,
          secondary: c.ion,
          at: (x) => {
            const m = cell({ ...p, x })
            return [m.anode, m.cathode]
          },
        },
      ]
    }
    case 'difusion':
      return [
        {
          label: 'Concentración',
          axis,
          primary: 'Sonda',
          secondary: 'Centro',
          at: (x) => {
            const m = diffusion({ ...p, x })
            return [m.probe, m.peak]
          },
        },
        {
          label: 'Anchura',
          axis: 'Distancia (µm)',
          primary: 'σ',
          secondary: 'Raíz de ⟨Δs²⟩',
          at: (x) => {
            const m = diffusion({ ...p, x })
            return [m.width, m.rms]
          },
        },
      ]
    case 'osmosis':
      return [
        {
          label: 'Presiones',
          axis,
          primary: 'π',
          secondary: 'ΔP',
          at: (x) => [osmosis({ ...p, x }).pressure, p.z],
        },
        {
          label: 'Diferencia',
          axis: 'Presión neta (kPa)',
          primary: 'π − ΔP',
          at: (x) => [osmosis({ ...p, x }).balance],
        },
      ]
    default:
      return [
        {
          label: 'Medida',
          axis,
          primary: kind === 'boyle' || kind === 'gaylussac' ? 'Presión' : 'Volumen',
          at: (x) => [gasLaw(kind, { ...p, x }).value],
        },
        {
          label: 'Proporciones',
          axis: 'Razón con la referencia',
          primary: kind === 'boyle' ? 'V/V₀' : kind === 'avogadro' ? 'n/n₀' : 'T/T₀',
          secondary: kind === 'boyle' || kind === 'gaylussac' ? 'P/P₀' : 'V/V₀',
          at: (x) => {
            const m = gasLaw(kind, { ...p, x })
            return [m.factor, m.value / m.original]
          },
        },
      ]
  }
}
