import { appearance } from '../data/appearance'
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { bySymbol, elements } from '../chemistry/elements'
import { provenance } from '../chemistry/properties'
import gallery from '../data/gallery.json'
describe('Propiedades de materiales', () => {
  it('conserva los huecos, unidades y fases', () => {
    const cu = bySymbol.get('Cu')!
    expect(cu.conductivity).toBe(59.6)
    expect(provenance(cu, 'conductivity', cu.conductivity).conditions).toContain('16,78 nΩ·m')
    expect(cu.crystal?.cell).toEqual([361.49, 361.49, 361.49])
    expect(bySymbol.get('C')?.crystal?.phase).toBe('Grafito')
    expect(bySymbol.get('Fe')?.magnetic).toBe('Ferromagnético')
    expect(bySymbol.get('Hg')?.mohs).toBeNull()
    expect(bySymbol.get('Og')?.conductivity).toBeNull()
    expect(elements.filter((e) => e.conductivity !== null)).toHaveLength(28)
    expect(elements.filter((e) => e.mohs !== null)).toHaveLength(56)
    expect(elements.filter((e) => e.magnetic !== null)).toHaveLength(83)
    expect(elements.filter((e) => e.crystal !== null)).toHaveLength(63)
    for (const e of elements) {
      if (e.rho !== null) expect(e.conductivity).toBe(+(1000 / e.rho).toPrecision(3))
      if (e.crystal) expect(e.crystal.cell.every((n) => Number.isFinite(n) && n > 0)).toBe(true)
    }
  })
})
it('cada foto tiene crédito por elemento, archivo original y huella SHA-256', () => {
  const credits = readFileSync('public/gallery-credits.txt', 'utf8')
  expect(credits).toContain('https://creativecommons.org/licenses/by/3.0/')
  const files = new Set<string>()
  expect(Object.keys(gallery)).toHaveLength(82)
  for (const [symbol, group] of Object.entries(gallery)) {
    expect(bySymbol.has(symbol)).toBe(true)
    for (const p of group.items) {
      const file = p.file + '.jpg'
      files.add(file)
      const bytes = readFileSync('public/gallery/' + file)
      expect(bytes.length).toBe(p.bytes)
      expect(bytes.readUInt16BE(0)).toBe(0xffd8)
      const sha = createHash('sha256').update(bytes).digest('hex')
      expect(
        credits.includes(
          symbol +
            ' | https://images-of-elements.com/' +
            group.page +
            ' | https://images-of-elements.com/s/' +
            file +
            ' | ' +
            sha,
        ),
        file,
      ).toBe(true)
    }
  }
  expect(files.size).toBe(115)
  expect(readdirSync('public/gallery').sort()).toEqual([...files].sort())
})

it('restringe descripciones de aspecto a casos documentados', () => {
  for (const symbol of Object.keys(appearance)) expect(bySymbol.has(symbol)).toBe(true)
  expect(appearance.Og).toBeUndefined()
  expect(appearance.At).toBeUndefined()
  expect(appearance.Cu).toContain('rojizo')
})
