import { useRef } from 'react'
import { display, type Conditions } from '../../chemistry/lab/experiments'
import { calorimetry, heating, maxEnergy, phaseChange, stages } from '../../chemistry/lab/thermal'

type Props = {
  kind: 'estados' | 'calentamiento' | 'calorimetria'
  p: Conditions
  change: (key: 'x' | 'y' | 'z', value: number) => void
}

function Coatings() {
  return (
    <defs>
      {Object.entries({
        metal: ['#526784', '#f9ffff', '#8194ae', '#344965'],
        jacket: ['#203b60', '#a1bbd0', '#40577a', '#102845'],
        shell: ['#47658a', '#263c5f', '#172d48', '#0c2038'],
        glass: ['#c5f4ff', '#86c4fb', '#295589', '#96d4ff'],
        blue: ['#52d5fc', '#2387db', '#07549e', '#198ada'],
        copper: ['#ae552d', '#ffe6b4', '#de8853', '#9d4522'],
        iron: ['#41506c', '#b3bfd1', '#657286', '#303f58'],
        ice: ['#f1ffff', '#b6eeff', '#89d3fa', '#caf1ff'],
      }).map(([key, colors]) => (
        <linearGradient id={'th-' + key} key={key}>
          {colors.map((stopColor, i) => (
            <stop key={i} offset={i / 3} stopColor={stopColor} />
          ))}
        </linearGradient>
      ))}
      <radialGradient id="th-lens">
        <stop stopColor="#204779" />
        <stop offset="1" stopColor="#081f3c" />
      </radialGradient>
      <radialGradient id="th-oxygen" cx=".33" cy=".25" r=".78">
        <stop stopColor="#fff2da" />
        <stop offset=".4" stopColor="#ff8577" />
        <stop offset="1" stopColor="#c34557" />
      </radialGradient>
      <radialGradient id="th-glow">
        <stop stopColor="#fc8c39" stopOpacity=".46" />
        <stop offset="1" stopColor="#fd5d43" stopOpacity="0" />
      </radialGradient>
      <g id="th-molecule">
        <path d="M-10 8L0 0L10 8" stroke="#c2d3f0" strokeWidth="4" fill="none" />
        <circle r="8.1" fill="url(#th-oxygen)" />
        <circle cx="-10" cy="8" r="4.8" fill="url(#th-ice)" />
        <circle cx="10" cy="8" r="4.8" fill="url(#th-ice)" />
      </g>
      <g id="th-cube" stroke="#ccf6ff" strokeWidth="1.3" strokeLinejoin="round">
        <path d="M0 -21L24 -11V15L-1 24L-24 14V-11Z" fill="url(#th-ice)" />
        <path d="M0 -21L24 -11L0 -1L-24 -11Z" fill="#e1f9ff" />
        <path d="M0 -1L24 -11V15L-1 24Z" fill="#349ae4" fillOpacity=".52" />
        <path d="M-20 -4V10L-10 14" strokeWidth="3" fill="none" />
      </g>
    </defs>
  )
}

function Display({
  label,
  temperature,
  detail,
}: {
  label: string
  temperature: number
  detail: string
}) {
  return (
    <g transform="translate(379 204)">
      <rect x="1" y="6" width="208" height="122" rx="19" fill="#061224" opacity=".55" />
      <rect width="208" height="122" rx="19" fill="url(#th-shell)" stroke="#81a5c4" />
      <rect x="10" y="10" width="188" height="102" rx="12" fill="#071e2e" stroke="#66859f" />
      <circle cx="27" cy="29" r="3" fill="#70efd9" />
      <text x="111" y="34" fontSize="16" fontWeight="540">
        {label}
      </text>
      <text x="104" y="71" fontFamily="monospace" fontSize="30" fontWeight="bold" fill="#71ffe0">
        {temperature.toFixed(2).replace('.', ',')} °C
      </text>
      <text x="104" y="98" fontSize="17" fill="#b1d9ec">
        {detail}
      </text>
    </g>
  )
}

function Scale({
  value,
  percent,
  thermometer,
}: {
  value: string
  percent: number
  thermometer: boolean
}) {
  const y = 277 - 211 * percent
  return (
    <g transform="translate(52 0)">
      <text x="12" y="29" fontSize={value.length > 9 ? 16 : 18} fontWeight="600">
        {value}
      </text>
      <rect
        x="-10"
        y="49"
        width="20"
        height="247"
        rx="10"
        fill="#0a213d"
        stroke="#9bc9e8"
        strokeWidth="2"
      />
      <path
        d={'M0 289V' + y}
        strokeWidth="10"
        stroke={thermometer ? '#ff7667' : '#36cef3'}
        strokeLinecap="round"
      />
      {thermometer && <circle cy="293" r="15" fill="#ff7667" stroke="#ffe7c7" strokeWidth="2" />}
      {Array.from({ length: 21 }, (_, i) => (
        <g key={i} transform={'translate(12 ' + (277 - i * 10.55) + ')'}>
          <path d={'M0 0h' + (i % 5 ? 6 : 12)} stroke="#b0d9f2" strokeWidth="1.5" />
          {i % 5 === 0 && (
            <text x="17" y="5" textAnchor="start" fontSize="15">
              {i * 5}
            </text>
          )}
        </g>
      ))}
      <g transform={'translate(-24 ' + y + ')'} stroke="#d5f3ff" strokeWidth="2">
        <rect
          x="-13"
          y="-22"
          width="26"
          height="44"
          rx="12"
          fill="#155790"
          stroke="#75c2fb"
          strokeWidth="1.3"
        />
        <path d="M-6 -7l6 -6 6 6M-6 7l6 6 6 -6M-6 0h12" fill="none" strokeLinecap="round" />
      </g>
      <text x="8" y="338" fontSize="16">
        {thermometer ? 'Muestra' : 'Avance (%)'}
      </text>
    </g>
  )
}

// Los símbolos muestran la organización molecular, sin convertir el número de dibujos en una medida.
function Lens({ ice, steam, liquid }: { ice: number; steam: number; liquid: number }) {
  const positions = [
    [0, -46],
    [-38, -23],
    [38, -23],
    [0, 0],
    [-38, 23],
    [38, 23],
    [0, 46],
  ]
  return (
    <g transform="translate(482 86)">
      <circle r="80" fill="url(#th-lens)" stroke="#84b9dd" strokeWidth="2" />
      <circle r="75" fill="none" stroke="#4487b9" opacity=".55" />
      {ice > 0 && (
        <path
          d="M0 -46L38 -23V23L0 46L-38 23V-23Z M-38 -23L0 0L38 -23M0 0V46"
          stroke="#92ddfb"
          strokeWidth="2.2"
          opacity={ice}
          strokeDasharray="4 4"
          fill="none"
        />
      )}
      {positions.map(([x, y], i) => {
        if (steam > 0 && [1, 2, 4, 5].includes(i) && steam > i / 6) return null
        const dx = [0, 4, -4, 6, 12, 1, -9][i] * liquid
        const dy = [6, -6, -9, 2, -9, -7, -6][i] * liquid
        return (
          <use
            key={i}
            href="#th-molecule"
            transform={
              'translate(' +
              (x + dx + steam * (i === 0 ? -21 : i === 3 ? 41 : -18)) +
              ' ' +
              (y + dy) +
              ') rotate(' +
              (60 * i + liquid * i * 29 + steam * 95) +
              ')'
            }
          />
        )
      })}
      <text y="104" fontSize="16" fill="#bed8f8">
        H₂O · detalle
      </text>
    </g>
  )
}

function Vessel({
  ice,
  steam,
  liquid,
  mass,
}: {
  ice: number
  steam: number
  liquid: number
  mass: number
}) {
  const depth = 55 + Math.sqrt(mass / 200) * 107
  const top = 242 - depth * (1 - steam)
  const size = 0.38 + 0.55 * Math.sqrt(mass / 200)
  const cubes = [
    [194, -28, -10],
    [248, -23, 7],
    [301, -26, -5],
    [220, -68, 11],
    [276, -66, -7],
    [242, -100, -12],
  ]
  return (
    <g>
      <ellipse cx="248" cy="52" rx="102" ry="14" fill="#75bcf7" fillOpacity=".12" stroke="#a5dbf7" />
      <path
        d="M146 52V235A102 16 0 0 0 350 235V52"
        fill="url(#th-glass)"
        fillOpacity=".16"
        stroke="#b0daef"
        strokeWidth="2"
      />
      {liquid > 0 && (
        <g>
          <path
            d={'M150 ' + top + 'V235A98 13 0 0 0 346 235V' + top + 'Z'}
            fill="url(#th-blue)"
            opacity={0.4 + 0.38 * liquid}
          />
          <ellipse
            cx="248"
            cy={top}
            rx="98"
            ry={Math.min(12, Math.max(2, (243 - top) * 0.5))}
            fill="#6bdaff"
            fillOpacity=".68"
            stroke="#b7edff"
          />
        </g>
      )}
      {ice > 0 &&
        cubes.map(([x, dy, angle], i) => {
          const s = size * Math.cbrt(ice)
          const center = top + s * (dy + 113)
          const resting = 238 + s * dy
          return (
            <use
              key={i}
              href="#th-cube"
              transform={
                'translate(' +
                x +
                ' ' +
                (center + Math.pow(ice, 8) * (resting - center)) +
                ') rotate(' +
                angle +
                ') scale(' +
                s +
                ')'
              }
            />
          )
        })}
      {steam > 0 && (
        <g>
          {Array.from({ length: 19 }, (_, i) => (
            <circle
              key={i}
              cx={168 + ((i * 61) % 158)}
              cy={64 + ((i * 47) % 158)}
              r={2 + (i % 4)}
              stroke="#cbf6ff"
              strokeOpacity={0.3 + 0.55 * steam}
              fill="#bcefff"
              fillOpacity=".25"
            />
          ))}
          {[194, 246, 298].map((x) => (
            <path
              key={x}
              d={'M' + x + ' 86q15 -22 0 -38t0 -38'}
              strokeWidth="5"
              strokeLinecap="round"
              stroke="#c4eeff"
              fill="none"
              opacity={0.35 + 0.5 * steam}
            />
          ))}
        </g>
      )}
      <path
        d="M157 61V222M340 63V219"
        stroke="#e3f8ff"
        opacity=".53"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M146 52A102 14 0 0 0 350 52" stroke="#c9eafa" strokeWidth="2" fill="none" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={'M329 ' + (84 + 16 * i) + 'h' + (i % 2 ? -12 : -23)}
          stroke="#ecfaff"
          strokeWidth="2"
        />
      ))}
    </g>
  )
}

function Plate({ power, cooling }: { power: number; cooling: boolean }) {
  const color = cooling ? '#68deff' : '#ffac5d'
  return (
    <g>
      {!cooling && (
        <ellipse cx="245" cy="251" rx="126" ry="47" fill="url(#th-glow)" opacity={power / 500} />
      )}
      <rect x="132" y="251" width="229" height="21" rx="8" fill="url(#th-metal)" />
      <rect x="140" y="255" width="213" height="10" rx="5" fill={cooling ? '#2465d2' : '#dc4d31'} />
      <path d="M148 260h198" stroke={color} strokeWidth={2 + power / 115} strokeDasharray="8 3" />
      <rect x="121" y="267" width="249" height="64" rx="14" fill="url(#th-shell)" stroke="#80a7c5" />
      <rect x="134" y="277" width="142" height="43" rx="8" fill="#071c2b" stroke="#40637e" />
      <text x="205" y="305" fill={color} fontSize="22" fontFamily="monospace" fontWeight="600">
        {cooling ? '−' : '+'}
        {power} W
      </text>
      <g transform={'translate(321 299) rotate(' + (-125 + ((power - 50) * 250) / 450) + ')'}>
        <circle r="25" fill="url(#th-metal)" stroke="#e0edf6" />
        <circle r="19" fill="#1c324c" />
        <path d="M0 -22V-9" stroke={color} strokeWidth="4" strokeLinecap="round" />
      </g>
      <text x="285" y="304" fontSize="14">
        −
      </text>
      <text x="357" y="304" fontSize="14">
        +
      </text>
    </g>
  )
}

function Bath({ p }: { p: Conditions }) {
  const c = calorimetry(p)
  const top = 200 - (p.z - 50) * 0.32
  const blockSize = 23 + Math.sqrt(p.y / 300) * 47
  const warm = p.x > 20
  const color = warm ? '#ffb372' : '#7ce6ff'
  return (
    <>
      <Scale value={p.x + ' °C'} percent={p.x / 100} thermometer />
      <path
        d="M291 62C302 -20 390 4 387 93S341 258 407 259"
        fill="none"
        stroke="#05102a"
        strokeWidth="10"
      />
      <path
        d="M291 62C302 -20 390 4 387 93S341 258 407 259"
        fill="none"
        stroke="#83b4d4"
        strokeWidth="3"
      />
      <rect
        x="122"
        y="96"
        width="239"
        height="214"
        rx="34"
        fill="url(#th-jacket)"
        stroke="#c8dae8"
        strokeWidth="2"
      />
      <rect
        x="137"
        y="94"
        width="209"
        height="202"
        rx="27"
        fill="#e3ecfa"
        stroke="#5c7792"
        strokeWidth="2"
      />
      <rect x="147" y="94" width="189" height="191" rx="20" fill="#0a2343" stroke="#abb8cc" />
      <path d={'M150 ' + top + 'V260q0 22 20 22H312q21 0 21 -22V' + top + 'Z'} fill="url(#th-blue)" />
      <ellipse cx="242" cy={top} rx="91" ry="8" fill="#8addfc" stroke="#baf1ff" />
      <rect x="287" y="52" width="12" height="199" rx="6" fill="url(#th-metal)" stroke="#edf9ff" />
      <rect x="282" y="26" width="22" height="44" rx="6" fill="url(#th-shell)" stroke="#c9eafa" />
      <rect x="119" y="81" width="245" height="27" rx="10" fill="url(#th-shell)" stroke="#9cc2e7" />
      <text x="241" y="100" fontSize="15">
        Baño inicial · 20 °C
      </text>
      {p.variant !== 'agua' ? (
        <g>
          <path d="M214 62V80M214 108V226" stroke="#cbd9eb" strokeWidth="2" />
          <path d="M196 62h36" stroke="#b5dffd" strokeWidth="7" strokeLinecap="round" />
          <rect
            x={214 - blockSize / 2}
            y={234 - blockSize / 2}
            width={blockSize}
            height={blockSize}
            rx="6"
            stroke="#e9f9ff"
            fill={
              'url(#th-' +
              (p.variant === 'cobre' ? 'copper' : p.variant === 'hierro' ? 'iron' : 'metal') +
              ')'
            }
          />
          <text x="214" y="240" fontSize="17" fontWeight="700" fill="#10243d">
            {c.symbol}
          </text>
        </g>
      ) : (
        <g>
          <path d="M214 199q-40 46 0 56q40 -10 0 -56Z" fill="#80d4fb" stroke="#d2f6ff" strokeWidth="2" />
          <text x="214" y="242" fontSize="14" fontWeight="600" fill="#0e3d64">
            H₂O
          </text>
        </g>
      )}
      <text x="240" y="338" fontSize="16">
        Baño · {p.z} g
      </text>
      <g transform="translate(493 0)">
        <text y="32" fontSize="18" fontWeight="550">
          Intercambio
        </text>
        <text y="70" fontSize="16" fill={color}>
          {c.name} · {p.y} g
        </text>
        {p.x !== 20 ? (
          <path
            d="M0 81V113M-9 104L0 114L9 104"
            transform={warm ? '' : 'rotate(180 0 98)'}
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <text y="105" fontSize="23">
            =
          </text>
        )}
        <text y="140" fontSize="16">
          Baño de agua
        </text>
        <text y="175" fontSize="20" fontWeight="600" fill={color}>
          {display(Math.abs(c.waterHeat), 2)} J
        </text>
      </g>
      <Display
        label="Equilibrio"
        temperature={c.final}
        detail={'ΔT baño ' + display(c.final - 20, 2) + ' °C'}
      />
    </>
  )
}

export function ThermalBench({ kind, p, change }: Props) {
  const bath = kind === 'calorimetria'
  const phase = kind === 'estados'
  const m = phase ? phaseChange(p) : kind === 'calentamiento' ? heating(p) : null
  const title = bath ? 'Calorímetro aislado' : phase ? 'Celda de cambio de fase' : 'Placa térmica'
  const subtitle = bath ? 'Sonda de equilibrio · Sin pérdidas' : 'H₂O · 1 atm · ' + p.y + ' g'
  const drag = useRef<{
    id: number
    key: 'x' | 'z'
    origin: number
    initial: number
    factor: number
  } | null>(null)
  const max = kind === 'calentamiento' ? maxEnergy : 100
  function release() {
    drag.current = null
  }
  return (
    <div className="xScene xBench xThermalScene">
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
        className="xApparatus xThermal"
        viewBox="0 0 600 350"
        fill="#eefaff"
        textAnchor="middle"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          const matrix = e.currentTarget.getScreenCTM()
          if (!matrix) return
          const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
          if (pt.x < 0 || pt.x > 376 || pt.y < 0 || pt.y > 350) return
          const dial = !bath && pt.x > 120 && pt.y >= 250
          const key = dial || (bath && pt.x >= 120) ? 'z' : 'x'
          const factor = dial ? 450 / 137 : bath && key === 'z' ? -250 / 80 : -max / 211
          drag.current = {
            id: e.pointerId,
            key,
            origin: dial ? e.clientX : e.clientY,
            initial: p[key],
            factor: factor / matrix.a,
          }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (d?.id !== e.pointerId) return
          change(
            d.key,
            d.initial + ((!bath && d.key === 'z' ? e.clientX : e.clientY) - d.origin) * d.factor,
          )
        }}
        onPointerUp={release}
        onLostPointerCapture={release}
        onPointerCancel={release}
      >
        <Coatings />
        <ellipse cx="250" cy="326" rx="193" ry="16" fill="#051527" opacity=".55" />
        {m ? (
          <>
            <Scale
              value={display(p.x) + (phase ? ' %' : ' J/g')}
              percent={p.x / max}
              thermometer={false}
            />
            <Vessel ice={m.ice} steam={m.steam} liquid={m.liquid} mass={p.y} />
            <Plate power={p.z} cooling={'direction' in m && m.direction < 0} />
            <Lens ice={m.ice} steam={m.steam} liquid={m.liquid} />
            <Display
              label={'stage' in m ? stages[m.stage] : m.title}
              temperature={m.temperature}
              detail={display(m.seconds, 2) + ' s'}
            />
          </>
        ) : (
          <Bath p={p} />
        )}
      </svg>
      <small>
        {bath
          ? 'Arrastra el termómetro o el nivel del baño'
          : 'Desliza el control izquierdo ↕ o la rueda de potencia ↔'}
      </small>
    </div>
  )
}
