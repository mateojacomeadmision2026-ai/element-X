import { useEffect, useState, useRef, useMemo } from 'react'
import { ion, ions, ionName } from '../../chemistry/ions'
import { elements, shells, subshells, configuration, type Atom } from '../../chemistry/elements'
import { Select } from '../../components/UI'
import { AtomArt } from '../../components/AtomArt'
import type { createScene, View, Quality, Stats } from './scene'
type Props = {
  orbitals: (n: number, index: number) => void
  e: Atom
  choose: (z: number) => void
  open: (z: number) => void
}
export default function Atlas({ e: neutral, choose, open, orbitals }: Props) {
  const [state, select] = useState({ z: neutral.z, charge: 0, a: neutral.isotope.a })
  const { charge, a } = state.z === neutral.z ? state : { charge: 0, a: neutral.isotope.a }
  const e = useMemo(() => ion(neutral, charge), [neutral, charge])
  const charges = Object.keys(ions[e.z] ?? {}).map(Number)
  const [metrics, show] = useState(false)
  const [stats, measure] = useState<Stats>()
  const [view, update] = useState<View>({
    quality: 'Automática',
    play: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    level: 0,
    nucleus: false,
    speed: 1,
    spread: false,
    cut: false,
    labels: false,
    translucent: false,
  })
  if (state.z !== neutral.z) {
    select({ z: neutral.z, a, charge })
    update({ ...view, level: 0 })
  }
  const [status, report] = useState<'2d' | '3d' | 'loading' | 'lost'>('loading')
  const [attempt, retry] = useState(0)
  const ref = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof createScene> | null>(null)
  const latest = useRef({ e, a, view })
  useEffect(() => {
    const prev = latest.current
    latest.current = { e, a, view }
    if (prev.e !== e || prev.a !== a) scene.current?.setAtom(e, a, view)
    else scene.current?.update(view)
  }, [e, a, view])
  useEffect(() => {
    let live = true
    import('./scene')
      .then((module) => {
        if (!live || !ref.current) return
        const { e, a, view } = latest.current
        scene.current = module.createScene(
          ref.current,
          view,
          (lost) => report(lost ? 'lost' : '3d'),
          measure,
        )
        scene.current.setAtom(e, a, view)
        report('3d')
      })
      .catch(() => {
        if (!live) return
        scene.current?.dispose()
        scene.current = null
        report('2d')
      })
    return () => {
      live = false
      scene.current?.dispose()
      scene.current = null
    }
  }, [attempt])
  useEffect(() => {
    if (status !== 'lost') return
    const id = window.setTimeout(() => {
      scene.current?.dispose()
      scene.current = null
      report('2d')
    }, 5000)
    return () => window.clearTimeout(id)
  }, [status])
  const sub = subshells(e).at(-1)!
  const levels = shells(e)
  return (
    <>
      <div className="row chips">
        <Select label="Átomo" value={e.z} onChange={(ev) => choose(+ev.target.value)}>
          {elements.map((item) => (
            <option key={item.z} value={item.z}>
              {item.z} · {item.name}
            </option>
          ))}
        </Select>
        <Select label="Isótopo" value={a} onChange={(ev) => select({ ...state, a: +ev.target.value })}>
          {e.isotopes.map((iso) => (
            <option key={iso.a} value={iso.a}>
              {e.symbol}-{iso.a}
            </option>
          ))}
        </Select>
        {charges.length > 0 && (
          <Select
            label="Especie"
            value={charge}
            onChange={(ev) => {
              select({ ...state, charge: +ev.target.value })
              update({ ...view, level: 0 })
            }}
          >
            {[0, ...charges].map((q) => (
              <option key={q} value={q}>
                {ionName(e, q)}
              </option>
            ))}
          </Select>
        )}
        <button className="link" onClick={() => open(e.z)}>
          Ver ficha →
        </button>
        <button className="link" onClick={() => orbitals(sub.level, 'spdf'.indexOf(sub.orbital) ** 2)}>
          Orbital {sub.level}
          {sub.orbital} en H →
        </button>
      </div>
      <div className="stage">
        {status !== '2d' && (
          <canvas
            ref={ref}
            key={attempt}
            aria-label={'Modelo de Bohr de ' + e.name + '-' + a}
            onDoubleClick={() => scene.current?.camera('Frente')}
          />
        )}
        {status === 'lost' && (
          <span>
            Contexto gráfico interrumpido.{' '}
            <button
              className="link"
              onClick={() => {
                report('loading')
                retry((v) => v + 1)
              }}
            >
              Reintentar
            </button>
          </span>
        )}
        {status === '3d' && metrics && stats && (
          <output className="metrics">
            {stats.fps !== null
              ? stats.fps.toFixed(1) + ' FPS'
              : view.nucleus || !view.play
                ? 'En reposo'
                : 'Midiendo…'}{' '}
            · {stats.calls} {stats.calls === 1 ? 'llamada' : 'llamadas'} · {stats.triangles} triángulos ·{' '}
            {stats.width} × {stats.height} px
          </output>
        )}
        {status === 'loading' && <span>Cargando modelo…</span>}
        {status === '2d' && (
          <>
            <AtomArt e={{ ...e, isotope: e.isotopes.find((i) => i.a === a)! }} />
            <span>
              Vista 2D · WebGL no disponible{' '}
              <button
                className="link"
                onClick={() => {
                  report('loading')
                  retry((v) => v + 1)
                }}
              >
                Reintentar
              </button>
            </span>
          </>
        )}
      </div>
      <div className="row stats">
        <b>{e.z} protones</b>
        <b>{a - e.z} neutrones</b>
        <b>{e.z - charge} e⁻</b>
      </div>
      {status === '3d' && (
        <>
          <div className="row chips">
            <button
              className="control"
              aria-pressed={view.nucleus}
              onClick={() => update({ ...view, nucleus: !view.nucleus })}
            >
              Solo núcleo
            </button>
            <button
              className="control"
              aria-pressed={view.spread}
              onClick={() => update({ ...view, spread: !view.spread })}
            >
              Separar nucleones
            </button>
            {view.nucleus && (
              <>
                <button
                  className="control"
                  aria-pressed={view.cut}
                  onClick={() => update({ ...view, cut: !view.cut })}
                >
                  Corte central
                </button>
                <button
                  className="control"
                  aria-pressed={view.translucent}
                  onClick={() => update({ ...view, translucent: !view.translucent })}
                >
                  Transparencia
                </button>
                {a <= 20 && (
                  <button
                    className="control"
                    aria-pressed={view.labels}
                    onClick={() => update({ ...view, labels: !view.labels })}
                  >
                    Etiquetas + y 0
                  </button>
                )}
              </>
            )}
            {!view.nucleus && (
              <>
                <button className="control" onClick={() => update({ ...view, play: !view.play })}>
                  {view.play ? 'Pausar' : 'Reproducir'}
                </button>
                <Select
                  label="Velocidad"
                  value={view.speed}
                  onChange={(ev) => update({ ...view, speed: +ev.target.value })}
                >
                  {[0.25, 0.5, 1, 2].map((n) => (
                    <option key={n} value={n}>
                      {n}×
                    </option>
                  ))}
                </Select>
                <Select
                  label="Capa"
                  value={view.level}
                  onChange={(ev) => update({ ...view, level: +ev.target.value })}
                >
                  <option value="0">Todas las capas</option>
                  {levels.map((n, i) => (
                    <option key={i} value={i + 1}>
                      Nivel {i + 1} · {n} e⁻
                    </option>
                  ))}
                </Select>
              </>
            )}
          </div>
          <div className="row chips camera">
            <Select
              label="Calidad gráfica"
              value={view.quality}
              onChange={(ev) => update({ ...view, quality: ev.target.value as Quality })}
            >
              {['Automática', 'Ahorro', 'Equilibrada', 'Alta'].map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </Select>
            {(['Frente', 'Arriba', 'Acercar', 'Alejar'] as const).map((cmd) => (
              <button className="subtle" key={cmd} onClick={() => scene.current?.camera(cmd)}>
                {cmd}
              </button>
            ))}
            <button className="control" aria-pressed={metrics} onClick={() => show(!metrics)}>
              Rendimiento
            </button>
          </div>
          {view.nucleus && (
            <small>
              El corte conserva z ≤ 0. Los recuentos corresponden al núcleo entero.{' '}
              {a <= 20 ? 'Las etiquetas indican la carga de protones (+) y neutrones (0).' : ''}
            </small>
          )}
        </>
      )}
      <p>
        {ionName(e, charge)} · {configuration(e, true)}.{' '}
        {charge < 0
          ? 'Configuración formal de un ion en compuestos, sin presuponer estabilidad aislada. '
          : ''}
        Electrones por nivel · {levels.join(' · ')}.{' '}
        {status === '3d' && 'Arrastra para girar y junta dos dedos para alejar.'} El modelo de Bohr es
        esquemático. Las trayectorias, velocidades, tamaños y la geometría nuclear son ilustrativos.
      </p>
    </>
  )
}
