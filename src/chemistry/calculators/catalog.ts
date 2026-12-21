// El orden sigue la sección 13. Nombres y rutas no cargan el motor numérico al abrir la tabla.
export const catalog = {
  masa: 'Masa molar',
  moles: 'Gramos a moles',
  particulas: 'Moles a partículas',
  avogadro: 'Número de Avogadro',
  composicion: 'Composición porcentual',
  empirica: 'Fórmula empírica',
  molecular: 'Fórmula molecular',
  balanceo: 'Balanceo de ecuaciones',
  estequiometria: 'Estequiometría',
  limitante: 'Reactivo limitante',
  exceso: 'Reactivo en exceso',
  rendimiento: 'Rendimiento porcentual',
  pureza: 'Pureza',
  molaridad: 'Molaridad',
  molalidad: 'Molalidad',
  normalidad: 'Normalidad',
  fraccion: 'Fracción molar',
  masamasa: 'Porcentaje masa/masa',
  masavolumen: 'Porcentaje masa/volumen',
  volumenvolumen: 'Porcentaje volumen/volumen',
  ppm: 'Partes por millón',
  dilucion: 'Diluciones',
  ph: 'pH',
  poh: 'pOH',
  ka: 'Constante de acidez',
  kb: 'Constante de basicidad',
  tampon: 'Soluciones amortiguadoras',
  ideales: 'Ley de gases ideales',
  combinada: 'Ley combinada de gases',
  parciales: 'Presiones parciales',
  densidad: 'Densidad',
  calor: 'Calor específico',
  entalpia: 'Entalpía',
  entropia: 'Entropía',
  gibbs: 'Energía libre de Gibbs',
  equilibrio: 'Constante de equilibrio',
  kps: 'Producto de solubilidad',
  nernst: 'Ecuación de Nernst',
  decaimiento: 'Desintegración radiactiva',
  unidades: 'Conversión de unidades',
}
export type CalcId = keyof typeof catalog
export type ScientificId = Exclude<CalcId, 'masa' | 'composicion' | 'balanceo'>
export const calcIds = Object.keys(catalog) as CalcId[]
export const specialized = (id: CalcId): id is ScientificId =>
  id !== 'masa' && id !== 'composicion' && id !== 'balanceo'
export const categories = [
  { label: 'Materia y fórmulas', ids: calcIds.slice(0, 7) },
  { label: 'Reacciones', ids: calcIds.slice(7, 13) },
  { label: 'Disoluciones', ids: calcIds.slice(13, 22) },
  { label: 'Ácidos y bases', ids: calcIds.slice(22, 27) },
  { label: 'Gases y densidad', ids: calcIds.slice(27, 31) },
  { label: 'Energía y equilibrio', ids: calcIds.slice(31, 38) },
  { label: 'Núcleo y unidades', ids: calcIds.slice(38) },
]
export type SavedCalc = {
  id: ScientificId
  mode: number
  values: string[]
  units: string[]
  output: string
  digits: number
}
export function readCalculations(input: unknown): SavedCalc[] {
  if (input === undefined) return []
  const invalid = () => Error('Historial de cálculos inválido.')
  if (!Array.isArray(input) || input.length > 30 || JSON.stringify(input).length > 24000) throw invalid()
  const strings = (a: unknown, limit: number) =>
    Array.isArray(a) && a.length <= 8 && a.every((x) => typeof x === 'string' && x.length <= limit)
  return input.map((row) => {
    if (!row || typeof row !== 'object') throw invalid()
    const { id, mode, values, units, output, digits } = row
    if (
      typeof id !== 'string' ||
      !Object.hasOwn(catalog, id) ||
      !specialized(id as CalcId) ||
      !Number.isInteger(mode) ||
      mode < 0 ||
      mode > 30 ||
      !strings(values, 256) ||
      !strings(units, 24) ||
      units.length !== values.length ||
      typeof output !== 'string' ||
      output.length > 24 ||
      !Number.isInteger(digits) ||
      digits < 2 ||
      digits > 9
    )
      throw invalid()
    return { id: id as ScientificId, mode, values, units, output, digits }
  })
}
export const labTools: Partial<Record<import('../lab/conditions').Experiment, ScientificId>> = {
  concentracion: 'molaridad',
  dilucion: 'dilucion',
  neutralizacion: 'ph',
  ph: 'ph',
  pilas: 'nernst',
  gases: 'ideales',
  boyle: 'ideales',
  gaylussac: 'ideales',
  charles: 'ideales',
  avogadro: 'ideales',
}
