import { useEffect, useRef, type ReactNode, type ComponentProps } from 'react'
import { Star, X, ChevronDown } from 'lucide-react'
import type { Atom } from '../chemistry/elements'
import type { Store } from '../storage/profile'
export function IconButton({ label, children, ...props }: { label: string } & ComponentProps<'button'>) {
  return (
    <button className="iconButton" aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}
export function StarButton({ e, store }: { e: Atom; store: Store }) {
  const active = store.profile.favorites.includes(e.z)
  return (
    <IconButton
      label={(active ? 'Quitar de favoritos' : 'Añadir a favoritos') + ' · ' + e.name}
      onClick={() => store.favorite(e.z)}
      aria-pressed={active}
    >
      <Star className={active ? 'starred' : ''} size={19} />
    </IconButton>
  )
}
export function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={wide ? 'wide' : ''}
      aria-label={title}
      onCancel={close}
      onClick={(ev) => {
        if (ev.target === ref.current) close()
      }}
    >
      <div>
        <div className="dialogTop">
          <h2>{title}</h2>
          <IconButton label="Cerrar" onClick={close}>
            <X />
          </IconButton>
        </div>
        <div className="dialogContent">{children}</div>
      </div>
    </dialog>
  )
}
export function Select({
  label,
  children,
  icon,
  ...props
}: { label: string; icon?: ReactNode } & ComponentProps<'select'>) {
  return (
    <label className="select">
      {icon}
      <select aria-label={label} {...props}>
        {children}
      </select>
      <ChevronDown size={15} />
    </label>
  )
}
export function List({
  items,
  open,
  store,
}: {
  items: Atom[]
  open: (z: number) => void
  store: Store
}) {
  return (
    <div className="elementList">
      {items.map((e) => (
        <div key={e.z} className={'row f' + e.familyId}>
          <button onClick={() => open(e.z)}>
            <b className="badge">{e.symbol}</b>
            {e.name}
            <small>N.º {e.z}</small>
          </button>
          <StarButton e={e} store={store} />
        </div>
      ))}
    </div>
  )
}
