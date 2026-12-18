import { num } from '../../chemistry/elements'
import { geometry, inspect, type Entry, type Graph } from '../../chemistry/molecules/graph'

export default function Analysis({
  graph: g,
  active: i,
  result: r,
  entry,
}: {
  graph: Graph
  active: number
  result: ReturnType<typeof inspect>
  entry?: Entry
}) {
  const shape = geometry(g, i)
  const site = r.info[i]
  const center = g.atoms[i].s + ' · ' + (i + 1)
  const counts = [1, 2, 3].map((n) => g.bonds.filter((b) => b.order === n).length)
  const angleRange = shape
    ? [...new Set(shape.angles.map((n) => +n.toFixed(1)))]
        .sort((a, b) => a - b)
        .map((n) => num(n) + '°')
        .join(' · ')
    : ''
  return (
    <>
      <div className="mStats">
        {[
          [num(+r.total.toFixed(4)) + ' g/mol', 'Masa molar'],
          [g.atoms.length, 'Átomos'],
          [g.bonds.length, 'Enlaces'],
          [r.charge > 0 ? '+' + r.charge : r.charge, 'Carga neta'],
          [r.valence, 'e⁻ de valencia'],
        ].map(([n, name]) => (
          <div key={name}>
            <small>{name}</small>
            <b>{n}</b>
          </div>
        ))}
      </div>
      <details className="mData">
        <summary>
          Geometría local · {center}{' '}
          <span>
            {shape
              ? shape.name + ' · ' + shape.notation
              : site.open
                ? 'Revisar valencia'
                : 'Sin centro VSEPR'}
          </span>
        </summary>
        <p>
          El modelo VSEPR predice cómo se distribuyen los dominios electrónicos para reducir la
          repulsión. Cada enlace cuenta como un dominio aunque sea múltiple. Los pares libres también
          ocupan espacio. La forma molecular solo describe la disposición de los átomos.
        </p>
        <p>
          En {center} hay {site.near.length} vecinos y {site.pairs} pares libres. Carga formal{' '}
          {site.formal > 0 ? '+' : ''}
          {site.formal}.
        </p>
        {shape ? (
          <>
            <p>
              Geometría electrónica <b>{shape.electronic.toLowerCase()}</b>. Geometría molecular{' '}
              <b>{shape.name.toLowerCase()}</b>.
            </p>
            <p>Ángulos entre enlaces en estas coordenadas, redondeados a 0,1°</p>
            <b>{angleRange}</b>
          </>
        ) : (
          <p>
            Se necesitan al menos dos vecinos y un entorno de valencia compatible con los casos
            tabulados.
          </p>
        )}
        <p>
          La forma prevista por VSEPR puede diferir de las posiciones dibujadas. El editor no minimiza la
          energía.
        </p>
      </details>
      <details className="mData">
        <summary>
          Composición y enlaces{' '}
          <span>
            {r.fragments > 1 ? r.fragments + ' fragmentos' : r.rows.map((row) => row.symbol).join(' · ')}
          </span>
        </summary>
        {r.rows.map((row) => (
          <div className="mMass" key={row.symbol}>
            <b>
              {row.symbol} × {row.count}
            </b>
            <div>
              <i style={{ background: 'var(--blue)', width: row.percent + '%' }} />
            </div>
            <span>{num(+row.percent.toFixed(2))} %</span>
          </div>
        ))}
        <p>
          Fracciones en masa con pesos atómicos abreviados. Se omite la pequeña corrección de masa por
          carga.
        </p>
        <p>
          Enlaces simples {counts[0]} · dobles {counts[1]} · triples {counts[2]}. La vista de Lewis
          muestra una distribución de electrones según los enlaces y las cargas elegidas. Puede haber
          otras formas resonantes.
        </p>
        <p>
          La suma de órdenes de enlace se limita según los electrones de valencia y la carga. Se
          considera dueto para H, sexteto para B neutro y octeto para C, N, O, Si y F. Se admiten
          valencias ampliadas en P, S, Cl, Br, I y Xe. La carga formal por átomo se limita a −1, 0 o +1.
        </p>
      </details>
      <div className="mOrigin">
        {entry ? (
          <>
            <a
              href={'https://pubchem.ncbi.nlm.nih.gov/compound/' + entry.cid}
              target="_blank"
              rel="noreferrer"
            >
              PubChem CID {entry.cid} ↗
            </a>{' '}
            · {entry.ideal ? 'Geometría didáctica idealizada' : 'Coordenadas calculadas por PubChem3D'} ·{' '}
            <code>{entry.key}</code>
          </>
        ) : (
          <>Modelo personal · Las coordenadas añadidas son aproximadas.</>
        )}
        <p>
          {r.open > 0 && 'Centros con capa incompleta o electrones desapareados · ' + r.open + '. '}
          {r.fragments > 1 && 'Hay fragmentos sin conectar. '}Las reglas de valencia por sí solas no
          demuestran estabilidad química.
        </p>
      </div>
    </>
  )
}
