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
  conductivity: [
    'Conductividad eléctrica',
    'MS/m',
    'A 293 K. Se obtiene al invertir la resistividad del sólido. La pureza y la temperatura influyen.',
  ],
  mohs: [
    'Dureza de Mohs',
    'Mohs',
    'Escala ordinal de resistencia al rayado. Para el carbono se toma el grafito. El diamante alcanza 10. Las distancias entre números no representan diferencias físicas proporcionales.',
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

export const mendeleev = 'https://pypi.org/project/mendeleev/1.4.0/'
export type DetailMetric = Metric | 'heat'
type Source = { reference: string; version: string; url: string; conditions: string; status: string }
const source = (reference: string, conditions: string, status = 'Recopilación tabulada'): Source => ({
  reference,
  version: 'Mendeleev 1.4.0',
  url: mendeleev,
  conditions,
  status,
})
export const sources: Record<DetailMetric, Source> = {
  mass: {
    reference: 'CIAAW',
    version: '2024',
    url: 'https://ciaaw.org/abridged-atomic-weights.htm',
    conditions: 'Materiales terrestres normales. Valor adimensional.',
    status: 'Peso estándar abreviado',
  },
  conductivity: {
    reference: 'CRC Handbook, 84.ª ed.',
    version: 'Tabla de resistividades',
    url: 'https://en.wikipedia.org/w/index.php?oldid=1292265395',
    conditions:
      'Sólido a 293 K (≈ 20 °C). Conductividad σ = 1/ρ. Puede variar con la pureza y la microestructura.',
    status: 'Calculada a partir de la columna CRC',
  },
  mohs: {
    reference: 'Dureza al rayado',
    version: 'Tabla de durezas',
    url: 'https://en.wikipedia.org/w/index.php?oldid=1293085229',
    conditions:
      'Escala ordinal para sólidos. Temperatura y preparación de la muestra sin especificar. El valor depende de la forma del material.',
    status: 'Recopilación tabulada',
  },
  density: source(
    'CRC',
    'Sólidos y líquidos cerca de 295 K. Para gases se usa el modelo ideal a 298,15 K y 101,325 kPa.',
  ),
  thermal: source('Conductividad térmica', 'A 25 °C. Puede variar con el alótropo y la pureza.'),
  crust: source(
    'Abundancia terrestre',
    'Miligramos por kilogramo de corteza terrestre. La composición local varía.',
    'Estimación en masa',
  ),
  heat: source('CRC', 'Calor específico a 25 °C y 1 bar, por gramo de sustancia.'),
  melting: source('CRC', 'Paso de sólido a líquido a 101,325 kPa.'),
  boiling: source('CRC', 'Paso de líquido a gas a 101,325 kPa.'),
  electronegativity: source('Escala de Pauling', 'Escala relativa adimensional para átomos enlazados.'),
  ionization: source(
    'Energías de ionización',
    'Átomo neutro en fase gaseosa. Incertidumbres y etapas sucesivas al pie de la ficha.',
  ),
  affinity: source(
    'Afinidad electrónica',
    'Energía liberada al captar un electrón en fase gaseosa. Solo se incluyen valores positivos para Z < 99.',
  ),
  radius: source('Slater, 1964', 'Radio empírico. Su valor depende del entorno y de la definición.'),
  covalent: source(
    'Cordero y cols., 2008',
    'Radio de enlace covalente. La recopilación puede promediar distintos estados de espín.',
  ),
}
export function provenance(e: Atom, key: DetailMetric, value: number | null) {
  const base = sources[key]
  let conditions = base.conditions
  const transition = key === 'melting' || key === 'boiling'
  if (transition) {
    const form: Record<number, string> = {
      15: 'fósforo blanco',
      16: 'azufre monoclínico',
      34: 'selenio gris',
      50: 'estaño blanco',
    }
    if (form[e.z]) conditions += ' Se seleccionó ' + form[e.z] + '.'
    if ([6, 33].includes(e.z)) conditions += ' Se omiten los datos de sublimación.'
    if (e.z === 2 && key === 'melting') conditions += ' El helio no solidifica a esta presión.'
  }
  if (key === 'density') {
    const form: Record<number, string> = {
      6: 'grafito',
      15: 'fósforo blanco',
      16: 'azufre rómbico',
      34: 'selenio gris',
      50: 'estaño blanco',
      51: 'antimonio gris',
      97: 'berkelio α',
    }
    if (form[e.z]) conditions += ' Se seleccionó ' + form[e.z] + '.'
  }
  if (key === 'mass' && value === null)
    conditions += ' Sin peso estándar. Se indica un isótopo en General.'
  if ((transition || key === 'density') && (e.z === 85 || e.z === 87 || e.z >= 99))
    conditions += ' Se excluyen estimaciones para este elemento.'
  if (key === 'conductivity' && e.rho !== null)
    conditions += ' Resistividad tabulada de ' + num(e.rho) + ' nΩ·m.'
  if (key === 'mohs' && e.z === 6) conditions += ' Se usa grafito (0,5). El diamante alcanza 10.'
  const status =
    value === null
      ? 'Sin valor en la selección'
      : key === 'ionization'
        ? (e.ionType ?? base.status)
        : base.status
  return { ...base, conditions, status }
}
