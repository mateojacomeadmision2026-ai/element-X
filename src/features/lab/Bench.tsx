import { useRef } from 'react'
import { PhysicalBench } from './PhysicalBench'
import { AqueousBench } from './Aqueous'
import { isAqueous, isPhysical, isReaction } from '../../chemistry/lab/conditions'
import { ReactionBench } from './ReactionBench'
import { ThermalBench } from './ThermalBench'
import { SolutionBench } from './SolutionBench'
import {
  display,
  experiments,
  type Conditions,
  type Experiment,
  type Reading,
} from '../../chemistry/lab/experiments'

function Glass() {
  return (
    <defs>
      <linearGradient id="glass" x1="0" x2="1">
        <stop stopColor="#e8fcff" stopOpacity=".3" />
        <stop offset=".05" stopColor="#d9fbff" stopOpacity=".1" />
        <stop offset=".17" stopColor="#acdbec" stopOpacity=".21" />
        <stop offset=".32" stopColor="#9ac4ff" stopOpacity=".045" />
        <stop offset=".72" stopColor="#b5e8ff" stopOpacity=".04" />
        <stop offset=".94" stopColor="#9fd6ff" stopOpacity=".27" />
        <stop offset="1" stopColor="#ddfaff" stopOpacity=".13" />
      </linearGradient>
      <linearGradient id="steel">
        <stop stopColor="#4b6888" />
        <stop offset=".3" stopColor="#d2e3fb" />
        <stop offset=".48" stopColor="#819bb8" />
        <stop offset="1" stopColor="#344764" />
      </linearGradient>
      <linearGradient id="liquid" x2="0" y2="1">
        <stop stopColor="#ffffff" stopOpacity=".25" />
        <stop offset=".37" stopColor="#d8fdff" stopOpacity="0" />
        <stop offset="1" stopColor="#06223e" stopOpacity=".43" />
      </linearGradient>
      <linearGradient id="dark" x2="0" y2="1">
        <stop stopColor="#45607b" />
        <stop offset="1" stopColor="#1b2d48" />
      </linearGradient>
      <pattern id="powder" width="18" height="11" patternUnits="userSpaceOnUse">
        <rect width="18" height="11" fill="#b6d3f1" />
        <path d="M1 4l3-4 5 4-3 4zM10 7l4-4 4 4-4 4z" fill="#edfaff" />
      </pattern>
    </defs>
  )
}
function Meter({
  name,
  value,
  unit,
  y = 120,
}: {
  name: string
  value: string
  unit: string
  y?: number
}) {
  return (
    <g transform={'translate(395 ' + y + ')'}>
      <rect width="150" height="120" rx="17" y="5" fill="#0a1221" />
      <rect width="150" height="120" rx="17" fill="url(#dark)" stroke="#6686a7" />
      <circle cx="18" cy="18" r="3.5" fill="#49ffc1" />
      <text x="30" y="23" fill="#ecf5ff" fontSize="13" fontWeight="550">
        {name}
      </text>
      <rect x="11" y="33" width="128" height="74" rx="10" fill="#061b28" stroke="#5f839a" />
      <text
        x="75"
        textAnchor="middle"
        y="71"
        fill="#62f7e3"
        fontFamily="monospace"
        fontSize="29"
        fontWeight="bold"
      >
        {value}
      </text>
      <text x="75" y="92" textAnchor="middle" fontSize="13" fill="#90c1cf">
        {unit}
      </text>
    </g>
  )
}
function Beaker({
  level,
  color,
  sediment,
  capacity,
}: {
  level: number
  color: string
  sediment: number
  capacity: number
}) {
  const top = 311 - 132 * level
  return (
    <>
      <ellipse cx="221" cy="327" rx="123" ry="17" fill="#010c1d" opacity=".56" />
      <ellipse cx="221" cy="157" rx="92" ry="12" fill="#8ecfff" fillOpacity=".06" stroke="#a1c9df" />
      <path d={'M131 ' + top + 'v' + (310 - top) + 'a90 12 0 0 0 180 0V' + top + 'Z'} fill={color} />
      <path
        d={'M131 ' + top + 'v' + (310 - top) + 'a90 12 0 0 0 180 0V' + top + 'Z'}
        fill="url(#liquid)"
      />
      <ellipse cx="221" cy={top} rx="90" ry="11" fill={color} stroke="#dbffff" strokeOpacity=".65" />
      <ellipse cx="221" cy={top} rx="90" ry="11" fill="white" fillOpacity=".17" />
      {sediment > 0 && (
        <path
          d={
            'M132 309Q173 ' +
            (311 - sediment) +
            ' 220 ' +
            (309 - sediment * 0.64) +
            'T310 309A89 12 0 0 1 132 309'
          }
          fill="url(#powder)"
        />
      )}
      <path
        d="M130 157V312A91 14 0 0 0 312 312V174L325 156Q320 151 304 154A89 12 0 0 1 130 157Z"
        fill="url(#glass)"
        stroke="#b6dafa"
        strokeWidth="2"
      />
      <path
        d="M143 170V310 M298 171V311"
        stroke="#e8faff"
        opacity=".48"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i} transform={'translate(155 ' + (311 - 13.2 * i) + ')'}>
          <path d={'M0 0h' + (i % 5 === 0 ? 23 : 12)} stroke="#f4ffff" strokeWidth="1.6" />
          {i % 5 === 0 && i > 0 && (
            <text x="28" y="4" fill="white" fontSize="12">
              {(capacity * i) / 10}
            </text>
          )}
        </g>
      ))}
      <text x="182" y="307" fill="white" fontSize="12">
        mL
      </text>
    </>
  )
}
function Burette({ amount }: { amount: number }) {
  const top = 20 + amount * 1.5
  return (
    <>
      <rect x="52" y="18" width="10" height="302" rx="5" fill="url(#steel)" />
      <rect x="17" y="311" width="104" height="14" rx="6" fill="url(#dark)" stroke="#6e8eac" />
      <rect x="47" y="64" width="142" height="10" rx="4" fill="url(#steel)" />
      <rect x="43" y="57" width="27" height="24" rx="4" fill="#6c86a4" />
      <rect
        x="164"
        y="12"
        width="27"
        height="111"
        rx="4"
        fill="url(#glass)"
        stroke="#b4dbfa"
        strokeWidth="2"
      />
      <rect x="166" y={top} width="23" height={119 - top} fill="#74c7ff" opacity=".7" />
      {Array.from({ length: 13 }, (_, i) => (
        <path d={'M165 ' + (20 + i * 7.5) + 'h' + (i % 2 === 0 ? 12 : 6)} stroke="#f4ffff" key={i} />
      ))}
      <path d="M168 123h19l-6 15v18h-6v-18z" fill="url(#glass)" stroke="#c4e9ff" />
      <rect x="155" y="128" width="45" height="10" rx="5" fill="#3c97fa" />
      <circle cx="177" cy="133" r="8" fill="#578abf" stroke="#adc7e4" />
      <path d={'M195 ' + top + 'l8 -5v10z'} fill="#70eaff" />
      <text x="212" y={top + 5} fill="#c8ecff" fontSize="14">
        {display(amount)} mL
      </text>
    </>
  )
}
function Piston({ p, value }: { p: Conditions; value: number }) {
  const top = 311 - 25 * p.x,
    depth = 311 - top
  return (
    <>
      <path d="M306 290H362V204H400" fill="none" stroke="#8da4b9" strokeWidth="7" />
      <rect x="116" y={top} width="190" height={depth} fill="#0d4271" />
      {Array.from({ length: Math.round(200 * p.z) }, (_, i) => (
        <circle
          key={i}
          cx={126 + ((i * 71) % 170)}
          cy={top + 10 + (((i * 37) % 97) / 97) * (depth - 20)}
          r="3.2"
          fill={p.y >= 370 ? '#ffc276' : '#68e6fd'}
        />
      ))}
      <rect
        x="116"
        y="35"
        width="190"
        height="280"
        rx="6"
        fill="url(#glass)"
        stroke="#9fbedc"
        strokeWidth="3"
      />
      <path d="M130 43V304M292 43V304" stroke="#e6fbff" strokeWidth="4" opacity=".35" />
      <rect x="199" y="0" width="24" height={top} fill="url(#steel)" />
      <rect x="117" y={top - 20} width="188" height="20" rx="5" fill="url(#steel)" stroke="#e6fbff" />
      <rect x="95" y={top - 28} width="232" height="12" rx="5" fill="#4c99fd" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={'translate(110 ' + (311 - 25 * (i + 1)) + ')'}>
          <path d="M0 0h-14" stroke="#9ac1f6" />
          <text x="-20" y="5" textAnchor="end" fontSize="13" fill="white">
            {i + 1} L
          </text>
        </g>
      ))}
      <rect x="100" y="310" width="224" height="19" rx="5" fill="url(#dark)" stroke="#90abca" />
      <Meter name="Manómetro" value={display(value, 1)} unit="kPa" />
    </>
  )
}
export default function Bench({
  kind,
  p,
  reading: r,
  change,
}: {
  kind: Experiment
  p: Conditions
  reading: Reading
  change: (k: 'x' | 'y' | 'z', v: number) => void
}) {
  const { x, y, z } = p
  const tit = kind === 'titulacion',
    salt = kind === 'sales'
  const min = experiments[kind].controls[0].min,
    max = experiments[kind].controls[0].max
  const grab = useRef<{ y: number; x: number; id: number } | null>(null)
  if (isAqueous(kind)) return <AqueousBench kind={kind} p={p} change={change} />
  if (isPhysical(kind)) return <PhysicalBench kind={kind} p={p} change={change} />
  if (isReaction(kind)) return <ReactionBench kind={kind} p={p} change={change} />
  if (kind === 'calorimetria' || kind === 'estados' || kind === 'calentamiento')
    return <ThermalBench kind={kind} p={p} change={change} />
  if (kind === 'masa' || kind === 'conductividad' || kind === 'precipitacion')
    return <SolutionBench kind={kind} p={p} change={change} glass={<Glass />} />
  const color = salt
    ? '#3688b7'
    : tit
      ? r.value < 6
        ? '#d7ae2a'
        : r.value > 7.6
          ? '#2179d6'
          : '#19b590'
      : 'hsl(207 86% ' + (81 - 47 * Math.sqrt(r.value)) + '%)'
  const level = salt ? y / 250 : tit ? (x + y) / 100 : (x + y) / 250
  const caption = tit
    ? 'Bureta · NaOH 0,100 mol/L'
    : salt
      ? 'Agua + ' + p.variant
      : kind === 'gases'
        ? 'Cilindro con émbolo'
        : 'Pipeta y agua'
  return (
    <div className="xScene xBench">
      <div className="xSceneTop">
        <div>
          <strong>{caption}</strong>
          <small>
            {tit
              ? 'Azul de bromotimol · 25 °C'
              : salt
                ? 'Equilibrio · 1 atm'
                : kind === 'gases'
                  ? 'Modelo ideal'
                  : 'Soluto azul · Mezcla ideal'}
          </small>
        </div>
        <span>Simulación</span>
      </div>
      <svg
        viewBox="0 0 580 355"
        role="img"
        aria-label={caption}
        className="xApparatus"
        onPointerDown={(e) => {
          if (!e.isPrimary) return
          const loc = new DOMPoint(e.clientX, e.clientY).matrixTransform(
            e.currentTarget.getScreenCTM()!.inverse(),
          )
          if (loc.x > 360) return
          e.currentTarget.setPointerCapture(e.pointerId)
          grab.current = { x, y: e.clientY, id: e.pointerId }
        }}
        onPointerMove={(e) => {
          if (e.pointerId !== grab.current?.id) return
          const dy = (e.clientY - grab.current.y) / e.currentTarget.getScreenCTM()!.a
          change(
            'x',
            grab.current.x + (kind === 'gases' ? -dy / 25 : tit ? dy / 1.5 : (-dy * (max - min)) / 180),
          )
        }}
        onLostPointerCapture={() => {
          grab.current = null
        }}
      >
        <Glass />
        <path d="M0 300H580L605 355H-25Z" fill="#43648c" opacity=".17" />
        <path d="M0 300H580" stroke="#8ebaf4" opacity=".3" />
        {kind === 'gases' ? (
          <Piston p={p} value={r.value} />
        ) : (
          <>
            {tit ? (
              <Burette amount={x} />
            ) : salt ? (
              <g>
                <rect x="38" y="68" width="14" height="183" rx="7" fill="url(#glass)" stroke="#cee8ff" />
                <path
                  d={'M45 247V' + (226 - z * 1.75)}
                  stroke="#fa7765"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="45" cy="246" r="10" fill="#fa7765" stroke="#cee8ff" />
                <text x="64" y="85" fill="#e4f1ff" fontSize="16">
                  {z} °C
                </text>
                <path d="M394 124h150l-5 15H399Z" fill="url(#steel)" />
                {x > 0 && (
                  <path d={'M407 123Q470 ' + (120 - 1.1 * x) + ' 531 123Z'} fill="url(#powder)" />
                )}
              </g>
            ) : (
              <g>
                <path
                  d="M194 18h18v45q27 25 0 50l-5 38h-8l-5-38q-27-25 0-50z"
                  fill="url(#glass)"
                  stroke="#cce8ff"
                  strokeWidth="2"
                />
                <path d="M187 13q0-15 32 0v21h-32Z" fill="#4c8cf0" />
                <path d="M186 85q-2 15 11 27l4 36h4l4-36q13-13 11-27Z" fill="#4186e9" />
                <text x="235" y="88" fill="#bfdeff" fontSize="16">
                  {y} mL
                </text>
              </g>
            )}
            <Beaker
              level={level}
              color={color}
              sediment={salt ? Math.min(42, 2 + (x - r.value) * 0.9) * (x > r.value + 1e-8 ? 1 : 0) : 0}
              capacity={tit ? 100 : 250}
            />
            {tit && (
              <>
                <path d="M280 106C268 4 474 11 471 125" stroke="#061323" strokeWidth="9" fill="none" />
                <path d="M280 106C268 4 474 11 471 125" stroke="#7890b5" strokeWidth="2" fill="none" />
                <g transform="rotate(13 278 110)">
                  <rect
                    x="269"
                    y="99"
                    width="18"
                    height="194"
                    rx="8"
                    fill="url(#steel)"
                    stroke="#c4ddf2"
                  />
                  <rect x="265" y="96" width="26" height="45" rx="8" fill="#243f5e" stroke="#6d8caf" />
                  <rect x="271" y="280" width="14" height="27" rx="7" fill="#b1dafa" opacity=".76" />
                </g>
              </>
            )}
            <Meter
              name={tit ? 'Medidor de pH' : salt ? 'Balanza' : 'Volumen final'}
              value={tit ? r.value.toFixed(2).replace('.', ',') : salt ? display(x, 1) : display(x + y)}
              unit={tit ? 'pH' : salt ? 'g' : 'mL'}
              y={salt ? 138 : 125}
            />
          </>
        )}
      </svg>
      <small>
        Arrastra{' '}
        {kind === 'gases'
          ? 'el émbolo'
          : tit
            ? 'la bureta'
            : salt
              ? 'el vaso para variar la masa'
              : 'el vaso para añadir agua'}{' '}
        o usa los controles
      </small>
    </div>
  )
}
