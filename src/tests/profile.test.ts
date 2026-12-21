import { expect, it } from 'vitest'
import { defaults, validate } from '../storage/profile'
it('admite versión 3 e ignora campos extraños', () => {
  expect(validate({ ...defaults, external: true })).toEqual(defaults)
})
it.each([
  { version: 4 },
  { notebook: null },
  { notebook: [null] },
  { notebook: [{ kind: 'constructor', p: {} }] },
  { last: 119 },
  { recent: [1, 1] },
  { favorites: [0] },
  { history: [{}] },
  { theme: 'day' },
])('rechaza copias inválidas %j', (fields) => {
  expect(() => validate({ ...defaults, ...fields })).toThrow()
})

it('migra perfiles v1 sin perder favoritos, consultas o cálculos', () => {
  const original = {
    version: 1,
    theme: 'light',
    recent: [8, 9],
    last: 8,
    favorites: [26],
    history: ['H2O'],
  }
  expect(validate(original)).toEqual({ ...original, version: 3, notebook: [], calculations: [] })
})
it('acepta solo condiciones válidas y rederiva las lecturas del cuaderno', () => {
  const p = { x: 25, y: 25, z: 0.1, variant: '' },
    kind = 'titulacion'
  const read = (v: object) =>
    validate({ ...defaults, notebook: [{ p: { ...p, ...v }, kind, value: 42 }] })
  expect(read({}).notebook).toEqual([{ kind, p }])
  for (const v of [{ x: 61 }, { x: 0.001 }, { y: NaN }, { z: -1 }, { variant: 'KOH' }, { x: '20' }])
    expect(() => read(v)).toThrow()
  expect(() => validate({ ...defaults, notebook: Array(51).fill({ kind, p }) })).toThrow()
})
