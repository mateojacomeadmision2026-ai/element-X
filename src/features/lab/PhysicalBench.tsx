import { useRef } from 'react'
import {
  controls,
  gasTitles,
  type GasKind,
  type Conditions,
  type PhysicalKind,
} from '../../chemistry/lab/conditions'
import { cell, redox, diffusion, osmosis, gasLaw } from '../../chemistry/lab/physical'
import { fmt } from '../../chemistry/lab/reactionPractices'
import { Materials, Meter, Handle } from './ReactionBench'

type Props = { kind: PhysicalKind; p: Conditions; change: (axis: 'x' | 'y' | 'z', v: number) => void }
const gold = '#ffc078',
  aqua = '#69efce',
  blue = '#91ceff',
  faint = '#b9d0e9'
function Arrow({ x, y, w, color }: { x: number; y: number; w: number; color: string }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + Math.sign(w) + ' 1)'}
      d={'M0 0H' + Math.abs(w) + 'l-8 -6m8 6l-8 6'}
      stroke={color}
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}
function Exchange({ p }: { p: Conditions }) {
  const m = redox(p)
  const columns = [
    {
      x: 100,

      top: 'Oxidación',
      color: blue,
      start: p.y,
      left: m.remaining,
      label: m.a.symbol,
      after: m.a.ion,
      amount: m.extent,
    },
    {
      x: 500,

      top: 'Reducción',
      color: gold,
      start: p.z,
      left: m.ions,
      label: m.c.ion,
      after: m.c.symbol,
      amount: m.used,
    },
  ]
  return (
    <>
      {columns.map((s) => (
        <g key={s.x} transform={'translate(' + s.x + ' 0)'}>
          <text y="24" fontSize="18" fill={s.color} fontWeight="600">
            {s.top}
          </text>
          <rect x="-77" y="37" width="154" height="218" rx="18" fill="#0a203b" stroke="#5d85a8" />
          <text y="67" fontSize="21" fontWeight="600">
            {s.label}
          </text>
          <text y="91" fontSize="16" fill={faint}>
            {fmt(s.left, 2)} mmol
          </text>
          <rect x="-59" y="108" width="118" height="19" rx="7" fill="#233f60" />
          <rect x="-59" y="108" width={(118 * s.left) / s.start} height="19" rx="7" fill={s.color} />
          <path d="M0 137v24l-6 -7m6 7l6 -7" stroke={faint} fill="none" strokeWidth="2" />
          <rect x="-59" y="171" width="118" height="11" rx="5" fill="#233f60" />
          <rect x="-59" y="171" width={(118 * s.amount) / s.start} height="11" rx="5" fill={aqua} />
          <text y="212" fontSize="21" fontWeight="600">
            {s.after}
          </text>
          <text y="236" fontSize="16" fill={faint}>
            {fmt(s.amount, 2)} mmol
          </text>
        </g>
      ))}
      <text x="300" y="37" fontSize="17" fill={faint}>
        Transferencia
      </text>
      <Arrow x={190} y={82} w={215} color={aqua} />
      {[0, 1].map((i) => (
        <g key={i} transform={'translate(' + (221 + i * 44 + p.x * 1.07) + ' 82)'}>
          <circle r="18" fill="#13485e" stroke={aqua} />
          <text y="6" fontSize="17">
            e⁻
          </text>
        </g>
      ))}
      <Meter x={202} y={129} label="Electrones" value={fmt(m.electrons)} unit="mmol de e⁻" />
    </>
  )
}
function Battery({ p }: { p: Conditions }) {
  const m = cell(p)
  return (
    <>
      <path d="M83 132V40H225M375 40H517V132" stroke="#08152b" strokeWidth="9" fill="none" />
      <path d="M83 132V40H225M375 40H517V132" stroke="#f8c392" strokeWidth="4" fill="none" />
      <Arrow x={128} y={40} w={48} color={aqua} />
      <Arrow x={424} y={40} w={48} color={aqua} />
      <text x="151" y="24" fontSize="17" fill={aqua}>
        e⁻
      </text>
      <text x="447" y="24" fontSize="17" fill={aqua}>
        e⁻
      </text>
      <rect x="211" y="6" width="178" height="73" rx="15" stroke="#92acca" fill="url(#rxpanel)" />
      <rect x="220" y="15" width="160" height="55" rx="10" fill="#091d29" />
      <text x="300" y="52" fill={aqua} fontSize="29" fontWeight="bold" fontFamily="monospace">
        {fmt(m.voltage, 4)} V
      </text>
      {(
        [
          [m.a, m.anode],
          [m.c, m.cathode],
        ] as const
      ).map(([s, v], i) => (
        <g key={s.symbol} transform={'translate(' + (i ? 490 : 110) + ' 0)'}>
          <rect
            x="-86"
            y="119"
            width="172"
            height="124"
            rx="16"
            fill="url(#rxglass)"
            fillOpacity=".32"
          />
          <rect
            x="-80"
            y="151"
            width="160"
            height="86"
            rx="11"
            fill={s.symbol === 'Cu' ? '#389ef0' : '#77c6ef'}
            opacity={0.23 + 0.47 * Math.min(v / 1000, 1)}
          />
          <ellipse cy="151" rx="80" ry="6" fill="#9ad4ff" opacity=".54" />
          <path
            d="M-86 114V224Q-86 243 -67 243H67Q86 243 86 224V114"
            fill="none"
            stroke="#c7e1ff"
            strokeWidth="3"
          />
          <rect x={i ? 10 : -44} y="69" width="34" height="146" rx="5" fill="url(#rxsteel)" />
          <rect
            x={i ? 10 : -44}
            y="69"
            width="34"
            height="146"
            rx="5"
            fill={s.symbol === 'Cu' ? '#ce6d35' : s.symbol === 'Fe' ? '#374864' : '#ecf4ff'}
            fillOpacity={s.symbol === 'Cu' ? 0.76 : 0.29}
          />
          <text x={i ? 27 : -27} y="100" fontSize="18" fontWeight="700" fill="#06152b">
            {s.symbol}
          </text>
          <text x={i ? -29 : 29} y="97" fontSize="28" fill={i ? gold : blue}>
            {i ? '+' : '−'}
          </text>
          <text x={i ? -26 : 26} y="188" fontSize="20" fontWeight="bold">
            {s.ion}
          </text>
          <text y="267" fontSize="17">
            {fmt(v, 2)} mmol/L
          </text>
        </g>
      ))}
      <path
        d="M182 183V135Q182 112 205 112H395Q418 112 418 135V183"
        fill="none"
        stroke="#b6d2fc"
        strokeWidth="20"
      />
      <path
        d="M182 183V135Q182 112 205 112H395Q418 112 418 135V183"
        fill="none"
        stroke="#4b92a8"
        strokeWidth="14"
      />
      <text x="300" y="97" fontSize="15" fill={faint}>
        Puente salino
      </text>
      <Arrow x={276} y={144} w={-58} color={blue} />
      <Arrow x={324} y={144} w={58} color={gold} />
      <text x="247" y="168" fontSize="16" fill={blue}>
        Aniones
      </text>
      <text x="353" y="168" fontSize="16" fill={gold}>
        Cationes
      </text>
      <text x="300" y="216" fontSize="18" fontWeight="600">
        {m.a.symbol} | {m.a.ion} ‖ {m.c.ion} | {m.c.symbol}
      </text>
      <text x="300" y="243" fontSize="16" fill={faint}>
        E° = {fmt(m.standard, 4)} V
      </text>
    </>
  )
}
function Band({ p }: { p: Conditions }) {
  const m = diffusion(p)
  const profile = Array.from({ length: 145 }, (_, i) => {
    const x = (i - 72) * 25
    return [194 + x * 0.09, 205 - 148 * m.at(x)]
  })
  const points = profile.map((s) => s.map((v) => v.toFixed(2)).join(',')).join(' ')
  const probe = 194 + p.z * 0.09
  return (
    <>
      <rect x="16" y="15" width="356" height="252" rx="16" stroke="#526f97" fill="#081c35" />
      <text x="194" y="41" fontSize="17" fill={faint}>
        Perfil de concentración
      </text>
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <path key={v} d={'M32 ' + (205 - 148 * v) + 'H356'} stroke="#93b1da" opacity=".18" />
      ))}
      <path d="M194 55V208M32 205H356" stroke="#6787ab" />
      <polygon points={'32,205 ' + points + ' 356,205'} fill="#287eca" opacity=".55" />
      <polyline points={points} stroke={blue} strokeWidth="3" fill="none" />
      <path d={'M' + probe + ' 59V243'} stroke={gold} strokeDasharray="4 3" strokeWidth="2" />
      <circle cx={probe} cy={205 - 148 * m.probe} r="6" fill={gold} stroke="white" />
      <text x="99" y="232" fontSize="16" fill={gold}>
        Sonda · {p.z} µm
      </text>
      <path d="M194 241H329" stroke={blue} strokeWidth="4" strokeLinecap="round" />
      <Handle x={probe} y={241} horizontal />
      <Meter x={386} y={17} label="En la sonda" value={fmt(m.probe, 5)} unit="mmol/L" color={gold} />
      <Meter x={386} y={150} label="Anchura σ" value={fmt(m.width, 1)} unit="µm" />
    </>
  )
}
function Membrane({ p }: { p: Conditions }) {
  const m = osmosis(p)
  const direct = m.direction === 'directa'
  const h = 44 + (p.z / 850) * 45
  return (
    <>
      <text x="95" y="30" fontSize="17" fill={blue}>
        Agua pura
      </text>
      <text x="274" y="23" fontSize="17" fill={gold}>
        ΔP aplicada
      </text>
      <rect x="31" y="109" width="313" height="128" rx="12" fill="url(#rxglass)" fillOpacity=".72" />
      <rect
        x="189"
        y="109"
        width="154"
        height="128"
        rx="10"
        fill="#f3a94d"
        opacity={0.06 + m.i * p.x * 0.001}
      />
      <path
        d="M28 87V221Q28 240 48 240H326Q346 240 346 221V87"
        stroke="#bddcff"
        strokeWidth="4"
        fill="none"
      />
      <path d="M29 109H180" stroke={blue} strokeWidth="3" />
      <path d="M187 99V239" stroke="#ccf8fb" strokeWidth="9" strokeDasharray="5 3" />
      <rect x="193" y="96" width="151" height="15" rx="5" fill="url(#rxsteel)" />
      <rect x="257" y={h} width="24" height={100 - h} fill="url(#rxsteel)" />
      <Handle x={269} y={h + 8} />
      {Array.from({ length: Math.round((m.i * p.x) / 10) }, (_, i) => {
        const n = (i * 17) % 30
        return (
          <circle
            key={i}
            cx={207 + (n % 6) * 24}
            cy={123 + Math.floor(n / 6) * 25}
            r="6"
            fill="url(#rxb)"
          />
        )
      })}
      {m.direction === 'equilibrio' ? (
        <>
          <Arrow x={151} y={158} w={74} color={aqua} />
          <Arrow x={225} y={191} w={-74} color={aqua} />
        </>
      ) : (
        [144, 175, 206].map((y) => (
          <Arrow key={y} x={direct ? 140 : 234} y={y} w={direct ? 94 : -94} color={aqua} />
        ))
      )}
      <text x="187" y="265" fill={faint} fontSize="16">
        Membrana selectiva
      </text>
      <Meter x={386} y={17} label="Presión π" value={fmt(m.pressure, 2)} unit="kPa" color={aqua} />
      <Meter x={386} y={150} label="ΔP aplicada" value={fmt(p.z, 2)} unit="kPa" color={gold} />
    </>
  )
}

function Gas({ kind, p }: { kind: GasKind; p: Conditions }) {
  const g = gasLaw(kind, p)
  const rigid = kind === 'gaylussac'
  const fraction = rigid ? p.y / 10 : p.x / controls[kind][0].max
  const top = 255 - 197 * fraction
  const particles = Math.round(g.n * 80)
  const r = Math.min(8, (249 - top) / 12)
  return (
    <>
      <rect x="46" y="42" width="300" height="225" rx="16" fill="url(#rxsteel)" />
      <rect x="59" y="47" width="274" height="208" rx="9" fill="#102541" />
      <rect
        x="59"
        y={top}
        width="274"
        height={255 - top}
        fill="#f67c35"
        opacity={(g.temp - 150) / 1350}
      />
      <rect x="183" y="15" width="26" height={top - 16} fill="url(#rxsteel)" />
      <rect x="57" y={top - 18} width="277" height="18" rx="4" fill="url(#rxpanel)" stroke="#9db5d4" />
      <rect x="130" y="6" width="132" height="15" rx="7" fill="url(#rxsteel)" />
      {rigid ? (
        <>
          <rect x="76" y={top - 23} width="14" height="25" fill={gold} />
          <rect x="299" y={top - 23} width="14" height="25" fill={gold} />
        </>
      ) : (
        <Handle x={196} y={top - 18} />
      )}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={'M345 ' + (255 - 19.7 * (i + 1)) + 'h-10'} stroke="white" strokeWidth="2" />
      ))}
      {Array.from({ length: particles }, (_, i) => {
        const index = (i * 17) % 40
        const x = 77 + (index % 8) * 33 + Math.sin(i * 4) * 6
        const y = top + ((Math.floor(index / 8) + 0.5 + Math.cos(i * 8) * 0.12) / 5) * (254 - top)
        return <circle key={i} cx={x} cy={y} r={r} fill="url(#rxa)" />
      })}
      <Meter
        x={385}
        y={17}
        label="Presión absoluta"
        value={fmt(g.pressure, 2)}
        unit="kPa"
        color={gold}
      />
      <Meter x={385} y={150} label="Volumen" value={fmt(g.volume, 3)} unit="L" />
    </>
  )
}
const descriptions = {
  redox: ['Balance redox', 'Metal e ion oxidante', 'Arrastra el avance para seguir los electrones.'],
  pilas: ['Pila galvánica', 'Lectura en circuito abierto', 'Desliza el consumo del ion del cátodo.'],
  difusion: ['Banda de soluto', 'Agua a 20 °C · 1 atm', 'Arrastra la sonda o desliza el tiempo.'],
  osmosis: ['Osmómetro', 'Agua y disolución ideal', 'Arrastra la prensa o desliza la concentración.'],
}
type Axis = 'rail' | 'probe' | 'press' | 'piston'
export function PhysicalBench({ kind, p, change }: Props) {
  const drag = useRef<{ id: number; axis: Axis } | null>(null)
  const { min, max, unit } = controls[kind][0]
  const [title, sub, hint] =
    kind === 'redox' || kind === 'pilas' || kind === 'difusion' || kind === 'osmosis'
      ? descriptions[kind]
      : [
          gasTitles[kind],
          kind === 'gaylussac' ? 'Recipiente rígido' : 'Émbolo móvil · gas ideal',
          kind === 'gaylussac'
            ? 'Desliza la temperatura. El volumen queda fijo.'
            : 'Mueve el émbolo o desliza la barra inferior.',
        ]
  function point(e: React.PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM()
    if (matrix) return new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
  }
  function target(x: number, y: number): Axis | undefined {
    if (y >= 275 && x < 464) return 'rail'
    if (kind === 'difusion' && x <= 373 && y < 270) return 'probe'
    if (kind === 'osmosis' && x >= 185 && x <= 351 && y <= 128) return 'press'
    if ((kind === 'boyle' || kind === 'avogadro' || kind === 'charles') && x < 355 && y < 270)
      return 'piston'
  }
  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (e.pointerId !== drag.current?.id) return
    const pos = point(e)
    if (!pos) return
    switch (drag.current.axis) {
      case 'rail':
        return change('x', min + ((pos.x - 45) / 390) * (max - min))
      case 'probe':
        return change('z', Math.abs(pos.x - 194) / 0.09)
      case 'press':
        return change('z', ((pos.y - 52) / 45) * 850)
      case 'piston':
        return change('x', (max * (237 - pos.y)) / 197)
    }
  }
  function stop(e: React.PointerEvent<SVGSVGElement>) {
    if (drag.current?.id === e.pointerId) drag.current = null
  }
  const label = fmt(p.x, 2) + ' ' + unit
  return (
    <div className="xScene xBench rxScene phScene">
      <div className="xSceneTop">
        <div>
          <strong>{title}</strong>
          <small>{sub}</small>
        </div>
        <span>Simulación</span>
      </div>
      <svg
        role="img"
        aria-label={title}
        className="xApparatus rxApparatus"
        viewBox="0 0 600 350"
        textAnchor="middle"
        fill="#f1f9ff"
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return
          const pt = point(e)
          const axis = pt && target(pt.x, pt.y)
          if (!axis) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { id: e.pointerId, axis }
          move(e)
        }}
        onPointerMove={move}
        onPointerUp={(e) => {
          move(e)
          stop(e)
        }}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
      >
        <Materials />
        {kind === 'redox' ? (
          <Exchange p={p} />
        ) : kind === 'pilas' ? (
          <Battery p={p} />
        ) : kind === 'difusion' ? (
          <Band p={p} />
        ) : kind === 'osmosis' ? (
          <Membrane p={p} />
        ) : (
          <Gas kind={kind} p={p} />
        )}
        <path d="M45 307H435" stroke="#567b9f" strokeWidth="7" strokeLinecap="round" />
        <path
          d={'M45 307h' + (390 * (p.x - min)) / (max - min)}
          stroke={blue}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <Handle x={45 + (390 * (p.x - min)) / (max - min)} y={307} horizontal />
        <text x="522" y="314" fontSize={Math.min(20, 205 / label.length)} fontWeight="600">
          {label}
        </text>
      </svg>
      <small>{hint}</small>
    </div>
  )
}
