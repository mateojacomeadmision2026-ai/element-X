import { useRef } from 'react'
import { controls, type Conditions, type AqueousKind } from '../../chemistry/lab/conditions'
import { concentration, indicator, neutral, saturation, scale } from '../../chemistry/lab/aqueous'
import { fmt } from '../../chemistry/lab/reactionPractices'
import { Materials, Meter, Handle } from './ReactionBench'
type Props = { kind: AqueousKind; p: Conditions }
const aqua = '#6cf6dc',
  sky = '#9ad3ff',
  gold = '#ffc07b'
function Vessel({
  at,
  level,
  color,
  label,
  note,
  sediment = 0,
}: {
  at: number
  level: number
  color: string
  label: string
  note: string
  sediment?: number
}) {
  const y = 220 - 150 * level
  return (
    <g transform={'translate(' + at + ' 0)'}>
      <ellipse cy="228" rx="78" ry="10" fill="#071424" />
      <text y="34" fontSize="18" fontWeight="600">
        {label}
      </text>
      <path
        d="M-72 53L-63 65V207Q-63 225 -46 225H46Q63 225 63 207V65L72 53"
        fill="url(#rxglass)"
        fillOpacity=".43"
        stroke="#b8d7fa"
        strokeWidth="2.5"
      />
      <path
        d={'M-60 ' + y + 'H60V207Q60 222 46 222H-46Q-60 222 -60 207Z'}
        fill={color}
        fillOpacity=".87"
      />
      <ellipse cy={y} rx="60" ry="5" fill={color} stroke="white" strokeOpacity=".44" />
      {sediment > 1e-8 && (
        <path
          d={
            'M-58 214l10 -' +
            sediment +
            ' 26 3 16 -5 24 3 24 -4 16 ' +
            (sediment + 3) +
            ' Q55 222 45 222 H-45Q-53 222 -58 214Z'
          }
          fill="url(#saltCrystals)"
        />
      )}
      <path
        d="M-70 53Q0 62 70 53M-53 72V202"
        stroke="white"
        strokeOpacity=".42"
        strokeWidth="4"
        fill="none"
      />
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          d={'M58 ' + (70 + i * 14) + 'h-' + (i % 5 === 0 ? 24 : 13)}
          stroke="white"
          opacity=".85"
          strokeWidth="2"
        />
      ))}
      <text y="259" fill={sky} fontSize="18">
        {note}
      </text>
    </g>
  )
}
function Display({ kind, p }: Props) {
  const { x, y, z } = p
  if (kind === 'saturacion') {
    const m = saturation(p),
      top = 213 - 1.82 * x
    return (
      <>
        <Vessel
          at={225}
          level={z / 155}
          color="#399fcd"
          label={p.variant + ' · ' + fmt(y) + ' g'}
          note={fmt(m.solid) + ' g de sólido'}
          sediment={m.solid ? 4 + (34 * m.solid) / y : 0}
        />
        <rect x="65" y="47" width="23" height="185" rx="12" fill="#d7ebff" />
        <rect x="71" y={top} width="11" height={227 - top} fill="#ef604e" />
        <circle cx="76" cy="225" r="16" fill="#ef604e" stroke="#d7ebff" strokeWidth="5" />
        {[0, 20, 40, 60, 80].map((t) => (
          <g key={t} transform={'translate(0 ' + (213 - 1.82 * t) + ')'}>
            <path d="M58 0H46" stroke={sky} />
            <text x="28" y="5">
              {t}
            </text>
          </g>
        ))}
        <Handle x={99} y={top} />
        <Meter x={364} y={45} label="Fase acuosa" value={fmt(m.dissolved)} unit="g de sal disuelta" />
        <text x="462" y="200" fontSize="17">
          Capacidad a {fmt(x)} °C
        </text>
        <rect x="362" y="215" width="200" height="12" rx="6" fill="#3d5678" />
        <rect x="362" y="215" width={(200 * m.dissolved) / m.limit} height="12" rx="6" fill={aqua} />
        <text x="462" y="256" fontSize="18" fill={aqua}>
          {fmt((100 * m.dissolved) / m.limit, 1)} %
        </text>
      </>
    )
  }
  if (kind === 'concentracion') {
    const m = concentration(p)
    const blue = (c: number) => 'hsl(213 83% ' + (85 - 51 * Math.sqrt(c)) + '%)'
    return (
      <>
        <Vessel at={93} level={z / 250} color={blue(m.initial)} label="Inicio" note={z + ' mL'} />
        <Vessel at={268} level={x / 250} color={blue(m.final)} label="Final" note={x + ' mL'} />
        <Handle x={332} y={220 - (150 * x) / 250} />
        <Meter x={378} y={64} label="Molaridad final" value={fmt(m.final, 4)} unit="mol/L" />
        <text x="476" y="216" fontSize="19" fill={aqua}>
          {fmt(m.ratio, 3)} × inicial
        </text>
        <text x="476" y="246" fontSize="16">
          n = {y} mmol
        </text>
      </>
    )
  }
  if (kind === 'indicadores') {
    const { sample, reference, pk } = indicator(p)
    return (
      <>
        <Vessel at={96} level={0.86} color={sample.color} label="Muestra" note={'pH ' + fmt(x)} />
        <Vessel at={267} level={0.86} color={reference.color} label="Referencia" note={'pH ' + fmt(y)} />
        <Meter
          x={376}
          y={48}
          label="In⁻ en muestra"
          value={fmt(100 * sample.base, 2)}
          unit="% de indicador"
        />
        <text x="474" y="196" fontSize="17">
          pK ≈ {fmt(pk)}
        </text>
        <rect x="374" y="212" width="200" height="13" rx="6" fill={gold} />
        <rect x="374" y="212" width={200 * sample.acid} height="13" rx="6" fill={aqua} />
        <text x="405" y="252" fill={aqua} fontSize="18">
          HIn
        </text>
        <text x="544" y="252" fill={gold} fontSize="18">
          In⁻
        </text>
      </>
    )
  }
  const mix = kind === 'neutralizacion'
  const result = mix ? neutral(p) : scale(p)
  const ph = result.ph
  const bars = mix
    ? [
        { name: 'HCl', v: y / 10, c: gold },
        { name: 'NaOH', v: x / 10, c: sky },
      ]
    : [
        { name: 'pH inicial', v: x / 14, c: gold },
        { name: 'pH final', v: ph / 14, c: aqua },
      ]
  return (
    <>
      <Vessel
        at={96}
        level={mix ? z / 500 : 0.79}
        color="#488cb9"
        label={mix ? 'Mezcla' : 'Tras diluir'}
        note={(mix ? z : y * z) + ' mL'}
      />
      <path d="M81 191V94Q81 65 117 65H172Q200 65 217 81" stroke="#91acc9" strokeWidth="5" fill="none" />
      <rect x="72" y="98" width="18" height="115" fill="url(#rxsteel)" rx="7" />
      <Meter x={212} y={50} label="Medidor de pH" value={fmt(ph, 4)} unit="25 °C" />
      <text x="310" y="211" fontSize="20" fill={aqua}>
        {ph < 7 ? 'Ácida' : ph > 7 ? 'Básica' : 'Neutra'}
      </text>
      <text x="310" y="249" fontSize="17">
        pOH = {fmt(result.poh, 4)}
      </text>
      {bars.map(({ name, v, c }, i) => (
        <g key={name} transform={'translate(' + (456 + 89 * i) + ' 0)'}>
          <rect x="-18" y="57" width="36" height="165" rx="9" fill="#34496a" />
          <rect x="-18" y={222 - 165 * v} width="36" height={165 * v} rx="7" fill={c} />
          <text y="39" fill={c} fontSize="17">
            {fmt(v * (mix ? 10 : 14), 2)}
          </text>
          <text y="248" fontSize="16">
            {name}
          </text>
        </g>
      ))}
    </>
  )
}
const names = {
  saturacion: [
    'Baño térmico',
    'Equilibrio sólido · solución',
    'Mueve el termómetro o desliza la temperatura.',
  ],
  concentracion: [
    'Volumen y molaridad',
    'Soluto no volátil',
    'Arrastra el nivel del vaso final o la guía inferior.',
  ],
  ph: [
    'Escala logarítmica',
    'Disolución ideal a 25 °C',
    'Desliza el pH inicial y compara la muestra diluida.',
  ],
  indicadores: [
    'Comparador de color',
    'Indicador en dos medios',
    'Desliza el pH de la muestra. El color representa la proporción.',
  ],
  neutralizacion: [
    'Neutralización',
    'HCl y NaOH a 25 °C',
    'Desliza la cantidad de base a volumen final fijo.',
  ],
}
export function AqueousBench({
  kind,
  p,
  change,
}: Props & { change: (k: 'x' | 'y' | 'z', n: number) => void }) {
  const drag = useRef<{ id: number; vertical: boolean } | null>(null)
  const [title, sub, hint] = names[kind]
  const { min, max, unit } = controls[kind][0]
  function move(e: React.PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM()
    if (!matrix) return
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    if (e.type === 'pointerdown' && e.isPrimary && e.button === 0) {
      const vertical = y < 273
      if (
        vertical &&
        !(kind === 'saturacion' && x < 138) &&
        !(kind === 'concentracion' && x > 191 && x < 367)
      )
        return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { id: e.pointerId, vertical }
    }
    if (drag.current?.id !== e.pointerId) return
    change(
      'x',
      drag.current.vertical
        ? kind === 'saturacion'
          ? (213 - y) / 1.82
          : ((220 - y) * 250) / 150
        : min + ((x - 45) * (max - min)) / 390,
    )
  }
  const stop = (e: React.PointerEvent) => {
    if (e.pointerId === drag.current?.id) drag.current = null
  }
  const offset = (390 * (p.x - min)) / (max - min)
  return (
    <div className="xScene xBench rxScene aqScene">
      <div className="xSceneTop">
        <div>
          <strong>{title}</strong>
          <small>{sub}</small>
        </div>
        <span>Simulación</span>
      </div>
      <svg
        className="xApparatus rxApparatus"
        role="img"
        aria-label={title}
        viewBox="0 0 600 350"
        textAnchor="middle"
        fill="#eff7ff"
        onPointerDown={move}
        onPointerMove={move}
        onPointerUp={(e) => {
          move(e)
          stop(e)
        }}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
      >
        <Materials />
        <defs>
          <pattern id="saltCrystals" width="14" height="9" patternUnits="userSpaceOnUse">
            <rect width="14" height="9" fill="#b8daff" />
            <path d="M3 1l4 2-2 6-5-3ZM9 2h5v5H9Z" fill="#fff" />
          </pattern>
        </defs>
        <Display kind={kind} p={p} />
        <path d="M45 307H435" stroke="#567b9f" strokeWidth="7" strokeLinecap="round" />
        <path d={'M45 307h' + offset} stroke={sky} strokeWidth="7" strokeLinecap="round" />
        <Handle x={45 + offset} y={307} horizontal />
        <text x="522" y="314" fontSize="20" fontWeight="600">
          {unit === 'pH' ? 'pH ' + fmt(p.x) : fmt(p.x) + ' ' + unit}
        </text>
      </svg>
      <small>{hint}</small>
    </div>
  )
}
export function AqueousActions({ kind, p, apply }: Props & { apply: (p: Conditions) => void }) {
  const { x, y, z } = p
  const actions: Record<AqueousKind, [string, Partial<Conditions>][]> = {
    saturacion: [
      ['Enfriar a 0 °C', { x: 0 }],
      ['Calentar a 60 °C', { x: 60 }],
      ['Justo al límite', { x: 20, y: 34.2, z: 100, variant: 'KCl' }],
    ],
    concentracion: [
      ['Mitad del volumen', { x: z / 2 }],
      ['Doble del volumen', { x: 2 * z }],
    ],
    ph: [
      ['Ácida', { x: 2 }],
      ['Básica', { x: 12 }],
      ['Diluir 100 veces', { y: 100 }],
      ['Sin diluir', { y: 1 }],
    ],
    neutralizacion: [
      ['Antes', { x: +(y - 0.01).toFixed(2) }],
      ['Proporción 1 a 1', { x: y }],
      ['Después', { x: +(y + 0.01).toFixed(2) }],
    ],
    indicadores: [
      ['pK − 1', { x: kind === 'indicadores' ? indicator(p).pk - 1 : 0 }],
      ['pK + 1', { x: kind === 'indicadores' ? indicator(p).pk + 1 : 0 }],
      ['Usar como referencia', { y: x }],
    ],
  }
  return (
    <div className="rxActions">
      {actions[kind].map(([name, change]) => (
        <button className="control" key={name} onClick={() => apply({ ...p, ...change })}>
          {name}
        </button>
      ))}
    </div>
  )
}
export function AqueousExplanation({ kind, p }: Props) {
  const { x, y, z } = p
  if (kind === 'saturacion') {
    const m = saturation(p)
    return (
      <ol>
        <li>
          A {fmt(x)} °C, la tabla interpolada da {fmt(m.s)} g de {p.variant} por 100 mL de agua a 1 atm.
        </li>
        <li>
          El límite es {fmt(m.s)} × {z} / 100 = {fmt(m.limit, 4)} g. La masa disuelta es el menor valor
          entre ese límite y {fmt(y)} g.
        </li>
        <li>
          En los cristales quedan {fmt(y)} − {fmt(m.dissolved, 4)} = {fmt(m.solid, 4)} g. El dibujo no
          representa el volumen real del sólido ni fenómenos de sobresaturación.
        </li>
      </ol>
    )
  }
  if (kind === 'concentracion')
    return (
      <ol>
        <li>
          Inicio. {y} mmol / {z} mL = {fmt(y / z, 5)} mol/L.
        </li>
        <li>
          Final. {y} mmol / {x} mL = {fmt(y / x, 5)} mol/L. Un mmol por mL equivale a un mol por litro.
        </li>
        <li>
          La razón {z} / {x} = {fmt(z / x, 4)} mide el cambio relativo. El color representa concentración
          y se ignoran los límites de solubilidad.
        </li>
      </ol>
    )
  if (kind === 'indicadores') {
    const m = indicator(p)
    return (
      <ol>
        <li>
          {p.variant === 'naranja'
            ? 'Para el naranja de metilo, K ≈ 4,0 × 10⁻⁴. Redondeamos su pK a 3,4.'
            : 'Este indicador hipotético tiene un pK de ' + m.pk + '.'}{' '}
          La relación de formas es r = 10^({fmt(x)} − {fmt(m.pk)}).
        </li>
        <li>
          En la muestra, [In⁻] = {z} × r / (1 + r) = {fmt(m.sample.amount, 4)} µmol/L. El resto
          corresponde a HIn.
        </li>
        <li>
          La referencia a pH {fmt(y)} contiene {fmt(m.reference.amount, 4)} µmol/L de In⁻. La franja pK ±
          1 representa aproximadamente del 9 al 91 % de forma básica. Los colores interpolados no
          predicen absorbancia.
        </li>
      </ol>
    )
  }
  const m = kind === 'ph' ? scale(p) : neutral(p)
  return (
    <ol>
      <li>
        {kind === 'ph' ? (
          <>
            El pH inicial {fmt(x)} implica [H₃O⁺] ≈ {fmt(10 ** -x, 6)} mol/L. La muestra pasa de {z} a{' '}
            {z * y} mL. Divide el exceso neto de iones entre {y}.
          </>
        ) : (
          <>
            Se neutralizan {fmt(Math.min(x, y))} mmol de cada reactivo. El exceso con signo es ({fmt(y)}{' '}
            − {fmt(x)}) / {z} = {fmt((y - x) / z, 6)} mol/L.
          </>
        )}
      </li>
      <li>
        Se resuelve h − 10⁻¹⁴/h = Δ para h positiva. Se obtiene [H₃O⁺] = {fmt(m.h, 6)} mol/L y [OH⁻] ={' '}
        {fmt(m.oh, 6)} mol/L.
      </li>
      <li>
        La actividad se aproxima mediante la concentración dividida por 1 mol/L. Resulta pH ={' '}
        {fmt(m.ph, 4)} y pOH = {fmt(m.poh, 4)}. La aproximación pierde precisión en medios concentrados.
      </li>
    </ol>
  )
}
