import { type Atom, num } from '../../chemistry/elements'
import { properties, provenance, type DetailMetric, mendeleev } from '../../chemistry/properties'
import science from '../../data/science.json'

export function precise(value: number, error: number | null) {
  const format = (x: number) => Number(x.toPrecision(14)).toString().replace('.', ',')
  return format(value) + (error === null ? '' : error === 0 ? ' (exacta)' : ' ± ' + format(error))
}
const modes: Record<string, string> = {
  A: 'Alfa (α)',
  'B-': 'Beta menos (β⁻)',
  'B+': 'Captura electrónica o β⁺',
  EC: 'Captura electrónica',
  SF: 'Fisión espontánea',
  '2B-': 'Doble beta menos (2β⁻)',
}
export function isotopeFacts(e: Atom, a: number) {
  const iso = science[e.z - 1].isotopes.find((i) => i.a === a)!
  const selected = e.isotopes.find((i) => i.a === a)!
  const decay = iso.modes.map((k) => modes[k] ?? 'Emisión de ' + k).join(' · ')
  return [
    ['Masa isotópica', precise(iso.mass, iso.error) + ' u'],
    [
      'Abundancia natural',
      selected.abundance === null ? 'Sin datos' : precise(selected.abundance, iso.abundanceError) + ' %',
    ],
    ['Vías de desintegración', selected.radioactive ? decay || 'Sin datos seleccionados' : 'No aplica'],
  ]
}
export function Facts({ rows }: { rows: string[][] }) {
  return (
    <dl>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
const groups: [string, DetailMetric[]][] = [
  [
    'Propiedades físicas',
    ['density', 'melting', 'boiling', 'heat', 'thermal', 'conductivity', 'mohs', 'crust'],
  ],
  [
    'Propiedades atómicas y químicas',
    ['mass', 'electronegativity', 'radius', 'covalent', 'ionization', 'affinity'],
  ],
]
export function Properties({ e }: { e: Atom }) {
  const extra = science[e.z - 1]
  return (
    <>
      <p>Abre una magnitud para consultar condiciones, fuente y tipo de dato.</p>
      {groups.map(([title, keys]) => (
        <section key={title}>
          <h3>{title}</h3>
          {keys.map((k) => {
            const [name, unit] = k === 'heat' ? ['Calor específico', 'J/(g·K)'] : properties[k]
            const value = k === 'heat' ? extra.heat : e[k]
            const src = provenance(e, k, value)
            return (
              <details key={k} className="scientific">
                <summary>
                  <span>{name}</span>
                  <b>{value === null ? 'Sin datos' : num(value) + ' ' + unit}</b>
                </summary>
                <p>
                  {src.conditions}{' '}
                  {k === 'mass' && e.uncertainty ? 'Incertidumbre ± ' + num(+e.uncertainty) + '.' : ''}
                </p>
                <small>
                  {src.status} · {src.reference} ·{' '}
                  <a href={src.url} target="_blank" rel="noreferrer">
                    {src.version}
                  </a>
                </small>
              </details>
            )
          })}
        </section>
      ))}
      <h3>Estructura y magnetismo</h3>
      <details className="scientific">
        <summary>
          <span>Estructura cristalina</span>
          <b>{e.crystal?.kind ?? 'Sin datos'}</b>
        </summary>
        {e.crystal ? (
          <>
            <p>
              {e.crystal.phase ?? 'Fase sólida de referencia'} · Grupo espacial n.º {e.crystal.group}.
              Parámetros de la celda en picómetros.
            </p>
            <div className="lattice">
              {e.crystal.cell.map((v, i) => (
                <span key={i}>
                  {'abc'[i]} = {num(v)}
                </span>
              ))}
            </div>
            <p>
              La tabla de referencia no precisa la temperatura de cada medida. Una misma sustancia puede
              adoptar distintas fases.
            </p>
            <a
              href={'https://www.webelements.com/' + e.crystal.slug + '/crystal_structure.html'}
              target="_blank"
              rel="noreferrer"
            >
              WebElements · {e.english} ↗
            </a>
          </>
        ) : (
          <p>No se ha seleccionado una fase cristalina con parámetros fiables para esta ficha.</p>
        )}
      </details>
      <details className="scientific">
        <summary>
          <span>Magnetismo</span>
          <b>{e.magnetic ?? 'Sin datos'}</b>
        </summary>
        <p>
          {e.magnetic === 'Ferromagnético'
            ? 'Los momentos magnéticos pueden alinearse en dominios y conservar una magnetización.'
            : e.magnetic === 'Antiferromagnético'
              ? 'Los momentos vecinos pueden ordenarse en sentidos opuestos.'
              : e.magnetic === 'Paramagnético'
                ? 'La muestra es atraída débilmente por un campo magnético.'
                : e.magnetic === 'Diamagnético'
                  ? 'La muestra responde con una magnetización débil opuesta al campo aplicado.'
                  : 'Sin clasificación seleccionada.'}{' '}
          La fase, la temperatura y el entorno químico pueden cambiar esta respuesta. La fuente no indica
          una temperatura individual.
        </p>
        <a
          href="https://periodictable.com/Properties/A/MagneticType.html"
          target="_blank"
          rel="noreferrer"
        >
          PeriodicTable.com · Magnetic Type ↗
        </a>
      </details>
      <h3>Ionizaciones sucesivas</h3>
      {extra.energies.length ? (
        <>
          <small>Cada paso extrae un electrón de la especie gaseosa indicada. Energías en eV.</small>
          {extra.energies.map(({ charge, energy, error, kind }) => (
            <div key={charge} className="ionStep">
              <span>
                {e.symbol}
                {charge > 0 && <sup>{charge > 1 ? charge : ''}+</sup>}
              </span>
              <div>
                <b>{precise(energy, error)}</b>
                <small>{kind}</small>
              </div>
              <i style={{ width: (energy / extra.energies.at(-1)!.energy) * 100 + '%' }} />
            </div>
          ))}
        </>
      ) : (
        <p>Sin energías disponibles.</p>
      )}
      <p>
        Se incluyen hasta cuatro etapas. ± indica la incertidumbre publicada cuando está disponible. Los
        registros tabulados pueden incluir estimaciones.{' '}
        <a href={mendeleev} target="_blank" rel="noreferrer">
          Mendeleev 1.4.0
        </a>
      </p>
    </>
  )
}
