import { assertThat, field, tool, type Tool } from './engine'
import { compact as f, converters, choices, type Dim } from './units'
import { R, F } from '../lab/physical'
const P = field('Presión absoluta', 'P', 'pressure', 101.325)
const V = field('Volumen', 'V', 'volume', 24.465)
const n = field('Cantidad de gas', 'n', 'amount', 1)
const T = field('Temperatura absoluta', 'T', 'temp', 298.15)
const ideal =
  'Gas ideal con presión absoluta y temperatura en kelvin. R = 8,314462618 L·kPa/(mol·K). Pierde precisión a alta presión o cerca de la condensación.'
const combined =
  'Misma muestra ideal sin fugas ni cambio de fase. Usa presiones absolutas y temperaturas en kelvin.'
const P1 = field('Presión inicial', 'P₁', 'pressure', 100),
  P2 = field('Presión final', 'P₂', 'pressure', 200)
const T1 = field('Temperatura inicial', 'T₁', 'temp', 300),
  T2 = field('Temperatura final', 'T₂', 'temp', 360)
const V1 = field('Volumen inicial', 'V₁', 'volume', 5),
  V2 = field('Volumen final', 'V₂', 'volume', 3)
const heat = field('Calor transferido', 'q', 'energy', 4184, 'any')
const mass = field('Masa', 'm', 'mass', 100)
const change = field('Cambio de temperatura', 'ΔT', 'delta', 10, 'any')
const enthalpy = field('Entalpía molar', 'ΔH', 'molHeat', -92.2, 'any')
const entropy = field('Entropía molar', 'ΔS', 'molEntropy', -198, 'any')
const energy = field('Energía libre estándar', 'ΔG°', 'molHeat', -5.708, 'any')
const K = field('Constante termodinámica', 'K', 'ratio', 10)
const equilibriumLimit =
  'Constante adimensional con actividades de equilibrio en los estados estándar indicados. ΔG° y T deben corresponder a la misma reacción.'
const p = field('Número de cationes', 'p', 'ratio', 1, 'integer'),
  q = field('Número de aniones', 'q', 'ratio', 2, 'integer')
const kspLimit =
  'Para AₚBq(s) ⇌ p A + q B. Disociación completa, sin ion común ni reacciones secundarias. Actividades aproximadas con c / (1 mol/L). Usa coeficientes estequiométricos, no cargas.'
const E = field('Potencial estándar de pila', 'E°', 'voltage', 1.0988, 'any')
const z = field('Electrones transferidos', 'z', 'ratio', 2, 'integer')
const nernstLimit =
  'Q es el cociente adimensional de actividades para la reacción global escrita. F = 96 485 C/mol. Potencial reversible sin pérdidas internas.'
const elapsed = field('Tiempo transcurrido', 't', 'time', 24, 'nonnegative', 'h')
const half = field('Periodo de semidesintegración', 't½', 'time', 8, 'positive', 'h')
function decay(d: 'mass' | 'activity' | 'count') {
  return tool(
    d === 'mass' ? 'Masa restante' : d === 'activity' ? 'Actividad' : 'Núcleos restantes',
    [field('Valor inicial', 'X₀', d, 800), elapsed, half],
    d,
    'X = @0 × 2^(−@1 / @2)',
    'Divide el tiempo transcurrido por la semivida. Multiplica el valor inicial por la fracción de núcleos que sobrevive.',
    'Un radionúclido sin producción ni aporte de descendientes. El resultado expresa el valor esperado del radionúclido original.',
    ([start, t, h]) => {
      const value = start * 2 ** (-t / h)
      assertThat(value >= 1e-300, 'El valor restante es demasiado pequeño para representarlo.')
      return { value, details: [f(t / h) + ' semividas. Fracción restante = ' + f(value / start) + '.'] }
    },
  )
}
function exponential(log: number) {
  assertThat(
    Math.abs(log) < 690,
    'El resultado exponencial queda fuera del intervalo numérico. Revisa las unidades.',
  )
  return { value: Math.exp(log), details: ['ln K = ' + f(log) + '.'] }
}
export const physics = {
  ideales: [
    tool(
      'Presión',
      [n, T, V],
      'pressure',
      'P = @0 × 8,314462618 × @1 / @2',
      'Despeja P en PV = nRT. Divide el producto nRT por V.',
      ideal,
      ([n, t, v]) => ({ value: (n * R * t) / v }),
    ),
    tool(
      'Volumen',
      [n, T, P],
      'volume',
      'V = @0 × 8,314462618 × @1 / @2',
      'Despeja V en PV = nRT. Divide el producto nRT por P.',
      ideal,
      ([n, t, p]) => ({ value: (n * R * t) / p }),
    ),
    tool(
      'Temperatura',
      [P, V, n],
      'temp',
      'T = @0 × @1 / (8,314462618 × @2)',
      'Despeja T en PV = nRT. Divide PV por la cantidad y la constante.',
      ideal,
      ([p, v, n]) => ({ value: (p * v) / (R * n) }),
    ),
    tool(
      'Cantidad',
      [P, V, T],
      'amount',
      'n = @0 × @1 / (8,314462618 × @2)',
      'Despeja n en PV = nRT. Divide PV por RT.',
      ideal,
      ([p, v, t]) => ({ value: (p * v) / (R * t) }),
    ),
  ],
  combinada: [
    tool(
      'Volumen final',
      [P1, V1, T1, P2, T2],
      'volume',
      'V₂ = @0 × @1 × @4 / (@2 × @3)',
      'Iguala P₁V₁/T₁ y P₂V₂/T₂. Despeja V₂.',
      combined,
      ([p, v, t, p2, t2]) => ({ value: (p * v * t2) / (t * p2) }),
    ),
    tool(
      'Presión final',
      [P1, V1, T1, V2, T2],
      'pressure',
      'P₂ = @0 × @1 × @4 / (@2 × @3)',
      'La razón PV/T es constante. Despeja P₂.',
      combined,
      ([p, v, t, v2, t2]) => ({ value: (p * v * t2) / (t * v2) }),
    ),
    tool(
      'Temperatura final',
      [P1, V1, T1, P2, V2],
      'temp',
      'T₂ = @2 × @3 × @4 / (@0 × @1)',
      'La razón PV/T es constante. Despeja T₂.',
      combined,
      ([p, v, t, p2, v2]) => ({ value: (t * p2 * v2) / (p * v) }),
    ),
  ],
  parciales: [
    tool(
      'Ley de Dalton',
      [
        P,
        field('Moles del componente', 'nᵢ', 'amount', 0.21, 'nonnegative'),
        field('Moles del resto', 'nᵣ', 'amount', 0.79, 'nonnegative'),
      ],
      'pressure',
      'Pᵢ = @0 × @1 / (@1 + @2)',
      'Calcula la fracción molar del componente y multiplícala por la presión total.',
      'Mezcla ideal en equilibrio térmico sin reacción. Agrupa los demás gases en el último campo.',
      ([p, a, b]) => {
        assertThat(a + b > 0, 'La mezcla requiere al menos un componente.')
        return {
          value: (p * a) / (a + b),
          details: [
            'xᵢ = ' + f(a / (a + b)) + '. Presión del resto = ' + f((p * b) / (a + b)) + ' kPa.',
          ],
        }
      },
    ),
  ],
  densidad: [
    tool(
      'Masa por volumen',
      [mass, field('Volumen', 'V', 'volume', 80, 'positive', 'mL')],
      'density',
      'ρ = @0 / @1',
      'Divide la masa en gramos por el volumen en litros.',
      'Usa masa y volumen de la misma muestra en las mismas condiciones.',
      ([m, v]) => ({ value: m / v }),
      'g/mL',
    ),
  ],
  calor: [
    tool(
      'Capacidad específica',
      [heat, mass, change],
      'specific',
      'c = @0 / (@1 × @2)',
      'Usa el cambio final menos inicial. Divide el calor por el producto de masa y cambio de temperatura.',
      'Sin cambio de fase ni pérdidas. El calor absorbido y la subida de temperatura tienen el mismo signo.',
      ([q, m, d]) => {
        assertThat(q * d > 0, 'El calor y ΔT deben ser distintos de cero y del mismo signo.')
        return { value: q / (m * d) }
      },
    ),
  ],
  entalpia: [
    tool(
      'Ley de Hess',
      [
        field('Suma ponderada de productos', 'ΣνΔfH°ₚ', 'molHeat', -965.1, 'any'),
        field('Suma ponderada de reactivos', 'ΣνΔfH°ᵣ', 'molHeat', -74.9, 'any'),
      ],
      'molHeat',
      'ΔᵣH° = @0 − @1',
      'Multiplica cada entalpía de formación por su coeficiente. Resta los totales por mol de reacción.',
      'Introduce las sumas por lado con sus signos y estados físicos, a la misma temperatura.',
      ([p, r]) => ({
        value: p - r,
        details: [
          p < r ? 'Proceso exotérmico.' : p > r ? 'Proceso endotérmico.' : 'Cambio de entalpía nulo.',
        ],
      }),
    ),
    tool(
      'A presión constante',
      [heat, field('Avance', 'ξ', 'amount', 0.5)],
      'molHeat',
      'ΔᵣH = @0 / (1000 × @1)',
      'Divide qₚ en J entre el avance en mol y convierte a kJ/mol.',
      'Presión constante y solo trabajo de expansión. Usa el signo del calor del sistema.',
      ([q, n]) => ({ value: q / (1000 * n) }),
    ),
  ],
  entropia: [
    tool(
      'Proceso isotérmico',
      [heat, T],
      'entropy',
      'ΔS = @0 / @1',
      'Divide el calor reversible en julios entre la temperatura absoluta.',
      'Solo para una ruta reversible a temperatura constante. El signo del calor es el del sistema.',
      ([q, t]) => ({ value: q / t }),
    ),
    tool(
      'Cambio de fase',
      [enthalpy, T],
      'molEntropy',
      'ΔS = 1000 × @0 / @1',
      'Convierte la entalpía de transición en J/mol y divide por la temperatura de transición.',
      'Fases en equilibrio a la presión y temperatura de transición.',
      ([h, t]) => ({ value: (1000 * h) / t }),
    ),
  ],
  gibbs: [
    tool(
      'Energía molar',
      [enthalpy, T, entropy],
      'molHeat',
      'ΔG = @0 − @1 × @2 / 1000',
      'Convierte TΔS a kJ/mol antes de restarlo de ΔH.',
      'Temperatura y presión constantes. El signo indica la dirección termodinámica en las condiciones elegidas y no determina la velocidad.',
      ([h, t, s]) => ({
        value: h - (t * s) / 1000,
        details: ['TΔS = ' + f((t * s) / 1000) + ' kJ/mol.'],
      }),
    ),
  ],
  equilibrio: [
    tool(
      'Desde ΔG°',
      [energy, T],
      'ratio',
      'K = exp(−1000 × @0 / (8,314462618 × @1))',
      'Usa ΔG° = −RT ln K. Convierte a J/mol y aplica la exponencial.',
      equilibriumLimit,
      ([g, t]) => exponential((-1000 * g) / (R * t)),
    ),
    tool(
      'Desde K',
      [K, T],
      'molHeat',
      'ΔG° = −8,314462618 × @1 × ln(@0) / 1000',
      'Toma el logaritmo natural y convierte a kJ/mol.',
      equilibriumLimit,
      ([k, t]) => ({ value: (-R * t * Math.log(k)) / 1000 }),
    ),
    tool(
      'Desde actividades',
      [
        field('Producto de actividades de productos', 'Π aₚ^ν', 'ratio', 0.25),
        field('Producto de actividades de reactivos', 'Π aᵣ^ν', 'ratio', 0.05),
      ],
      'ratio',
      'K = @0 / @1',
      'Eleva cada actividad al coeficiente balanceado antes de multiplicar por lado. Divide ambos productos.',
      equilibriumLimit + ' Omite sólidos y líquidos puros.',
      ([a, b]) => ({ value: a / b }),
    ),
  ],
  kps: [
    tool(
      'Producto de solubilidad',
      [field('Solubilidad molar', 's', 'concentration', '2e-4'), p, q],
      'ratio',
      'Kₚₛ = (@1 × @0)^@1 × (@2 × @0)^@2',
      'Sustituye las concentraciones de los iones por p·s y q·s y elévalas a sus coeficientes.',
      kspLimit,
      ([s, p, q]) => exponential(p * Math.log(p * s) + q * Math.log(q * s)),
    ),
    tool(
      'Solubilidad molar',
      [field('Producto de solubilidad', 'Kₚₛ', 'ratio', '3,2e-11'), p, q],
      'concentration',
      's = [@0 / (@1^@1 × @2^@2)]^(1 / (@1 + @2))',
      'Divide Kₚₛ por el factor estequiométrico y aplica la raíz de orden p + q.',
      kspLimit,
      ([k, p, q]) => ({ value: Math.exp((Math.log(k) - p * Math.log(p) - q * Math.log(q)) / (p + q)) }),
    ),
  ],
  nernst: [
    tool(
      'Potencial de pila',
      [E, T, z, field('Cociente de reacción', 'Q', 'ratio', 10)],
      'voltage',
      'E = @0 − 8,314462618 × @1 × ln(@3) / (@2 × 96485)',
      'Calcula RT/(zF) en voltios y multiplícalo por ln Q. Resta esa corrección al potencial estándar.',
      nernstLimit,
      ([e, t, z, q]) => ({
        value: e - (R * t * Math.log(q)) / (z * F),
        details: ['Corrección = ' + f((R * t * Math.log(q)) / (z * F)) + ' V.'],
      }),
    ),
  ],
  decaimiento: [decay('mass'), decay('activity'), decay('count')],
  unidades: (Object.keys(converters) as Dim[]).map((dim) =>
    tool(
      converters[dim]!,
      [field('Valor', 'x', dim, dim === 'temp' ? 298.15 : 1, 'any')],
      dim,
      'x₂ = (x₁ + b₁) × f₁ / f₂ − b₂',
      'Convierte a la unidad de referencia y aplica el factor inverso de destino. Cada f es un factor de escala. Los desplazamientos b valen cero salvo para °C y °F.',
      'Las temperaturas absolutas incluyen un desplazamiento. En intervalos solo cambia la escala. La caloría termoquímica equivale a 4,184 J. Se permiten diferencias con signo.',
      ([x]) => ({ value: x }),
      choices(dim)[1],
    ),
  ),
} satisfies Record<string, Tool[]>
