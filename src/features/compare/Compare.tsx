import { useState } from 'react'
import { Download, Printer, X } from 'lucide-react'
import { byZ, elements, num, configuration, singular, massLabel } from '../../chemistry/elements'
import { properties, metrics, type Metric } from '../../chemistry/properties'
import { download } from '../../storage/profile'
import { Select } from '../../components/UI'

type Props = { selection: number[]; select: (value: number[]) => void; open: (z: number) => void }
export default function Compare({ selection, select, open }: Props) {
  const [key, metric] = useState<Metric>('electronegativity')
  const items = selection.map(byZ)
  const max = Math.max(0, ...items.map((e) => e[key] ?? 0))
  const rows = [
    ['Elemento', ...items.map((e) => e.name)],
    ['Número atómico', ...items.map((e) => String(e.z))],
    ['Familia', ...items.map((e) => singular[e.familyId])],
    ['Configuración', ...items.map((e) => configuration(e))],
    ['Estado a 25 °C · 1 atm', ...items.map((e) => e.state)],
    ['Oxidación', ...items.map((e) => e.oxidation ?? '—')],
    ['Red cristalina', ...items.map((e) => e.crystal?.kind ?? '—')],
    ['Magnetismo', ...items.map((e) => e.magnetic ?? '—')],
    ...metrics.map((m) => [
      properties[m][0] + ' (' + properties[m][1] + ')',
      ...items.map((e) => (m === 'mass' ? massLabel(e) : num(e[m]))),
    ]),
  ]
  function csv() {
    const contents = rows
      .map((row) =>
        row
          .map(
            (cell) =>
              '"' +
              (/^[+\-=@]/.test(cell) && cell !== '—' ? "'" : '') +
              cell.replaceAll('"', '""') +
              '"',
          )
          .join(';'),
      )
      .join('\r\n')
    download('element-x.csv', '\uFEFF' + contents, 'text/csv;charset=utf-8')
  }
  const [a, b] = items.map((e) => e[key])
  return (
    <>
      <div className="row chips">
        {items.map((e) => (
          <button
            className={'control f' + e.familyId}
            key={e.z}
            aria-label={'Quitar ' + e.name}
            onClick={() => select(selection.filter((z) => z !== e.z))}
          >
            <b>{e.symbol}</b>
            <X size={14} />
          </button>
        ))}
        {selection.length < 6 && (
          <Select
            label="Añadir elemento"
            value=""
            onChange={(ev) => select([...selection, +ev.target.value])}
          >
            <option disabled value="">
              + Añadir elemento
            </option>
            {elements
              .filter((e) => !selection.includes(e.z))
              .map((e) => (
                <option key={e.z} value={e.z}>
                  {e.z} · {e.name} ({e.symbol})
                </option>
              ))}
          </Select>
        )}
      </div>
      {items.length < 2 ? (
        <p>Elige de dos a seis elementos para comparar sus propiedades.</p>
      ) : (
        <>
          <div className="row chartControls">
            <Select
              label="Propiedad comparada"
              value={key}
              onChange={(ev) => metric(ev.target.value as Metric)}
            >
              {metrics.map((k) => (
                <option key={k} value={k}>
                  {properties[k][0]}
                </option>
              ))}
            </Select>
            <button className="control" onClick={csv}>
              <Download />
              CSV
            </button>
            <button className="control" onClick={() => window.print()}>
              <Printer />
              Imprimir
            </button>
          </div>
          <div className="bars">
            {items.map((e) => (
              <div key={e.z} className={'f' + e.familyId}>
                <strong>{e.symbol}</strong>
                <span>
                  <i style={{ width: (max ? (100 * (e[key] ?? 0)) / max : 0) + '%' }} />
                </span>
                <small>{e[key] === null ? 'Sin datos' : num(e[key]) + ' ' + properties[key][1]}</small>
              </div>
            ))}
          </div>
          {items.length === 2 && a != null && b != null && key !== 'mohs' && (
            <p>
              Diferencia absoluta de {num(Math.abs(b - a))} {properties[key][1]}.
              {key !== 'electronegativity' &&
                a > 0 &&
                ' Variación respecto a ' + items[0].symbol + ' de ' + num(((b - a) * 100) / a) + ' %.'}
            </p>
          )}
          <p>{properties[key][2]}</p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Propiedad</th>
                  {items.map((e) => (
                    <th key={e.z}>
                      <button className="link" onClick={() => open(e.z)}>
                        {e.symbol} ↗
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, ...values]) => (
                  <tr key={name}>
                    <th>{name}</th>
                    {values.map((v, i) => (
                      <td key={i}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            «—» indica ausencia de datos. Los enteros entre corchetes son números másicos y se excluyen
            del gráfico de pesos. {properties.density[2]} Transiciones a 1 atm y conductividad térmica a
            25 °C.
          </p>
        </>
      )}
    </>
  )
}
