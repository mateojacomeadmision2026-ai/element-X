import type { Quality } from '../atomic-viewer/scene'
import { useMemo, useState } from 'react'
import { BookOpen, Undo2, Redo2, FolderOpen, Save, Plus } from 'lucide-react'
import { library, inspect, empty, focusAtom, type Graph } from '../../chemistry/molecules/graph'
import { step, type Draft, type History } from '../../chemistry/molecules/edit'
import { IconButton, Select } from '../../components/UI'
import Stage from './Stage'
import Tools from './Tools'
import Analysis from './Analysis'
import Collection, { fromRecord, type Panel } from './Collection'
import './molecules.css'

export default function Builder({ initial }: { initial: number }) {
  const entry = library.find((e) => e.cid === initial) ?? library.find((e) => e.cid === 2519)!
  const [h, history] = useState<History>(() => ({ current: fromRecord(entry), past: [], future: [] }))
  const { graph, name, cid } = h.current
  const result = useMemo(() => inspect(graph), [graph])
  const [active, set] = useState(() => focusAtom(graph))
  const [panel, show] = useState<Panel | null>(null)
  const [revision, reset] = useState(0)
  const [quality, tune] = useState<Quality>('Automática')
  const [message, report] = useState('')
  const [error, warn] = useState('')
  function done(text = '') {
    show(null)
    report(text)
    warn('')
  }
  function select(i: number) {
    set(i)
    warn('')
    report('')
  }
  function toggle(p: Panel) {
    done()
    show(panel === p ? null : p)
  }
  function open(action: Draft | 'undo' | 'redo') {
    const next = step(h, action)
    history(next)
    done()
    select(focusAtom(next.current.graph))
    reset((n) => n + 1)
  }
  function edit(action: () => Graph, next = active) {
    try {
      const model = action()
      history(step(h, { name: cid ? 'Modelo editado' : name, graph: model }))
      done()
      select(next)
    } catch (e) {
      warn(e instanceof Error ? e.message : 'No se pudo modificar la estructura.')
      report('')
    }
  }
  return (
    <div className="builder">
      <div className="row mBar">
        <button
          className="control"
          aria-expanded={panel === 'library'}
          onClick={() => toggle('library')}
        >
          <BookOpen />
          Biblioteca <span>{library.length}</span>
        </button>
        <button className="control" onClick={() => open({ name: 'Nuevo modelo', graph: empty })}>
          <Plus />
          Nuevo
        </button>
        <div className="row mUndo">
          <IconButton label="Deshacer" disabled={!h.past.length} onClick={() => open('undo')}>
            <Undo2 />
          </IconButton>
          <IconButton label="Rehacer" disabled={!h.future.length} onClick={() => open('redo')}>
            <Redo2 />
          </IconButton>
        </div>
        <button className="control" aria-expanded={panel === 'files'} onClick={() => toggle('files')}>
          <FolderOpen />
          Archivo
        </button>
        <button
          className="primary"
          aria-expanded={panel === 'save'}
          disabled={!graph.atoms.length}
          onClick={() => toggle('save')}
        >
          <Save />
          Guardar
        </button>
      </div>
      {panel && <Collection key={panel} panel={panel} current={h.current} open={open} done={done} />}
      {message && (
        <div className="mNotice" role="status">
          {message}
        </div>
      )}
      <div className="mWorkspace">
        <Stage {...{ graph, name, active, select, revision, quality }} formula={result.display} />
        <div>
          {error && (
            <div className="mNotice" role="alert">
              {error}
            </div>
          )}
          <Tools key={revision + '-' + active} {...{ graph, active, select, edit }} />
        </div>
      </div>
      {!!graph.atoms.length && (
        <Analysis
          graph={graph}
          active={active}
          result={result}
          entry={library.find((e) => e.cid === cid)}
        />
      )}
      {cid && (
        <a className="mTutor" href={'#lewis/' + cid}>
          Estudiar Lewis y resonancia paso a paso →
        </a>
      )}
      <details className="mData">
        <summary>
          Rendimiento 3D <span>{quality}</span>
        </summary>
        <Select
          label="Calidad molecular"
          value={quality}
          onChange={(e) => tune(e.target.value as Quality)}
        >
          {['Automática', 'Ahorro', 'Equilibrada', 'Alta'].map((q) => (
            <option key={q}>{q}</option>
          ))}
        </Select>
        <p>
          Automática ajusta la resolución mientras giras y devuelve el detalle al soltar. Ahorro reduce
          el trabajo de la GPU. Equilibrada y Alta mantienen una resolución fija para cada tamaño de
          pantalla. Los controles y las vistas 2D conservan su nitidez.
        </p>
      </details>
      <details className="mData">
        <summary>Cómo construir una molécula</summary>
        <p>
          Pulsa Nuevo y añade C. Toca Completar H para formar metano. Para crear etanol, empieza con C, C
          y O con enlaces simples antes de completar los H. El editor admite 80 átomos de 13 elementos.
        </p>
        <p>
          Selecciona un átomo en la figura o en la lista. Elige el orden antes de añadir un vecino. Al
          añadir H se mantiene el centro seleccionado. Sin enlace crea un fragmento aparte. En Enlace,
          elige el segundo átomo para unirlos, cambiar el orden o separarlos.
        </p>
        <p>
          En 3D, arrastra para girar. Desplaza con dos dedos o el botón derecho del ratón. Amplía con un
          pellizco o la rueda. El control Mover átomo cambia la posición 3D en pasos de 0,15 Å. Los
          diagramas 2D muestran conectividad y conservan una distribución independiente.
        </p>
        <p>
          Geometría local aísla el átomo activo y sus vecinos directos. Esqueleto oculta los H unidos al
          carbono. En Relleno espacial, los radios de van der Waals son aproximados. En Biblioteca, el
          filtro VSEPR reúne diez ejemplos. Guarda una copia antes de cerrar para conservar tu trabajo.
        </p>
      </details>
    </div>
  )
}
