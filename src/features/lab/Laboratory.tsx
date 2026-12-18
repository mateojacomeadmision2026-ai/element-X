import { lazy, Suspense } from 'react'
import { FlaskConical, Boxes, Workflow } from 'lucide-react'
import type { Store } from '../../storage/profile'
import './lab.css'
const Lewis = lazy(() => import('./Lewis'))
const Lattices = lazy(() => import('./Lattices'))
const Experiments = lazy(() => import('./Experiments'))
const areas = [
  { id: 'laboratorio', title: 'Prácticas', Icon: FlaskConical },
  { id: 'lewis', title: 'Lewis y resonancia', Icon: Workflow },
  { id: 'redes', title: 'Redes iónicas', Icon: Boxes },
]
export default function Laboratory({ path, store }: { path: string; store: Store }) {
  const [section, initial, initialOption] = path.split('/')
  return (
    <div className="xLab">
      <div className="xAreas">
        {areas.map(({ id, title, Icon }) => (
          <a href={'#' + id} key={id} aria-current={id === section ? 'page' : undefined}>
            <Icon />
            {title}
          </a>
        ))}
      </div>
      <Suspense fallback={<p>Cargando…</p>}>
        {section === 'lewis' ? (
          <Lewis initial={initial} />
        ) : section === 'redes' ? (
          <Lattices initial={initial} />
        ) : (
          <Experiments store={store} initial={initial} initialOption={initialOption} />
        )}
      </Suspense>
    </div>
  )
}
