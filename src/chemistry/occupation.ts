import { shells, subshells, type Atom } from './elements'

export function valence(e: Atom) {
  if (e.block !== 's' && e.block !== 'p') return null
  return shells(e).at(-1)!
}
export type Subshell = ReturnType<typeof subshells>[number]
export function boxesFor(sub: Subshell) {
  return 2 * 'spdf'.indexOf(sub.orbital) + 1
}
export const marks = ['', '↑', '↓', '↑↓', '↑↑', '↓↓']
export function checkBoxes(sub: Subshell, boxes: number[]) {
  const size = boxesFor(sub)
  if (boxes.length !== size || boxes.some((i) => !Number.isInteger(i) || i < 0 || i >= marks.length))
    throw RangeError('Diagrama inválido')
  if (boxes.some((i) => i >= 4))
    return 'Pauli exige espines opuestos si dos electrones comparten un orbital.'
  const total = boxes.reduce((sum, i) => sum + marks[i].length, 0)
  if (total !== sub.count)
    return (
      'Has colocado ' +
      total +
      ' de ' +
      sub.count +
      ' e⁻. ' +
      (total > sub.count ? 'Retira los que sobran.' : 'Añade los que faltan.')
    )
  const singles = boxes.filter((i) => i === 1 || i === 2)
  if (singles.length !== Math.min(sub.count, 2 * size - sub.count))
    return 'Hund indica que debes ocupar primero todas las cajas vacías antes de formar parejas.'
  if (singles.includes(1) && singles.includes(2))
    return 'Hund requiere espines paralelos para los electrones sin pareja en este subnivel.'
  return (
    'Correcto. Electrones sin pareja en este subnivel · ' +
    singles.length +
    '. Cada par tiene espines opuestos. El orden de las cajas es convencional.'
  )
}
