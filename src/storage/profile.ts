import { readCalculations, type SavedCalc } from '../chemistry/calculators/catalog'
import { readNotebook, type Entry } from '../chemistry/lab/conditions'
import { get, set } from 'idb-keyval'
import { useEffect, useState } from 'react'

export type Profile = {
  version: 3
  notebook: Entry[]
  theme: 'dark' | 'light'
  favorites: number[]
  recent: number[]
  history: string[]
  calculations: SavedCalc[]
  last: number
}
export const defaults: Profile = {
  version: 3,
  notebook: [],
  theme: 'dark',
  favorites: [],
  recent: [],
  history: [],
  calculations: [],
  last: 8,
}
const atom = (z: unknown) => typeof z === 'number' && Number.isInteger(z) && z > 0 && z <= 118
const list = (v: unknown) =>
  Array.isArray(v) && v.length <= 118 && v.every(atom) && new Set(v).size === v.length
export function validate(raw: unknown): Profile {
  const v = raw as
    | Profile
    | (Omit<Profile, 'version' | 'notebook'> & { version: 2; notebook: unknown })
    | (Omit<Profile, 'version' | 'notebook'> & { version: 1 })
  if (
    !v ||
    (v.version !== 1 && v.version !== 2 && v.version !== 3) ||
    !atom(v.last) ||
    !list(v.favorites) ||
    !list(v.recent) ||
    !['dark', 'light'].includes(v.theme) ||
    !Array.isArray(v.history) ||
    v.history.length > 30 ||
    !v.history.every((x) => typeof x === 'string' && x.length <= 256)
  )
    throw Error('Copia incompatible o datos inválidos.')
  return {
    version: 3,
    notebook: v.version === 1 ? [] : readNotebook(v.notebook, v.version === 2),
    last: v.last,
    favorites: v.favorites,
    recent: v.recent,
    theme: v.theme,
    history: v.history,
    calculations: readCalculations(v.calculations),
  }
}
const key = 'element-x/profile'
export function useProfile() {
  const [profile, update] = useState(defaults)
  const [ready, loaded] = useState(false)
  const [error, failed] = useState(false)
  useEffect(() => {
    let live = true
    Promise.resolve()
      .then(() => get(key))
      .then((p) => {
        if (live && p !== undefined) update(validate(p))
      })
      .catch(() => failed(true))
      .finally(() => {
        if (live) loaded(true)
      })
    return () => {
      live = false
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = profile.theme
    if (ready && !error) set(key, profile).catch(() => failed(true))
  }, [ready, error, profile])
  function patch(changes: Partial<Profile>) {
    update((p) => ({ ...p, ...changes }))
  }
  function favorite(z: number) {
    update((p) => ({
      ...p,
      favorites: p.favorites.includes(z) ? p.favorites.filter((n) => n !== z) : [z, ...p.favorites],
    }))
  }
  function visit(z: number) {
    update((p) => ({ ...p, last: z, recent: [z, ...p.recent.filter((n) => n !== z)] }))
  }
  return { profile, patch, favorite, visit, error, ready }
}
export type Store = ReturnType<typeof useProfile>
export function download(file: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = file
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
