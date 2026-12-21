// Cada factor convierte a la unidad interna del grupo. La temperatura absoluta además tiene origen.
export const dimensions = {
  mass: { g: 1, mg: 1e-3, kg: 1e3, µg: 1e-6 },
  amount: { mol: 1, mmol: 1e-3, µmol: 1e-6, kmol: 1e3 },
  molar: { 'g/mol': 1, 'kg/mol': 1e3, 'mg/mmol': 1 },
  volume: { L: 1, mL: 0.001, µL: 1e-6, 'cm³': 0.001, 'm³': 1000 },
  pressure: { kPa: 1, Pa: 0.001, atm: 101.325, bar: 100, Torr: 101.325 / 760, MPa: 1000 },
  temp: { K: 1, '°C': 1, '°F': 5 / 9 },
  delta: { ΔK: 1, 'Δ°C': 1, 'Δ°F': 5 / 9 },
  concentration: { 'mol/L': 1, 'mmol/L': 0.001, 'µmol/L': 1e-6, 'mol/m³': 0.001 },
  density: { 'g/L': 1, 'g/mL': 1e3, 'g/cm³': 1e3, 'kg/m³': 1, 'mg/L': 0.001 },
  molality: { 'mol/kg': 1, 'mmol/kg': 0.001 },
  normal: { 'eq/L': 1, 'meq/L': 0.001 },
  percent: { '%': 1, fracción: 100, ppm: 0.0001 },
  fraction: { fracción: 1, '%': 0.01, ppm: 1e-6 },
  ppm: { ppm: 1, 'mg/kg': 1, '%': 1e4 },
  mv: { '% m/V': 1, 'g/L': 0.1, 'mg/mL': 0.1 },
  energy: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184 },
  molHeat: { 'kJ/mol': 1, 'J/mol': 1e-3, 'kcal/mol': 4.184 },
  entropy: { 'J/K': 1, 'kJ/K': 1000 },
  molEntropy: { 'J/(mol·K)': 1, 'kJ/(mol·K)': 1000 },
  specific: { 'J/(g·K)': 1, 'J/(kg·K)': 0.001, 'kJ/(kg·K)': 1, 'cal/(g·K)': 4.184 },
  time: { s: 1, min: 60, h: 3600, d: 86400, 'año (365,25 d)': 31557600 },
  voltage: { V: 1, mV: 0.001 },
  activity: { Bq: 1, kBq: 1e3, MBq: 1e6, Ci: 3.7e10 },
  count: { entidades: 1 },
  factor: { 'eq/mol': 1 },
  ratio: { '1': 1 },
  ph: { pH: 1 },
  poh: { pOH: 1 },
  text: { '': 1 },
}
export type Dim = keyof typeof dimensions
export const converters: Partial<Record<Dim, string>> = {
  mass: 'Masa',
  amount: 'Cantidad de sustancia',
  molar: 'Masa molar',
  volume: 'Volumen',
  pressure: 'Presión',
  temp: 'Temperatura',
  delta: 'Intervalo térmico',
  concentration: 'Concentración',
  density: 'Densidad',
  molality: 'Molalidad',
  normal: 'Normalidad',
  fraction: 'Proporción',
  energy: 'Energía',
  molHeat: 'Energía molar',
  entropy: 'Entropía',
  molEntropy: 'Entropía molar',
  specific: 'Calor específico',
  time: 'Tiempo',
  voltage: 'Potencial',
  activity: 'Actividad radiactiva',
}
export function choices(dim: Dim) {
  return Object.keys(dimensions[dim])
}
export function conversion(dim: Dim, unit: string) {
  const factors: Record<string, number> = dimensions[dim]
  if (!Object.hasOwn(factors, unit)) throw Error('Unidad incompatible.')
  return {
    scale: factors[unit],
    offset: dim !== 'temp' ? 0 : unit === '°F' ? 459.67 : unit === '°C' ? 273.15 : 0,
  }
}
export function toBase(value: number, dim: Dim, unit: string) {
  const { scale, offset } = conversion(dim, unit)
  const v = (value + offset) * scale
  if (dim === 'temp' && v < 0) throw Error('La temperatura no puede ser inferior al cero absoluto.')
  return v
}
export function fromBase(value: number, dim: Dim, unit: string) {
  const { scale, offset } = conversion(dim, unit)
  const result = value / scale - offset
  return Math.abs(result) < 1e-12 && offset ? 0 : result
}
export const compact = (n: number) => Number(n.toPrecision(10)).toString().replace('.', ',')
export function precise(n: number, digits: number) {
  if (!Number.isFinite(n)) throw Error('Resultado fuera del intervalo numérico.')
  return n.toPrecision(digits).replace('.', ',')
}
export function numberIn(raw: string, label: string) {
  const s = raw.trim().replace('−', '-').replace(',', '.')
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s))
    throw Error('Revisa «' + label + '». Usa un número como 1,25 o 2e-4.')
  const n = Number(s)
  if (
    !Number.isFinite(n) ||
    Math.abs(n) > 1e60 ||
    (Math.abs(n) < 1e-60 && /[1-9]/.test(s.split(/e/i)[0]))
  )
    throw Error(
      '«' + label + '» queda fuera del intervalo de entrada (10⁻⁶⁰ a 10⁶⁰ en valor absoluto, o cero).',
    )
  return n
}
