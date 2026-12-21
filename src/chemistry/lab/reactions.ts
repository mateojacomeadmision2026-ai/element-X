import type { Conditions } from './conditions'
import { water } from './thermal'

const R = 8.314462618 // J/(mol·K)
const no2 = { h: 33.1, s: 240.04 },
  dimer = { h: 9.08, s: 304.38 } // NIST WebBook, gases, 1 bar
type Term = { name: string; n: number; h: number }
const term = (name: string, h: number, n = 1): Term => ({ name, n, h })
// ΔfH° en kJ/mol a 298,15 K. OpenStax G1 salvo el par NO₂ / N₂O₄.
const reactions = {
  cal: [[term('CaO(s)', -634.9), term('H₂O(l)', -285.83)], [term('Ca(OH)₂(s)', -985.2)]],
  amoniaco: [[term('N₂(g)', 0), term('H₂(g)', 0, 3)], [term('NH₃(g)', -45.9, 2)]],
  dioxido: [[term('NO₂(g)', no2.h, 2)], [term('N₂O₄(g)', dimer.h)]],
}
const sum = (terms: Term[]) => terms.reduce((total, { n, h }) => total + n * h, 0)
const side = (terms: Term[]) => terms.map(({ n, name }) => (n === 1 ? '' : n + ' ') + name).join(' + ')
export function reactionHeat(kind: 'exotermicas' | 'endotermicas', { x, y, z, variant }: Conditions) {
  if (!Object.hasOwn(reactions, variant)) throw Error('Reacción desconocida.')
  const pair = reactions[variant as keyof typeof reactions]
  const reverse = kind === 'endotermicas'
  const reactants = pair[reverse ? 1 : 0],
    products = pair[reverse ? 0 : 1]
  const initial = sum(reactants),
    final = sum(products)
  const delta = Number((final - initial).toFixed(2))
  const extent = (y * x) / 100
  const heat = extent * delta // mmol × kJ/mol = J
  const rise = -heat / (water.liquid * z)
  return {
    reactants,
    products,
    initial,
    final,
    delta,
    extent,
    heat,
    rise,
    temperature: 25 + rise,
    equation: side(reactants) + ' → ' + side(products),
  }
}

// Tres leyes comparables para A → B. El cuarto caso reproduce OpenStax 12.4, ej. 12.6.
export function kinetics({ x: t, y: a0, z: span, variant }: Conditions) {
  if (!['cero', 'primero', 'segundo', 'ciclobutano'].includes(variant)) throw Error('Ley desconocida.')
  const real = variant === 'ciclobutano'
  const order = variant === 'cero' ? 0 : variant === 'segundo' ? 2 : 1
  const k = real ? 0.0092 : order === 0 ? 0.01 : order === 1 ? 0.02 : 0.04
  const half = order === 0 ? a0 / (2 * k) : order === 1 ? Math.LN2 / k : 1 / (a0 * k)
  const stop = order === 0 ? a0 / k : undefined
  const concentration = (s: number) =>
    order === 0 ? Math.max(0, a0 - k * s) : order === 1 ? a0 * Math.exp(-k * s) : a0 / (1 + k * a0 * s)
  const a = stop !== undefined && t >= stop - 1e-10 ? 0 : concentration(t),
    b = (real ? 2 : 1) * (a0 - a)
  const left = Math.max(0, Math.min(t - span / 2, 300 - span)),
    right = left + span
  const rate = stop !== undefined && t >= stop - 1e-10 ? 0 : k * a ** order
  const mean = (concentration(left) - concentration(right)) / span
  return {
    real,
    order,
    k,
    half,
    stop,
    a,
    b,
    rate,
    mean,
    left,
    right,
    begin: concentration(left),
    end: concentration(right),
  }
}

// OpenStax 12.5. Descomposición de HI, k en L/(mol·s), T en K.
export const observations = [
  { t: 555, k: 3.52e-7 },
  { t: 575, k: 1.22e-6 },
  { t: 645, k: 8.59e-5 },
  { t: 700, k: 1.16e-3 },
  { t: 781, k: 3.95e-2 },
]
export function arrhenius({ x: t, y, z }: Conditions) {
  const low = observations[y - 1],
    high = observations[z - 1]
  if (!low || !high || low.t >= high.t) throw Error('Elige dos temperaturas crecientes.')
  const slope = Math.log(high.k / low.k) / (1 / high.t - 1 / low.t)
  const ea = (-slope * R) / 1000
  const logK = Math.log(low.k) + slope * (1 / t - 1 / low.t)
  return { low, high, slope, ea, logK, k: Math.exp(logK), outside: t < low.t || t > high.t }
}

// Modelo didáctico reversible A ⇌ B. K(300 K)=4, ΔH° = −10 kJ/mol.
// La misma reducción de las dos barreras preserva el cociente k+/k−.
export const barrier = 26
export const enthalpy = -10
export function reversible(t: number, temp: number, initialB: number, lowering = 0) {
  const factor = Math.exp((1000 * lowering) / (R * temp))
  const kForward = 0.01 * Math.exp(((1000 * barrier) / R) * (1 / 300 - 1 / temp)) * factor
  const K = 4 * Math.exp(((1000 * enthalpy) / R) * (1 / 300 - 1 / temp))
  const kReverse = kForward / K
  const lambda = kForward + kReverse
  const target = K / (1 + K)
  const b = initialB + (target - initialB) * -Math.expm1(-lambda * t)
  const a = 1 - b,
    forward = kForward * a,
    backward = kReverse * b
  return {
    a,
    b,
    forward,
    backward,
    net: lambda * (target - initialB) * Math.exp(-lambda * t),
    K,
    target,
    kForward,
    kReverse,
    factor,
    t95: Math.log(20) / lambda,
  }
}
export function catalysis({ x, y, z, variant }: Conditions) {
  if (variant !== 'con' && variant !== 'sin') throw Error('Ruta desconocida.')
  const plain = reversible(x, y, 0)
  const fast = reversible(x, y, 0, z)
  return {
    plain,
    fast,
    selected: variant === 'con' ? fast : plain,
    other: variant === 'con' ? plain : fast,
  }
}
export const equilibrium = ({ x, y, z }: Conditions) => reversible(x, z, y / 100)

// Equilibrio de 2 NO₂(g) ⇌ N₂O₄(g). R/100 en L·bar/(mol·K), cantidades en mmol.
const deltaH = dimer.h - 2 * no2.h,
  deltaS = dimer.s - 2 * no2.s
export const dimerK = (t: number) => Math.exp(deltaS / R - (1000 * deltaH) / (R * t))
function solve(total: number, t: number, v: number) {
  const K = dimerK(t)
  const scale = (R * t) / (100000 * v) // p/p° por mmol
  // m + 2 K·scale·m² = total. Raíz positiva racionalizada.
  const monomer = (2 * total) / (1 + Math.sqrt(1 + 8 * K * scale * total))
  const paired = (total - monomer) / 2
  return {
    K,
    monomer,
    paired,
    scale,
    percent: (200 * paired) / total,
    pressure: (monomer + paired) * scale,
  }
}
export const reference = solve(20, 320, 5)
export function shift({ x: t, y: v, z: added }: Conditions) {
  const final = solve(20 + added, t, v)
  const before = reference.monomer + added
  const quotient = reference.paired / (before ** 2 * final.scale)
  const difference = final.paired - reference.paired
  const direction = Math.abs(difference) < 1e-10 ? 'ninguno' : difference > 0 ? 'derecha' : 'izquierda'
  return { ...final, before, quotient, difference, direction, deltaH, deltaS }
}
