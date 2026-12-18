import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, RotateCcw, RotateCw, Scan } from 'lucide-react'
import { cellFacts, minerals, shell, types } from '../../chemistry/lab/lattice'
import { num, superscript } from '../../chemistry/elements'
import { Select, IconButton } from '../../components/UI'
import { crystalView, type CrystalOptions } from './crystalView'

const label = (s: string, q: number) =>
  s + (Math.abs(q) > 1 ? superscript(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻')
export default function Lattices({ initial }: { initial?: string }) {
  const [m, choose] = useState(minerals.find((e) => e.id === initial) ?? minerals[0])
  const [quality, tune] = useState<CrystalOptions['quality']>('Automática')
  const [focus, view] = useState<CrystalOptions['focus']>('all')
  const [size, repeat] = useState(1),
    [labels, show] = useState(true)
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<ReturnType<typeof crystalView> | null>(null)
  useEffect(() => {
    const instance = crystalView(canvas.current!)
    renderer.current = instance
    return () => {
      instance.dispose()
      renderer.current = null
    }
  }, [])
  useEffect(
    () => renderer.current?.update({ mineral: m, size, focus, labels, quality }),
    [m, size, focus, labels, quality],
  )
  const [family, group, intro] = types[m.family]
  const facts = cellFacts(m)
  const plus = label(m.positive, m.cation),
    minus = label(m.negative, m.anion)
  const local = focus !== 'all',
    s = shell(m, focus !== 'minus')
  const formula = m.id.replace('2', '₂')
  return (
    <>
      <div className="row xControls">
        <Select
          label="Cristal"
          value={m.id}
          onChange={(e) => choose(minerals.find((v) => v.id === e.target.value)!)}
        >
          {minerals.map((e) => (
            <option key={e.id} value={e.id}>
              {e.id.replace('2', '₂')} · {e.name}
            </option>
          ))}
        </Select>
        <div className="xToggle">
          {(['all', 'plus', 'minus'] as const).map((k, i) => (
            <button key={k} aria-pressed={focus === k} onClick={() => view(k)}>
              {['Red completa', 'Entorno de ' + plus, 'Entorno de ' + minus][i]}
            </button>
          ))}
        </div>
      </div>
      <div className="xSplit">
        <section className="xScene xCrystal">
          <div className="xSceneTop">
            <div>
              <strong>{formula}</strong>
              <small>{local ? 'Primera esfera de coordinación' : family + ' · ' + group}</small>
            </div>
            <div className="xIcons">
              <IconButton label="Alejar red" onClick={() => renderer.current?.zoom(0.8)}>
                <Minus />
              </IconButton>
              <IconButton label="Centrar red" onClick={() => renderer.current?.reset()}>
                <Scan />
              </IconButton>
              <IconButton label="Acercar red" onClick={() => renderer.current?.zoom(1.25)}>
                <Plus />
              </IconButton>
            </div>
          </div>
          <canvas
            ref={canvas}
            tabIndex={0}
            aria-label={'Red tridimensional de ' + m.name + '. Usa las flechas para girar.'}
            onKeyDown={(e) => {
              if (e.key.startsWith('Arrow')) {
                e.preventDefault()
                renderer.current?.rotate(
                  e.key === 'ArrowLeft' ? 0.15 : e.key === 'ArrowRight' ? -0.15 : 0,
                  e.key === 'ArrowUp' ? 0.15 : e.key === 'ArrowDown' ? -0.15 : 0,
                )
              }
            }}
          />
          <div className="xLegend">
            <span>
              <i />
              {plus}
            </span>
            <span>
              <i />
              {minus}
            </span>
            <small>Arrastra para girar</small>
            <div className="xIcons">
              <IconButton label="Girar a la izquierda" onClick={() => renderer.current?.rotate(0.25, 0)}>
                <RotateCcw />
              </IconButton>
              <IconButton label="Girar a la derecha" onClick={() => renderer.current?.rotate(-0.25, 0)}>
                <RotateCw />
              </IconButton>
            </div>
          </div>
        </section>
        <section className="xPanel">
          <small>{m.name}</small>
          <h3>{local ? s.shape + ' · ' + s.count + ' vecinos' : family}</h3>
          {local ? (
            <p>
              El ion {focus === 'plus' ? plus : minus} tiene {s.count} vecinos{' '}
              {focus === 'plus' ? minus : plus} a {num(+s.distance.toFixed(3))} Å. Las líneas
              discontinuas indican distancias al primer entorno, incluso fuera de la celda original.
            </p>
          ) : (
            <>
              <p>{intro}</p>
              <div className="xToggle">
                {[1, 2, 3].map((n) => (
                  <button key={n} aria-pressed={size === n} onClick={() => repeat(n)}>
                    {n} × {n} × {n}
                  </button>
                ))}
              </div>
              <p>
                En {size ** 3} {size === 1 ? 'celda hay' : 'celdas hay'}{' '}
                <b>{facts.z * size ** 3} unidades fórmula</b>. Los iones de los límites se comparten con
                celdas contiguas.
              </p>
            </>
          )}
          <div className="lMath">
            <div>
              <span>Coordinación de {plus}</span>
              <b>{shell(m, true).count}</b>
            </div>
            <div>
              <span>Coordinación de {minus}</span>
              <b>{shell(m, false).count}</b>
            </div>
            <div>
              <span>Vecinos más próximos</span>
              <b>{num(+s.distance.toFixed(3))} Å</b>
            </div>
          </div>
          <label className="lConvention">
            <input type="checkbox" checked={labels} onChange={(e) => show(e.target.checked)} />
            Cargas en sitios con espacio
          </label>
        </section>
      </div>
      <div className="xNumbers">
        <div>
          <small>Arista a</small>
          <b>{num(m.a)} Å</b>
        </div>
        <div>
          <small>Volumen a³</small>
          <b>{num(+facts.volume.toFixed(2))} Å³</b>
        </div>
        <div>
          <small>Por celda</small>
          <b>
            {facts.plus} {plus} · {facts.minus} {minus}
          </b>
        </div>
        <div>
          <small>Carga por celda</small>
          <b>{facts.charge}</b>
        </div>
        <div>
          <small>Densidad ideal</small>
          <b>{num(+facts.density.toFixed(3))} g/cm³</b>
        </div>
      </div>
      <details className="xInfo">
        <summary>Unidad fórmula y densidad</summary>
        <p>
          La unidad fórmula {formula} indica la proporción entera mínima en la red. El patrón se repite
          en las tres dimensiones. El dibujo usa colores y radios esquemáticos. Se cuentan ⅛ de ion por
          vértice, ¼ por arista, ½ por cara y uno por posición interior.
        </p>
        <p>
          Por celda, {facts.plus} × (+{m.cation}) + {facts.minus} × (−{Math.abs(m.anion)}) = 0. Con Z ={' '}
          {facts.z} unidades fórmula y masa molar M = {num(facts.total)} g/mol, la densidad ideal es ρ =
          ZM / (Nₐ a³). Se convierte 1 Å en 10⁻⁸ cm. Se supone una red perfecta, sin vacantes ni
          sustituciones.
        </p>
      </details>
      <details className="xInfo">
        <summary>Rendimiento de la red · {quality}</summary>
        <Select
          label="Calidad de la red"
          value={quality}
          onChange={(e) => tune(e.target.value as CrystalOptions['quality'])}
        >
          {['Automática', 'Ahorro', 'Equilibrada', 'Alta'].map((q) => (
            <option key={q}>{q}</option>
          ))}
        </Select>
        <p>
          En Automática, las redes de 100 sitios o más reducen su resolución al girar o ampliar con los
          dedos. El detalle vuelve al soltar. Ahorro limita el número de píxeles de forma continua. Se
          conservan los iones, la coordinación y las distancias.
        </p>
      </details>
      <div className="row xFoot">
        <a href={m.url} target="_blank" rel="noreferrer">
          {m.id === 'CsCl' ? 'Referencia de CsCl' : 'Webmineral'} · Datos de celda →
        </a>
        {['NaCl', 'KCl'].includes(m.id) && (
          <a href={'#laboratorio/sales/' + m.id}>Simular disolución de {formula} →</a>
        )}
      </div>
    </>
  )
}
