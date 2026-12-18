import { useState } from 'react'
import { Trash2, WandSparkles, Unlink, Move3d } from 'lucide-react'
import { bySymbol, num } from '../../chemistry/elements'
import {
  bondBetween,
  distance,
  connect,
  removeSite,
  updateSite,
  palette,
  chargeLabel,
  neighbors,
  type Graph,
} from '../../chemistry/molecules/graph'
import { addSite, fillHydrogens } from '../../chemistry/molecules/edit'
import { Select, IconButton } from '../../components/UI'
import type { Selection } from './Diagram'

const orders = ['Sin enlace', 'Simple', 'Doble', 'Triple']
export default function Tools({
  graph: g,
  active: i,
  select,
  edit,
}: Selection & { edit: (action: () => Graph, next?: number) => void }) {
  const [order, setOrder] = useState(1)
  const [second, setSecond] = useState(-1)
  const [more, toggle] = useState(false)
  const [adjust, move] = useState(false)
  const atom = g.atoms[i]
  const ids = g.atoms.map((_, k) => k)
  const label = (k: number) => g.atoms[k].s + ' · ' + (k + 1) + chargeLabel(g.atoms[k].q)
  const option = (k: number) => (
    <option key={k} value={k}>
      {label(k)}
    </option>
  )
  const target =
    second !== i && g.atoms[second] ? second : (neighbors(g, i)[0]?.index ?? ids.find((k) => k !== i))
  const current = target === undefined ? 0 : (bondBetween(g, i, target)?.order ?? 0)
  const symbols = Object.keys(palette)
  return (
    <aside className="mToolsPanel">
      <div>
        <div className="mTitle">Átomo activo {atom && <small>{bySymbol.get(atom.s)?.name}</small>}</div>
        {atom ? (
          <div className="row">
            <Select
              label="Átomo activo"
              value={i}
              onChange={(e) => {
                select(+e.target.value)
                setSecond(-1)
              }}
            >
              {ids.map(option)}
            </Select>
            <Select
              label="Carga formal"
              value={atom.q}
              onChange={(e) => edit(() => updateSite(g, i, { q: +e.target.value }))}
            >
              {[-1, 0, 1].map((q) => (
                <option key={q} value={q}>
                  Carga {q > 0 ? '+1' : q}
                </option>
              ))}
            </Select>
            <IconButton label="Mover átomo" aria-pressed={adjust} onClick={() => move(!adjust)}>
              <Move3d />
            </IconButton>
            <IconButton
              label="Eliminar átomo"
              onClick={() => edit(() => removeSite(g, i), Math.max(0, i - 1))}
            >
              <Trash2 />
            </IconButton>
          </div>
        ) : (
          <small>No hay átomos en el espacio de trabajo.</small>
        )}
        {adjust && atom && (
          <div className="mAxis">
            {(['x', 'y', 'z'] as const).map((axis) => (
              <div key={axis}>
                <small>
                  {axis.toUpperCase()} · {num(+atom[axis].toFixed(2))} Å
                </small>
                <div className="row">
                  {[-1, 1].map((dir) => (
                    <button
                      className="control"
                      key={dir}
                      aria-label={(dir === 1 ? 'Aumentar ' : 'Disminuir ') + axis}
                      onClick={() => edit(() => updateSite(g, i, { [axis]: atom[axis] + dir * 0.15 }))}
                    >
                      {dir === 1 ? '+' : '−'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div>
        <div className="mTitle">
          Añadir átomo{' '}
          <Select
            label="Enlace al añadir"
            disabled={!atom}
            value={atom ? order : 0}
            onChange={(e) => setOrder(+e.target.value)}
          >
            {orders.map((o, j) => (
              <option key={o} value={j}>
                {o}
              </option>
            ))}
          </Select>
        </div>
        <div className="mPalette">
          {symbols.slice(0, more ? symbols.length : 8).map((s) => (
            <button
              key={s}
              title={bySymbol.get(s)?.name}
              aria-label={'Añadir ' + s}
              onClick={() =>
                edit(() => addSite(g, i, s, order), atom && order && s === 'H' ? i : g.atoms.length)
              }
            >
              <i style={{ background: palette[s].color }} />
              {s}
            </button>
          ))}
          <button
            className="mMore"
            aria-label="Más elementos"
            aria-expanded={more}
            onClick={() => toggle(!more)}
          >
            {more ? 'Menos' : '+5'}
          </button>
        </div>
        <button className="control mFill" disabled={!atom} onClick={() => edit(() => fillHydrogens(g))}>
          <WandSparkles />
          Completar H
        </button>
      </div>
      <div>
        <div className="mTitle">
          Enlace{' '}
          {target !== undefined && <small>{num(+distance(atom, g.atoms[target]).toFixed(3))} Å</small>}
        </div>
        {target === undefined ? (
          <small>Añade un segundo átomo para editar el enlace.</small>
        ) : (
          <>
            <div className="row mPair">
              <b>{label(i)}</b>
              <span>→</span>
              <Select label="Segundo átomo" value={target} onChange={(e) => setSecond(+e.target.value)}>
                {ids.filter((k) => k !== i).map(option)}
              </Select>
              <IconButton
                disabled={!current}
                label="Quitar enlace"
                onClick={() => edit(() => connect(g, i, target, 0))}
              >
                <Unlink />
              </IconButton>
            </div>
            <div className="row mOrders">
              {orders.slice(1).map((o, j) => (
                <button
                  key={o}
                  className="control"
                  aria-pressed={current === j + 1}
                  disabled={current === j + 1}
                  onClick={() => edit(() => connect(g, i, target, j + 1))}
                >
                  {o}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
