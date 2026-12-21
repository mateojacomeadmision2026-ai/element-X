import { parseFormula } from './formula'

function gcd(a: bigint, b: bigint): bigint {
  while (b !== 0n) [a, b] = [b, a % b]
  return a < 0n ? -a : a
}
function primitive(row: bigint[]) {
  const divisor = row.reduce(gcd, 0n) || 1n
  return row.map((v) => v / divisor)
}

// Eliminación de Gauss-Jordan entera. El sistema homogéneo debe tener una sola variable libre.
function solve(matrix: bigint[][]) {
  const rows = matrix.map((row) => row.slice())
  const width = rows[0].length
  const pivots: number[] = []
  for (let col = 0; col < width; col++) {
    const r = pivots.length
    const chosen = rows.findIndex((row, i) => i >= r && row[col] !== 0n)
    if (chosen === -1) continue
    ;[rows[r], rows[chosen]] = [rows[chosen], rows[r]]
    const pivot = rows[r]
    for (let j = 0; j < rows.length; j++) {
      const other = rows[j]
      if (j === r || !other[col]) continue
      rows[j] = primitive(other.map((v, k) => v * pivot[col] - other[col] * pivot[k]))
    }
    pivots.push(col)
  }
  if (pivots.length === width)
    throw Error('Es imposible conservar los átomos y la carga con estas especies.')
  if (pivots.length < width - 1)
    throw Error('Hay varias soluciones independientes. Revisa si sobran especies.')
  const free = rows[0].findIndex((_, i) => !pivots.includes(i))
  const x = Array<bigint>(width).fill(0n)
  x[free] = pivots.reduce((multiple, c, i) => (multiple * rows[i][c]) / gcd(multiple, rows[i][c]), 1n)
  if (x[free] < 0n) x[free] = -x[free]
  pivots.forEach((c, i) => {
    x[c] = (-x[free] * rows[i][free]) / rows[i][c]
  })
  if (x.some((v) => v <= 0n))
    throw Error('No se obtiene una solución con todas las cantidades positivas.')
  return primitive(x)
}
export function balance(input: string) {
  if (input.length > 256) throw Error('La ecuación supera el límite de 256 caracteres.')
  const parts = input.split(/->|→|=/)
  if (parts.length !== 2 || parts.some((p) => !p.trim()))
    throw Error('Separa reactivos y productos con →, -> o =.')
  const [left, right] = parts.map((p) =>
    p
      .trim()
      .split(/\s*\+\s*(?=[A-Z([]|e-)/)
      .map((s) => s.trim()),
  )
  const species = left.concat(right)
  if (species.length > 16) throw Error('Admite como máximo 16 especies.')
  if (species.some((s) => /^\d/.test(s))) throw Error('Escribe las fórmulas sin coeficientes iniciales.')
  const parsed = species.map((s) =>
    s === 'e-' ? { counts: new Map<string, number>(), charge: -1 } : parseFormula(s),
  )
  const keys = Array.from(new Set(parsed.flatMap((p) => Array.from(p.counts.keys()))))
  if (!keys.length) throw Error('Incluye al menos un átomo.')
  if (parsed.some((p) => p.charge)) keys.push('Carga')
  const matrix = keys.map((k) =>
    parsed.map(
      ({ counts, charge }, j) =>
        BigInt(k === 'Carga' ? charge : (counts.get(k) ?? 0)) * (j < left.length ? 1n : -1n),
    ),
  )
  const x = solve(matrix)
  const check = matrix.map((row, i) => {
    const terms = row.map((v, j) => v * x[j])
    const total = terms.slice(0, left.length).reduce((s, v) => s + v, 0n)
    const products = -terms.slice(left.length).reduce((s, v) => s + v, 0n)
    if (total !== products) throw Error('La comprobación de conservación ha fallado.')
    return { key: keys[i], left: String(total), right: String(products) }
  })
  const terms = species.map((s, j) => (x[j] === 1n ? '' : String(x[j])) + s)
  const equation = terms.slice(0, left.length).join(' + ') + ' → ' + terms.slice(left.length).join(' + ')
  return { equation, left, right, coefficients: x.map(String), check }
}
