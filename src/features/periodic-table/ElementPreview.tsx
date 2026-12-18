import { ArrowRight } from 'lucide-react'
import { AtomArt } from '../../components/AtomArt'
import { StarButton } from '../../components/UI'
import { type Atom, num, massLabel, configuration, singular } from '../../chemistry/elements'
import { type Metric, properties, phase } from '../../chemistry/properties'
import type { Store } from '../../storage/profile'

type Props = {
  e: Atom
  temp: number
  metric: Metric | null
  store: Store
  open: (z: number) => void
  atlas: (z: number) => void
}
export function ElementPreview({ e, temp, metric, store, open, atlas }: Props) {
  return (
    <div className={'hero f' + e.familyId}>
      <button
        className="artButton"
        aria-label={'Ver ' + e.name + ' en Atlas 3D'}
        onClick={() => atlas(e.z)}
      >
        <AtomArt e={e} />
      </button>
      <button className="featureTile" onClick={() => open(e.z)}>
        <span>{e.z}</span>
        <strong>{e.symbol}</strong>
        <small>{massLabel(e)}</small>
      </button>
      <div className="featureInfo">
        <div className="row">
          <h2>{e.name}</h2>
          <StarButton store={store} e={e} />
        </div>
        <span className="meta">
          <b>{singular[e.familyId]}</b> · {phase(e, temp)}
        </span>
        {metric ? (
          <div className="config">
            {num(e[metric])} {properties[metric][1]}
          </div>
        ) : (
          <div className="config">{configuration(e, e.z <= 10)}</div>
        )}
        <button className="link" onClick={() => open(e.z)}>
          Ver ficha <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}
