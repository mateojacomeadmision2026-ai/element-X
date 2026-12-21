import { PhysicalExplanation } from './PhysicalLearning'
import { AqueousExplanation } from './Aqueous'
import { isAqueous, isPhysical, isReaction } from '../../chemistry/lab/conditions'
import { ReactionExplanation } from './ReactionLearning'
import { phaseChange, heating, calorimetry, water, limits, stages } from '../../chemistry/lab/thermal'
import { precipitation, conductivity, massBalance, silverVolume } from '../../chemistry/lab/models'
import { display, smallAmount, type Conditions, type Experiment } from '../../chemistry/lab/experiments'

export function Explanation({ kind, p }: { kind: Experiment; p: Conditions }) {
  if (isAqueous(kind)) return <AqueousExplanation kind={kind} p={p} />
  if (isPhysical(kind)) return <PhysicalExplanation kind={kind} p={p} />
  if (isReaction(kind)) return <ReactionExplanation kind={kind} p={p} />
  if (kind === 'estados') {
    const t = phaseChange(p)
    return (
      <>
        <h3>Balance de fases a {t.temperature} °C</h3>
        <ol>
          <li>
            El {display(p.x)} % de {p.y} g equivale a {display(t.converted, 3)} g de {t.to.toLowerCase()}
            . Permanecen {display(t.remaining, 3)} g de {t.from.toLowerCase()}.
          </li>
          <li>
            El calor latente específico es {t.latent} J/g. Q = {t.direction === 1 ? '+' : '−'}
            {display(t.converted, 3)} g × {t.latent} J/g = {display(t.heat, 3)} J.
          </li>
          <li>
            Con una potencia de {p.z} J/s han pasado {display(t.seconds, 3)} s de los{' '}
            {display(t.duration, 3)} s necesarios. El reloj cambia la velocidad de reproducción. El
            cálculo conserva la potencia elegida.
          </li>
        </ol>
        <p>
          El modelo ideal comienza y termina a la temperatura de transición. Se ignoran pérdidas y
          sobreenfriamiento. El dibujo representa las fases de forma esquemática. Incluimos en el balance
          todo el vapor, aunque salga del recipiente.
        </p>
      </>
    )
  }
  if (kind === 'calentamiento') {
    const h = heating(p)
    return (
      <>
        <h3>Balance de energía por etapas</h3>
        <p>
          La placa entrega {p.z} J/s. En {display(h.seconds, 3)} s, la muestra recibe{' '}
          {display(h.heat, 3)} J, que equivalen a {display(p.x)} J/g para {p.y} g. El recorrido completo
          dura {display(h.duration, 3)} s.
        </p>
        <div className="lMath">
          {['−20 a 0 °C', '0 °C', '0 a 100 °C', '100 °C', '100 a 120 °C'].map((range, i) => (
            <div key={i} aria-current={h.stage === i ? 'step' : undefined}>
              <span>
                {stages[i]} · {range}
              </span>
              <b>
                {display((Math.max(0, Math.min(p.x, limits[i + 1]) - limits[i]) * p.y) / 1000, 4)} kJ
              </b>
            </div>
          ))}
        </div>
        <div className="lEquation">
          {display(h.sensible / 1000, 4)} kJ + {display(h.latent / 1000, 4)} kJ ≈{' '}
          {display(h.heat / 1000, 4)} kJ
        </div>
        <p>
          Se usan capacidades específicas constantes de {display(water.ice)} para el hielo,{' '}
          {display(water.liquid, 3)} para el agua líquida y {display(water.steam)} para el vapor en
          J/(g·°C). La fusión requiere {water.fusion} J/g y la vaporización {water.vaporization} J/g.
        </p>
        <p>
          El recipiente y la ampliación molecular son esquemas. Se supone potencia neta constante, sin
          pérdidas ni capacidad térmica del equipo. Los tiempos y las sumas se redondean solo al
          mostrarlos.
        </p>
        <a
          className="xSource"
          href="https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity"
          target="_blank"
          rel="noreferrer"
        >
          OpenStax · Calores específicos →
        </a>
      </>
    )
  }
  if (kind === 'calorimetria') {
    const c = calorimetry(p)
    return (
      <>
        <h3>Cómo se obtiene el equilibrio</h3>
        <ol>
          <li>
            La muestra de {c.name.toLowerCase()} tiene una capacidad térmica de {p.y} g ×{' '}
            {display(c.c, 3)} J/(g·°C) = {display(c.capacity, 3)} J/°C. El baño tiene {p.z} g ×{' '}
            {display(water.liquid, 3)} J/(g·°C) = {display(c.bathCapacity, 3)} J/°C.
          </li>
          <li>
            La temperatura final es un promedio ponderado por esas capacidades. Solo es el promedio
            simple de dos temperaturas distintas cuando las capacidades son iguales.
          </li>
          <li>
            La muestra cambia {display(c.final - p.x, 3)} °C y el baño {display(c.final - 20, 3)} °C.
            Para cada uno se multiplica la capacidad por su cambio de temperatura. El signo positivo
            indica calor absorbido.
          </li>
        </ol>
        <div className="lEquation">
          T final = ({display(c.capacity, 3)} × {p.x} + {display(c.bathCapacity, 3)} × 20) /{' '}
          {display(c.capacity + c.bathCapacity, 3)} = {display(c.final, 3)} °C
        </div>
        <p>
          El cálculo predice la temperatura común de equilibrio. El dibujo del baño representa su masa
          inicial. Se omiten la rapidez del intercambio y las pérdidas al ambiente.
        </p>
        <a
          className="xSource"
          href="https://openstax.org/books/chemistry-2e/pages/5-2-calorimetry"
          target="_blank"
          rel="noreferrer"
        >
          OpenStax · Calorimetría →
        </a>
      </>
    )
  }
  if (kind === 'precipitacion') {
    const m = precipitation(p)
    return (
      <>
        <h3>Del volumen al precipitado</h3>
        <ol>
          <li>
            El tubo contiene {silverVolume} mL de AgNO₃ a {p.y} µmol/L. Al añadir {display(p.x)} mL de{' '}
            {p.variant} a {p.z} µmol/L, el volumen total es {display(m.volume)} mL.
          </li>
          <li>
            Tras diluir, antes de precipitar, [Ag⁺]₀ = {display(m.initialSilver, 4)} µmol/L y [{m.ion}]₀
            = {display(m.initialHalide, 4)} µmol/L.
          </li>
          <li>
            En (mol/L)², Q = {m.q === 0 ? '0' : m.q.toExponential(7).replace('.', ',')} y Kₚₛ ={' '}
            {p.variant === 'NaCl' ? '1,6 × 10⁻¹⁰' : '5,0 × 10⁻¹³'}.{' '}
            {m.threshold === undefined
              ? 'La mezcla no alcanza Kₚₛ con estos reactivos.'
              : 'El umbral se alcanza a ' +
                display(m.threshold, 6) +
                ' mL. El botón Umbral elige el primer paso de 0,01 mL que alcanza o supera ese volumen.'}
          </li>
          <li>
            Si Q &gt; Kₚₛ, se resta la misma concentración s a ambos iones hasta que ([Ag⁺]₀ − s)([
            {m.ion}]₀ − s) = Kₚₛ. El sólido contiene {smallAmount(m.solid)} nmol de {m.crystal}. Su masa
            molar es {display(m.molar, 4)} g/mol.
          </li>
        </ol>
        <a
          className="xSource"
          href="https://openstax.org/books/chemistry-2e/pages/15-1-precipitation-and-dissolution"
          target="_blank"
          rel="noreferrer"
        >
          OpenStax · Equilibrio de precipitación →
        </a>
      </>
    )
  }
  if (kind === 'masa') {
    const m = massBalance(p)
    return (
      <>
        <h3>Balance de materia</h3>
        <p>
          Los {display(p.z)} g de disolución contienen {display(p.z * 0.05)} g de ácido acético y{' '}
          {display(p.z * 0.95)} g de agua. El reactivo que limita el avance es {m.limiting}. Han
          reaccionado {display(m.extent * 1000, 3)} mmol de cada reactivo.
        </p>
        <div className="lMath">
          {[
            ['NaHCO₃ restante', m.baseLeft],
            ['CH₃COOH restante', m.acidLeft],
            ['CH₃COONa formado', m.acetate],
            ['Agua inicial y formada', m.water],
            ['CO₂ producido', m.gas],
          ].map(([name, value]) => (
            <div key={name}>
              <span>{name}</span>
              <b>{display(+value, 4)} g</b>
            </div>
          ))}
        </div>
        <p>
          La balanza registra {display(m.contents, 4)} g de contenido y {display(m.trapped, 4)} g de gas
          retenido. Incluye el CO₂ que salió para comprobar el balance. Puede haber diferencias por
          redondeo.
        </p>
        <div className="lEquation">
          {display(m.reading, 4)} g + {display(m.escaped, 4)} g = {display(m.total, 4)} g
        </div>
      </>
    )
  }
  if (kind === 'conductividad') {
    const c = conductivity(p)
    return (
      <>
        <h3>De la celda a la conductividad</h3>
        <ol>
          <li>
            {c.interpolated ? 'Interpolación lineal entre temperaturas tabuladas' : 'Punto tabulado'} a{' '}
            {p.x} °C. El agua aporta {display(c.solvent, 3)} µS/cm y el KCl, {display(c.solute, 3)}{' '}
            µS/cm. Entre 15 y 20 °C se interpola el KCl de 1 mol/kg porque falta el dato a 18 °C.
          </li>
          <li>
            K = {display(p.y)} cm / {display(p.z)} cm² = {display(c.cell, 4)} cm⁻¹. El conductímetro
            ideal registra G = κ / K = {display(c.conductance, 4)} µS. R es la inversa de G expresada en
            siemens.
          </li>
          <li>
            Al multiplicar G por K recuperas {display(c.kappa, 3)} µS/cm. Cada mS/cm equivale a 1000
            µS/cm. Se muestra la lectura a la temperatura real de la simulación, sin compensación
            automática.
          </li>
        </ol>
        <a className="xSource" href="#redes/KCl">
          Explorar la red de KCl →
        </a>
      </>
    )
  }
  return null
}
