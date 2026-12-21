import { catalog } from '../chemistry/calculators/catalog'
import { aqueousTitles } from '../chemistry/lab/conditions'
import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import {
  Grid3X3,
  FlaskConical,
  Boxes,
  Workflow,
  Network,
  Orbit,
  Atom,
  Calculator,
  History,
  Star,
  Sun,
  Moon,
  Settings,
  BookOpen,
  Search,
  CloudCheck,
  X,
} from 'lucide-react'
import { byZ, search, normalize } from '../chemistry/elements'
import { useProfile } from '../storage/profile'
import { Modal, List, IconButton } from '../components/UI'
import PeriodicTable from '../features/periodic-table/PeriodicTable'
import Guide from '../features/settings/Guide'
import SettingsPane from '../features/settings/SettingsPane'
const Laboratory = lazy(() => import('../features/lab/Laboratory'))
const Molecules = lazy(() => import('../features/molecules/Builder'))
const Lab = lazy(() => import('../features/quantum-orbitals/Lab'))
function orbitals(n: number, index: number) {
  go('orbitales/' + n + '/' + index)
}
const Atlas = lazy(() => import('../features/atomic-viewer/Atlas'))
const Detail = lazy(() => import('../features/element-detail/Detail'))
const Compare = lazy(() => import('../features/compare/Compare'))
const CalculatorPane = lazy(() => import('../features/calculators/CalculatorPane'))
const sections = [
  { id: 'tabla', name: 'Tabla', title: 'Tabla periódica', Icon: Grid3X3 },
  { id: 'atlas', name: 'Atlas 3D', title: 'Atlas atómico', Icon: Atom },
  { id: 'orbitales', name: 'Orbitales', title: 'Orbitales cuánticos', Icon: Orbit },
  { id: 'moleculas', name: 'Moléculas', title: 'Constructor molecular', Icon: Network },
  { id: 'laboratorio', name: 'Laboratorio', title: 'Laboratorio virtual', Icon: FlaskConical },
  { id: 'calculos', name: 'Cálculos', title: 'Calculadoras químicas', Icon: Calculator },
  { id: 'favoritos', name: 'Favoritos', title: 'Favoritos', Icon: Star },
  { id: 'historial', name: 'Historial', title: 'Historial de consultas', Icon: History },
  { id: 'guia', name: 'Guía', title: 'Guía y fuentes', Icon: BookOpen },
]
function route() {
  return location.hash.slice(1) || 'tabla'
}
function go(id: string) {
  if (route() !== id) location.hash = id
}
export default function App() {
  const store = useProfile()
  const { profile, patch, visit } = store
  const [path, setPath] = useState(route)
  const [q, query] = useState('')
  const [focused, focus] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const [cached, setCached] = useState(false)
  const [expanded, expand] = useState(false)
  const [selection, select] = useState<number[]>([])
  const [section, num] = path.split('/')
  const current = byZ(Number(num)) ?? byZ(profile.last)
  const results = search(q).slice(0, 6)
  const lab = ['laboratorio', 'redes', 'lewis'].includes(section)
  const tools = sections
    .slice(1)
    .concat([
      ...Object.entries(aqueousTitles).map(([id, title]) => ({
        id: 'laboratorio/' + id,
        title,
        name: id,
        Icon: FlaskConical,
      })),
      { id: 'lewis', name: 'Lewis', title: 'Lewis y resonancia', Icon: Workflow },
      { id: 'redes', name: 'Redes', title: 'Redes iónicas', Icon: Boxes },
      {
        id: 'laboratorio/redox',
        name: 'redox oxidación reducción electrones oxidante reductor',
        title: 'Oxidación y reducción',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/pilas',
        name: 'pila voltímetro Daniell Nernst ánodo cátodo electroquímica',
        title: 'Pilas electroquímicas',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/difusion',
        name: 'difusión molecular sonda Fick',
        title: 'Difusión molecular',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/osmosis',
        name: 'ósmosis membrana presión osmótica',
        title: 'Presión osmótica',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/boyle',
        name: 'Boyle compresión isotérmica',
        title: 'Ley de Boyle',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/charles',
        name: 'Charles isobárica',
        title: 'Ley de Charles',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/gaylussac',
        name: 'Gay Lussac Gay-Lussac isocórica',
        title: 'Ley de Gay-Lussac',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/avogadro',
        name: 'Avogadro volumen molar',
        title: 'Ley de Avogadro',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/estados',
        name: 'hielo fusión solidificación vaporización condensación calor latente',
        title: 'Cambios de estado',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/calentamiento',
        name: 'ebullición vapor placa calor sensible energía temperatura cronómetro',
        title: 'Curva de calentamiento',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/calorimetria',
        name: 'calorímetro equilibrio térmico baño calor específico',
        title: 'Calorimetría',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/exotermicas',
        name: 'exotérmica libera calor entalpía Hess',
        title: 'Reacciones exotérmicas',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/endotermicas',
        name: 'endotérmica absorbe calor entalpía Hess',
        title: 'Reacciones endotérmicas',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/velocidad',
        name: 'cinética vida media orden de reacción ciclobutano',
        title: 'Velocidad de reacción',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/activacion',
        name: 'Arrhenius barrera activación',
        title: 'Energía de activación',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/catalizadores',
        name: 'catalizador catálisis barrera',
        title: 'Catalizadores',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/equilibrio',
        name: 'reversible equilibrio dinámico',
        title: 'Equilibrio químico',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/lechatelier',
        name: 'le chatelier presión compresión dímero NO2 N2O4',
        title: 'Principio de Le Châtelier',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/precipitacion',
        name: 'haluros precipitado probeta tubo de ensayo AgCl AgBr',
        title: 'Precipitación',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/masa',
        name: 'matraz balanza conservación de masa CO₂',
        title: 'Conservación de la masa',
        Icon: FlaskConical,
      },
      {
        id: 'laboratorio/conductividad',
        name: 'conductímetro electrodos KCl',
        title: 'Conductividad de soluciones',
        Icon: FlaskConical,
      },
      ...Object.entries(catalog).map(([id, name]) => ({
        id: 'calculos/' + id,
        title: 'Calcular · ' + name,
        name: id,
        Icon: Calculator,
      })),
    ])
    .filter((s) =>
      normalize(
        s.title +
          ' ' +
          s.name +
          (s.id === 'laboratorio'
            ? ' titulación pH disolución sales dilución gases ideales experimentos'
            : '') +
          (s.id === 'calculos' ? ' masa molar composición fórmulas balanceo ecuaciones' : ''),
      ).includes(normalize(q)),
    )
  const modalTitle =
    sections.find((s) => s.id === section && s.id !== 'tabla')?.title ??
    (
      {
        lewis: 'Laboratorio virtual',
        redes: 'Laboratorio virtual',
        ficha: 'Ficha del elemento',
        ajustes: 'Configuración',
        comparar: 'Comparar elementos',
      } as Record<string, string>
    )[section]
  useEffect(() => {
    const sync = () => setPath(route())
    const key = (ev: KeyboardEvent) => {
      if (
        (ev.metaKey || ev.ctrlKey) &&
        ev.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog')
      ) {
        ev.preventDefault()
        input.current?.focus()
      }
      if (ev.key === 'Escape' && !document.querySelector('dialog')) {
        focus(false)
        input.current?.blur()
        expand(false)
      }
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('keydown', key)
    if (import.meta.env.PROD && 'serviceWorker' in navigator)
      navigator.serviceWorker.ready.then(() => setCached(true))
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    document.title =
      'ELEMENT X · ' + (section === 'ficha' ? current.name : (modalTitle ?? 'Tabla periódica'))
  }, [section, current, modalTitle])
  function clear() {
    query('')
    focus(false)
    input.current?.blur()
  }
  function open(z: number) {
    clear()
    visit(z)
    go('ficha/' + z)
  }
  function atlas(z: number) {
    visit(z)
    go('atlas/' + z)
  }
  function compare(z: number) {
    select((p) => (p.includes(z) ? p : [z, ...p].slice(0, 6)))
    go('comparar')
  }
  function close() {
    location.replace('#tabla')
    setPath('tabla')
  }
  const dark = profile.theme === 'dark'
  if (!store.ready) return <div className="loading">ELEMENT X</div>
  return (
    <div className={expanded ? 'app expanded' : 'app'}>
      <header>
        <button
          className="brand"
          onClick={() => {
            clear()
            close()
          }}
          aria-label="Element X, inicio"
        >
          <img src="./icons/logo.svg" alt="" />
          <span>
            ELEMENT <b>X</b>
          </span>
        </button>
        <div
          className="search"
          onBlur={(ev) => {
            if (!ev.currentTarget.contains(ev.relatedTarget)) focus(false)
          }}
        >
          <Search size={19} />
          <input
            ref={input}
            value={q}
            onFocus={() => focus(true)}
            onChange={(ev) => {
              query(ev.target.value)
              focus(true)
            }}
            aria-label="Buscar elementos y herramientas"
            placeholder={
              matchMedia('(max-width: 780px)').matches
                ? 'Buscar elemento…'
                : 'Buscar elemento, símbolo o número atómico...'
            }
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' && q) {
                if (results[0]) open(results[0].z)
                else if (tools[0]) {
                  go(tools[0].id)
                  clear()
                }
              }
            }}
          />
          {q ? (
            <IconButton label="Borrar búsqueda" onClick={clear}>
              <X size={16} />
            </IconButton>
          ) : (
            <kbd>⌘ K</kbd>
          )}
          {focused && q && (
            <div className="suggestions">
              <List store={store} items={results} open={open} />
              {tools.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    go(s.id)
                    clear()
                  }}
                >
                  <s.Icon />
                  {s.title}
                </button>
              ))}
              {!results.length && !tools.length && <p>Sin resultados para «{q}».</p>}
            </div>
          )}
        </div>
        <div className="actions">
          {cached && (
            <span className="offline">
              <CloudCheck size={18} />
              Disponible sin conexión
            </span>
          )}
          <IconButton
            label={dark ? 'Activar modo claro' : 'Activar modo oscuro'}
            onClick={() => patch({ theme: dark ? 'light' : 'dark' })}
          >
            {dark ? <Sun /> : <Moon />}
          </IconButton>
          <IconButton label="Configuración" onClick={() => go('ajustes')}>
            <Settings />
          </IconButton>
        </div>
      </header>
      <nav aria-label="Módulos">
        {sections.map(({ id, name, Icon }) => (
          <button
            key={id}
            onClick={() => {
              clear()
              go(id)
            }}
            aria-current={section === id || (lab && id === 'laboratorio') ? 'page' : undefined}
            aria-label={name}
            data-module={id}
          >
            <Icon />
            <span>{name}</span>
            {id === 'laboratorio' && <span className="xShort">Lab</span>}
          </button>
        ))}
      </nav>
      <main>
        {store.error && (
          <p role="alert">
            El almacenamiento local no está disponible. Exporta tus datos antes de salir.
          </p>
        )}
        <PeriodicTable
          {...{ store, open, atlas, expanded, expand }}
          term={q}
          clear={clear}
          compare={() => go('comparar')}
        />
      </main>
      {modalTitle && (
        <Modal
          key={section === 'laboratorio' ? path : section}
          title={modalTitle}
          close={close}
          wide={
            lab ||
            section === 'calculos' ||
            ['comparar', 'atlas', 'orbitales', 'moleculas'].includes(section)
          }
        >
          <Suspense fallback={<p>Cargando…</p>}>
            {section === 'ficha' && (
              <Detail key={current.z} e={current} {...{ store, open, atlas, compare, orbitals }} />
            )}
            {section === 'atlas' && <Atlas e={current} choose={atlas} open={open} orbitals={orbitals} />}
            {section === 'orbitales' && (
              <Lab key={path} n={Number(num)} index={Number(path.split('/')[2])} />
            )}
            {section === 'moleculas' && <Molecules initial={Number(num)} key={path} />}
            {lab && <Laboratory store={store} path={path} key={path} />}
            {section === 'calculos' && <CalculatorPane store={store} path={path} />}
            {section === 'comparar' && <Compare selection={selection} select={select} open={open} />}
            {section === 'guia' && <Guide />}
            {section === 'ajustes' && (
              <SettingsPane store={store} cached={cached} guide={() => go('guia')} />
            )}
            {['favoritos', 'historial'].includes(section) && (
              <>
                {section === 'historial' && !!profile.recent.length && (
                  <button className="subtle" onClick={() => patch({ recent: [] })}>
                    Borrar historial
                  </button>
                )}
                <List
                  store={store}
                  open={open}
                  items={(section === 'favoritos' ? profile.favorites : profile.recent).map(byZ)}
                />
                {!(section === 'favoritos' ? profile.favorites : profile.recent).length && (
                  <p>
                    {section === 'favoritos'
                      ? 'Pulsa la estrella de un elemento para guardarlo aquí.'
                      : 'Las fichas que consultes aparecerán aquí.'}
                  </p>
                )}
              </>
            )}
          </Suspense>
        </Modal>
      )}
    </div>
  )
}
