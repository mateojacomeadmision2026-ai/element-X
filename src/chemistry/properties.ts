import { elements, num, type Atom } from './elements'
export const properties = {
  mass: [
    'Peso atómico',
    'Aᵣ',
    'Tiende a aumentar con Z. El argón pesa más que el potasio. Se excluyen números másicos.',
  ],
  electronegativity: [
    'Electronegatividad',
    'Pauling',
    'Suele aumentar hacia arriba y a la derecha. El flúor alcanza el máximo. Muchos gases nobles carecen de valor.',
  ],
  radius: [
    'Radio atómico',
    'pm',
    'El radio empírico aumenta al bajar en un grupo. La contracción lantánida reduce el crecimiento en los metales pesados.',
  ],
  covalent: [
    'Radio covalente',
    'pm',
    'Aumenta al añadir capas. Depende del entorno químico y del enlace. Se usan valores de Cordero.',
  ],
  ionization: [
    'Primera ionización',
    'eV',
    'Energía necesaria para extraer un electrón del átomo gaseoso. Suele crecer hacia la derecha, con descensos como el de N a O. Incluye valores teóricos y semiempíricos.',
  ],
  affinity: [
    'Afinidad electrónica',
    'eV',
    'Energía liberada al captar un electrón en fase gaseosa. Destacan los halógenos. El cloro supera al flúor. Solo se incluyen valores positivos.',
  ],
  density: [
    'Densidad',
    'g/cm³',
    'Destacan osmio e iridio. Sólidos y líquidos cerca de 295 K. Gases ideales a 298,15 K y 101,325 kPa.',
  ],
  melting: [
    'Fusión',
    'K',
    'A 101,325 kPa. Suele ser alta en sólidos de red y metales refractarios. El helio no solidifica a esta presión.',
  ],
  boiling: [
    'Ebullición',
    'K',
    'A 101,325 kPa. Muchos metales hierven a temperaturas altas. Se excluyen los datos de sublimación de C y As.',
  ],
  thermal: [
    'Conductividad térmica',
    'W/(m·K)',
    'A 25 °C. La plata conduce muy bien. La estructura importa, incluso entre alótropos de carbono.',
  ],
  crust: [
    'Abundancia en la corteza',
    'mg/kg',
    'Escala logarítmica en masa. Oxígeno y silicio predominan. La composición local puede variar mucho.',
  ],
} as const
export type Metric = keyof typeof properties
export const metrics = Object.keys(properties) as Metric[]
export function scale(key: Metric) {
  const values = elements.map((e) => e[key]).filter((v): v is number => v !== null)
  const min = Math.min(...values),
    max = Math.max(...values)
  const transform = key === 'crust' ? Math.log10 : (x: number) => x
  return {
    min,
    max,
    fraction: (v: number) => (transform(v) - transform(min)) / (transform(max) - transform(min)),
  }
}
export function propertiesRows(e: Atom) {
  return metrics.map((k) => [
    properties[k][0],
    e[k] === null ? 'Sin datos' : num(e[k]) + ' ' + properties[k][1],
  ])
}
export type Unit = 'K' | '°C' | '°F'
export function kelvin(t: number, u: Unit) {
  return u === 'K' ? t : (u === '°C' ? t : ((t - 32) * 5) / 9) + 273.15
}
export function temperature(k: number, u: Unit) {
  return u === 'K' ? k : u === '°C' ? k - 273.15 : ((k - 273.15) * 9) / 5 + 32
}
export function phase(e: Atom, t: number) {
  if (!Number.isFinite(t) || t <= 0 || t > 6000) return 'Fuera del modelo'
  if (Math.abs(t - 298.15) < 1e-6) return e.state
  const { melting: m, boiling: b } = e
  if ([m, b].some((v) => v !== null && Math.abs(t - v) < 1e-6)) return 'Transición'
  if (b !== null && t > b) return 'Gas'
  if (m !== null && t < m) return 'Sólido'
  if (b !== null && (m !== null || e.z === 2)) return 'Líquido'
  return 'Sin datos'
}
