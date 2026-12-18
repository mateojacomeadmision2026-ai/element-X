import type { Quality } from '../atomic-viewer/scene'
import { useEffect, useRef, useState } from 'react'
import { Plus, Minus, Scan, Box, Expand, Shrink } from 'lucide-react'
import { IconButton, Select } from '../../components/UI'
import { palette, geometry } from '../../chemistry/molecules/graph'
import { Diagram, type Style2D, type Selection } from './Diagram'
import type { Viewer, Style3D } from './viewer'
const modes = {
  ball: 'Bolas y varillas',
  space: 'Relleno espacial',
  frame: 'Esqueleto',
  local: 'Geometría local',
  developed: 'Desarrollada',
  condensed: 'Semidesarrollada',
  lewis: 'Lewis',
}
type Mode = Style2D | Style3D
const spatial = (mode: Mode): mode is Style3D =>
  mode === 'ball' || mode === 'space' || mode === 'frame' || mode === 'local'
export default function Stage({
  graph,
  active,
  select,
  name,
  formula,
  revision,
  quality,
}: Selection & { quality: Quality; name: string; formula: string; revision: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef<Viewer | null>(null)
  const listener = useRef(select)
  const last = useRef(-1)
  const [style, change] = useState<Mode>('ball')
  const [magnify, zoom] = useState(1)
  const [epoch, center] = useState(0)
  const [large, expand] = useState(false)
  const [status, set] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [retry, attempt] = useState(0)
  useEffect(() => {
    listener.current = select
  }, [select])
  useEffect(() => {
    let live = true
    function fallback() {
      if (live) {
        view.current?.dispose()
        view.current = null
        set('failed')
        change('developed')
      }
    }
    import('./viewer')
      .then(({ createViewer }) => {
        if (!live) return
        view.current = createViewer(canvas.current!, (i) => listener.current(i), fallback)
        set('ready')
      })
      .catch(fallback)
    return () => {
      live = false
      view.current?.dispose()
      view.current = null
    }
  }, [retry])
  useEffect(() => {
    if (status === 'ready' && view.current && spatial(style)) {
      view.current.quality(quality)
      view.current.update(graph, style, active, last.current !== revision)
      last.current = revision
    }
  }, [status, style, graph, active, revision, quality])
  const adjust = (by: number) =>
    spatial(style) ? view.current?.zoom(by) : zoom((n) => Math.min(7, Math.max(0.45, n * by)))
  function reset() {
    zoom(1)
    center((n) => n + 1)
    view.current?.reset()
  }
  const hasAtoms = !!graph.atoms.length
  const shape = hasAtoms && style === 'local' ? geometry(graph, active) : null
  return (
    <section data-status={status} className={'mStage' + (large ? ' enlarged' : '')}>
      <div className="mStageHead">
        <div>
          <strong>{name}</strong>
          <b>{formula}</b>
        </div>
        <Select
          label="Representación molecular"
          icon={<Box />}
          value={style}
          onChange={(e) => {
            change(e.target.value as Mode)
            zoom(1)
          }}
        >
          {(Object.keys(modes) as Mode[]).map((key) => (
            <option key={key} value={key} disabled={spatial(key) && status === 'failed'}>
              {modes[key]}
            </option>
          ))}
        </Select>
      </div>
      <canvas key={retry} ref={canvas} aria-label="Modelo molecular 3D" hidden={!spatial(style)} />
      {!spatial(style) && hasAtoms && (
        <Diagram
          key={revision + '-' + epoch + '-' + style}
          {...{ graph, active, select, style }}
          zoom={magnify}
        />
      )}
      {!hasAtoms ? (
        <p className="mPrompt">Elige un elemento para colocar el primer átomo.</p>
      ) : (
        status === 'loading' && spatial(style) && <p className="mPrompt">Preparando modelo…</p>
      )}
      {status === 'failed' && (
        <button
          className="mRetry"
          onClick={() => {
            set('loading')
            change('ball')
            attempt((n) => n + 1)
          }}
        >
          Vista 2D · Reintentar WebGL
        </button>
      )}
      <div className="mTools">
        <IconButton label="Acercar modelo" onClick={() => adjust(1.24)}>
          <Plus />
        </IconButton>
        <IconButton label="Alejar modelo" onClick={() => adjust(1 / 1.24)}>
          <Minus />
        </IconButton>
        <IconButton label="Centrar modelo" onClick={reset}>
          <Scan />
        </IconButton>
        <IconButton label={large ? 'Reducir visor' : 'Ampliar visor'} onClick={() => expand(!large)}>
          {large ? <Shrink /> : <Expand />}
        </IconButton>
      </div>
      <div className="mBottom">
        {style === 'local' && hasAtoms ? (
          <div className="mLocal">
            {shape ? shape.name + ' · ' + shape.notation : 'Centro y vecinos'}
          </div>
        ) : (
          <div className="mLegend">
            {[...new Set(graph.atoms.map((a) => a.s))].sort().map((s) => (
              <span key={s}>
                <i style={{ background: palette[s].color }} />
                {s}
              </span>
            ))}
          </div>
        )}
        <small>
          {style === 'local'
            ? 'Selecciona un vecino para cambiar de centro'
            : spatial(style)
              ? 'Arrastra para girar · Dos dedos para mover y ampliar'
              : style === 'lewis'
                ? 'Puntos dorados · Electrones no enlazantes'
                : style === 'condensed'
                  ? 'H agrupados · Arrastra para mover'
                  : 'Arrastra para mover'}
        </small>
      </div>
    </section>
  )
}
