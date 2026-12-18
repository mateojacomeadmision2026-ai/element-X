import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { IconButton } from '../../components/UI'
import { label, type Orbital } from '../../chemistry/quantum/hydrogen'
import type { Model, Request } from '../../workers/orbitals'
import type { Display, createViewer } from './viewer'

export type Sample = { o: Orbital; model: Model }
export function useModel(o: Orbital) {
  const [sample, set] = useState<Sample>()
  const [error, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    fail(false)
    const failed = () => fail(true)
    try {
      const worker = new Worker(new URL('../../workers/orbitals.ts', import.meta.url), {
        type: 'module',
      })
      worker.onerror = failed
      worker.onmessage = ({ data }: MessageEvent<Model>) => {
        set({ o, model: data })
        worker.terminate()
      }
      worker.postMessage({ orbital: o, count: 24000, resolution: 56 } satisfies Request)
      return () => worker.terminate()
    } catch {
      failed()
    }
  }, [o, attempt])
  return { sample: sample?.o === o ? sample : undefined, error, restart: () => retry((x) => x + 1) }
}

// Proyección ortográfica fija de los mismos puntos cuando WebGL no está disponible.
function Projection({ model: m, display: d }: { model: Model; display: Display }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    ctx.clearRect(0, 0, 600, 600)
    ctx.globalCompositeOperation = 'lighter'
    const plane = 'XYZ'.indexOf(d.cut)
    for (let i = 0; i < m.sign.length * d.density; i++) {
      const j = 3 * i
      if (plane >= 0 && m.points[j + plane] > 0) continue
      const x = m.points[j],
        y = m.points[j + 1],
        z = m.points[j + 2]
      ctx.fillStyle = d.phase && m.sign[i] < 0 ? '#a680ff70' : '#3cdfff70'
      ctx.fillRect(
        300 + ((x * 0.88 + y * 0.475) * 290) / m.extent,
        300 - ((z * 0.53 + y * 0.745 - x * 0.402) * 290) / m.extent,
        2,
        2,
      )
    }
  }, [m, d])
  return <canvas aria-label="Proyección 2D de la nube" width="600" height="600" ref={ref} />
}
type Props = {
  sample?: Sample
  reference?: Sample
  display: Display
  error: boolean
  restart: () => void
}
export default function Stage({ sample, reference, display, error, restart }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<ReturnType<typeof createViewer> | null>(null)
  const [state, report] = useState<'loading' | 'ready' | 'lost' | 'fallback'>('loading')
  useEffect(() => {
    let active = true
    import('./viewer')
      .then(({ createViewer }) => {
        if (!active || !ref.current) return
        viewer.current = createViewer(
          ref.current,
          () => report('lost'),
          () => report('ready'),
        )
        report('ready')
      })
      .catch(() => {
        if (active) report('fallback')
      })
    return () => {
      active = false
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [])
  const fallback = state === 'fallback'
  useEffect(() => {
    if (state !== 'lost') return
    const id = window.setTimeout(() => {
      viewer.current?.dispose()
      viewer.current = null
      report('fallback')
    }, 5000)
    return () => window.clearTimeout(id)
  }, [state])
  useEffect(() => {
    if (!sample || state !== 'ready') return
    try {
      viewer.current?.update(reference ? [reference.model, sample.model] : [sample.model], display)
    } catch {
      viewer.current?.dispose()
      viewer.current = null
      report('fallback')
    }
  }, [sample, reference, display, state])
  const busy = !sample || state === 'loading'
  const rows = reference ? [reference, sample] : [sample]
  return (
    <div className={'qView' + (reference ? ' split' : '')} data-status={busy ? 'loading' : state}>
      {fallback ? (
        <div className="qProjection">
          {rows.map((row, i) => row && <Projection key={i} model={row.model} display={display} />)}
        </div>
      ) : (
        <canvas
          ref={ref}
          aria-label={
            'Orbital tridimensional ' + rows.map((row) => (row ? label(row.o) : '')).join(' y ')
          }
          onDoubleClick={() => viewer.current?.camera('reset')}
        />
      )}
      {error || busy || state === 'lost' ? (
        <div className="qBusy" role="status">
          {error ? (
            <>
              Error de cálculo{' '}
              <button className="primary" onClick={restart}>
                Reintentar
              </button>
            </>
          ) : state === 'lost' ? (
            'Esperando a que se restablezca WebGL…'
          ) : (
            'Calculando orbital…'
          )}
        </div>
      ) : (
        <>
          <div className="qNames">
            {rows.map((row, i) => (
              <strong key={i}>{row && label(row.o)}</strong>
            ))}
          </div>
          <div className="qLegend">
            <span /> {display.phase ? 'ψ positiva' : 'Densidad'}{' '}
            {display.phase && (
              <>
                <span /> ψ negativa
              </>
            )}
          </div>
          {fallback ? (
            <small className="qFallback">Proyección 2D · WebGL no disponible</small>
          ) : (
            <div className="qCam">
              {['XY', 'XZ', 'YZ'].map((k) => (
                <button key={k} aria-label={'Vista ' + k} onClick={() => viewer.current?.camera(k)}>
                  {k}
                </button>
              ))}
              <IconButton label="Acercar orbital" onClick={() => viewer.current?.camera('+')}>
                <Plus />
              </IconButton>
              <IconButton label="Alejar orbital" onClick={() => viewer.current?.camera('-')}>
                <Minus />
              </IconButton>
              <IconButton label="Restablecer cámara" onClick={() => viewer.current?.camera('reset')}>
                <RotateCcw />
              </IconButton>
            </div>
          )}
        </>
      )}
    </div>
  )
}
