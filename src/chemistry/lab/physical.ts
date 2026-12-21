import { composition } from '../formula'
import type { Conditions, GasKind } from './conditions'

// R en L·kPa/(mol·K). Potenciales de reducción a 25 °C, OpenStax Chemistry 2e, apéndice L.
export const R = 8.314462618
export const F = 96485
function metal(symbol: string, potential: number, charge = 2) {
  return {
    symbol,
    ion: symbol + (charge === 2 ? '²⁺' : '⁺'),
    potential,
    charge,
    mass: composition(symbol).total,
  }
}
const zinc = metal('Zn', -0.7618),
  copper = metal('Cu', 0.337),
  iron = metal('Fe', -0.447),
  silver = metal('Ag', 0.7996, 1)
const metals = {
  ZnCu: [zinc, copper],
  CuAg: [copper, silver],
  FeCu: [iron, copper],
  ZnAg: [zinc, silver],
}
export function couple(variant: string) {
  if (!Object.hasOwn(metals, variant)) throw Error('Par redox desconocido.')
  const [a, c] = metals[variant as keyof typeof metals]
  // Todos los donantes de esta selección ceden dos electrones.
  const n = a.charge,
    nu = n / c.charge
  const mult = nu === 1 ? '' : nu + ' '
  const oxidation = a.symbol + '(s) → ' + a.ion + '(ac) + ' + n + ' e⁻'
  const reduction = mult + c.ion + '(ac) + ' + n + ' e⁻ → ' + mult + c.symbol + '(s)'
  const equation =
    a.symbol + '(s) + ' + mult + c.ion + '(ac) → ' + a.ion + '(ac) + ' + mult + c.symbol + '(s)'
  return { a, c, n, nu, oxidation, reduction, equation, standard: c.potential - a.potential }
}
export function redox({ x, y, z, variant }: Conditions) {
  const pair = couple(variant),
    { a, c, n, nu } = pair
  const limit = Math.min(y, z / nu)
  const extent = limit * (x / 100)
  const electrons = extent * n
  const used = nu * extent
  return {
    ...pair,
    limit,
    extent,
    electrons,
    used,
    remaining: y - extent,
    ions: z - used,
    limiting: y === z / nu ? 'Ambos' : y < z / nu ? a.symbol : c.ion,
    loss: extent * a.mass,
    gain: used * c.mass,
    charge: (electrons * F) / 1000,
  }
}

export function cell({ x, y, z, variant }: Conditions) {
  const pair = couple(variant),
    { n, nu, standard } = pair
  // Dos cámaras de 1 L. Concentraciones en mmol/L. Las actividades se refieren a 1 mol/L.
  const consumed = (z * x) / 100
  const extent = consumed / nu
  const anode = y + extent,
    cathode = z - consumed
  if (cathode <= 0 || anode <= 0) throw Error('Nernst requiere actividades positivas.')
  const quotient = anode / 1000 / (cathode / 1000) ** nu
  const voltage = standard - ((R * 298.15) / (n * F)) * Math.log(quotient)
  const freeEnergy = (-n * F * voltage) / 1000
  return {
    ...pair,
    anode,
    cathode,
    extent,
    quotient,
    voltage,
    freeEnergy,
    charge: (n * F * extent) / 1000,
  }
}

// OpenStax College Physics 2e, tabla 12.2. Conversión de m²/s a µm²/s.
const diffusionData = { glucosa: 670, oxigeno: 1000, hemoglobina: 69 }
export function diffusion({ x: t, y: sigma0, z, variant }: Conditions) {
  if (!Object.hasOwn(diffusionData, variant)) throw Error('Soluto desconocido.')
  const D = diffusionData[variant as keyof typeof diffusionData]
  const variance = sigma0 ** 2 + 2 * D * t
  const width = Math.sqrt(variance),
    peak = sigma0 / width
  const at = (position: number) => peak * Math.exp(-(position ** 2) / (2 * variance))
  return {
    D,
    width,
    peak,
    at,
    probe: at(z),
    rms: Math.sqrt(2 * D * t),
    double: (3 * sigma0 ** 2) / (2 * D),
  }
}
const particles = { sacarosa: 1, sal: 2, calcio: 3 }
export function osmosis({ x, y, z, variant }: Conditions) {
  if (!Object.hasOwn(particles, variant)) throw Error('Soluto desconocido.')
  const i = particles[variant as keyof typeof particles]
  const pressure = ((i * x) / 1000) * R * y
  const balance = pressure - z
  // El manómetro tiene una resolución de 0,01 kPa.
  const direction =
    Math.abs(balance) <= 0.0050000001 ? 'equilibrio' : balance > 0 ? 'directa' : 'inversa'
  return { i, pressure, balance, direction, threshold: (z * 1000) / (i * R * y) }
}

export const gasReference = { boyle: 4, charles: 300, gaylussac: 300, avogadro: 0.2 }
export function gasLaw(kind: GasKind, { x, y, z }: Conditions) {
  const baseline = gasReference[kind]
  const n = kind === 'avogadro' ? x : z
  const temp = kind === 'boyle' ? y : kind === 'avogadro' ? z : x
  const rigid = kind === 'gaylussac'
  const pressureOutput = kind === 'boyle' || rigid
  const volume = kind === 'boyle' ? x : rigid ? y : (n * R * temp) / y
  const pressure = pressureOutput ? (n * R * temp) / volume : y
  const value = pressureOutput ? pressure : volume
  const factor = x / baseline
  const original =
    kind === 'boyle'
      ? (n * R * temp) / baseline
      : rigid
        ? (n * R * baseline) / y
        : kind === 'charles'
          ? (n * R * baseline) / y
          : (baseline * R * temp) / y
  const invariant = kind === 'boyle' ? value * x : value / x
  return { n, temp, pressure, volume, pressureOutput, value, factor, baseline, original, invariant }
}
