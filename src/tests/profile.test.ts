import { expect, it } from 'vitest'
import { defaults, validate } from '../storage/profile'
it('admite versión 1 e ignora campos extraños', () => {
  expect(validate({ ...defaults, external: true })).toEqual(defaults)
})
it.each([
  { version: 2 },
  { last: 119 },
  { recent: [1, 1] },
  { favorites: [0] },
  { history: [{}] },
  { theme: 'day' },
])('rechaza copias inválidas %j', (fields) => {
  expect(() => validate({ ...defaults, ...fields })).toThrow()
})
