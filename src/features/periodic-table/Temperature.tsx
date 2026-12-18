import { useState } from 'react'
import { Select } from '../../components/UI'
import { kelvin, temperature, type Unit } from '../../chemistry/properties'

export function Temperature({ temp, heat }: { temp: number; heat: (k: number) => void }) {
  const [unit, setUnit] = useState<Unit>('K')
  const [input, edit] = useState<string | null>(null)
  return (
    <div className="temp row">
      <label>
        Temperatura{' '}
        <input
          type="number"
          step="any"
          value={input ?? +temperature(temp, unit).toFixed(4)}
          onChange={(ev) => {
            edit(ev.target.value)
            const next = kelvin(ev.target.valueAsNumber, unit)
            if (Number.isFinite(next)) heat(next)
          }}
          onBlur={() => edit(null)}
        />
      </label>
      <Select
        label="Unidad de temperatura"
        value={unit}
        onChange={(ev) => setUnit(ev.target.value as Unit)}
      >
        {['K', '°C', '°F'].map((u) => (
          <option key={u}>{u}</option>
        ))}
      </Select>
      <input
        type="range"
        min="1"
        max="6000"
        aria-label="Temperatura en kelvin"
        value={temp}
        onChange={(ev) => heat(+ev.target.value)}
      />
      <button className="subtle" onClick={() => heat(298.15)}>
        25 °C
      </button>
      <small>Modelo a 101,325 kPa · 0 &lt; T ≤ 6000 K</small>
    </div>
  )
}
