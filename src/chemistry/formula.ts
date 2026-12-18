import { bySymbol } from './elements'

type Counts = Map<string, number>
function add(to: Counts, from: Counts, factor: number) {
  for (const [symbol, count] of from) {
    const total = (to.get(symbol) ?? 0) + count * factor
    if (!Number.isSafeInteger(total) || total > 1e9) throw Error('Demasiados átomos en la fórmula.')
    to.set(symbol, total)
  }
}
export function parseFormula(input: string) {
  if (input.length > 256) throw Error('Usa como máximo 256 caracteres.')
  let s = input
    .trim()
    .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 8320))
    .replace(/−/g, '-')
  let charge = 0
  s = s.replace(/(?:\^([1-9]\d{0,2}))?([+-])$/, (_, n, sign) => {
    charge = (Number(n) || 1) * (sign === '+' ? 1 : -1)
    return ''
  })
  const counts: Counts = new Map()
  let i = 0
  function integer() {
    const token = s.slice(i).match(/^\d+/)?.[0]
    if (!token) return 1
    if (token.startsWith('0') || token.length > 9)
      throw Error('Usa enteros positivos sin ceros iniciales.')
    i += token.length
    return +token
  }
  function group(depth: number): Counts {
    if (depth > 16) throw Error('Hay demasiados niveles de agrupación.')
    const result: Counts = new Map()
    while (i < s.length && !')].·'.includes(s[i])) {
      if (s[i] === '(' || s[i] === '[') {
        const close = s[i++] === '(' ? ')' : ']'
        const nested = group(depth + 1)
        if (s[i++] !== close) throw Error('Falta el cierre ' + close)
        add(result, nested, integer())
      } else {
        const symbol = s.slice(i).match(/^[A-Z][a-z]?/)?.[0]
        if (!symbol || !bySymbol.has(symbol))
          throw Error('Símbolo inválido en la posición ' + (i + 1) + '. Revisa las mayúsculas.')
        i += symbol.length
        add(result, new Map([[symbol, 1]]), integer())
      }
    }
    if (!result.size) throw Error('Falta un elemento en la fórmula.')
    return result
  }
  let factor = 1
  do {
    const first = i === 0
    const leading = integer()
    if (first) factor = leading
    add(counts, group(0), leading)
    if (i === s.length) break
    if (!'·.'.includes(s[i++])) throw Error('Hay un cierre sin apertura.')
  } while (true)
  return { counts, charge: charge * factor }
}
export function composition(input: string) {
  const { counts, charge } = parseFormula(input)
  const rows = Array.from(counts, ([symbol, count]) => {
    const e = bySymbol.get(symbol)!
    if (e.mass === null)
      throw Error(e.name + ' no tiene peso atómico estándar. Hace falta una masa isotópica.')
    return { symbol, count, mass: e.mass, subtotal: count * e.mass }
  })
  const total = rows.reduce((sum, r) => sum + r.subtotal, 0)
  return { rows: rows.map((r) => ({ ...r, percent: (100 * r.subtotal) / total })), total, charge }
}
