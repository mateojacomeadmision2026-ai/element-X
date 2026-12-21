import type { Dim } from './units'
import { choices, compact, conversion, numberIn, precise, toBase, fromBase } from './units'
import type { SavedCalc, ScientificId } from './catalog'
export type Field = {
  label: string
  symbol: string
  dim: Dim
  example: string
  unit: string
  domain: 'positive' | 'nonnegative' | 'any' | 'integer'
}
export function field(
  label: string,
  symbol: string,
  dim: Dim,
  example: string | number,
  domain: Field['domain'] = 'positive',
  unit = choices(dim)[0],
): Field {
  return { label, symbol, dim, example: String(example).replace('.', ','), unit, domain }
}
export function literal(label: string, symbol: string, example: string): Field {
  return { ...field(label, symbol, 'text', ''), example }
}
type Outcome = { value: number | string; details?: string[] }
export type Tool = {
  name: string
  fields: Field[]
  output: Dim
  unit: string
  formula: string
  limit: string
  method: string
  solve: (numbers: number[], texts: string[], digits: number) => Outcome
}
export function tool(
  name: string,
  fields: Field[],
  output: Dim,
  formula: string,
  method: string,
  limit: string,
  solve: Tool['solve'],
  unit = choices(output)[0],
): Tool {
  return { name, fields, output, formula, method, limit, solve, unit }
}
export function initial(id: ScientificId, t: Tool, mode = 0, digits = 5): SavedCalc {
  return {
    id,
    mode,
    digits,
    units: t.fields.map((f) => f.unit),
    values: t.fields.map((f) => f.example),
    output: t.unit,
  }
}
export function assertThat(condition: boolean, reason: string) {
  if (!condition) throw Error(reason)
}
export function formula(t: Tool, inputs?: string[]) {
  return t.formula.replace(/@(\d)/g, (_, index) => (inputs ? inputs[+index] : t.fields[+index].symbol))
}
export function calculate(t: Tool, s: SavedCalc) {
  assertThat(
    s.units.length === t.fields.length &&
      s.values.length === t.fields.length &&
      choices(t.output).includes(s.output),
    'Los campos o las unidades han cambiado. Vuelve a cargar el ejemplo.',
  )
  assertThat(Number.isInteger(s.digits) && s.digits >= 2 && s.digits <= 9, 'Selecciona de 2 a 9 cifras.')
  const texts = s.values.map((v) => v.trim())
  const data: string[] = []
  const substitutions: string[] = []
  const numbers = t.fields.map(({ label, symbol, dim, domain }, i) => {
    const v = texts[i],
      unit = s.units[i]
    assertThat(!!v && v.length <= 256, 'Completa «' + label + '».')
    assertThat(choices(dim).includes(unit), 'Revisa la unidad de «' + label + '».')
    if (dim === 'text') {
      substitutions.push(v)
      return 0
    }
    const n = toBase(numberIn(v, label), dim, unit)
    if (domain === 'positive' || domain === 'integer')
      assertThat(n > 0, '«' + label + '» debe ser mayor que cero.')
    if (domain === 'integer')
      assertThat(
        Number.isSafeInteger(n) && n <= 100,
        '«' + label + '» debe ser un entero entre 1 y 100.',
      )
    if (domain === 'nonnegative') assertThat(n >= 0, '«' + label + '» no admite valores negativos.')
    const base = choices(dim)[0],
      normalized = compact(n)
    if (unit !== base) {
      const { offset, scale } = conversion(dim, unit)
      const term = offset ? '(' + v + ' + ' + compact(offset) + ')' : v
      data.push(
        symbol +
          ' = ' +
          v +
          ' ' +
          unit +
          ' = ' +
          term +
          ' × ' +
          compact(scale) +
          ' = ' +
          normalized +
          ' ' +
          base,
      )
    } else data.push(symbol + ' = ' + normalized + (base === '1' ? '' : ' ' + base))
    substitutions.push(n < 0 ? '(' + normalized + ')' : normalized)
    return n
  })
  const { value, details = [] } = t.solve(numbers, texts, s.digits)
  if (s.id === 'unidades') {
    const a = conversion(t.output, s.units[0]),
      b = conversion(t.output, s.output)
    const result = fromBase(numbers[0], t.output, s.output)
    const answer = precise(result, s.digits) + ' ' + s.output
    return {
      value: result,
      answer,
      steps: [
        t.method,
        data[0],
        '(' +
          texts[0] +
          ' + ' +
          compact(a.offset) +
          ') × ' +
          compact(a.scale) +
          ' / ' +
          compact(b.scale) +
          ' − ' +
          compact(b.offset) +
          ' = ' +
          answer,
      ],
    }
  }
  const steps = [
    ...(data.length ? [data.join(' · ')] : []),
    t.method,
    formula(t, substitutions),
    ...details,
  ]
  if (typeof value === 'string') return { value, answer: value, steps }
  const result = fromBase(value, t.output, s.output)
  const answer = precise(result, s.digits) + (s.output === '1' ? '' : ' ' + s.output)
  const base = choices(t.output)[0]
  if (base === s.output) {
    if (!details.length) steps[steps.length - 1] += ' = ' + answer
  } else {
    const { scale, offset } = conversion(t.output, s.output)
    steps.push(
      compact(value) +
        ' ' +
        base +
        ' → ' +
        s.output +
        ' · ' +
        compact(value) +
        ' / ' +
        compact(scale) +
        (offset ? ' − ' + compact(offset) : '') +
        ' = ' +
        answer,
    )
  }
  return { value: result, answer, steps }
}
