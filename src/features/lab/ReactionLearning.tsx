import type { Conditions, ReactionKind } from '../../chemistry/lab/conditions'
import {
  reactionHeat,
  kinetics,
  catalysis,
  arrhenius,
  equilibrium,
  shift,
  observations,
  reference,
  barrier,
  enthalpy,
} from '../../chemistry/lab/reactions'

import { fmt, sci, reactionSetups } from '../../chemistry/lab/reactionPractices'
type Props = { kind: ReactionKind; p: Conditions }

export function ReactionActions({
  kind,
  p,
  apply,
}: Props & { apply: (id: ReactionKind, p: Conditions) => void }) {
  function option(label: string, fields: Partial<Conditions>, id = kind) {
    return (
      <button
        key={label}
        type="button"
        className="control"
        onClick={() => apply(id, { ...p, ...fields })}
      >
        {label}
      </button>
    )
  }
  return (
    <div className="rxActions">
      {kind === 'exotermicas' || kind === 'endotermicas' ? (
        <>
          <strong>{reactionHeat(kind, p).equation}</strong>
          {option('Invertir reacción', {}, kind === 'exotermicas' ? 'endotermicas' : 'exotermicas')}
        </>
      ) : kind === 'velocidad' ? (
        <>
          {option('Al inicio', { x: 0 })}
          {option('A 60 s', { x: 60 })}
          {option('A 175 s', { x: 175 })}
          {option('Intervalo de 5 s', { z: 5 })}
        </>
      ) : kind === 'activacion' ? (
        <>
          <strong>Datos de HI</strong>
          {observations.map((o) => (
            <button
              key={o.t}
              type="button"
              className="control"
              aria-pressed={p.x === o.t}
              onClick={() => apply(kind, { ...p, x: o.t })}
            >
              {o.t} K
            </button>
          ))}
        </>
      ) : kind === 'catalizadores' ? (
        <>
          {option('Al inicio', { x: 0 })}
          {option('Sin reducción', { z: 0 })}
          {option('Bajar 12 kJ/mol', { z: 12 })}
          {option('Ver equilibrio', { y: 0, z: p.y, variant: '' }, 'equilibrio')}
        </>
      ) : kind === 'equilibrio' ? (
        <>
          {option('Solo A', { x: 0, y: 0 })}
          {option('Solo B', { x: 0, y: 100 })}
          {option('Equilibrio a 300 K', { x: 0, y: 80, z: 300 })}
          {option('Ver catálisis', { x: 0, y: p.z, z: 6, variant: 'con' }, 'catalizadores')}
        </>
      ) : (
        <>
          {option('Referencia', { x: 320, y: 5, z: 0 })}
          {option('Comprimir', { x: 320, y: 2.5, z: 0 })}
          {option('Calentar', { x: 360, y: 5, z: 0 })}
          {option('Añadir NO₂', { x: 320, y: 5, z: 10 })}
        </>
      )}
    </div>
  )
}

export function ReactionHints({ kind, p }: Props) {
  switch (kind) {
    case 'exotermicas':
    case 'endotermicas':
      return (
        <small>
          Se calcula el calor para el avance indicado a partir de entalpías estándar. La reacción inversa
          es una comparación energética. El baño ideal parte de 25 °C.
        </small>
      )
    case 'velocidad':
      return (
        <small>
          {p.variant === 'ciclobutano'
            ? 'Caso de OpenStax. A 175 s se ha descompuesto aproximadamente el 80 % del ciclobutano.'
            : 'Modelo didáctico A → B. Con 0,5 mol/L las tres leyes empiezan a la misma velocidad.'}{' '}
          La vida media se aproxima al paso de 0,1 s.
        </small>
      )
    case 'activacion':
      return (
        <small>
          La recta superior usa 1000/T. Los puntos ámbar son datos publicados. Abajo se compara k con T
          en kelvin.
        </small>
      )
    case 'catalizadores':
      return (
        <small>
          Modelo reversible A ⇌ B. ΔH° = −10 kJ/mol en las dos rutas. El botón del 95 % se desactiva si
          ese tiempo supera 300 s.
        </small>
      )
    case 'equilibrio':
      return (
        <small>
          Modelo reversible A ⇌ B. La concentración total es 1 mol/L. Prueba Equilibrio a 300 K y compara
          las dos velocidades.
        </small>
      )
    case 'lechatelier':
      return (
        <small>
          Cada escenario parte del mismo equilibrio inicial a 320 K y 5 L. Los botones aíslan un cambio.
          Los deslizadores permiten combinarlos.
        </small>
      )
  }
}

function GasSources() {
  return (
    <div className="row xFoot">
      <a
        href="https://webbook.nist.gov/cgi/cbook.cgi?ID=C10102440&Units=SI&Mask=1"
        target="_blank"
        rel="noreferrer"
      >
        NIST · NO₂ →
      </a>
      <a
        href="https://webbook.nist.gov/cgi/cbook.cgi?ID=C10544726&Units=SI&Mask=1"
        target="_blank"
        rel="noreferrer"
      >
        NIST · N₂O₄ →
      </a>
    </div>
  )
}

export function ReactionExplanation({ kind, p }: Props) {
  const { x, y, z } = p
  if (kind === 'exotermicas' || kind === 'endotermicas') {
    const m = reactionHeat(kind, p)
    return (
      <>
        <h3>Ley de Hess</h3>
        <div className="lEquation">{reactionSetups[kind].equation}</div>
        <div className="lMath">
          {[...m.reactants, ...m.products].map((t) => (
            <div key={t.name}>
              <span>
                {t.name} · {t.n} × {fmt(t.h)}
              </span>
              <b>{fmt(t.n * t.h)} kJ/mol</b>
            </div>
          ))}
        </div>
        <ol>
          <li>
            Multiplica cada entalpía estándar de formación por su coeficiente. Resta la suma de reactivos
            a la de productos. ΔᵣH° = {fmt(m.final)} − ({fmt(m.initial)}) = {fmt(m.delta)} kJ por mol de
            reacción escrita.
          </li>
          <li>
            El avance es {y} mmol × {x} / 100 = {fmt(m.extent)} mmol. Como 1 kJ/mol equivale a 1 J/mmol,
            el calor a presión constante es {fmt(m.heat)} J.
          </li>
          <li>
            El baño intercambia el calor opuesto. Con c = 4,186 J/(g·°C), su temperatura estimada es 25
            °C + ({fmt(-m.heat)} J) / ({z} g × c) = {fmt(m.temperature)} °C.
          </li>
        </ol>
        <p>
          Referencia a 298,15 K. Se ignoran pérdidas, capacidad del reactor y variación de ΔᵣH con la
          temperatura. El avance se impone para el balance. La simulación no predice espontaneidad,
          rendimiento ni condiciones de síntesis.
        </p>
        {p.variant === 'dioxido' ? (
          <GasSources />
        ) : (
          <a
            className="xSource"
            href="https://openstax.org/books/chemistry-2e/pages/g-standard-thermodynamic-properties-for-selected-substances"
            target="_blank"
            rel="noreferrer"
          >
            OpenStax · Tabla G1 →
          </a>
        )}
      </>
    )
  }
  if (kind === 'velocidad') {
    const m = kinetics(p)
    const unit = ['mol/(L·s)', 's⁻¹', 'L/(mol·s)'][m.order]
    return (
      <>
        <h3>Del consumo a la velocidad</h3>
        <p>
          {m.real
            ? 'El ciclobutano se descompone en dos moléculas de etileno. Usamos k del ejemplo 12.6 a 500 °C. El volumen es constante y el producto inicial es cero.'
            : 'En A → B cada mol de A consumido da un mol de B. Se fijan constantes ilustrativas para comparar órdenes con el mismo volumen y temperatura.'}
        </p>
        <div className="lEquation">
          {['[A] = máx(0, [A]₀ − kt)', '[A] = [A]₀ exp(−kt)', '[A] = [A]₀ / (1 + kt[A]₀)'][m.order]}
        </div>
        <ol>
          <li>
            Con [A]₀ = {fmt(y)} mol/L y k = {fmt(m.k, 4)} {unit}, a los {fmt(x)} s quedan {fmt(m.a, 5)}{' '}
            mol/L. La vida media se calcula como {['[A]₀ / (2k)', 'ln(2) / k', '1 / (k[A]₀)'][m.order]}.
          </li>
          <li>
            La velocidad instantánea de desaparición es {fmt(m.rate * 1000, 5)} mmol/(L·s).{' '}
            {m.stop !== undefined
              ? 'El consumo se detiene a los ' + fmt(m.stop) + ' s al agotarse A.'
              : ''}
          </li>
          <li>
            La secante abarca {fmt(m.left)} a {fmt(m.right)} s. La caída de {fmt(m.begin, 5)} a{' '}
            {fmt(m.end, 5)} mol/L dividida por {z} s da {fmt(m.mean, 6)} mol/(L·s). Cerca de un extremo
            se desplaza la ventana para conservar su anchura.
          </li>
        </ol>
        <a
          className="xSource"
          href="https://openstax.org/books/chemistry-2e/pages/12-1-chemical-reaction-rates"
          target="_blank"
          rel="noreferrer"
        >
          OpenStax · Velocidad media e instantánea →
        </a>
      </>
    )
  }
  if (kind === 'activacion') {
    const m = arrhenius(p)
    return (
      <>
        <h3>Del par de datos a la pendiente</h3>
        <div className="lMath">
          {observations.map((o, i) => (
            <div key={o.t} aria-current={i + 1 === y || i + 1 === z ? 'step' : undefined}>
              <span>
                #{i + 1} · {o.t} K
              </span>
              <b>{sci(o.k)} L/(mol·s)</b>
            </div>
          ))}
        </div>
        <ol>
          <li>
            Se ajusta una recta con los datos {y} y {z}. La pendiente para 1/T es ln(k₂ / k₁) / (1/T₂ −
            1/T₁) = {fmt(m.slope, 2)} K. Al usar 1000/T en el dibujo, la pendiente numérica se divide por
            1000.
          </li>
          <li>Con R = 8,31446 J/(mol·K), Eₐ = −R × pendiente = {fmt(m.ea, 3)} kJ/mol.</li>
          <li>
            Se estima ln(k / k₁) = pendiente × (1/T − 1/T₁). Para {x} K resulta k = {sci(m.k)} L/(mol·s).
            Los logaritmos del gráfico usan los valores numéricos de k en esas unidades.
          </li>
        </ol>
        <p>
          Los cinco puntos proceden de OpenStax. El ajuste supone A y Eₐ constantes. Dos puntos
          diferentes pueden dar estimaciones distintas. Fuera del par elegido se indica extrapolación.
        </p>
      </>
    )
  }
  if (kind === 'catalizadores' || kind === 'equilibrio') {
    const cat = kind === 'catalizadores' ? catalysis(p) : null
    const m = cat?.selected ?? equilibrium(p)
    return (
      <>
        <h3>Dos flujos simultáneos</h3>
        <p>
          Modelo didáctico de primer orden en ambos sentidos. A 300 K, k₊ = 0,01 s⁻¹ y K = 4. Se fija ΔH°
          = {enthalpy} kJ/mol. La barrera directa de referencia es {barrier} kJ/mol y la inversa es{' '}
          {barrier - enthalpy} kJ/mol.
        </p>
        {cat && (
          <p>
            La vía alternativa reduce ambas barreras en {fmt(z)} kJ/mol. El prefactor se mantiene y las
            dos constantes se multiplican por {fmt(cat.fast.factor, 3)}. El perfil de energía es
            esquemático.
          </p>
        )}
        <ol>
          <li>
            Con Arrhenius y la relación de van ’t Hoff a {cat ? y : z} K se obtienen k₊ ={' '}
            {fmt(m.kForward, 6)} s⁻¹ y k₋ = {fmt(m.kReverse, 6)} s⁻¹. El cociente es K = {fmt(m.K, 4)}.
          </li>
          <li>
            En equilibrio [B] = K / (1 + K) × 1 mol/L = {fmt(m.target, 5)} mol/L. La diferencia entre [B]
            y este valor se multiplica por exp(−(k₊ + k₋)t) durante el recorrido.
          </li>
          <li>
            A los {fmt(x)} s, el flujo neto es {fmt(1000 * m.net, 5)} mmol/(L·s). Un valor negativo
            indica formación neta de A. Si el sistema comienza fuera del equilibrio, tarda{' '}
            {fmt(m.t95, 2)} s en recorrer el 95 % del cambio.
          </li>
        </ol>
        <p>
          Son parámetros de comparación para especies abstractas. La concentración inicial total de 1
          mol/L se conserva. Los puntos de color representan proporciones aproximadas.
        </p>
      </>
    )
  }
  const m = shift(p)
  return (
    <>
      <h3>Antes y después de la perturbación</h3>
      <div className="rxTable">
        <table>
          <thead>
            <tr>
              <th>Estado</th>
              <th>NO₂ (mmol)</th>
              <th>N₂O₄ (mmol)</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Referencia', reference.monomer, reference.paired],
              ['Tras el cambio', m.before, reference.paired],
              ['Al equilibrarse', m.monomer, m.paired],
            ].map(([name, a, b]) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{fmt(+a, 4)}</td>
                <td>{fmt(+b, 4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ol>
        <li>
          La referencia contiene 20 mmol de unidades NO₂, libres o emparejadas. Se añaden {z} mmol de
          NO₂. El balance n(NO₂) + 2n(N₂O₄) sigue siendo {20 + z} mmol.
        </li>
        <li>
          Con datos de NIST, ΔᵣH° = {fmt(m.deltaH)} kJ/mol y ΔᵣS° = {fmt(m.deltaS)} J/(mol·K). Se
          consideran constantes. Kₚ = exp(ΔᵣS°/R − ΔᵣH°/(RT)) = {fmt(m.K, 5)} a {x} K, usando julios.
        </li>
        <li>
          Para gases ideales, pᵢ = nᵢRT/V y p° = 1 bar. Al cambiar las condiciones, Qₚ ={' '}
          {fmt(m.quotient, 5)}. La nueva composición se obtiene imponiendo Qₚ = Kₚ junto al balance
          anterior.
        </li>
      </ol>
      <p>
        El color pardo ilustra la concentración de NO₂ libre. Los dibujos comparan estados de equilibrio
        y no representan la duración del reajuste. Se excluyen condensación y otras especies.
      </p>
      <GasSources />
    </>
  )
}
