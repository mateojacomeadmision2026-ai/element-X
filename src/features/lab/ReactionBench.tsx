import { memo, useRef } from 'react'
import { controls, type ReactionKind, type Conditions } from '../../chemistry/lab/conditions'
import {
  reactionHeat,
  arrhenius,
  observations,
  kinetics,
  shift,
  catalysis,
  barrier,
  equilibrium,
} from '../../chemistry/lab/reactions'
import { fmt, sci } from '../../chemistry/lab/reactionPractices'

type Props = { kind: ReactionKind; p: Conditions; change: (axis: 'x' | 'y' | 'z', v: number) => void }
const aqua = '#6cf6dc',
  gold = '#ffbe72',
  blue = '#81c8ff'
export const Materials = memo(function Materials() {
  return (
    <defs>
      {Object.entries({
        steel: ['#577597', '#d4e3fb', '#778ca7', '#243e5f'],
        panel: ['#38567b', '#294367', '#213653', '#0b233f'],
        glass: ['#8dc3ee', '#3866ac', '#0c3261', '#5982b3'],
        liquid: ['#1764ab', '#369fe1', '#2875cb', '#145592'],
      }).map(([name, colors]) => (
        <linearGradient id={'rx' + name} key={name}>
          {colors.map((c, i) => (
            <stop key={i} offset={i / 3} stopColor={c} />
          ))}
        </linearGradient>
      ))}
      {[
        ['a', '#7fc4ff', '#2466cf'],
        ['b', '#ffbb6d', '#c84c33'],
        ['gas', '#d89453', '#7d3027'],
        ['pair', '#d9eeff', '#8aabd8'],
      ].map(([id, light, dark]) => (
        <radialGradient key={id} id={'rx' + id} cx=".32" cy=".26" r=".79">
          <stop stopColor="#fff" />
          <stop offset=".39" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      ))}
    </defs>
  )
})
export function Meter({
  x,
  y,
  label,
  value,
  unit,
  color = aqua,
}: {
  x: number
  y: number
  label: string
  value: string
  unit: string
  color?: string
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <rect y="5" width="196" height="110" rx="15" fill="#061328" opacity=".5" />
      <rect width="196" height="110" rx="15" stroke="#6787a7" fill="url(#rxpanel)" />
      <rect x="9" y="8" width="178" height="94" rx="9" fill="#061d2d" stroke="#567a9e" />
      <text x="98" y="31" fontSize="16" fill="#c7e1fc">
        {label}
      </text>
      <text
        x="98"
        y="66"
        fontWeight="bold"
        fontFamily="monospace"
        fontSize={Math.min(31, 247 / value.length)}
        fill={color}
      >
        {value}
      </text>
      <text x="98" y="90" fontSize="16" fill="#b4cee6">
        {unit}
      </text>
    </g>
  )
}
export function Handle({ x, y, horizontal = false }: { x: number; y: number; horizontal?: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + (horizontal ? 90 : 0) + ')'}>
      <rect
        x="-15"
        y="-22"
        width="30"
        height="44"
        rx="14"
        fill="#175ca0"
        stroke="#92d8ff"
        strokeWidth="1.5"
      />
      <path
        d="M-6 -7l6 -6 6 6M-6 7l6 6 6 -6M-7 0H7"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  )
}
function TimeRail({ value, max, unit }: { value: number; max: number; unit: string }) {
  const x = 45 + (390 * value) / max
  return (
    <g>
      <path d="M45 307H435" stroke="#537598" strokeWidth="7" strokeLinecap="round" />
      <path d={'M45 307H' + x} stroke={blue} strokeWidth="7" strokeLinecap="round" />
      <Handle x={x} y={307} horizontal />
      <text x="519" y="314" fontSize="20" fontWeight="550">
        {fmt(value, 1)} {unit}
      </text>
    </g>
  )
}
function Calorimeter({ p, kind }: { p: Conditions; kind: 'exotermicas' | 'endotermicas' }) {
  const m = reactionHeat(kind, p),
    exo = kind === 'exotermicas'
  const color = exo ? gold : blue
  const top = 176 - (p.z - 100) * 0.19
  const y1 = exo ? 55 : 137,
    y2 = exo ? 137 : 55
  return (
    <>
      <ellipse cx="189" cy="260" rx="161" ry="15" fill="#081529" opacity=".62" />
      <path d="M91 85V21H289Q337 21 337 56V186H414" stroke="#a6c7e1" strokeWidth="4" fill="none" />
      <rect x="46" y="61" width="278" height="200" rx="30" fill="url(#rxsteel)" stroke="#aec4e1" />
      <rect x="57" y="67" width="256" height="183" rx="22" fill="#deeeff" />
      <rect x="66" y="69" width="238" height="171" rx="18" fill="#0a2244" />
      <path d={'M69 ' + top + 'V219q0 18 20 18H281q20 0 20 -18V' + top + 'Z'} fill="url(#rxliquid)" />
      <ellipse cx="185" cy={top} rx="116" ry="9" fill="#7cd3fa" stroke="#d4faff" />
      <rect x="85" y="39" width="12" height="168" rx="6" fill="url(#rxsteel)" stroke="#edf9ff" />
      <rect x="80" y="16" width="22" height="38" rx="7" fill="#233d5e" stroke="#99b7d2" />
      <rect
        x="143"
        y="72"
        width="101"
        height="149"
        rx="21"
        fill="url(#rxglass)"
        stroke="#dcefff"
        strokeWidth="2"
      />
      <rect x="151" y="92" width="85" height="119" rx="15" fill="#1c3e67" />
      {Array.from({ length: 20 }, (_, i) => (
        <circle
          key={i}
          cx={164 + (i % 4) * 20}
          cy={108 + Math.floor(i / 4) * 22}
          r="7"
          fill={i * 5 < p.x ? 'url(#rxb)' : 'url(#rxa)'}
        />
      ))}
      <rect x="39" y="51" width="293" height="30" rx="12" fill="url(#rxpanel)" stroke="#9fb6d4" />
      <text x="185" y="72" fontSize="16">
        Baño · {p.z} g
      </text>
      {p.x > 0 &&
        [-1, 1].map((dir) => (
          <g
            key={dir}
            transform={'translate(' + (194 + dir * 79) + ' 154) scale(' + dir * (exo ? 1 : -1) + ' 1)'}
          >
            {[-24, 0, 24].map((y) => (
              <path
                key={y}
                transform={'translate(0 ' + y + ')'}
                d="M-20 0H16L7 -8M16 0L7 8"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </g>
        ))}
      <text x="467" y="19" fontSize="16" fill="#cfdbf8">
        Entalpía relativa
      </text>
      <path
        d={'M371 ' + y1 + 'h75M496 ' + y2 + 'h80'}
        stroke="#cedfff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text x="408" y={y1 - 9} fontSize="15">
        Inicio
      </text>
      <text x="536" y={y2 - 9} fontSize="15">
        Final
      </text>
      <path
        d={
          'M443 ' +
          y1 +
          'H470V' +
          y2 +
          'l-7 ' +
          (exo ? -9 : 9) +
          'm7 ' +
          (exo ? 9 : -9) +
          'l7 ' +
          (exo ? -9 : 9)
        }
        stroke={color}
        strokeWidth="3"
        fill="none"
      />
      <text x={exo ? 409 : 532} y="100" fontSize="17" fontWeight="bold" fill={color}>
        ΔH {exo ? '−' : '+'}
      </text>
      <Meter
        x={378}
        y={159}
        label="T del baño"
        value={fmt(m.temperature, 2) + ' °C'}
        unit={'Q baño = ' + fmt(-m.heat, 2) + ' J'}
        color={color}
      />
      <TimeRail value={p.x} max={100} unit="%" />
    </>
  )
}
// El reloj puede avanzar sin modificar la proporción dibujada.
const Particles = memo(function Particles({ count }: { count: number }) {
  return Array.from({ length: 50 }, (_, i) => (
    <circle
      key={i}
      cx={66 + (i % 10) * 28.5 + 4 * Math.sin(i * 7)}
      cy={78 + Math.floor(i / 10) * 30 + 4 * Math.cos(i * 9)}
      r="10.3"
      fill={(i * 17) % 50 < count ? 'url(#rxb)' : 'url(#rxa)'}
    />
  ))
})
function Chamber({ kind, p }: { kind: 'velocidad' | 'equilibrio'; p: Conditions }) {
  const law = kind === 'velocidad' ? kinetics(p) : null
  const eq = kind === 'equilibrio' ? equilibrium(p) : null
  const m = law ?? eq!
  const fraction = m.b / (m.a + m.b)
  return (
    <>
      <text x="189" y="27" fontSize="17" fill={blue}>
        {law?.real ? 'C₄H₈' : 'A'} · {fmt(100 * (1 - fraction), 1)} %
      </text>
      <rect x="29" y="44" width="330" height="187" rx="37" fill="url(#rxsteel)" />
      <rect
        x="36"
        y="51"
        width="316"
        height="173"
        rx="31"
        fill="#0b2545"
        stroke="#aac1e1"
        strokeWidth="2"
      />
      <rect x="43" y="57" width="302" height="161" rx="28" fill="url(#rxglass)" fillOpacity=".23" />
      <Particles count={Math.round(fraction * 50)} />
      <text x="189" y="262" fontSize="17" fill={gold}>
        {law?.real ? 'C₂H₄' : 'B'} · {fmt(100 * fraction, 1)} %
      </text>
      <Meter
        x={384}
        y={20}
        label={law ? 'v instantánea' : 'v directa'}
        value={fmt(law ? law.rate * 1000 : eq!.forward * 1000, 4)}
        unit="mmol/(L·s)"
        color={blue}
      />
      <Meter
        x={384}
        y={152}
        label={law ? 'v media' : 'v inversa'}
        value={fmt(law ? law.mean * 1000 : eq!.backward * 1000, 4)}
        unit="mmol/(L·s)"
        color={gold}
      />
      <TimeRail value={p.x} max={law ? 300 : 900} unit="s" />
    </>
  )
}
const tx = (t: number) => 47 + (297 * (1 / t - 1 / 781)) / (1 / 555 - 1 / 781)
const ty = (log: number) => 229 - (log + 16) * 13
function ArrheniusPlot({ p }: { p: Conditions }) {
  const m = arrhenius(p)
  const lineY = (t: number) => ty(arrhenius({ ...p, x: t }).logK)
  return (
    <>
      <rect x="18" y="13" width="348" height="277" rx="18" fill="#0a1e39" stroke="#506d8d" />
      <text x="58" y="41" fontSize="16">
        ln k
      </text>
      <path d="M47 48V229H345" fill="none" stroke="#aac4e4" strokeWidth="2" />
      {[-4, -8, -12].map((v) => (
        <path key={v} d={'M47 ' + ty(v) + 'H345'} stroke="#92c4f2" opacity=".19" />
      ))}
      <path d={'M47 ' + lineY(781) + 'L344 ' + lineY(555)} stroke={aqua} strokeWidth="3" fill="none" />
      <path
        d={'M' + tx(p.x) + ' 229V' + ty(m.logK)}
        stroke="#b6dcff"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      {observations.map((o, i) => (
        <g key={o.t}>
          <circle cx={tx(o.t)} cy={ty(Math.log(o.k))} r="5.7" fill={gold} />
          {(p.y === i + 1 || p.z === i + 1) && (
            <circle
              cx={tx(o.t)}
              cy={ty(Math.log(o.k))}
              r="10"
              stroke={gold}
              strokeWidth="1.5"
              fill="none"
            />
          )}
        </g>
      ))}
      <circle
        cx={tx(p.x)}
        cy={ty(m.logK)}
        r="7"
        stroke="#faffff"
        strokeWidth="2"
        fill="#2785fc"
        fillOpacity=".72"
      />
      <text x="57" y="251" fontSize="14">
        1,28
      </text>
      <text x="337" y="251" fontSize="14">
        1,80
      </text>
      <text x="192" y="274" fontSize="16" fill="#c4dcff">
        1000/T (K⁻¹)
      </text>
      <Meter x={384} y={28} label="Energía Eₐ" value={fmt(m.ea, 2)} unit="kJ/mol" />
      <Meter x={384} y={157} label="k estimada" value={sci(m.k)} unit="L/(mol·s)" color={gold} />
      <text x="299" y="330" fontSize="20" fontWeight="600">
        {p.x} K · {m.outside ? 'Extrapolación' : 'Ajuste de dos puntos'}
      </text>
    </>
  )
}
function Barriers({ p }: { p: Conditions }) {
  const m = catalysis(p)
  const peak = 169 - 4.4 * (barrier - p.z)
  const path = (y: number) => 'M39 169H76C124 169 134 ' + y + ' 197 ' + y + 'S275 213 326 213H363'
  return (
    <>
      <text x="187" y="22" fontSize="16">
        Energía relativa (kJ/mol)
      </text>
      <path d="M34 38V239H364" stroke="#829fc3" strokeWidth="2" fill="none" />
      <path d="M39 169H363" stroke="#829fc3" strokeDasharray="4 4" />
      <path
        d={path(169 - 4.4 * barrier)}
        fill="none"
        stroke={gold}
        strokeWidth="3.5"
        strokeDasharray={p.variant === 'sin' ? undefined : '6 4'}
      />
      <path
        d={path(peak)}
        fill="none"
        stroke={aqua}
        strokeWidth="3.5"
        strokeDasharray={p.variant === 'con' ? undefined : '6 4'}
      />
      <path d={'M197 169V' + peak} stroke={aqua} strokeWidth="2" strokeDasharray="4 4" />
      <Handle x={197} y={peak} />
      <text x="61" y="158" fontSize="17">
        A
      </text>
      <text x="338" y="202" fontSize="17">
        B
      </text>
      <text x="194" y="265" fontSize="16" fill="#c3dbf7">
        Coordenada de reacción
      </text>
      <Meter
        x={386}
        y={17}
        label="Con catalizador"
        value={fmt(barrier - p.z, 1) + ' kJ/mol'}
        unit={'95 % · ' + fmt(m.fast.t95, 1) + ' s'}
      />
      <Meter
        x={386}
        y={150}
        label="Sin catalizador"
        value="26 kJ/mol"
        unit={'95 % · ' + fmt(m.plain.t95, 1) + ' s'}
        color={gold}
      />
      <TimeRail value={p.x} max={300} unit="s" />
    </>
  )
}
function Piston({ p }: { p: Conditions }) {
  const m = shift(p)
  const top = 238 - p.y * 18
  const tint = Math.min(0.8, 0.13 + (m.monomer / p.y) * 0.04)
  const paired = m.paired / (m.paired + m.monomer)
  return (
    <>
      <rect x="43" y="35" width="288" height="238" rx="12" fill="url(#rxsteel)" stroke="#aec4e1" />
      <rect x="55" y="42" width="264" height="218" rx="6" fill="#132947" />
      <rect x="55" y={top} width="264" height={260 - top} fill="#d27337" opacity={tint} />
      <rect x="173" y="13" width="28" height={top - 14} fill="url(#rxsteel)" />
      <rect x="54" y={top - 20} width="266" height="20" rx="5" fill="url(#rxpanel)" stroke="#a5c4ee" />
      <rect x="133" y="6" width="108" height="14" rx="6" fill="url(#rxsteel)" />
      <Handle x={187} y={top - 10} />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          d={'M330 ' + (220 - i * 18) + 'h' + (i % 5 ? -10 : -17)}
          stroke="#edfeff"
          strokeWidth="2"
        />
      ))}
      {Array.from({ length: 30 }, (_, i) => {
        const pair = (i * 17) % 30 < Math.round(paired * 30)
        const x = 72 + 25.7 * (i % 10) + Math.sin(i) * 2
        const y = top + 11 + (248 - top) * ((Math.floor(i / 10) + 0.39 + 0.25 * Math.sin(i * 7)) / 3)
        const r = Math.min(7.7, (260 - top) / 8)
        return (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            {pair ? (
              <>
                <circle r={r * 0.8} cx={-r * 0.59} fill="url(#rxpair)" />
                <circle r={r * 0.8} cx={r * 0.59} fill="url(#rxpair)" />
              </>
            ) : (
              <circle r={r} fill="url(#rxgas)" />
            )}
          </g>
        )
      })}
      <text x="187" y="301" fontSize="19">
        {fmt(p.y, 1)} L · {p.x} K · {fmt(m.pressure, 3)} bar
      </text>
      <circle cx="80" cy="326" r="8" fill="url(#rxgas)" />
      <text x="112" y="332" fontSize="16">
        NO₂
      </text>
      <circle cx="218" cy="326" r="7" fill="url(#rxpair)" />
      <circle cx="227" cy="326" r="7" fill="url(#rxpair)" />
      <text x="268" y="332" fontSize="16">
        N₂O₄
      </text>
      <Meter
        x={381}
        y={28}
        label="Qₚ tras el cambio"
        value={fmt(m.quotient, 4)}
        unit="antes de reaccionar"
        color={gold}
      />
      <Meter x={381} y={163} label="Kₚ" value={fmt(m.K, 4)} unit={'a ' + p.x + ' K'} />
      <text x="479" y="310" fontSize="17" fill={aqua}>
        {m.direction === 'ninguno'
          ? 'Sin cambio neto'
          : m.direction === 'derecha'
            ? 'Se forma N₂O₄'
            : 'Se forma NO₂'}
      </text>
    </>
  )
}

const labels = {
  exotermicas: [
    'Baño calorimétrico',
    'La reacción libera calor',
    'Arrastra el nivel del agua o la barra de conversión.',
  ],
  endotermicas: [
    'Baño calorimétrico',
    'La reacción absorbe calor',
    'Arrastra el nivel del agua o la barra de conversión.',
  ],
  velocidad: [
    'Cámara de reacción',
    'Fracciones de reactivo y producto',
    'Desliza el tiempo para comparar las dos velocidades.',
  ],
  activacion: [
    'Recta de Arrhenius',
    'Disociación de HI',
    'Toca la recta. A la izquierda, la temperatura es mayor.',
  ],
  catalizadores: [
    'Barrera de activación',
    'Dos rutas entre A y B',
    'Mueve la cima azul o desliza el tiempo.',
  ],
  equilibrio: [
    'Equilibrio dinámico',
    'Fracciones de A y B',
    'Desliza el tiempo para comparar los flujos.',
  ],
  lechatelier: [
    'Pistón de gas ideal',
    'Mezcla en el nuevo equilibrio',
    'Arrastra el pistón para modificar el volumen.',
  ],
}
type Gesture = 'tiempo' | 'baño' | 'barrera' | 'temperatura' | 'volumen'
export function ReactionBench({ kind, p, change }: Props) {
  const [title, subtitle, hint] = labels[kind]
  const drag = useRef<{ id: number; gesture: Gesture } | null>(null)
  function point(e: React.PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM()
    if (matrix) return new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
  }
  function target(x: number, y: number): Gesture | undefined {
    if (kind === 'lechatelier') return x < 355 && y < 280 ? 'volumen' : undefined
    if (kind === 'activacion') return x <= 365 && y <= 275 ? 'temperatura' : undefined
    if (y >= 272 && x <= 460) return 'tiempo'
    if ((kind === 'exotermicas' || kind === 'endotermicas') && x < 330 && y < 260) return 'baño'
    if (kind === 'catalizadores' && x >= 140 && x <= 250 && y < 230) return 'barrera'
  }
  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (drag.current?.id !== e.pointerId) return
    const pt = point(e)
    if (!pt) return
    switch (drag.current.gesture) {
      case 'tiempo':
        return change('x', (controls[kind][0].max * (pt.x - 45)) / 390)
      case 'baño':
        return change('z', 100 + (176 - pt.y) / 0.19)
      case 'barrera':
        return change('z', barrier + (pt.y - 169) / 4.4)
      case 'volumen':
        return change('y', (228 - pt.y) / 18)
      case 'temperatura':
        return change(
          'x',
          1 / (1 / 781 + Math.min(1, Math.max(0, (pt.x - 47) / 297)) * (1 / 555 - 1 / 781)),
        )
    }
  }
  function stop(e: React.PointerEvent<SVGSVGElement>) {
    if (drag.current?.id === e.pointerId) drag.current = null
  }
  return (
    <div className="xScene xBench rxScene">
      <div className="xSceneTop">
        <div>
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </div>
        <span>Simulación</span>
      </div>
      <svg
        role="img"
        aria-label={title}
        className="xApparatus rxApparatus"
        viewBox="0 0 600 350"
        fill="#eefaff"
        textAnchor="middle"
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return
          const pt = point(e)
          const gesture = pt && target(pt.x, pt.y)
          if (!gesture) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { id: e.pointerId, gesture }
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
        {kind === 'exotermicas' || kind === 'endotermicas' ? (
          <Calorimeter kind={kind} p={p} />
        ) : kind === 'velocidad' || kind === 'equilibrio' ? (
          <Chamber kind={kind} p={p} />
        ) : kind === 'activacion' ? (
          <ArrheniusPlot p={p} />
        ) : kind === 'catalizadores' ? (
          <Barriers p={p} />
        ) : (
          <Piston p={p} />
        )}
      </svg>
      <small>{hint}</small>
    </div>
  )
}
