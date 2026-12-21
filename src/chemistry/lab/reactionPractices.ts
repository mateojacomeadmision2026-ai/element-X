import { controls, type Conditions, type ReactionKind } from './conditions'
import {
  reactionHeat,
  kinetics,
  arrhenius,
  catalysis,
  equilibrium,
  shift,
  barrier,
  observations,
} from './reactions'
import type { Reading, Setup } from './experiments'
import { num } from '../elements'
const book = 'https://openstax.org/books/chemistry-2e/pages/'
const thermo = {
  defaults: [75, 20, 200] as [number, number, number],
  axis: 'Calor de reacción (J)',
  equation: 'ΔᵣH° = Σ ν ΔfH° (productos) − Σ ν ΔfH° (reactivos)',
  source: book + '5-3-enthalpy',
  sourceTitle: 'OpenStax · Entalpía',
}
export const reactionSetups: Record<ReactionKind, Setup> = {
  exotermicas: {
    ...thermo,
    controls: controls.exotermicas,
    target:
      'Comprueba qué ocurre con el calor cedido por la reacción. Duplica la masa de agua sin cambiar la cantidad que reacciona.',
    theory:
      'Al transformarse los reactivos en productos cambia la energía de las interacciones entre sus partículas. En esta dirección, la entalpía de los productos es menor. A presión constante, con solo trabajo de expansión, el calor de la reacción es negativo y el baño recibe esa energía.',
    question:
      'Si duplicas la masa del baño para el mismo calor cedido, ¿qué ocurre con su aumento de temperatura?',
    answers: ['Se duplica', 'Se reduce a la mitad', 'Se mantiene'],
    correct: 1,
    reason: 'El mismo calor se distribuye en el doble de masa. ΔT = Q / (m · c).',
  },
  endotermicas: {
    ...thermo,
    controls: controls.endotermicas,
    target:
      'Sigue la energía que el baño entrega al sistema. Invierte la ecuación y compara las dos temperaturas para el mismo avance.',
    theory:
      'En una reacción endotérmica los productos tienen mayor entalpía. La reorganización de enlaces e interacciones requiere un aporte neto de energía. En el modelo esa energía sale del baño y su temperatura disminuye.',
    question: '¿Qué signos tienen los calores al avanzar en sentido endotérmico?',
    answers: ['Reacción + y baño −', 'Ambos positivos', 'Reacción − y baño +'],
    correct: 0,
    reason: 'La reacción absorbe exactamente el calor que entrega el baño ideal.',
  },
  velocidad: {
    defaults: [30, 0.5, 30],
    controls: controls.velocidad,
    axis: 'Reactivo (mol/L)',
    target:
      'Cambia el orden y compara la vida media. Reduce el intervalo de medida para acercar la velocidad media a la instantánea.',
    theory:
      'La concentración del reactivo disminuye. La velocidad de desaparición es el opuesto de la pendiente de esa curva. El orden representa cómo cambia la velocidad con la concentración a temperatura fija. Se determina con datos cinéticos y puede diferir de los coeficientes de la ecuación.',
    equation: 'v = −d[A]/dt = k[A]ⁿ   ·   v media = −Δ[A]/Δt',
    question:
      'En primer orden, si duplicas la concentración inicial a igual k, ¿qué pasa con la vida media?',
    answers: ['Se duplica', 'Se reduce a la mitad', 'Se mantiene'],
    correct: 2,
    reason:
      'Para el primer orden la vida media es ln(2)/k y es independiente de la concentración inicial.',
    source: book + '12-4-integrated-rate-laws',
    sourceTitle: 'OpenStax · Leyes integradas',
  },
  activacion: {
    defaults: [645, 1, 5],
    controls: controls.activacion,
    axis: 'k (L mol⁻¹ s⁻¹)',
    target:
      'Usa dos datos de la descomposición de HI para estimar la energía de activación. Comprueba el ajuste en las otras temperaturas.',
    theory:
      'Al subir la temperatura, aumenta la fracción de colisiones con energía suficiente para reaccionar. La ecuación de Arrhenius relaciona k con la temperatura absoluta. La pendiente de ln k frente a 1/T es −Eₐ/R.',
    equation: '2 HI(g) → H₂(g) + I₂(g)   ·   k = A exp(−Eₐ/RT)',
    question: '¿Qué magnitud se obtiene al multiplicar por −R la pendiente de ln k frente a 1/T?',
    answers: ['La entalpía de reacción', 'La energía de activación', 'El orden de reacción'],
    correct: 1,
    reason: 'Al tomar logaritmos se obtiene ln k = ln A − (Eₐ/R)(1/T).',
    source: book + '12-5-collision-theory',
    sourceTitle: 'OpenStax · Arrhenius y datos de HI',
  },
  catalizadores: {
    defaults: [20, 300, 6],
    controls: controls.catalizadores,
    axis: '[B] (mol/L)',
    target:
      'Compara ambas rutas con la misma temperatura y composición inicial. Comprueba si cambia el tiempo necesario para alcanzar el 95 % del cambio.',
    theory:
      'Un catalizador proporciona una vía alternativa y se regenera en el proceso global. En este modelo simplificado reduce por igual las dos barreras. Cambian las velocidades de ida y vuelta, mientras la diferencia de entalpía entre A y B se conserva.',
    equation: 'A ⇌ B   ·   k con / k sin = exp(ΔEₐ/RT)',
    question: '¿Qué cambia al añadir un catalizador a temperatura fija?',
    answers: [
      'El tiempo para acercarse al equilibrio',
      'La constante de equilibrio',
      'La entalpía de reacción',
    ],
    correct: 0,
    reason: 'Las velocidades directa e inversa aumentan y se conserva su cociente en equilibrio.',
    source: book + '12-7-catalysis',
    sourceTitle: 'OpenStax · Catálisis',
  },
  equilibrio: {
    defaults: [100, 0, 300],
    controls: controls.equilibrio,
    axis: '[B] (mol/L)',
    target:
      'Empieza con distintas proporciones de A y B. Compara las velocidades al acercarte al equilibrio y busca la composición estacionaria a 300 K.',
    theory:
      'Las moléculas de A pasan a B y las de B vuelven a A. Cuando las velocidades se igualan, siguen ocurriendo ambas transformaciones aunque las concentraciones permanezcan constantes. El sistema cerrado es ideal, con volumen y temperatura constantes durante cada recorrido.',
    equation: 'A ⇌ B   ·   v neta = k₊[A] − k₋[B]   ·   K = [B]eq / [A]eq',
    question: '¿Qué se iguala en el equilibrio dinámico?',
    answers: [
      'Las concentraciones de A y B',
      'Las dos constantes de velocidad',
      'Las velocidades directa e inversa',
    ],
    correct: 2,
    reason: 'El flujo neto desaparece. La proporción entre las concentraciones depende de K.',
    source: book + '13-2-equilibrium-constants',
    sourceTitle: 'OpenStax · Constante de equilibrio',
  },
  lechatelier: {
    defaults: [320, 2.5, 0],
    controls: controls.lechatelier,
    axis: 'NO₂ en dímeros (%)',
    target:
      'Comprime la mezcla, caliéntala o añade NO₂. Compara el cociente justo tras el cambio con Kₚ para anticipar el sentido de la respuesta.',
    theory:
      'Dos moléculas de NO₂ pueden formar un dímero N₂O₄. La formación del dímero libera calor y reduce el número de moléculas gaseosas. La compresión a temperatura fija favorece el dímero. El calentamiento favorece al NO₂. La composición se reajusta hasta Qₚ = Kₚ.',
    equation: '2 NO₂(g) ⇌ N₂O₄(g)   ·   Qₚ = (p dímero / p°) / (p NO₂ / p°)²',
    question: 'Al comprimir a temperatura fija una mezcla inicialmente en equilibrio, ¿qué se favorece?',
    answers: ['Más NO₂', 'Más N₂O₄', 'Una Kₚ mayor'],
    correct: 1,
    reason:
      'Qₚ disminuye al aumentar las dos presiones en la misma proporción. Se forma más dímero hasta recuperar Kₚ.',
    source: book + '13-3-shifting-equilibria-le-chateliers-principle',
    sourceTitle: 'OpenStax · Le Châtelier',
  },
}
export const fmt = (n: number, d = 3) =>
  Math.abs(n) > 0 && Math.abs(n) < 10 ** -d ? n.toExponential(2).replace('.', ',') : num(+n.toFixed(d))
export const sci = (v: number) => v.toExponential(3).replace('.', ',')
export function reactionReading(kind: ReactionKind, p: Conditions): Reading {
  switch (kind) {
    case 'exotermicas':
    case 'endotermicas': {
      const m = reactionHeat(kind, p)
      return {
        value: m.heat,
        metrics: [
          ['ΔᵣH°', fmt(m.delta) + ' kJ/mol'],
          ['Avance', fmt(m.extent) + ' mmol'],
          ['Q reacción', fmt(m.heat) + ' J'],
          ['Q baño', fmt(-m.heat) + ' J'],
          ['T del baño', fmt(m.temperature) + ' °C'],
        ],
        message: !p.x
          ? 'El baño parte de 25 °C. Aún no hay transferencia.'
          : 'El baño ' +
            (m.heat < 0 ? 'recibe ' : 'cede ') +
            fmt(Math.abs(m.heat)) +
            ' J y ' +
            (m.heat < 0 ? 'se calienta' : 'se enfría') +
            ' ' +
            fmt(Math.abs(m.rise)) +
            ' °C.',
      }
    }
    case 'velocidad': {
      const m = kinetics(p)
      return {
        value: m.a,
        mark: m.half,
        metrics: [
          [m.real ? '[C₄H₈]' : '[A]', fmt(m.a, 5) + ' mol/L'],
          [m.real ? '[C₂H₄]' : '[B]', fmt(m.b, 5) + ' mol/L'],
          ['v instantánea', fmt(m.rate * 1000, 4) + ' mmol/(L·s)'],
          ['v media', fmt(m.mean * 1000, 4) + ' mmol/(L·s)'],
          ['Vida media', fmt(m.half, 2) + ' s'],
        ],
        message:
          m.a < 1e-12
            ? 'Se agotó el reactivo. La velocidad de desaparición pasa a cero.'
            : 'Se ha consumido el ' +
              fmt(100 * (1 - m.a / p.y), 2) +
              ' % del reactivo. Promedio de ' +
              fmt(m.left) +
              ' a ' +
              fmt(m.right) +
              ' s.',
      }
    }
    case 'activacion': {
      const m = arrhenius(p),
        ref = observations.find((o) => o.t === p.x)
      return {
        value: m.k,
        metrics: [
          ['Energía Eₐ', fmt(m.ea, 2) + ' kJ/mol'],
          ['k estimada', sci(m.k) + ' L/(mol·s)'],
          ['Cambio frente a T₁', '× ' + fmt(m.k / m.low.k)],
          ['Pendiente', fmt(m.slope, 1) + ' K'],
        ],
        message:
          (m.outside ? 'Extrapolación del par. ' : 'Ajuste de dos puntos. ') +
          (ref
            ? 'A ' + p.x + ' K se publicó k = ' + sci(ref.k) + ' L/(mol·s).'
            : 'Toca un dato publicado para contrastarlo.'),
      }
    }
    case 'catalizadores': {
      const m = catalysis(p)
      return {
        value: m.selected.b,
        mark: m.selected.t95,
        metrics: [
          ['Barrera activa', fmt(barrier - (p.variant === 'con' ? p.z : 0)) + ' kJ/mol'],
          ['Aceleración', '× ' + fmt(m.fast.factor, 2)],
          ['[B] actual', fmt(m.selected.b, 4) + ' mol/L'],
          ['[B] en equilibrio', fmt(m.selected.target, 4) + ' mol/L'],
          ['Tiempo al 95 %', fmt(m.selected.t95, 2) + ' s'],
        ],
        message:
          p.z === 0
            ? 'Las dos rutas coinciden al anular la reducción.'
            : 'Al 95 % del cambio se llega en ' +
              fmt(m.fast.t95, 1) +
              ' s con catalizador y en ' +
              fmt(m.plain.t95, 1) +
              ' s sin él.',
      }
    }
    case 'equilibrio': {
      const m = equilibrium(p)
      return {
        value: m.b,
        metrics: [
          ['[A]', fmt(m.a, 5) + ' mol/L'],
          ['[B]', fmt(m.b, 5) + ' mol/L'],
          ['v directa', fmt(m.forward * 1000, 4) + ' mmol/(L·s)'],
          ['v inversa', fmt(m.backward * 1000, 4) + ' mmol/(L·s)'],
          ['Constante K', fmt(m.K)],
        ],
        message:
          (Math.abs(m.net) < 1e-12
            ? 'Flujos iguales. '
            : Math.abs(m.net) < 1e-6
              ? 'Muy cerca del equilibrio. '
              : m.net > 0
                ? 'Predomina A → B. '
                : 'Predomina B → A. ') +
          'En equilibrio habrá ' +
          fmt(100 * m.target, 2) +
          ' % de B.',
      }
    }
    case 'lechatelier': {
      const m = shift(p)
      return {
        value: m.percent,
        metrics: [
          ['Qₚ tras el cambio', fmt(m.quotient, 4)],
          ['Kₚ', fmt(m.K, 4)],
          ['NO₂ final', fmt(m.monomer) + ' mmol'],
          ['N₂O₄ final', fmt(m.paired) + ' mmol'],
          ['Presión final', fmt(m.pressure, 4) + ' bar'],
        ],
        message:
          m.direction === 'ninguno'
            ? 'Qₚ = Kₚ. La mezcla está en equilibrio.'
            : (m.direction === 'derecha' ? 'Qₚ < Kₚ. Se forma N₂O₄. ' : 'Qₚ > Kₚ. Se disocia N₂O₄. ') +
              fmt(m.percent, 2) +
              ' % de las unidades NO₂ quedan en dímeros.',
      }
    }
  }
}
