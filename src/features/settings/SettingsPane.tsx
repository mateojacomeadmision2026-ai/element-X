import { useState } from 'react'
import { version } from '../../../package.json'
import { download, validate, defaults, type Store } from '../../storage/profile'
export default function SettingsPane({
  store,
  cached,
  guide,
}: {
  store: Store
  cached: boolean
  guide: () => void
}) {
  const [notice, notify] = useState('')
  const { profile, patch } = store
  return (
    <>
      <h3>Apariencia</h3>
      <div className="row">
        {(['dark', 'light'] as const).map((v) => (
          <button
            key={v}
            className="control"
            aria-pressed={v === profile.theme}
            onClick={() => patch({ theme: v })}
          >
            {v === 'dark' ? 'Oscuro' : 'Claro'}
          </button>
        ))}
      </div>
      <h3>Datos en este dispositivo</h3>
      <p>
        {profile.favorites.length} {profile.favorites.length === 1 ? 'favorito' : 'favoritos'} ·{' '}
        {profile.recent.length} elementos consultados · {profile.history.length} fórmulas guardadas ·{' '}
        {profile.calculations.length} cálculos científicos · {profile.notebook.length}{' '}
        {profile.notebook.length === 1 ? 'lectura' : 'lecturas'} de laboratorio
      </p>
      <p>
        Estos controles gestionan el perfil. Las moléculas se guardan aparte. Puedes exportarlas en
        Moléculas → Archivo y eliminarlas desde Biblioteca.
      </p>
      <div className="row chips">
        <button
          className="primary"
          onClick={() =>
            download('element-x.json', JSON.stringify(profile, null, 2), 'application/json')
          }
        >
          Exportar JSON
        </button>
        <label className="control upload">
          Importar JSON
          <input
            type="file"
            accept="application/json,.json"
            onChange={async (ev) => {
              const file = ev.target.files?.[0]
              ev.target.value = ''
              if (!file) return
              try {
                if (file.size > 200000) throw Error()
                const copy = validate(JSON.parse(await file.text()))
                if (confirm('¿Reemplazar el perfil y el cuaderno por los de esta copia?')) {
                  patch(copy)
                  notify('Copia importada.')
                }
              } catch {
                notify('Archivo inválido o incompatible. Se conservaron tus datos.')
              }
            }}
          />
        </label>
        <button
          className="subtle"
          onClick={() => {
            if (
              confirm(
                '¿Restablecer preferencias, favoritos, historiales y cuaderno en este dispositivo?',
              )
            ) {
              patch(defaults)
              notify('Datos restablecidos.')
            }
          }}
        >
          Restablecer
        </button>
      </div>
      <p role="status">{notice}</p>
      <h3>Acceso sin conexión</h3>
      <p>ELEMENT X · Versión {version}</p>
      <p>
        {cached
          ? 'La aplicación y la base química se guardaron en este navegador.'
          : 'Todavía no se ha confirmado la descarga en este navegador.'}{' '}
        El navegador puede liberar espacio y eliminar datos. Conserva una copia de tu progreso.
      </p>
      <button className="link" onClick={guide}>
        Consultar guía y fuentes →
      </button>
    </>
  )
}
