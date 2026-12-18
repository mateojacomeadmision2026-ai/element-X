import { byZ, superscript, type Atom } from './elements'
// Cation ground states from the ionizationenergies table. Anions use a formal closed shell.
// A noble gas here supplies a configuration, never the identity of the nucleus.
const closedShell: Record<number, number[]> = {
  2: [1, 3],
  10: [7, 8, 9, 11, 12, 13],
  18: [15, 16, 17, 19, 20],
  36: [34, 35, 38],
  54: [53, 56],
}
export const ions: Record<number, Record<number, string>> = {
  25: { 2: '[Ar] 3d5' },
  26: { 2: '[Ar] 3d6', 3: '[Ar] 3d5' },
  27: { 2: '[Ar] 3d7' },
  28: { 2: '[Ar] 3d8' },
  29: { 1: '[Ar] 3d10', 2: '[Ar] 3d9' },
  30: { 2: '[Ar] 3d10' },
  47: { 1: '[Kr] 4d10' },
}
for (const [n, atoms] of Object.entries(closedShell)) {
  for (const z of atoms) ions[z] = { [z - Number(n)]: byZ(+n).config }
}
export function ion(e: Atom, charge: number) {
  if (!charge) return e
  const config = ions[e.z]?.[charge]
  if (!config) throw Error('Estado iónico sin configuración disponible.')
  return { ...e, config }
}
export function ionName(e: Atom, charge: number) {
  if (!charge) return e.symbol + ' · Neutro'
  return (
    e.symbol +
    (Math.abs(charge) === 1 ? '' : superscript(Math.abs(charge))) +
    (charge > 0 ? '⁺ · Catión' : '⁻ · Anión')
  )
}
