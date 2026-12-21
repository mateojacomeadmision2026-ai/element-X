import {
  controls,
  gasTitles,
  type PhysicalKind,
  type GasKind,
  type Conditions,
} from '../../chemistry/lab/conditions'
import { cell, redox, diffusion, osmosis, gasLaw, gasReference } from '../../chemistry/lab/physical'
import { physicalSetups, gasUnits } from '../../chemistry/lab/physicalPractices'
import { fmt } from '../../chemistry/lab/reactionPractices'

type Props = { kind: PhysicalKind; p: Conditions }
export function PhysicalActions({
  kind,
  p,
  apply,
}: Props & { apply: (kind: PhysicalKind, p: Conditions) => void }) {
  const action = (label: string, params: Partial<Conditions>, id = kind) => (
    <button key={label} type="button" className="control" onClick={() => apply(id, { ...p, ...params })}>
      {label}
    </button>
  )
  function actions() {
    switch (kind) {
      case 'redox': {
        const m = redox(p)
        return (
          <>
            {action('Sin reaccionar', { x: 0 })}
            {action('Proporción exacta', { y: 8, z: 8 * m.nu })}
            {action('Exceso de metal', { y: 16, z: 6 })}
            {action('Ver pila', { x: 0, y: 1000, z: 1000 }, 'pilas')}
          </>
        )
      }
      case 'pilas':
        return (
          <>
            {action('Estado estándar', { x: 0, y: 1000, z: 1000 })}
            {action('Diluir ánodo', { x: 0, y: 10, z: 1000 })}
            {action('Diluir cátodo', { x: 0, y: 1000, z: 10 })}
            {action('Ver redox', { x: 50, y: 10, z: 12 }, 'redox')}
          </>
        )
      case 'difusion':
        return (
          <>
            {action('Al inicio', { x: 0 })}
            {action('Sonda al centro', { z: 0 })}
            {action('A 600 µm', { z: 600 })}
            {action('A 5 minutos', { x: 300 })}
          </>
        )
      case 'osmosis': {
        const m = osmosis(p)
        return (
          <>
            {action('Sin presión', { z: 0 })}
            {action('Compensar', { z: +m.pressure.toFixed(2) })}
            {action('Superar π', { z: +(m.pressure + 40).toFixed(2) })}
            {action('Agua pura', { x: 0, z: 0 })}
          </>
        )
      }
      default: {
        const ref = gasReference[kind]
        return (
          <>
            <strong>
              Referencia · {fmt(ref)} {controls[kind][0].unit}
            </strong>
            {action('Mitad', { x: ref / 2 })}
            {action('Referencia', { x: ref })}
            {action('Doble', { x: 2 * ref })}
          </>
        )
      }
    }
  }
  return <div className="rxActions">{actions()}</div>
}
export function PhysicalHints({ kind, p }: Props) {
  switch (kind) {
    case 'redox':
    case 'pilas':
      return (
        <>
          <small>{physicalSetups[kind].equation}</small>
          <small>
            {kind === 'redox'
              ? 'El 100 % corresponde al límite estequiométrico. Ver pila conserva el par y abre las dos semiceldas en estado estándar.'
              : 'Las semiceldas tienen 1 L cada una a 25 °C. Se limita el consumo al 99 % para conservar actividades positivas.'}
          </small>
        </>
      )
    case 'difusion':
      return (
        <small>
          Agua en reposo a 20 °C y 1 atm. La banda empieza con 1 mmol/L en el centro. Duplicar σ requiere{' '}
          {fmt(diffusion(p).double, 1)} s. El reloj llega a 600 s.
        </small>
      )
    case 'osmosis':
      return (
        <small>
          Modelo ideal con disociación completa. El manómetro se ajusta en pasos de 0,01 kPa. Las flechas
          muestran el sentido neto del agua.
        </small>
      )
    default: {
      const g = gasLaw(kind, p)
      return (
        <small>
          Compara cada estado con la referencia. {controls[kind][0].label} × {fmt(g.factor, 3)} ·{' '}
          {g.pressureOutput ? 'Presión' : 'Volumen'} × {fmt(g.value / g.original, 3)}. Las otras dos
          variables permanecen fijas en la curva.
        </small>
      )
    }
  }
}
function gasTable(kind: GasKind, p: Conditions) {
  const ref = gasReference[kind],
    unit = gasUnits[kind]
  return (
    <div className="rxTable">
      <table>
        <thead>
          <tr>
            <th>
              {controls[kind][0].label} ({controls[kind][0].unit})
            </th>
            <th>{physicalSetups[kind].axis}</th>
            <th>
              {unit[0]} ({unit[1]})
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from(new Set([ref / 2, ref, ref * 2, p.x]))
            .sort((a, b) => a - b)
            .map((x) => {
              const m = gasLaw(kind, { ...p, x })
              return (
                <tr key={x} aria-current={x === p.x ? 'step' : undefined}>
                  <td>{fmt(x)}</td>
                  <td>{fmt(m.value, 4)}</td>
                  <td>{fmt(m.invariant, 5)}</td>
                </tr>
              )
            })}
        </tbody>
      </table>
    </div>
  )
}

export function PhysicalExplanation({ kind, p }: Props) {
  const { x, y, z } = p
  switch (kind) {
    case 'redox':
    case 'pilas': {
      const m = kind === 'redox' ? redox(p) : cell(p)
      const { a, c, n, nu } = m
      return (
        <>
          <h3>Semirreacciones ajustadas</h3>
          <p>
            Oxidación · {a.symbol} pasa de 0 a +{a.charge}. Actúa como reductor.
          </p>
          <div className="lEquation">{m.oxidation}</div>
          <p>
            Reducción · {c.ion} pasa de +{c.charge} a 0. Actúa como oxidante.
          </p>
          <div className="lEquation">{m.reduction}</div>
          <p>
            Se cancelan {n} e⁻ por cada reacción escrita. La carga neta de ambos lados es +{n}. Los iones
            espectadores se omiten.
          </p>
          {'limit' in m ? (
            <>
              <h3>Balance de materia y carga</h3>
              <ol>
                <li>
                  El avance máximo es el menor entre {y} mmol de metal y {z}/{nu} mmol de reacción. Al{' '}
                  {x} % de ese límite reaccionan {fmt(m.extent)} mmol de {a.symbol} con {fmt(m.used)}{' '}
                  mmol de {c.ion}.
                </li>
                <li>
                  Se ceden y se aceptan {fmt(m.electrons)} mmol de electrones. La carga equivalente es{' '}
                  {fmt(m.electrons)} × 96,485 = {fmt(m.charge, 3)} C. Se trata de un balance, sin estimar
                  la duración ni la corriente.
                </li>
                <li>
                  Con las masas molares de la tabla, se consumen {fmt(m.loss, 2)} mg de {a.symbol} y se
                  depositan {fmt(m.gain, 2)} mg de {c.symbol}. El resto de la masa está en la disolución.
                </li>
              </ol>
              <p>
                Se impone la transformación estequiométrica sin pasivación ni reacciones secundarias. Las
                barras del dibujo representan cantidades de cada especie.
              </p>
            </>
          ) : (
            <>
              <h3>De los potenciales de reducción al voltaje</h3>
              <ol>
                <li>
                  E° = E° del cátodo − E° del ánodo = {fmt(c.potential, 4)} − ({fmt(a.potential, 4)}) ={' '}
                  {fmt(m.standard, 4)} V. Los coeficientes ajustan electrones y cantidades sin
                  multiplicar los potenciales.
                </li>
                <li>
                  Se ha consumido el {fmt(x)} % de {c.ion}. Por cada {nu} mol de este ion aparece 1 mol
                  de {a.ion}. En dos compartimentos de volumen constante quedan {fmt(m.anode, 4)} y{' '}
                  {fmt(m.cathode, 4)} mmol/L de {a.ion} y {c.ion}, respectivamente.
                </li>
                <li>
                  La actividad de cada metal puro vale 1. Para los iones se aproxima por c/(1 mol/L). Q =
                  a({a.ion}) / a({c.ion}){nu === 2 ? '²' : ''} = {fmt(m.quotient, 6)}.
                </li>
                <li>
                  Con R = 8,31446 J/(mol·K), T = 298,15 K y F = 96 485 C/mol, E = E° − RT ln Q / ({n}F) ={' '}
                  {fmt(m.voltage, 5)} V. El cambio de energía libre por mol de reacción es −{n}FE ={' '}
                  {fmt(m.freeEnergy, 3)} kJ/mol.
                </li>
              </ol>
              <p>
                Se suponen electrodos con suficiente metal, disoluciones ideales y puente salino sin
                potencial de unión. La lectura excluye resistencia interna, sobrepotenciales y efectos de
                las actividades reales.
              </p>
              <a
                className="xSource"
                href="https://openstax.org/books/chemistry-2e/pages/l-standard-electrode-half-cell-potentials"
                target="_blank"
                rel="noreferrer"
              >
                OpenStax · Potenciales estándar, apéndice L
              </a>
            </>
          )}
        </>
      )
    }
    case 'difusion': {
      const d = diffusion(p)
      return (
        <>
          <h3>Cómo se ensancha la banda</h3>
          <ol>
            <li>
              En agua, D = {fmt(d.D * 1e-12, 5)} m²/s = {d.D} µm²/s. En un eje, la raíz del
              desplazamiento cuadrático medio es √(2Dt) = {fmt(d.rms, 2)} µm.
            </li>
            <li>
              A los {fmt(x)} s la desviación estándar de la distribución es σ = √({y}² + 2 × {d.D} ×{' '}
              {fmt(x)}) = {fmt(d.width, 2)} µm.
            </li>
            <li>
              Con c₀ = 1 mmol/L y distancia s, c(s,t) = c₀ (σ₀/σ) exp[−s²/(2σ²)]. A {z} µm se obtienen{' '}
              {fmt(d.probe, 6)} mmol/L. El producto del máximo por σ permanece en {y} µm·mmol/L.
            </li>
          </ol>
          <p>
            Se representa una sección de un medio unidimensional ilimitado, sin paredes, flujo de agua ni
            reacción. El perfil se calcula de forma analítica. Las colas de la curva pueden extenderse
            fuera de la ventana.
          </p>
        </>
      )
    }
    case 'osmosis': {
      const m = osmosis(p)
      return (
        <>
          <h3>Presión para detener el flujo</h3>
          <ol>
            <li>
              {p.variant === 'sacarosa'
                ? 'La sacarosa permanece molecular.'
                : p.variant === 'sal'
                  ? 'Cada unidad de NaCl da Na⁺ y Cl⁻.'
                  : 'Cada unidad de CaCl₂ da Ca²⁺ y dos Cl⁻.'}{' '}
              Se usa i = {m.i} y una concentración de partículas de {x * m.i} mmol/L.
            </li>
            <li>
              Con R = 8,31446 L·kPa/(mol·K), π = {m.i} × {fmt(x / 1000)} × R × {y} = {fmt(m.pressure, 4)}{' '}
              kPa.
            </li>
            <li>
              El exceso de presión de la disolución sobre el agua pura es {fmt(z, 2)} kPa. El signo de π
              − ΔP indica el sentido neto. La compensación se aproxima al paso del instrumento.
            </li>
          </ol>
          <p>
            Se supone una membrana perfectamente selectiva y una disolución diluida ideal. En
            disoluciones reales las interacciones iónicas modifican i. Se predice la tendencia inicial,
            sin calcular caudal ni evolución de los volúmenes.
          </p>
        </>
      )
    }
    default: {
      const g = gasLaw(kind, p),
        [inv, unit] = gasUnits[kind]
      return (
        <>
          <h3>{gasTitles[kind]} · Estados comparables</h3>
          {gasTable(kind, p)}
          <ol>
            <li>
              Usa temperatura absoluta, {g.temp} K, y presión absoluta. Con R = 8,31446 L·kPa/(mol·K), la
              ecuación de estado da {g.pressureOutput ? 'P = nRT/V' : 'V = nRT/P'} = {fmt(g.value, 5)}{' '}
              {g.pressureOutput ? 'kPa' : 'L'}.
            </li>
            <li>
              Al variar solo {controls[kind][0].label.toLowerCase()} se mantiene {inv} ={' '}
              {fmt(g.invariant, 5)} {unit}.{' '}
              {kind === 'boyle'
                ? 'Las magnitudes cambian en razón inversa.'
                : 'Las dos magnitudes varían en la misma proporción.'}
            </li>
          </ol>
          <p>
            Se comparan estados de equilibrio de un gas ideal sin condensación ni interacciones entre
            partículas. El esquema ilustra el volumen relativo dentro de la escala elegida.
          </p>
        </>
      )
    }
  }
}
