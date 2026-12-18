import { useRef, type ReactNode } from 'react'
import { conductivity, massBalance, precipitation } from '../../chemistry/lab/models'
import { display, smallAmount, type Conditions } from '../../chemistry/lab/experiments'

type Scenario = 'precipitacion' | 'masa' | 'conductividad'
type Props = {
  kind: Scenario
  p: Conditions
  change: (key: 'x' | 'y' | 'z', v: number) => void
  glass: ReactNode
}

function Finish() {
  return (
    <defs>
      <linearGradient id="xSolution" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#76deff" stopOpacity=".72" />
        <stop offset=".45" stopColor="#3997db" stopOpacity=".56" />
        <stop offset="1" stopColor="#165599" stopOpacity=".75" />
      </linearGradient>
      <linearGradient id="xBody" x1="0" x2=".25" y1="0" y2="1">
        <stop stopColor="#6689ad" />
        <stop offset=".15" stopColor="#395675" />
        <stop offset="1" stopColor="#132844" />
      </linearGradient>
      <linearGradient id="xPlate" x1="0" x2="1">
        <stop stopColor="#7890ae" />
        <stop offset=".25" stopColor="#f8ffff" />
        <stop offset=".78" stopColor="#adcae3" />
        <stop offset="1" stopColor="#638caf" />
      </linearGradient>
      <radialGradient id="xBalloon" cx=".3" cy=".24" r=".84">
        <stop stopColor="#bcffff" />
        <stop offset=".27" stopColor="#44dfcd" />
        <stop offset=".82" stopColor="#008d98" />
        <stop offset="1" stopColor="#075671" />
      </radialGradient>
      <radialGradient id="xLens" cx=".44" cy=".33" r=".68">
        <stop stopColor="#214d76" />
        <stop offset=".9" stopColor="#102540" />
        <stop offset="1" stopColor="#091527" />
      </radialGradient>
    </defs>
  )
}
function Readout({
  x,
  y,
  label,
  value,
  unit,
}: {
  x: number
  y: number
  label: string
  value: string
  unit: string
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <rect x="1" y="7" width="182" height="118" rx="19" fill="#010c1d" opacity=".6" />
      <rect width="182" height="118" rx="18" fill="url(#xBody)" stroke="#708cab" />
      <circle cx="17" cy="17" r="3.5" fill="#79f7d4" />
      <text x="101" y="22" fontWeight="550" textAnchor="middle" fontSize="15">
        {label}
      </text>
      <rect x="10" y="32" width="162" height="74" rx="10" fill="#061b28" stroke="#63839f" />
      <text
        x="91"
        y="70"
        fontFamily="monospace"
        fontWeight="bold"
        fontSize={Math.min(31, 230 / value.length)}
        textAnchor="middle"
        fill="#6ffbe2"
      >
        {value}
      </text>
      <text x="91" y="94" textAnchor="middle" fill="#b4dedf" fontSize="16">
        {unit}
      </text>
    </g>
  )
}
function Level({ x, y }: { x: number; y: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <rect x="-13" y="-25" width="26" height="50" rx="13" fill="#155495" stroke="#84c7ff" />
      <path
        d="M-5-9l5-5 5 5M-5 9l5 5 5-5M-5 0H5"
        fill="none"
        stroke="#e1f7ff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}
function Precipitation({ p }: { p: Conditions }) {
  const m = precipitation(p)
  const top = 62 + p.x * 20,
    tube = 285 - m.volume * 10
  const sediment = m.solid > 0 ? 5 + Math.min(44, Math.sqrt(m.mass) * 3.3) : 0
  const white = p.variant === 'NaCl' ? '#f6fbff' : '#ffe8a4'
  const isSolid = sediment > 0
  return (
    <>
      <ellipse cx="177" cy="312" rx="171" ry="15" fill="#061426" opacity=".48" />
      <g transform="translate(105 0)">
        <path d="M-24 39L32 39V281H-24V52L-37 40Z" fill="url(#glass)" stroke="#b3d7e9" strokeWidth="2" />
        <rect x="-21" y={top} width="50" height={262 - top} fill="url(#xSolution)" />
        {p.x < 10 && <ellipse cx="4" cy={top} rx="25" ry="5" fill="#68c9fc" stroke="#c8faff" />}
        <path d="M-15 55V268M24 53V270" stroke="#e0fbff" opacity=".55" strokeWidth="3" />
        <path d="M-24 275H32L38 291H-30Z" fill="url(#steel)" />
        <path d="M-40 289H48L61 302V310H-54V302Z" fill="url(#xBody)" stroke="#82a3bf" />
        {Array.from({ length: 21 }, (_, i) => (
          <g key={i} transform={'translate(-24 ' + (262 - 10 * i) + ')'}>
            <path d={'M0 0h' + (i % 4 ? 10 : 22)} stroke="#ecfaff" strokeWidth="1.6" />
            {i % 4 === 0 && (
              <text x="-9" y="5" fontSize="15" textAnchor="end">
                {i / 2}
              </text>
            )}
          </g>
        ))}
        <text x="4" y="24" fontSize="16" textAnchor="middle">
          {p.variant} · mL
        </text>
        <Level x={39} y={top} />
        <text x="4" y="337" textAnchor="middle" fontSize="15">
          Quedan {display(10 - p.x)} mL
        </text>
      </g>
      <path
        d="M167 115H210L201 106M210 115L201 124"
        stroke="#7dc5ff"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M238 56V273A46 46 0 0 0 330 273V56" stroke="#b1d9f7" strokeWidth="2" fill="url(#glass)" />
      <path d={'M241 ' + tube + ' V273A43 43 0 0 0 327 273V' + tube + 'Z'} fill="url(#xSolution)" />
      <ellipse cx="284" cy={tube} rx="43" ry="6" fill="#7fceee" stroke="#c1f7ff" />
      {isSolid && (
        <g>
          <clipPath id="xTube">
            <path d="M241 180V273A43 43 0 0 0 327 273V180Z" />
          </clipPath>
          <g clipPath="url(#xTube)">
            <rect x="238" y={316 - sediment} width="93" height={sediment} fill={white} />
            {Array.from({ length: 30 }, (_, i) => (
              <circle
                key={i}
                cx={244 + ((i * 29) % 81)}
                cy={317 - sediment - ((i * 7) % 9)}
                r={1 + (i % 3)}
                fill={white}
                opacity={0.4 + (i % 4) * 0.15}
              />
            ))}
          </g>
        </g>
      )}
      <rect x="231" y="48" width="106" height="11" rx="5" fill="url(#steel)" stroke="#cef3ff" />
      <path
        d="M251 66V265Q251 281 260 290M320 66V265"
        fill="none"
        stroke="#f9ffff"
        opacity=".48"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {[5, 10, 15, 20].map((n) => (
        <g key={n} transform={'translate(295 ' + (285 - n * 10) + ')'}>
          <path d="M0 0h25" stroke="#e2f6ff" strokeWidth="1.6" />
          <text
            x="-5"
            y="5"
            fontSize="14"
            textAnchor="end"
            stroke="#183a5d"
            strokeWidth="3"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {n}
          </text>
        </g>
      ))}
      <text x="284" y="27" fontSize="17" textAnchor="middle">
        AgNO₃
      </text>
      <text x="284" y="341" fontSize="15" textAnchor="middle">
        {display(m.volume)} mL
      </text>
      <path
        d={'M295 ' + (isSolid ? 316 - sediment / 2 : 245) + 'L380 125H408'}
        stroke="#85bce5"
        strokeDasharray="5 5"
        fill="none"
      />
      <circle cx="475" cy="102" r="76" fill="url(#xLens)" stroke="#7caccf" strokeWidth="2" />
      {isSolid ? (
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const plus = !!(((i % 4) + Math.floor(i / 4)) % 2)
            return (
              <g
                transform={
                  'translate(' + (439 + 24 * (i % 4)) + ' ' + (66 + 24 * Math.floor(i / 4)) + ')'
                }
                key={i}
              >
                <circle r={plus ? 9 : 12} fill={plus ? '#67d6ff' : white} />
                <text y="5" fontSize="15" textAnchor="middle" fontWeight="bold" fill="#12365e">
                  {plus ? '+' : '−'}
                </text>
              </g>
            )
          })}
        </g>
      ) : (
        [
          [440, 74],
          [501, 132],
          [465, 109],
          [501, 61],
          [437, 133],
          [514, 96],
        ].map(([x, y], i) =>
          i % 2 && !p.x ? null : (
            <g key={i}>
              <circle cx={x} cy={y} r="13" fill={i % 2 ? white : '#67d6ff'} />
              <text x={x} y={y + 5} textAnchor="middle" fill="#153151" fontSize="16">
                {i % 2 ? '−' : '+'}
              </text>
            </g>
          ),
        )
      )}
      <text x="475" y="201" textAnchor="middle" fontSize="15">
        {isSolid ? 'Red de ' + m.crystal : 'Iones dispersos'}
      </text>
      <Readout x={384} y={215} label={m.crystal + ' sólido'} value={smallAmount(m.mass)} unit="µg" />
    </>
  )
}

function Conservation({ p }: { p: Conditions }) {
  const m = massBalance(p)
  const closed = p.variant === 'cerrado'
  const r = 12 + 39 * Math.cbrt(m.gas / 2.7)
  const top = 231 - 60 * Math.sqrt(p.z / 80)
  return (
    <>
      <ellipse cx="196" cy="319" rx="177" ry="17" fill="#020d1d" opacity=".52" />
      <g>
        <rect x="42" y="259" width="309" height="65" rx="15" fill="url(#xBody)" stroke="#829fbe" />
        <rect x="65" y="247" width="263" height="13" rx="6" fill="url(#steel)" stroke="#b1cada" />
        <rect x="60" y="270" width="208" height="43" rx="7" fill="#041b26" stroke="#7595ad" />
        <text
          x="247"
          y="301"
          textAnchor="end"
          fontFamily="monospace"
          fontSize="28"
          fontWeight="bold"
          fill="#6ffbe2"
        >
          {m.reading.toFixed(4).replace('.', ',')} g
        </text>
        <circle cx="308" cy="290" r="10" fill="#255b75" stroke="#72d8d8" />
        <circle cx="308" cy="290" r="4" fill="#86ffe6" />
      </g>
      <clipPath id="xFlask">
        <path d="M176 110V145L101 229Q96 243 112 244H280Q296 243 291 229L216 145V110Z" />
      </clipPath>
      <g clipPath="url(#xFlask)">
        <rect x="95" y={top} width="205" height={248 - top} fill="url(#xSolution)" />
        <ellipse cx="196" cy={top} rx="95" ry="6" fill="#97deff" opacity=".64" />
        {m.gas > 0 &&
          Array.from({ length: Math.ceil(Math.sqrt(m.gas) * 24) }, (_, i) => (
            <circle
              key={i}
              cx={151 + ((i * 37) % 90)}
              cy={233 - ((i * 23) % 48)}
              r={1.5 + (i % 4)}
              fill="#a1fbff"
              fillOpacity=".26"
              stroke="#c9faff"
              strokeOpacity=".72"
            />
          ))}
      </g>
      <path
        d="M174 109V144L98 228Q91 246 111 247H281Q301 246 294 228L218 144V109Z"
        stroke="#bfe1f7"
        strokeWidth="2"
        fill="url(#glass)"
      />
      <path
        d="M185 120V147L112 230M208 121V149L273 222"
        stroke="#e2faff"
        opacity=".5"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="166" y="104" width="60" height="11" rx="5" fill="url(#steel)" stroke="#c8e2ff" />
      {closed ? (
        <g>
          <path d="M190 91L174 111H218L202 91Z" fill="#14b7ad" />
          <ellipse cx="196" cy={102 - r} rx={r * 0.9} ry={r} fill="url(#xBalloon)" stroke="#6bebdc" />
          <ellipse
            cx={196 - r * 0.38}
            cy={102 - r * 1.4}
            rx={r * 0.11}
            ry={r * 0.21}
            transform={'rotate(32 ' + (196 - r * 0.38) + ' ' + (102 - r * 1.4) + ')'}
            fill="#fbffff"
            opacity=".6"
          />
          <rect x="166" y="103" width="60" height="9" rx="4" fill="#67e0cf" stroke="#9cf0e4" />
        </g>
      ) : (
        m.gas > 0 && (
          <g stroke="#8ee3fb" strokeWidth="2" fill="none">
            <path
              d="M178 91 Q147 68 146 32l-6 11M146 32l8 8M213 91Q244 68 245 32l-8 8M245 32l6 11"
              strokeLinecap="round"
            />
            {[0, 1, 2, 3].map((i) => (
              <circle
                key={i}
                cx={i % 2 ? 185 : 201}
                cy={86 - 20 * i}
                r={5 - i * 0.5}
                opacity={1 - i * 0.17}
              />
            ))}
          </g>
        )
      )}
      <path d="M56 47V223" stroke="#678daf" strokeWidth="5" strokeLinecap="round" />
      <path d={'M56 223V' + (223 - p.x * 1.76)} stroke="#69bdff" strokeWidth="5" strokeLinecap="round" />
      <Level x={56} y={223 - p.x * 1.76} />
      <text x="56" y="16" fontSize="15" textAnchor="middle">
        {p.x} %
      </text>
      <text x="196" y="345" fontSize="15" textAnchor="middle">
        Balanza · Tara aplicada
      </text>
      <g transform="translate(365 46)">
        <rect
          x="0"
          y="0"
          width="217"
          height="237"
          rx="15"
          fill="#091d34"
          fillOpacity=".82"
          stroke="#41688b"
        />
        <text x="19" y="31" fontWeight="550" fontSize="17" fill="#a6cfff">
          Destino del CO₂
        </text>
        {[
          ['Producido', m.gas],
          ['En el globo', m.trapped],
          ['Al exterior', m.escaped],
        ].map(([label, value], i) => (
          <g key={label} transform={'translate(19 ' + (58 + 60 * i) + ')'}>
            <text fontSize="15" fill="#bbcee3">
              {label}
            </text>
            <text
              y="25"
              fontSize="21"
              fontWeight="550"
              fill={i === 0 ? '#e5f1ff' : i === 1 ? '#71ecdb' : '#ffc48b'}
            >
              {display(+value, 4)} g
            </text>
          </g>
        ))}
      </g>
    </>
  )
}

function Probe({ p }: { p: Conditions }) {
  const c = conductivity(p)
  const shift = 36 * p.y,
    w = 10 + 5 * p.z,
    h = 38 + 28 * p.z
  const top = 272 - (p.x - 15) * 5.8
  return (
    <>
      <ellipse cx="260" cy="317" rx="145" ry="17" fill="#010c1d" opacity=".53" />
      <g transform="translate(65 0)">
        <rect
          x="-10"
          y="42"
          width="20"
          height="258"
          rx="10"
          fill="url(#glass)"
          stroke="#d3f1ff"
          strokeWidth="1.8"
        />
        <path d={'M0 291V' + top} stroke="#fa716a" strokeWidth="8" strokeLinecap="round" />
        <circle cy="293" r="14" fill="#f27573" stroke="#ffc1a9" strokeWidth="3" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <path d={'M10 ' + (272 - i * 29) + 'h11'} stroke="#a5c9e5" />
            <text x="26" y={277 - i * 29} fontSize="14">
              {15 + i * 5}
            </text>
          </g>
        ))}
        <Level x={-24} y={top} />
        <text y="26" textAnchor="middle" fontSize="17">
          {p.x} °C
        </text>
      </g>
      <ellipse cx="260" cy="123" rx="118" ry="15" stroke="#a3c7df" fill="#3b6485" fillOpacity=".16" />
      <path d="M144 170V297A116 16 0 0 0 376 297V170Z" fill="url(#xSolution)" />
      <ellipse cx="260" cy="170" rx="116" ry="14" fill="#5faedd" fillOpacity=".65" stroke="#b3e8ff" />
      {p.variant !== 'agua' &&
        Array.from({ length: p.variant === 'KCl-01' ? 10 : p.variant === 'KCl-1' ? 18 : 28 }, (_, i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (166 + ((i * 11) % 7) * 31 + 4 * Math.sin(i * 15)) +
              ' ' +
              (198 + Math.floor(((i * 11) % 28) / 7) * 26 + 3 * Math.cos(i * 17)) +
              ')'
            }
          >
            <circle r="8" fill={i % 2 ? '#a5c6ff' : '#66e6cd'} opacity=".74" />
            <text y="4.5" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0b264e">
              {i % 2 ? '+' : '−'}
            </text>
          </g>
        ))}
      {[-1, 1].map((side) => {
        const x = 260 + side * (shift + w / 2)
        const path =
          'M' +
          x +
          ' 109C' +
          x +
          ' ' +
          (side === 1 ? 12 : -32) +
          ' ' +
          (470 + side * 39) +
          ' ' +
          (side === 1 ? 18 : -24) +
          ' ' +
          (478 + side * 26) +
          ' 134'
        return (
          <g key={side}>
            <path d={path} stroke="#091627" strokeWidth="9" fill="none" />
            <path d={path} stroke={side === 1 ? '#71c5fd' : '#f8ab70'} strokeWidth="5" fill="none" />
            <rect x={x - 4} y="92" width="8" height="139" rx="3" fill="url(#steel)" />
            <rect x={x - 10} y="88" width="20" height="37" rx="6" fill="url(#xBody)" stroke="#90b5df" />
            <rect
              x={x - w / 2}
              y={236 - h / 2}
              width={w}
              height={h}
              rx="4"
              fill="url(#xPlate)"
              stroke="#cbf7ff"
            />
          </g>
        )
      })}
      <path
        d="M142 123V298A118 17 0 0 0 378 298V123A118 15 0 0 1 142 123Z"
        fill="url(#glass)"
        stroke="#aed3ea"
        strokeWidth="2"
      />
      <path d="M154 143V295M365 141V294" stroke="#ebfcff" strokeWidth="4" opacity=".5" />
      <path
        d={'M' + (260 - shift) + ' 287v9m0-4h' + shift * 2 + 'm0-5v9'}
        fill="none"
        stroke="#e1f7ff"
        strokeWidth="2"
      />
      <text x="260" y="341" fontSize="16" textAnchor="middle">
        d = {display(p.y)} cm
      </text>
      <Readout
        x={404}
        y={121}
        label="Conductímetro"
        value={p.variant === 'agua' ? display(c.kappa, 3) : display(c.kappa / 1000, 5)}
        unit={p.variant === 'agua' ? 'µS/cm' : 'mS/cm'}
      />
      <text x="495" y="277" textAnchor="middle" fontSize="16" fill="#a6cbef">
        G = {display(c.conductance, 2)} µS
      </text>
    </>
  )
}

const captions = {
  precipitacion: [
    'Probeta y tubo de ensayo',
    'AgNO₃ · 10 mL iniciales · 25 °C',
    'Baja el nivel de la probeta para verter más reactivo',
  ],
  masa: [
    'Matraz y balanza',
    'Ácido acético al 5 % en masa',
    'Arrastra el control de avance junto al matraz',
  ],
  conductividad: [
    'Celda de conductividad',
    'Placas paralelas · Corriente alterna',
    'Mueve el termómetro o separa las placas con el dedo',
  ],
}
export function SolutionBench({ p, kind, glass, change }: Props) {
  const drag = useRef<{
    id: number
    start: number
    pos: number
    axis: 'x' | 'y'
    factor: number
  } | null>(null)
  const [title, subtitle, hint] = captions[kind]
  return (
    <div className="xScene xBench xSolutionBench">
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
        viewBox="0 0 600 350"
        className="xApparatus"
        fill="#f1f8ff"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          const matrix = e.currentTarget.getScreenCTM()
          if (!matrix) return
          const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
          if (pt.x < 0 || pt.y < 0 || pt.x > (kind === 'precipitacion' ? 177 : 385) || pt.y > 350) return
          const plate = kind === 'conductividad' && pt.x >= 135
          const axis = plate ? 'y' : 'x'
          const factor = plate
            ? (pt.x > 260 ? 1 : -1) / 36
            : kind === 'conductividad'
              ? -1 / 5.8
              : kind === 'precipitacion'
                ? 1 / 20
                : -1 / 1.76
          drag.current = {
            axis,
            id: e.pointerId,
            start: p[axis],
            pos: plate ? e.clientX : e.clientY,
            factor: factor / matrix.a,
          }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (d?.id !== e.pointerId) return
          change(d.axis, d.start + ((d.axis === 'y' ? e.clientX : e.clientY) - d.pos) * d.factor)
        }}
        onPointerUp={(e) => {
          if (e.pointerId === drag.current?.id) drag.current = null
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        {glass}
        <Finish />
        <path d="M0 298H600L634 350H-34Z" fill="#5b87b5" opacity=".12" />
        {kind === 'precipitacion' ? (
          <Precipitation p={p} />
        ) : kind === 'masa' ? (
          <Conservation p={p} />
        ) : (
          <Probe p={p} />
        )}
      </svg>
      <small>{hint}</small>
    </div>
  )
}
