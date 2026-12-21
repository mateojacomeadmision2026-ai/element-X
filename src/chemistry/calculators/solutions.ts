import { assertThat, field, tool, type Tool } from './engine'
import { compact as f, type Dim } from './units'
const n = field('Cantidad de soluto', 'n', 'amount', 0.25, 'nonnegative')
const c = field('Molaridad', 'C', 'concentration', 0.5, 'nonnegative')
const volume = field('Volumen de solución', 'V', 'volume', 500, 'positive', 'mL')
const ideal = 'Usa el volumen final de la disolución a una misma temperatura.'
const component = field('Masa del componente', 'm₁', 'mass', 5, 'nonnegative')
const total = field('Masa de la mezcla', 'm', 'mass', 200)
const pKa = field('pKₐ del par', 'pKₐ', 'ratio', 4.76, 'any')
function part(a: number, b: number) {
  assertThat(a <= b, 'La parte no puede ser mayor que el total.')
  return a / b
}
function proportion(dim: Dim, fields: ReturnType<typeof field>[], method: string) {
  return tool(
    'Proporción',
    fields,
    dim,
    'w = ' + (dim === 'ppm' ? '10⁶' : '100') + ' × @0 / @1',
    method,
    'Incluye el componente en el total. El denominador debe ser positivo.',
    ([a, b]) => ({ value: (dim === 'ppm' ? 1e6 : 100) * part(a, b) }),
  )
}
const acidLimit =
  'Disolución acuosa ideal a 25 °C. Se aproxima la actividad por la concentración dividida por 1 mol/L. Se usa la concentración de equilibrio del ion, incluso cerca de la neutralidad.'
function acidity(acid: boolean) {
  const label = acid ? 'pH' : 'pOH',
    other = acid ? 'pOH' : 'pH',
    symbol = acid ? 'H₃O⁺' : 'OH⁻'
  const out = acid ? 'ph' : 'poh',
    opposite = acid ? 'poh' : 'ph'
  const input = field(label, label, out, 3, 'any')
  return [
    tool(
      'Desde concentración',
      [field('Concentración de ' + symbol, '[' + symbol + ']', 'concentration', 0.001)],
      out,
      label + ' = −log₁₀(@0)',
      'Calcula el logaritmo decimal de la actividad del ion y cambia el signo.',
      acidLimit,
      ([a]) => ({
        value: -Math.log10(a),
        details: [other + ' = 14 − ' + label + ' = ' + f(14 + Math.log10(a)) + '.'],
      }),
    ),
    tool(
      'Desde ' + other,
      [field(other, other, opposite, 11, 'any')],
      out,
      label + ' = 14 − @0',
      'Resta el dato a pKw = 14 a 25 °C.',
      acidLimit,
      ([a]) => ({ value: 14 - a }),
    ),
    tool(
      'Obtener concentración',
      [input],
      'concentration',
      '[' + symbol + '] = 10^(−@0)',
      'Invierte la escala logarítmica para obtener la molaridad del ion.',
      acidLimit,
      ([a]) => {
        assertThat(Math.abs(a) <= 60, 'Usa un valor entre −60 y 60.')
        return { value: 10 ** -a }
      },
    ),
  ]
}
function dissociation(acid: boolean) {
  const ion = acid ? 'H₃O⁺' : 'OH⁻',
    label = acid ? 'Kₐ' : 'Kᵦ',
    reagent = acid ? 'HA' : 'B',
    product = acid ? 'A⁻' : 'BH⁺'
  const limit =
    'Especie monoprótica en medio ideal. Las concentraciones se normalizan por 1 mol/L. En el modo inicial se supone que la ionización domina sobre la del agua y no hay ion común.'
  const result = (v: number) => ({
    value: v,
    details: ['p' + label + ' = −log₁₀ K = ' + f(-Math.log10(v)) + '.'],
  })
  return [
    tool(
      'En equilibrio',
      [
        field(ion + ' en equilibrio', '[' + ion + ']', 'concentration', 0.0013),
        field(product + ' en equilibrio', '[' + product + ']', 'concentration', 0.0013),
        field(reagent + ' en equilibrio', '[' + reagent + ']', 'concentration', 0.0987),
      ],
      'ratio',
      label + ' = @0 × @1 / @2',
      'Multiplica las actividades de los productos y divide por la del reactivo.',
      limit,
      ([a, b, c]) => result((a * b) / c),
    ),
    tool(
      'Desde ionización',
      [
        field('Concentración inicial', 'C₀', 'concentration', 0.1),
        field('Concentración ionizada', 'x', 'concentration', 0.0013),
      ],
      'ratio',
      label + ' = @1² / (@0 − @1)',
      'La forma sin disociar tiene concentración C₀ − x. Ambos productos tienen concentración x.',
      limit,
      ([c, x]) => {
        assertThat(
          x < c && x >= 1e-6,
          'Se requiere 10⁻⁶ mol/L ≤ x < C₀. Para casos más diluidos usa datos de equilibrio.',
        )
        return result((x * x) / (c - x))
      },
    ),
  ]
}
const bufferLimit =
  'Henderson–Hasselbalch para un par ácido débil y base conjugada. Funciona mejor entre pKₐ − 1 y pKₐ + 1. Se ignoran las correcciones de actividad.'
const dilutionLimit =
  'Se conserva el soluto. Para diluir, la concentración final debe ser positiva y no superar la inicial. La diferencia de volúmenes supone aditividad.'
const c1 = field('Concentración inicial', 'C₁', 'concentration', 2),
  c2 = field('Concentración final', 'C₂', 'concentration', 0.2)
const v1 = field('Volumen inicial', 'V₁', 'volume', 25, 'positive', 'mL'),
  v2 = field('Volumen final', 'V₂', 'volume', 250, 'positive', 'mL')
export const solutions = {
  molaridad: [
    tool(
      'Concentración',
      [n, volume],
      'concentration',
      'C = @0 / @1',
      'Divide los moles de soluto entre los litros de solución.',
      ideal,
      ([a, b]) => ({ value: a / b }),
    ),
    tool(
      'Cantidad de soluto',
      [c, volume],
      'amount',
      'n = @0 × @1',
      'Multiplica la concentración molar por el volumen en litros.',
      ideal,
      ([a, b]) => ({ value: a * b }),
    ),
  ],
  molalidad: [
    tool(
      'Por masa de disolvente',
      [n, field('Masa de disolvente', 'm', 'mass', 500)],
      'molality',
      'b = 1000 × @0 / @1',
      'Convierte los gramos de disolvente en kilogramos. Divide los moles entre esa masa.',
      'Se usa únicamente la masa del disolvente, excluyendo el soluto.',
      ([a, b]) => ({
        value: (1000 * a) / b,
        details: ['Masa del disolvente = ' + f(b / 1000) + ' kg.'],
      }),
    ),
  ],
  normalidad: [
    tool(
      'Con factor explícito',
      [c, field('Factor de equivalencia', 'f', 'factor', 2)],
      'normal',
      'N = @0 × @1',
      'Multiplica la molaridad por los equivalentes por mol de la reacción concreta.',
      'El factor depende de la reacción. Por ejemplo, H₂SO₄ aporta 2 eq/mol en una neutralización completa y 1 eq/mol al formar HSO₄⁻.',
      ([a, b]) => ({ value: a * b }),
    ),
  ],
  fraccion: [
    tool(
      'En una mezcla',
      [
        field('Cantidad del componente', 'nᵢ', 'amount', 2, 'nonnegative'),
        field('Resto de la mezcla', 'nᵣ', 'amount', 3, 'nonnegative'),
      ],
      'fraction',
      'xᵢ = @0 / (@0 + @1)',
      'Suma todas las cantidades de sustancia. Divide los moles del componente por el total.',
      'Agrupa los demás componentes en el segundo campo. El total debe ser positivo.',
      ([a, b]) => {
        assertThat(a + b > 0, 'La mezcla no puede estar vacía.')
        return {
          value: a / (a + b),
          details: ['Fracción de los demás componentes = ' + f(b / (a + b)) + '.'],
        }
      },
    ),
  ],
  masamasa: [
    proportion(
      'percent',
      [component, total],
      'Divide la masa del componente entre la de la mezcla y multiplica por cien.',
    ),
  ],
  masavolumen: [
    tool(
      'Gramos por 100 mL',
      [component, volume],
      'mv',
      '% m/V = @0 / (10 × @1)',
      'Divide los gramos entre los litros y luego entre 10 para expresar gramos por 100 mL.',
      ideal + ' Puede superar 100 g por 100 mL.',
      ([a, b]) => ({ value: a / (10 * b) }),
    ),
  ],
  volumenvolumen: [
    proportion(
      'percent',
      [field('Volumen del componente', 'Vᵢ', 'volume', 20, 'nonnegative', 'mL'), volume],
      'Divide el volumen aportado por el componente entre el volumen final medido de solución. Multiplica por 100.',
    ),
  ],
  ppm: [
    proportion(
      'ppm',
      [
        field('Masa del componente', 'mᵢ', 'mass', 5, 'nonnegative', 'mg'),
        field('Masa de la mezcla', 'm', 'mass', 1, 'positive', 'kg'),
      ],
      'Usa la relación de masas y multiplica por un millón. Aquí ppm equivale a mg/kg. La conversión a mg/L requiere densidad.',
    ),
  ],
  dilucion: [
    tool(
      'Volumen final',
      [c1, v1, c2],
      'volume',
      'V₂ = @0 × @1 / @2',
      'Aplica C₁V₁ = C₂V₂ y despeja el volumen final.',
      dilutionLimit,
      ([a, b, c]) => {
        assertThat(c <= a, 'Una dilución no aumenta la concentración.')
        return {
          value: (a * b) / c,
          details: ['Cambio de volumen = ' + f(b * (a / c - 1) * 1000) + ' mL.'],
        }
      },
      'mL',
    ),
    tool(
      'Alícuota',
      [c1, c2, v2],
      'volume',
      'V₁ = @1 × @2 / @0',
      'Divide la cantidad requerida entre la concentración inicial.',
      dilutionLimit,
      ([a, c, v]) => {
        assertThat(c <= a, 'La concentración final supera la inicial.')
        return { value: (c * v) / a }
      },
      'mL',
    ),
    tool(
      'Concentración final',
      [c1, v1, v2],
      'concentration',
      'C₂ = @0 × @1 / @2',
      'Mantén constante la cantidad de soluto y divide entre el nuevo volumen.',
      dilutionLimit,
      ([a, b, v]) => {
        assertThat(v >= b, 'El volumen final debe ser al menos el inicial.')
        return { value: (a * b) / v }
      },
    ),
  ],
  ph: acidity(true),
  poh: acidity(false),
  ka: dissociation(true),
  kb: dissociation(false),
  tampon: [
    tool(
      'pH del tampón',
      [
        pKa,
        field('Base conjugada', '[A⁻]', 'concentration', 0.2),
        field('Ácido débil', '[HA]', 'concentration', 0.1),
      ],
      'ph',
      'pH = @0 + log₁₀(@1 / @2)',
      'Calcula la razón base/ácido. Suma su logaritmo decimal al pKₐ.',
      bufferLimit,
      ([p, b, a]) => ({
        value: p + Math.log10(b / a),
        details: [
          b / a < 0.1 || b / a > 10
            ? 'Fuera del intervalo amortiguador típico.'
            : 'El par está dentro del intervalo amortiguador típico.',
        ],
      }),
    ),
    tool(
      'Razón base/ácido',
      [pKa, field('pH objetivo', 'pH', 'ph', 5, 'any')],
      'ratio',
      '[A⁻] / [HA] = 10^(@1 − @0)',
      'Resta el pKₐ del pH y aplica la potencia de diez.',
      bufferLimit,
      ([p, h]) => {
        assertThat(Math.abs(h - p) <= 60, 'La relación queda fuera del intervalo numérico.')
        return { value: 10 ** (h - p) }
      },
    ),
  ],
} satisfies Record<string, Tool[]>
