import Crystal from './Crystal'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, CloudDownload, ImageOff, Network } from 'lucide-react'
import manifest from '../../data/gallery.json'
import models from '../../data/molecules.json'
import { elements, type Atom } from '../../chemistry/elements'
import { IconButton, Select } from '../../components/UI'

type Photo = { file: string; caption: string; kind: string; bytes: number }
const collection: Record<string, { page: string; items: Photo[] }> = manifest
const all = Object.values(collection).flatMap((g) => g.items)
const path = (p: Photo) => './gallery/' + p.file + '.jpg'
function Pack() {
  const [status, report] = useState('')
  const [running, set] = useState(false)
  async function download() {
    if (!navigator.serviceWorker?.controller || !window.caches) {
      report('Abre la versión instalada o vuelve a cargar la app con conexión.')
      return
    }
    set(true)
    try {
      const { scope } = await navigator.serviceWorker.ready
      const key = (await caches.keys()).find((k) => k.startsWith('element-x:' + scope + ':'))
      if (!key) throw Error()
      const cache = await caches.open(key)
      let count = 0
      for (const p of all) {
        const response = await fetch(path(p))
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw Error()
        await response.blob()
        if (!(await cache.match(path(p), { ignoreVary: true }))) throw Error()
        report(++count + ' de ' + all.length)
      }
      report('Galería disponible sin conexión en esta versión.')
    } catch {
      report('Descarga incompleta. Comprueba la conexión y el espacio disponible. Puedes reanudarla.')
    } finally {
      set(false)
    }
  }
  return (
    <details className="scientific">
      <summary>Fotos sin conexión</summary>
      <p>
        Cada foto que abras se guarda en la caché local cuando hay espacio. También puedes descargar las{' '}
        {all.length} fotos. Una actualización de la app puede renovar la caché.
      </p>
      <button className="control" disabled={running} onClick={download}>
        <CloudDownload />
        Guardar galería · {(all.reduce((n, p) => n + p.bytes, 0) / 1e6).toFixed(1).replace('.', ',')} MB
      </button>
      <p role="status">{status}</p>
    </details>
  )
}
function PhotoView({ photo: p }: { photo: Photo }) {
  const [error, fail] = useState(false)
  return error ? (
    <div className="noPhoto">
      <ImageOff />
      No se pudo cargar la foto.
      <button className="link" onClick={() => fail(false)}>
        Reintentar
      </button>
    </div>
  ) : (
    <img className="photo" src={path(p)} alt={p.caption} onError={() => fail(true)} />
  )
}
export default function Gallery({ element }: { element: Atom }) {
  const [e, select] = useState(element)
  const [index, set] = useState(0)
  const group = collection[e.symbol]
  const nearby = models.filter((m) => m.atoms.some((a) => a[0] === e.symbol))
  const [expanded, expand] = useState(false)
  useEffect(() => expand(false), [e])
  return (
    <section className="gallery">
      <div className="row">
        <Select
          label="Galería del elemento"
          value={e.z}
          onChange={(event) => {
            set(0)
            select(elements[+event.target.value - 1])
          }}
        >
          {elements
            .filter((row) => collection[row.symbol] || row.z === element.z)
            .map((row) => (
              <option key={row.z} value={row.z}>
                {row.symbol} · {row.name}
              </option>
            ))}
        </Select>
        <small>
          {all.length} fotos · {Object.keys(collection).length} elementos
        </small>
      </div>
      {element.z !== e.z && (
        <p>
          Estás viendo otra colección.{' '}
          <button
            className="link"
            onClick={() => {
              set(0)
              select(element)
            }}
          >
            Volver a {element.name}
          </button>
        </p>
      )}
      {group ? (
        <figure>
          <div className="photoArea">
            <PhotoView key={group.items[index].file} photo={group.items[index]} />
            {group.items.length > 1 && (
              <>
                <IconButton
                  label="Foto anterior"
                  onClick={() => set((index + group.items.length - 1) % group.items.length)}
                >
                  <ChevronLeft />
                </IconButton>
                <IconButton label="Foto siguiente" onClick={() => set((index + 1) % group.items.length)}>
                  <ChevronRight />
                </IconButton>
              </>
            )}
          </div>
          <figcaption aria-live="polite">
            <small>
              {group.items[index].kind} · {index + 1} de {group.items.length}
            </small>
            <b>{group.items[index].caption}</b>
            <a href={'https://images-of-elements.com/' + group.page} target="_blank" rel="noreferrer">
              Images of Chemical Elements · Jumk.de ↗
            </a>{' '}
            ·{' '}
            <a
              href="https://creativecommons.org/licenses/by/3.0/deed.es"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 3.0
            </a>
          </figcaption>
        </figure>
      ) : (
        <p>
          No hay una fotografía con procedencia y licencia verificadas para {e.name.toLowerCase()} en
          esta edición. Puedes elegir otra colección.
        </p>
      )}
      <Crystal element={e} />
      {!!nearby.length && (
        <>
          <h3>Modelos con {e.name.toLowerCase()}</h3>
          <div className="row chips">
            {nearby.slice(0, expanded ? nearby.length : 4).map((m) => (
              <a key={m.cid} href={'#moleculas/' + m.cid}>
                <Network />
                {m.name}
              </a>
            ))}
          </div>
          {nearby.length > 4 && (
            <button className="link" onClick={() => expand(!expanded)}>
              {expanded ? 'Mostrar menos' : 'Ver los ' + nearby.length + ' modelos'}
            </button>
          )}
        </>
      )}
      <Pack />
    </section>
  )
}
