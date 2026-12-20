import type { Conditions } from './conditions'

// OpenStax College Physics 2e, tablas 14.1 y 14.2. Unidades J, g, °C, s, W.
// Agua pura a 1 atm. Calores específicos constantes y cₚ para el vapor.
export const water = { ice: 2.09, liquid: 4.186, steam: 2.02, fusion: 334, vaporization: 2256 }
const transitions = {
  fusion: {
    title: 'Fusión',
    from: 'Hielo',
    to: 'Agua líquida',
    temperature: 0,
    latent: water.fusion,
    direction: 1,
  },
  solidificacion: {
    title: 'Solidificación',
    from: 'Agua líquida',
    to: 'Hielo',
    temperature: 0,
    latent: water.fusion,
    direction: -1,
  },
  vaporizacion: {
    title: 'Vaporización',
    from: 'Agua líquida',
    to: 'Vapor',
    temperature: 100,
    latent: water.vaporization,
    direction: 1,
  },
  condensacion: {
    title: 'Condensación',
    from: 'Vapor',
    to: 'Agua líquida',
    temperature: 100,
    latent: water.vaporization,
    direction: -1,
  },
} as const

export function phaseChange({ x, y: mass, z: power, variant }: Conditions) {
  if (!Object.hasOwn(transitions, variant)) throw Error('Cambio de fase desconocido.')
  const t = transitions[variant as keyof typeof transitions]
  const fraction = x / 100
  const converted = mass * fraction
  const heat = t.direction * t.latent * converted
  const liquidOrGas = t.direction > 0 ? fraction : 1 - fraction
  return {
    ...t,
    converted,
    remaining: mass - converted,
    heat,
    seconds: Math.abs(heat) / power,
    duration: (mass * t.latent) / power,
    ice: t.temperature === 0 ? 1 - liquidOrGas : 0,
    steam: t.temperature === 100 ? liquidOrGas : 0,
    liquid: t.temperature === 0 ? liquidOrGas : 1 - liquidOrGas,
  }
}

// Energía absorbida por gramo desde −20 °C. Los límites caen sobre la escala de 0,1 J/g.
const iceWarm = 20 * water.ice
const melted = iceWarm + water.fusion
const boiling = melted + 100 * water.liquid
const evaporated = boiling + water.vaporization
export const stages = ['Hielo', 'Fusión', 'Agua líquida', 'Ebullición', 'Vapor'] as const
export const limits = [0, iceWarm, melted, boiling, evaporated, evaporated + 20 * water.steam].map((v) =>
  Number(v.toFixed(1)),
)
export const maxEnergy = limits[5]
const clamp = (v: number) => Math.max(0, Math.min(1, v))

export function heating({ x: q, y: mass, z: power }: Conditions) {
  if (q < 0 || q > maxEnergy || !Number.isFinite(q)) throw Error('Energía fuera del recorrido.')
  const [, a, b, c, d] = limits
  const stage = q < a ? 0 : q < b ? 1 : q < c ? 2 : q < d ? 3 : 4
  const ice = 1 - clamp((q - a) / water.fusion)
  const steam = clamp((q - c) / water.vaporization)
  const temperature =
    stage === 0
      ? -20 + q / water.ice
      : stage === 1
        ? 0
        : stage === 2
          ? (q - b) / water.liquid
          : stage === 3
            ? 100
            : 100 + (q - d) / water.steam
  const latent = mass * ((1 - ice) * water.fusion + steam * water.vaporization)
  const heat = mass * q
  return {
    stage,
    temperature,
    ice,
    steam,
    liquid: 1 - ice - steam,
    heat,
    latent,
    sensible: heat - latent,
    seconds: heat / power,
    duration: (maxEnergy * mass) / power,
  }
}

const substances = {
  cobre: { name: 'Cobre', symbol: 'Cu', c: 0.387 },
  aluminio: { name: 'Aluminio', symbol: 'Al', c: 0.9 },
  hierro: { name: 'Hierro', symbol: 'Fe', c: 0.452 },
  agua: { name: 'Agua', symbol: 'H₂O', c: water.liquid },
} as const
export const bathTemperature = 20
export function calorimetry({ x: initial, y: mass, z: bath, variant }: Conditions) {
  if (!Object.hasOwn(substances, variant)) throw Error('Muestra térmica desconocida.')
  const sample = substances[variant as keyof typeof substances]
  const capacity = sample.c * mass,
    bathCapacity = water.liquid * bath
  const final = bathTemperature + (capacity * (initial - bathTemperature)) / (capacity + bathCapacity)
  const sampleHeat = capacity * (final - initial)
  const waterHeat = bathCapacity * (final - bathTemperature)
  return { ...sample, capacity, bathCapacity, final, sampleHeat, waterHeat }
}
