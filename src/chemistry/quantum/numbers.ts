export function validQuantum(n: number, l: number, m: number, spin: number) {
  return (
    [n, l, m].every(Number.isInteger) &&
    n > 0 &&
    l >= 0 &&
    l < n &&
    Math.abs(m) <= l &&
    Math.abs(spin) === 0.5
  )
}
