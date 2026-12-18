import { useEffect, useState } from 'react'
import { createStore, del, entries, set } from 'idb-keyval'
import { Copy, Trash2, FileDown, FileUp, Save } from 'lucide-react'
import {
  library,
  graphOf,
  formula,
  chemicalText,
  geometry,
  focusAtom,
  type Entry,
} from '../../chemistry/molecules/graph'
import { normalize } from '../../chemistry/elements'
import { decode, sdf, type Draft } from '../../chemistry/molecules/edit'
import { Select, IconButton } from '../../components/UI'
import { download } from '../../storage/profile'
export type Panel = 'library' | 'files' | 'save'
export const fromRecord = (e: Entry): Draft => ({ cid: e.cid, name: e.name, graph: graphOf(e) })
const families = Array.from(new Set(library.map((e) => e.family)))
const aliases: Record<number, string> = {
  64689: 'glucosa',
  79025: 'glucosa',
  439709: 'fructosa',
  702: 'alcohol C2H5OH',
  2244: 'ácido acetilsalicílico',
  176: 'CH3COOH',
  54670067: 'ácido ascórbico',
}
const demos = [280, 962, 6356, 222, 297, 24295, 17358, 123324, 24555, 24637]
const references = library.map((e) => {
  const graph = graphOf(e)
  const geometryName = demos.includes(e.cid) ? geometry(graph, focusAtom(graph))?.name : ''
  return {
    e,
    label:
      chemicalText(formula(graph)) +
      (e.formula.endsWith('+') ? '⁺' : e.formula.endsWith('-') ? '⁻' : ''),
    geometryName,
    search: normalize(
      [e.name, aliases[e.cid], e.formula, formula(graph), e.cid, e.key, geometryName].join(' '),
    ),
  }
})
type Saved = { id: string; draft: Draft }
let store: ReturnType<typeof createStore>
function local() {
  return (store ??= createStore('element-x-molecules', 'structures'))
}
const storageError = 'El almacenamiento local no está disponible. Puedes exportar tu modelo en JSON.'
export default function Collection({
  panel,
  current,
  open,
  done,
}: {
  panel: Panel
  current: Draft
  open: (draft: Draft) => void
  done: (message: string) => void
}) {
  const [query, search] = useState('')
  const [family, filter] = useState('')
  const [name, rename] = useState(current.name)
  const [saved, change] = useState<Saved[]>([])
  const [error, warn] = useState('')
  const [busy, pending] = useState(false)
  const hasSites = current.graph.atoms.length > 0
  useEffect(() => {
    if (panel === 'files') return
    async function load() {
      try {
        const all = await entries<string, Draft>(local())
        change(all.reverse().map(([id, d]) => ({ id, draft: decode(d) })))
      } catch {
        warn(storageError)
      }
    }
    void load()
  }, [panel])
  async function save(draft: Draft, duplicate = false) {
    pending(true)
    try {
      const id = Date.now() + '-' + Math.random().toString(36).slice(2)
      const copy = decode(draft)
      await set(id, copy, local())
      if (duplicate) change((s) => [{ id, draft: copy }, ...s])
      else done('Guardado en Biblioteca · Mis modelos.')
    } catch {
      warn(storageError)
    } finally {
      pending(false)
    }
  }
  async function remove(item: Saved) {
    if (!confirm('¿Eliminar «' + item.draft.name + '» de este dispositivo?')) return
    try {
      await del(item.id, local())
      change((s) => s.filter((k) => k.id !== item.id))
    } catch {
      warn(storageError)
    }
  }
  const term = normalize(query.replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 8320)))
  const matches = references.filter(
    ({ e, search, geometryName }) =>
      (!family || e.family === family || (family === 'VSEPR' && geometryName)) && search.includes(term),
  )
  const user = saved.filter(
    ({ draft: d }) =>
      (!family || family === 'mine') && normalize(d.name + ' ' + formula(d.graph)).includes(term),
  )
  return (
    <section className="mCollection">
      {panel === 'library' ? (
        <>
          <div className="row">
            <input
              type="search"
              aria-label="Buscar molécula"
              placeholder="Nombre, fórmula o CID"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <Select label="Colección" value={family} onChange={(e) => filter(e.target.value)}>
              <option value="">Toda la biblioteca</option>
              <option value="mine">Mis modelos · {saved.length}</option>
              <option value="VSEPR">VSEPR · 10 formas</option>
              {families.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </Select>
          </div>
          <div className="mGrid">
            {user.map((item) => (
              <div key={item.id} className="mSaved">
                <button onClick={() => open(item.draft)}>
                  <b>{item.draft.name}</b>
                  <small>Mi modelo · {chemicalText(formula(item.draft.graph))}</small>
                </button>
                <IconButton
                  disabled={busy}
                  label={'Duplicar ' + item.draft.name}
                  onClick={() =>
                    save({ ...item.draft, name: 'Copia de ' + item.draft.name.slice(0, 70) }, true)
                  }
                >
                  <Copy />
                </IconButton>
                <IconButton label={'Eliminar ' + item.draft.name} onClick={() => remove(item)}>
                  <Trash2 />
                </IconButton>
              </div>
            ))}
            {matches.map(({ e, geometryName, label }) => (
              <button key={e.cid} onClick={() => open(fromRecord(e))}>
                <b>{e.name}</b>
                <small>
                  {label} · {geometryName || e.family}
                </small>
              </button>
            ))}
            {matches.length + user.length === 0 && (
              <p>
                {family === 'mine' && !saved.length
                  ? 'Guarda tu primer modelo para encontrarlo aquí.'
                  : 'No se encontró ninguna estructura.'}
              </p>
            )}
          </div>
        </>
      ) : panel === 'save' ? (
        <>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault()
              void save({ ...current, name: name.trim() })
            }}
          >
            <input
              type="text"
              aria-label="Nombre del modelo"
              placeholder="Nombre del modelo"
              maxLength={80}
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <button className="primary" disabled={busy || !name.trim() || !hasSites}>
              <Save />
              Guardar copia
            </button>
          </form>
          <small>
            La copia se guarda solo en este navegador. Cada guardado crea un modelo personal
            independiente.
          </small>
        </>
      ) : (
        <>
          <div className="row chips">
            <button
              className="control"
              disabled={!hasSites}
              onClick={() => download('element-x.sdf', sdf(current), 'chemical/x-mdl-sdfile')}
            >
              <FileDown />
              Exportar SDF
            </button>
            <button
              className="control"
              disabled={!hasSites}
              onClick={() =>
                download('element-x-modelo.json', JSON.stringify(decode(current)), 'application/json')
              }
            >
              <FileDown />
              Exportar JSON
            </button>
            <label className="control upload">
              <FileUp />
              Importar JSON
              <input
                type="file"
                aria-label="Importar modelo"
                accept="application/json,.json"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (!file) return
                  try {
                    if (file.size > 100000) throw Error()
                    open(decode(JSON.parse(await file.text())))
                  } catch {
                    warn('Archivo de modelo inválido. Se conserva la estructura actual.')
                  }
                }}
              />
            </label>
          </div>
          <small>
            SDF V2000 para programas de química. Usa el JSON de ELEMENT X para seguir editando aquí.
          </small>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
