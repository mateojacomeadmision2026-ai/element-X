export const titles = {
  titulacion: 'Titulación ácido-base',
  sales: 'Disolución y saturación',
  dilucion: 'Dilución',
  gases: 'Gases ideales',
}
export type Experiment = keyof typeof titles
export type Salt = 'NaCl' | 'KCl'
export type Conditions = { x: number; y: number; z: number; salt: Salt }
export type Range = { label: string; unit: string; min: number; max: number; step: number }
const control = (label: string, unit: string, min: number, max: number, step: number): Range => ({
  label,
  unit,
  min,
  max,
  step,
})
export const controls: Record<Experiment, [Range, Range, Range]> = {
  titulacion: [
    control('NaOH añadido', 'mL', 0, 60, 0.01),
    control('Volumen inicial de HCl', 'mL', 10, 30, 1),
    control('Concentración de HCl', 'mol/L', 0.05, 0.15, 0.01),
  ],
  sales: [
    control('Masa de sal', 'g', 0, 100, 0.1),
    control('Volumen de agua', 'mL', 50, 200, 5),
    control('Temperatura', '°C', 0, 80, 1),
  ],
  dilucion: [
    control('Agua añadida', 'mL', 0, 200, 1),
    control('Alícuota inicial', 'mL', 10, 50, 1),
    control('Concentración inicial', 'mol/L', 0.05, 1, 0.05),
  ],
  gases: [
    control('Volumen', 'L', 1, 10, 0.1),
    control('Temperatura', 'K', 200, 500, 1),
    control('Cantidad de gas', 'mol', 0.05, 0.5, 0.01),
  ],
}
export type Entry = { kind: Experiment; p: Conditions }
export const notebookLimit = 50
export function readNotebook(raw: unknown): Entry[] {
  if (!Array.isArray(raw) || raw.length > notebookLimit) throw Error('Cuaderno incompatible.')
  return raw.map((row) => {
    if (!row || typeof row !== 'object') throw Error('Lectura inválida.')
    const { kind, p } = row as Entry
    if (
      typeof kind !== 'string' ||
      !Object.hasOwn(controls, kind) ||
      !p ||
      !['NaCl', 'KCl'].includes(p.salt)
    )
      throw Error('Práctica desconocida.')
    const { x, y, z, salt } = p
    controls[kind].forEach(({ min, max, step }, i) => {
      const v = [x, y, z][i]
      const ticks = (v - min) / step
      if (!Number.isFinite(v) || v < min || v > max || Math.abs(ticks - Math.round(ticks)) > 1e-7)
        throw Error('Lectura fuera de escala.')
    })
    return { kind, p: { x, y, z, salt } }
  })
}
