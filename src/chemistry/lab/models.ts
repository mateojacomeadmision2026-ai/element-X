import { composition } from '../formula'
import type { Conditions } from './conditions'

// OpenStax Chemistry 2e, apéndice J. Producto de concentraciones en (mol/L)²
// con actividades ideales. Las cantidades se calculan en nmol y los volúmenes en mL.
const halides = {
  NaCl: { crystal: 'AgCl', ion: 'Cl⁻', ksp: 1.6e-10, molar: composition('AgCl').total },
  NaBr: { crystal: 'AgBr', ion: 'Br⁻', ksp: 5e-13, molar: composition('AgBr').total },
}
export const silverVolume = 10
export function precipitation({ x, y, z, variant }: Conditions) {
  if (variant !== 'NaCl' && variant !== 'NaBr') throw Error('Haluro desconocido.')
  const salt = halides[variant]
  const volume = silverVolume + x
  const a = (silverVolume * y) / volume,
    b = (x * z) / volume // µmol/L tras diluir, antes del equilibrio
  const k = salt.ksp * 1e12
  const product = a * b,
    ratio = product / k
  const state = Math.abs(ratio - 1) < 1e-12 ? 'saturado' : ratio > 1 ? 'precipitado' : 'insaturado'
  // Raíz pequeña de (a-s)(b-s)=K, racionalizada para no perder precisión cerca de Q=K.
  const s = state === 'precipitado' ? (2 * (product - k)) / (a + b + Math.sqrt((a - b) ** 2 + 4 * k)) : 0
  const solid = s * volume
  // Q aumenta hasta V añadido = V inicial. Solo la primera raíz cae en el dominio.
  const yz = y * z
  const threshold =
    yz >= 4 * k ? (silverVolume * 2 * k) / (yz - 2 * k + Math.sqrt(yz * (yz - 4 * k))) : undefined
  return {
    ...salt,
    state,
    threshold,
    ratio,
    q: product * 1e-12,
    volume,
    solid,
    mass: (solid * salt.molar) / 1000,
    silver: a - s,
    halide: b - s,
    initialSilver: a,
    initialHalide: b,
  }
}

export const molar = {
  base: composition('NaHCO3').total,
  acid: composition('C2H4O2').total,
  acetate: composition('C2H3NaO2').total,
  water: composition('H2O').total,
  gas: composition('CO2').total,
}
// Balance de componentes, con tara del equipo y retención ideal de todo o nada del CO₂.
export function massBalance({ x, y, z, variant }: Conditions) {
  if (variant !== 'abierto' && variant !== 'cerrado') throw Error('Sistema desconocido.')
  const acid = z * 0.05,
    solvent = z - acid
  const baseMoles = y / molar.base,
    acidMoles = acid / molar.acid
  const extent = (Math.min(baseMoles, acidMoles) * x) / 100
  const baseLeft = Math.max(0, y - extent * molar.base),
    acidLeft = Math.max(0, acid - extent * molar.acid)
  const acetate = extent * molar.acetate,
    water = solvent + extent * molar.water
  const gas = extent * molar.gas
  const escaped = variant === 'abierto' ? gas : 0,
    trapped = gas - escaped
  const initial = y + z,
    contents = baseLeft + acidLeft + acetate + water
  const reading = contents + trapped
  const limiting =
    Math.abs(baseMoles - acidMoles) < 1e-12 ? 'Ambos' : baseMoles < acidMoles ? 'NaHCO₃' : 'CH₃COOH'
  return {
    initial,
    extent,
    baseLeft,
    acidLeft,
    acetate,
    water,
    gas,
    escaped,
    trapped,
    limiting,
    contents,
    reading,
    total: reading + escaped,
  }
}

// NIST SP 260-142, tabla 3, µS/cm. El aporte del agua se publica por separado.
// En la tabla de 1 mol/kg falta el valor a 18 °C. Se interpola entre 15 y 20 °C.
const temperature = [15, 18, 20, 25, 30, 35, 40, 45, 50]
const standards: Record<string, (number | null)[]> = {
  agua: [0.89, 0.95, 0.99, 1.1, 1.2, 1.3, 1.4, 1.51, 1.61],
  'KCl-01': [1141.45, 1219.93, 1273.03, 1408.23, 1546.63, 1687.79, 1831.27, 1976.62, 2123.43],
  'KCl-1': [10437.1, 11140.6, 11615.9, 12824.6, 14059.2, 15316, 16591, 17880.6, 19180.9],
  'KCl-10': [89900, null, 99170, 108620, 118240, 127970, 137810, 147720, 157670],
}
function sample(key: string, t: number) {
  const row = standards[key]
  let i = temperature.length - 1
  while (i >= 0 && (temperature[i] > t || row[i] === null)) i--
  const j = temperature.findIndex((v, j) => v >= t && row[j] !== null)
  if (i < 0 || j < 0) throw Error('Temperatura fuera de tabla.')
  if (i === j) return row[i]!
  return row[i]! + ((row[j]! - row[i]!) * (t - temperature[i])) / (temperature[j] - temperature[i])
}
export function conductivity({ x, y, z, variant }: Conditions) {
  if (!Object.hasOwn(standards, variant) || !(y > 0 && z > 0))
    throw Error('Celda o muestra desconocida.')
  const solvent = sample('agua', x)
  const solute = variant === 'agua' ? 0 : sample(variant, x)
  const kappa = solute + solvent
  const cell = y / z,
    conductance = kappa / cell,
    resistance = 1e6 / conductance
  const at25 = sample('agua', 25) + (variant === 'agua' ? 0 : sample(variant, 25))
  return {
    kappa,
    solute,
    solvent,
    cell,
    conductance,
    resistance,
    at25,
    interpolated: standards[variant][temperature.indexOf(x)] == null,
  }
}
