import { useEffect, useState, useRef, useMemo } from 'react'
import { ion, ions, ionName } from '../../chemistry/ions'
import { elements, shells, configuration, type Atom } from '../../chemistry/elements'
import { Select } from '../../components/UI'
import { AtomArt } from '../../components/AtomArt'
import type { createScene, View, Quality } from './scene'
type Props = { e: Atom; choose: (z: number) => void; open: (z: number) => void }
export default function Atlas(props: Props) {
  return <Viewer key={props.e.z} {...props} />
}
function Viewer({ e: neutral, choose, open }: Props) {
  const [charge, setCharge] = useState(0)
  const e = useMemo(() => ion(neutral, charge), [neutral, charge])
  const charges = Object.keys(ions[e.z] ?? {}).map(Number)
  const [a, setA] = useState(e.isotope.a)
  const [view, update] = useState<View>({
    quality: 'Automática',
    play: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    level: 0,
    nucleus: false,
    speed: 1,
    spread: false,
  })
  const [status, report] = useState<'2d' | '3d' | 'loading'>('loading')
  const [attempt, retry] = useState(0)
  const ref = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof createScene> | null>(null)
  const latest = useRef(view)
  useEffect(() => {
    latest.current = view
    scene.current?.update(view)
  }, [view])
  useEffect(() => {
    let live = true
    report('loading')
    const fallback = () => {
      if (live) {
        report('2d')
        scene.current?.dispose()
        scene.current = null
      }
    }
    import('./scene')
      .then((module) => {
        if (!live || !ref.current) return
        scene.current = module.createScene(ref.current, e, a, latest.current, fallback)
        report('3d')
      })
      .catch(fallback)
    return () => {
      live = false
      scene.current?.dispose()
      scene.current = null
    }
  }, [e, a, attempt])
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
        <Select label="Isótopo" value={a} onChange={(ev) => setA(+ev.target.value)}>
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
              setCharge(+ev.target.value)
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
          </div>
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
