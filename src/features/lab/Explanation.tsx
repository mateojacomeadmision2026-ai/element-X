import { precipitation, conductivity, massBalance, silverVolume } from '../../chemistry/lab/models'
import { display, smallAmount, type Conditions, type Experiment } from '../../chemistry/lab/experiments'

export function Explanation({ kind, p }: { kind: Experiment; p: Conditions }) {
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
