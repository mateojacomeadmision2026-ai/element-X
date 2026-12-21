import { composition } from '../formula'
import { balance } from '../balance'
import { assertThat, field, literal, tool, type Tool } from './engine'
import { compact as f, numberIn, precise, type Dim } from './units'
const NA = '6,02214076 × 10²³'
const entities = 6.02214076e23
const molecule = literal('Fórmula química', 'X', 'H2O')
const mass = field('Masa', 'm', 'mass', 18.015, 'nonnegative')
const amount = field('Cantidad de sustancia', 'n', 'amount', 0.25, 'nonnegative')
const count = field('Entidades', 'N', 'count', '6,02214076e23', 'nonnegative')
const entityLimit =
  'Nₐ es exacta en el SI. Identifica la entidad que cuentas, por ejemplo moléculas, iones o átomos. El resultado representa una cantidad macroscópica.'
const weightLimit =
  'Usa una fórmula sin coeficiente global. Se usan masas estándar abreviadas y se desprecia la masa de electrones de los iones.'
function single(input: string) {
  assertThat(!/^\d/.test(input), 'Escribe una sola fórmula, sin coeficiente inicial.')
  return composition(input)
}
function empiricalFormula(text: string, percent: boolean) {
  const seen = new Set<string>()
  const items = text.split(';').map((pair) => {
    const parts = pair.trim().split(/\s+/)
    assertThat(
      parts.length === 2 && /^[A-Z][a-z]?$/.test(parts[0]),
      'Escribe símbolo y valor por elemento. Separa los pares con punto y coma.',
    )
    const [symbol, raw] = parts
    const m = numberIn(raw, symbol)
    assertThat(!seen.has(symbol) && m > 0, 'Usa cada elemento una sola vez y cantidades positivas.')
    seen.add(symbol)
    const w = composition(symbol).total
    return { symbol, w, m, n: m / w }
  })
  if (percent)
    assertThat(
      Math.abs(items.reduce((s, row) => s + row.m, 0) - 100) <= 0.101,
      'Los porcentajes deben sumar 100 ± 0,1.',
    )
  const min = Math.min(...items.map((r) => r.n))
  const r = items.map((row) => row.n / min)
  for (let k = 1; k <= 12; k++) {
    const counts = r.map((n) => Math.round(k * n))
    if (!r.every((v, i) => counts[i] <= 100 && Math.abs(v * k - counts[i]) <= 0.035)) continue
    return {
      value: items.map(({ symbol }, i) => symbol + (counts[i] === 1 ? '' : counts[i])).join(''),
      details: [
        ...items.map(
          ({ symbol, w, m, n }) => symbol + ' · ' + f(m) + ' / ' + f(w) + ' = ' + f(n) + ' mol',
        ),
        'Divide entre ' + f(min) + ' mol. Proporciones ' + r.map(f).join(' ∶ ') + '.',
        'Multiplica por ' + k + ' y redondea a ' + counts.join(' ∶ ') + '.',
      ],
    }
  }
  throw Error(
    'No hay una proporción sencilla dentro de la tolerancia. Revisa las masas o aporta más cifras.',
  )
}
const empirical = [true, false].map((percent) =>
  tool(
    percent ? 'Porcentajes' : 'Masas',
    [
      literal(
        percent ? 'Elementos y porcentajes' : 'Elementos y masas en g',
        'mᵢ',
        'C 40,00; H 6,71; O 53,29',
      ),
    ],
    'text',
    'nᵢ = mᵢ / Mᵢ    ·    rᵢ = nᵢ / nₘᵢₙ',
    percent
      ? 'Toma 100 g de muestra. Cada porcentaje da la masa en gramos.'
      : 'Convierte cada masa en gramos a moles.',
    'Separa los pares con punto y coma, como C 12; H 4. Se busca el primer multiplicador de 1 a 12 con desviación ≤ 0,035 por subíndice y un máximo de 100 átomos por elemento. El resultado es una aproximación entera.',
    (_, t) => empiricalFormula(t[0], percent),
  ),
)
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a
}
const molecular = tool(
  'Desde fórmula empírica',
  [literal('Fórmula empírica', 'E', 'CH2O'), field('Masa molar medida', 'M', 'molar', 180.16)],
  'text',
  'k = @1 / M(@0)',
  'Calcula la masa molar de la fórmula empírica y busca el entero más próximo a k.',
  'Para moléculas neutras. Se exige una proporción irreducible y un error absoluto en k ≤ 0,02. Los subíndices son enteros.',
  ([, m], [text]) => {
    const { total, rows, charge } = single(text)
    assertThat(
      !charge && rows.map((r) => r.count).reduce(gcd) === 1,
      'Introduce una fórmula empírica neutra con subíndices irreducibles.',
    )
    const k = Math.round(m / total)
    assertThat(
      k > 0 && Math.abs(k - m / total) <= 0.02 && rows.every((r) => k * r.count <= 1e9),
      'La masa no corresponde a un múltiplo entero compatible.',
    )
    return {
      value: rows.map((r) => r.symbol + (k * r.count === 1 ? '' : r.count * k)).join(''),
      details: [
        f(m) + ' / ' + f(total) + ' = ' + f(m / total) + ' ≈ ' + k + '.',
        'Multiplica todos los subíndices de ' + text + ' por ' + k + '.',
      ],
    }
  },
)
type Purpose = 'estequiometria' | 'limitante' | 'exceso'
const rxEquation = literal('Ecuación sin coeficientes', 'reacción', 'N2 + H2 → NH3')
function reaction(purpose: Purpose, dim: 'mass' | 'amount') {
  const first = purpose === 'estequiometria',
    masses = dim === 'mass'
  const fields = [
    rxEquation,
    first
      ? field('Cantidad del primer reactivo', masses ? 'm₁' : 'n₁', dim, masses ? '28,014' : '1')
      : literal(
          'Cantidades en orden, separadas por espacios',
          masses ? 'mᵢ' : 'nᵢ',
          masses ? '28,014 3,024' : '1 1,5',
        ),
  ]
  const unit = masses ? 'g' : 'mol'
  return tool(
    masses ? 'Masas en g' : 'Cantidades en mol',
    fields,
    'text',
    first
      ? 'ξ = @1 ' + (masses ? '/ (M₁ × ν₁)' : '/ ν₁')
      : purpose === 'limitante'
        ? 'ξ = mín(nᵢ / νᵢ)'
        : 'nᵢ restante = nᵢ − νᵢ × ξ',
    'Balancea la ecuación. Divide los moles disponibles por los coeficientes de los reactivos.',
    'Reacción completa sin pérdidas ni electrones libres. ' +
      (first
        ? 'El resto de reactivos está en exceso. Se calcula cada producto teórico.'
        : 'Introduce un valor positivo en ' +
          unit +
          ' por cada reactivo en el orden escrito. Los empates se evalúan antes de redondear.'),
    ([, v], [eq, source], digits) => {
      const { equation, left, right, coefficients } = balance(eq)
      const coeff = coefficients.map(Number)
      assertThat(
        coeff.every(Number.isSafeInteger) && ![...left, ...right].includes('e-'),
        'Usa especies químicas sin electrones libres y coeficientes dentro del intervalo exacto.',
      )
      const given = first ? [v] : source.split(/\s+/).map((x) => numberIn(x, 'Cantidad'))
      assertThat(
        first || left.length === given.length,
        'Se requiere un valor por cada reactivo. Orden esperado · ' + left.join(' · '),
      )
      assertThat(
        given.every((n) => n > 0),
        'Las cantidades deben ser positivas.',
      )
      const steps = [equation]
      const moles = given.map((n, i) => (masses ? n / single(left[i]).total : n))
      const capacities = moles.map((n, i) => {
        const xi = n / coeff[i]
        steps.push(
          left[i] +
            ' · ' +
            (masses ? f(given[i]) + ' g / ' + f(single(left[i]).total) + ' g/mol = ' : '') +
            f(n) +
            ' mol. Avance posible ' +
            f(n) +
            ' / ' +
            coeff[i] +
            ' = ' +
            f(xi) +
            ' mol.',
        )
        return xi
      })
      const extent = Math.min(...capacities)
      const limited = capacities.map((c) => Math.abs(c - extent) <= 1e-12 * extent)
      const limit = left.filter((_, i) => limited[i]).join(' + ')
      steps.push(
        'Avance ξ = ' +
          f(extent) +
          ' mol. ' +
          (first ? 'Se toma como referencia ' + left[0] + '.' : 'Se agota ' + limit + '.'),
      )
      function describe(species: string, n: number) {
        const factor = masses ? single(species).total : 1
        if (masses)
          steps.push(
            species + ' · ' + f(n) + ' mol × ' + f(factor) + ' g/mol = ' + f(n * factor) + ' g.',
          )
        return species + ' · ' + precise(n * factor, digits) + ' ' + unit
      }
      const products = right.map((s, j) => {
        const c = coeff[j + left.length]
        steps.push(s + ' · ' + c + ' × ' + f(extent) + ' = ' + f(c * extent) + ' mol.')
        return describe(s, c * extent)
      })
      const rest: string[] = []
      if (!first)
        left.forEach((s, i) => {
          const remaining = limited[i] ? 0 : moles[i] - coeff[i] * extent
          steps.push(
            s +
              ' · ' +
              f(moles[i]) +
              ' − ' +
              coeff[i] +
              ' × ' +
              f(extent) +
              ' = ' +
              f(remaining) +
              ' mol restantes.',
          )
          if (!limited[i]) rest.push(describe(s, remaining))
        })
      return {
        value: first
          ? products.join(' · ')
          : purpose === 'limitante'
            ? limit
            : rest.join(' · ') || 'Sin exceso',
        details: steps,
      }
    },
  )
}
const reactionModes = (purpose: Purpose) => [reaction(purpose, 'amount'), reaction(purpose, 'mass')]
function ratio(pure: boolean) {
  return (['mass', 'amount'] as Dim[]).map((dim) =>
    tool(
      dim === 'mass' ? 'Por masa' : 'Por moles',
      [
        field(pure ? 'Componente puro' : 'Rendimiento real', 'a', dim, 8, 'nonnegative'),
        field(pure ? 'Muestra total' : 'Rendimiento teórico', 'b', dim, 10),
      ],
      'percent',
      '% = 100 × @0 / @1',
      'Expresa ambas cantidades en la misma unidad y compara la parte con el total de referencia.',
      pure
        ? 'La cantidad pura no puede superar la muestra total.'
        : 'Compara el mismo producto en ambos casos. Un valor aparente superior al 100 % puede indicar impurezas o errores.',
      ([a, b]) => {
        if (pure) assertThat(a <= b, 'El componente supera la cantidad total.')
        return {
          value: (100 * a) / b,
          details: !pure && a > b ? ['Supera el 100 %. Comprueba pureza y medición.'] : [],
        }
      },
    ),
  )
}
export const material = {
  moles: [
    tool(
      'Masa a cantidad',
      [molecule, mass],
      'amount',
      'n = @1 / M(@0)',
      'Obtén la masa molar de la fórmula y divide la masa entre ese valor.',
      weightLimit,
      ([, m], [s]) => {
        const M = single(s).total
        return { value: m / M, details: [f(m) + ' g / ' + f(M) + ' g/mol = ' + f(m / M) + ' mol.'] }
      },
    ),
    tool(
      'Cantidad a masa',
      [molecule, amount],
      'mass',
      'm = @1 × M(@0)',
      'Multiplica por la masa molar.',
      weightLimit,
      ([, n], [s]) => {
        const M = single(s).total
        return { value: n * M, details: [f(n) + ' mol × ' + f(M) + ' g/mol = ' + f(n * M) + ' g.'] }
      },
    ),
  ],
  particulas: [
    tool(
      'Cantidad a entidades',
      [amount],
      'count',
      'N = @0 × ' + NA,
      'Multiplica la cantidad en mol por la constante de Avogadro.',
      entityLimit,
      ([n]) => ({ value: n * entities }),
    ),
  ],
  avogadro: [
    tool(
      'Entidades a cantidad',
      [count],
      'amount',
      'n = @0 / (' + NA + ')',
      'Un mol contiene exactamente ' + NA + ' entidades. Divide el recuento entre Nₐ.',
      entityLimit,
      ([n]) => ({ value: n / entities }),
    ),
  ],
  empirica: empirical,
  molecular: [molecular],
  estequiometria: reactionModes('estequiometria'),
  limitante: reactionModes('limitante'),
  exceso: reactionModes('exceso'),
  rendimiento: ratio(false),
  pureza: ratio(true),
} satisfies Record<string, Tool[]>
