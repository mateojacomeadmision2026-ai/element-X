import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Box, Minus, Plus, RotateCcw, Scan } from 'lucide-react'
import {
  type Lesson,
  lessons,
  stepNames,
  findLessons,
  explain,
  snapshot,
} from '../../chemistry/lab/lewis'
import { geometry, palette } from '../../chemistry/molecules/graph'
import { num } from '../../chemistry/elements'
import { IconButton, Select } from '../../components/UI'
import { Diagram } from '../molecules/Diagram'
import { minerals } from '../../chemistry/lab/lattice'

type Solution = ReturnType<typeof explain>
const signed = (n: number) => (n > 0 ? '+' + n : String(n).replace('-', '−'))
function Explanation({
  data: d,
  index: i,
  step: k,
  item,
}: {
  data: Solution
  index: number
  step: number
  item: Lesson
}) {
  const { model: m, g, terms, center: c, changed, forms } = d
  const a = g.atoms[i],
    v = m.info[i],
    central = g.atoms[c]
  const valence = palette[a.s].valence
  const shape = geometry(g, i)
  const diatomic = g.atoms.length === 2
  const odd = m.valence % 2
  const special = m.info[c].around
  switch (k) {
    case 0:
      return (
        <>
          <p>
            Suma los electrones de valencia de cada átomo. Por cada carga negativa añade uno y por cada
            carga positiva resta uno.
          </p>
          <div className="lMath">
            {terms.map((t) => (
              <div key={t.s}>
                <span>
                  {t.s} · {t.n} × {t.v}
                </span>
                <b>{t.n * t.v} e⁻</b>
              </div>
            ))}
            {!!m.charge && (
              <div>
                <span>Ajuste por carga</span>
                <b>{signed(-m.charge)} e⁻</b>
              </div>
            )}
            <div>
              <strong>Total</strong>
              <strong>{m.valence} e⁻</strong>
            </div>
          </div>
          {!!odd && <p>El total es impar. Quedará al menos un electrón desapareado.</p>}
        </>
      )
    case 1:
      return (
        <>
          <p>
            {diatomic
              ? 'Solo hay dos átomos. No hace falta elegir un centro.'
              : item.shell
                ? 'Usamos ' +
                  central.s +
                  ' como centro y colocamos a su alrededor ' +
                  m.info[c].near.length +
                  ' vecinos.'
                : 'Hay varios centros posibles. Usamos la conectividad de ' +
                  item.name.toLowerCase() +
                  ' y destacamos un átomo con ' +
                  m.info[c].near.length +
                  ' vecinos.'}
          </p>
          <p>
            El hidrógeno ocupa posiciones terminales. En moléculas simples suele elegirse como centro el
            átomo menos electronegativo que pueda formar los enlaces necesarios.
          </p>
          <p>
            Las líneas discontinuas indican qué átomos conectar. Una fórmula puede admitir más de una
            estructura.
          </p>
        </>
      )
    case 2:
      return (
        <>
          <p>Coloca un par compartido en cada conexión del esqueleto.</p>
          <div className="lEquation">
            {g.bonds.length} × 2 = {d.singles} e⁻
          </div>
          <p>
            Quedan {m.valence} − {d.singles} = <b>{m.valence - d.singles} e⁻</b> por repartir. Cada H
            enlazado ya tiene su dueto.
          </p>
        </>
      )
    case 3:
      return (
        <>
          <p>
            Reparte los {m.valence - d.singles} electrones restantes. Completa primero las capas de los
            extremos, reserva los pares de los centros y deja visible cualquier electrón impar.
          </p>
          <div className="lEquation">
            {a.s} · {i + 1} recibe {d.initial[i]} e⁻ libres
          </div>
          <p>
            En esta distribución inicial, {a.s} · {i + 1} tiene {d.initial[i] + 2 * v.near.length}{' '}
            electrones alrededor. Toca otro átomo para revisarlo.
          </p>
        </>
      )
    case 4:
      return (
        <>
          <p>
            {d.promotions
              ? 'Convierte ' +
                d.promotions +
                (d.promotions === 1
                  ? ' par libre en un par de enlace adicional.'
                  : ' pares libres en pares de enlace adicionales.') +
                ' El total se conserva.'
              : 'Los enlaces simples bastan en esta representación.'}
          </p>
          <div className="lEquation">
            {a.s} · {i + 1} → {2 * v.used} compartidos + {v.nonbond} libres = {v.around} e⁻
          </div>
          <p>
            {special > 8
              ? 'El centro admite una representación hipervalente con ' +
                special +
                ' electrones. Es una convención de Lewis.'
              : special === 6
                ? 'El centro queda con un sexteto. Es una excepción al octeto.'
                : odd
                  ? 'Un electrón queda sin pareja. El radical no cumple todos los octetos.'
                  : 'Se completan los octetos o el dueto del hidrógeno.'}
          </p>
          {item.input === 'O2' && (
            <p>El doble enlace de Lewis no explica el paramagnetismo del O₂ en su estado triplete.</p>
          )}
        </>
      )
    case 5:
      return (
        <>
          <p>Carga formal = electrones de valencia − electrones libres − suma de órdenes de enlace.</p>
          <div className="lEquation">
            {a.s} · {i + 1} → {valence} − {v.nonbond} − {v.used} = {signed(v.formal)}
          </div>
          <p>
            Selecciona otro átomo en la figura o en la lista. La suma de las cargas formales da{' '}
            <b>{signed(m.charge)}</b>, la carga neta.
          </p>
          <p>
            La carga formal supone un reparto igual de cada par enlazante. La carga real puede diferir.
          </p>
        </>
      )
    case 6:
      return forms.length > 1 ? (
        <>
          <p>
            Compara las {forms.length} formas equivalentes. Los núcleos conservan su posición y cambia la
            distribución de electrones.
          </p>
          <div className="lEquation">
            Orden medio en {changed.length} enlaces · {num(+changed[0].toFixed(3))}
          </div>
          <p>
            La especie real es un híbrido con electrones deslocalizados. Las formas no se alternan en el
            tiempo. El trazo discontinuo del híbrido marca la fracción de enlace adicional.
          </p>
          <p>El promedio corresponde solo a las formas equivalentes representadas.</p>
        </>
      ) : (
        <>
          <p>
            Esta selección tiene una sola representación calculada. No se incluyen aquí otras posibles
            contribuciones.
          </p>
          {item.alternate && (
            <p>
              Cambia la convención de capa para comparar el reparto de cargas. Las convenciones con
              distinta ocupación del centro se muestran por separado.
            </p>
          )}
        </>
      )
    case 7:
      return (
        <>
          <p>Comprueba el balance antes de interpretar la forma.</p>
          <div className="lMath">
            <div>
              En enlaces <b>{d.shared} e⁻</b>
            </div>
            <div>
              No enlazantes <b>{m.valence - d.shared} e⁻</b>
            </div>
            <div>
              Total <b>{m.valence} e⁻</b>
            </div>
            <div>
              Carga neta <b>{signed(m.charge)}</b>
            </div>
          </div>
          <p>
            Los puntos dorados son electrones no enlazantes. Cada línea sólida representa un par
            compartido. El dibujo plano no fija la orientación espacial.
          </p>
        </>
      )
    default:
      return (
        <>
          <p>
            En VSEPR, cada vecino ocupa un dominio aunque el enlace sea múltiple. Los pares libres
            influyen en los ángulos y ocupan espacio.
          </p>
          {diatomic ? (
            <div className="lEquation">Lineal · dos átomos</div>
          ) : odd ? (
            <p>
              Este radical requiere un tratamiento especial.{' '}
              {item.input === 'NO2'
                ? 'El NO₂ es angular.'
                : 'El radical metilo es aproximadamente plano.'}{' '}
              El modelo de pares cerrados no determina su ángulo.
            </p>
          ) : item.input === 'CH3+' && i === c ? (
            <div className="lEquation">AX₃ · Trigonal plana</div>
          ) : shape ? (
            <>
              <div className="lEquation">
                {shape.notation} · {shape.name}
              </div>
              <p>
                Alrededor de {a.s} · {i + 1} hay {v.near.length} vecinos y {v.pairs} pares libres. La
                geometría electrónica es {shape.electronic.toLowerCase()}.
              </p>
            </>
          ) : (
            <p>Elige un centro con al menos dos vecinos para ver la geometría local.</p>
          )}
          <p>
            La predicción es local y aproximada. Puede cambiar por deslocalización o por restricciones de
            un anillo.
          </p>
        </>
      )
  }
}
function Walkthrough({ item }: { item: Lesson }) {
  const [step, go] = useState(0),
    [form, pick] = useState(0),
    [alt, swap] = useState(false),
    [hybrid, mix] = useState(false)
  const [zoom, scale] = useState(1),
    [epoch, reset] = useState(0)
  const d = useMemo(() => explain(item, alt, form), [item, alt, form])
  const [i, select] = useState(d.center)
  const { g, forms, model: m } = d
  const state = snapshot(g, step, d.initial)
  const shared = step < 2 ? 0 : step < 4 ? d.singles : d.shared
  const free = step < 3 ? 0 : m.valence - shared
  const mixed = hybrid && step === 6
  const navigate = (k: number) => {
    go(k)
    mix(false)
    if (k === 8) select(d.center)
  }
  return (
    <>
      <div className="lSteps" aria-label="Pasos de Lewis">
        {stepNames.map((title, k) => (
          <button
            key={title}
            title={title}
            aria-label={'Paso ' + (k + 1) + ' · ' + title}
            aria-current={k === step ? 'step' : undefined}
            className={k < step ? 'done' : ''}
            onClick={() => navigate(k)}
          >
            {k + 1}
          </button>
        ))}
      </div>
      <div className="xSplit">
        <section className="xScene lScene">
          <div className="xSceneTop">
            <div>
              <strong>{item.label}</strong>
              <small>{item.name}</small>
            </div>
            <div className="xIcons">
              <IconButton label="Alejar diagrama" onClick={() => scale((z) => Math.max(0.5, z / 1.25))}>
                <Minus />
              </IconButton>
              <IconButton
                label="Centrar diagrama"
                onClick={() => {
                  scale(1)
                  reset((n) => n + 1)
                }}
              >
                <Scan />
              </IconButton>
              <IconButton label="Acercar diagrama" onClick={() => scale((z) => Math.min(6, z * 1.25))}>
                <Plus />
              </IconButton>
            </div>
          </div>
          <Diagram
            key={epoch}
            graph={g}
            active={step > 0 ? i : -1}
            select={select}
            style="lewis"
            zoom={zoom}
            allocation={{
              ...state,
              skeleton: step === 1,
              average: mixed ? d.average : undefined,
              charges: mixed ? state.charges.map(() => 0) : state.charges,
            }}
          />
          <div className="lBottom">
            {step === 6 && forms.length > 1 ? (
              <div className="lForms">
                {forms.map((_, j) => (
                  <button
                    key={j}
                    aria-label={'Forma ' + (j + 1)}
                    aria-pressed={!mixed && form === j}
                    onClick={() => {
                      pick(j)
                      mix(false)
                    }}
                  >
                    {j + 1}
                  </button>
                ))}
                <button aria-pressed={mixed} onClick={() => mix(true)}>
                  Híbrido
                </button>
              </div>
            ) : (
              <small>
                {step === 0
                  ? 'Átomos de la fórmula'
                  : step === 1
                    ? 'Conectividad propuesta'
                    : step === 2
                      ? 'Un par por línea'
                      : step === 3
                        ? 'Distribución inicial'
                        : forms.length > 1
                          ? 'Forma ' + (form + 1) + ' de ' + forms.length
                          : 'Toca un átomo para seleccionarlo'}
              </small>
            )}
          </div>
        </section>
        <section className="xPanel lPanel">
          <small>Paso {step + 1} de 9</small>
          <h3 aria-live="polite">{stepNames[step]}</h3>
          <Explanation data={d} index={i} step={step} item={item} />
          {mixed && (
            <>
              <div className="lEquation" aria-live="polite">
                {g.atoms[i].s} · {i + 1} · Carga formal media {d.meanCharge[i] > 0 ? '+' : ''}
                {num(+d.meanCharge[i].toFixed(3)).replace('-', '−')}
              </div>
              <small>
                El esquema del híbrido omite los puntos y las cargas individuales. La media formal no
                mide la carga parcial real.
              </small>
            </>
          )}
          {step >= 3 && (step !== 6 || mixed) && (
            <Select label="Átomo de Lewis" value={i} onChange={(e) => select(+e.target.value)}>
              {g.atoms.map((a, j) => (
                <option key={j} value={j}>
                  {a.s} · {j + 1}
                  {j === d.center && g.atoms.length > 2 ? ' (centro)' : ''}
                </option>
              ))}
            </Select>
          )}
          {item.alternate && (
            <label className="lConvention">
              <input
                type="checkbox"
                checked={alt}
                onChange={() => {
                  swap(!alt)
                  pick(0)
                  mix(false)
                }}
              />
              Usar {item.alternate} e⁻ alrededor de {g.atoms[d.center].s} en vez de {item.shell}
            </label>
          )}
          <div className="row lActions">
            <button className="control" disabled={!step} onClick={() => navigate(step - 1)}>
              <ArrowLeft />
              Anterior
            </button>
            {step === 8 ? (
              <button
                className="primary"
                onClick={() => {
                  navigate(0)
                  pick(0)
                  select(d.center)
                  swap(false)
                  scale(1)
                  reset((n) => n + 1)
                }}
              >
                <RotateCcw />
                Repetir
              </button>
            ) : (
              <button className="primary" onClick={() => navigate(step + 1)}>
                Siguiente
                <ArrowRight />
              </button>
            )}
          </div>
        </section>
      </div>
      <div className="xNumbers" aria-label="Balance electrónico">
        {[
          ['Electrones', m.valence],
          ['En enlaces', shared],
          ['Libres asignados', free],
          ['Por asignar', m.valence - free - shared],
          ['Carga neta', signed(m.charge)],
        ].map(([label, n]) => (
          <div key={label}>
            <small>{label}</small>
            <b>{n}</b>
          </div>
        ))}
      </div>
      <div className="row xFoot">
        {item.cid && (
          <a href={'#moleculas/' + item.cid}>
            <Box /> Abrir modelo 3D
          </a>
        )}
        {item.cid && (
          <a
            href={'https://pubchem.ncbi.nlm.nih.gov/compound/' + item.cid}
            target="_blank"
            rel="noreferrer"
          >
            PubChem CID {item.cid} →
          </a>
        )}
        <a
          href="https://openstax.org/books/chemistry-2e/pages/7-3-lewis-symbols-and-structures"
          target="_blank"
          rel="noreferrer"
        >
          OpenStax · Lewis →
        </a>
      </div>
      <details className="xInfo">
        <summary>Alcance del generador</summary>
        <p>
          {item.shell
            ? 'Partimos de un esqueleto revisado. El algoritmo calcula la suma de órdenes de enlace a partir del total de electrones y las capas objetivo, y compara repartos por suma de cargas formales absolutas.'
            : 'Partimos de la conectividad y los órdenes de enlace del modelo elegido, y reconstruimos el reparto inicial de electrones.'}{' '}
          Se muestran ejemplos de resonancia seleccionados. No se enumeran todos los isómeros ni se
          deduce la estabilidad de una estructura.
        </p>
      </details>
    </>
  )
}
export default function Lewis({ initial }: { initial?: string }) {
  const first =
    lessons.find((e) => e.cid && String(e.cid) === initial) ?? lessons.find((e) => e.input === 'NO3-')!
  const [item, choose] = useState(first),
    [input, write] = useState(first.label)
  const [matches, list] = useState<Lesson[]>([]),
    [error, warn] = useState(''),
    [solid, route] = useState('')
  const [epoch, restart] = useState(0)
  function load(l: Lesson) {
    choose(l)
    write(l.label)
    list([])
    warn('')
    route('')
    restart((x) => x + 1)
  }
  function search() {
    try {
      const found = findLessons(input)
      if (found.length === 1) {
        load(found[0])
        return
      }
      if (found.length > 1) {
        list(found)
        warn('')
        route('')
        return
      }
      const salt = minerals.find(
        (e) => e.id === input.trim().replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 8320)),
      )
      if (salt) {
        route(salt.id)
        warn('Este sólido se describe con una red periódica y una unidad fórmula.')
        list([])
        return
      }
      throw Error(
        'No hay una conectividad revisada para esa fórmula y carga. Elige un ejemplo de la lista.',
      )
    } catch (e) {
      list([])
      route('')
      warn(e instanceof Error ? e.message : 'Fórmula inválida.')
    }
  }
  return (
    <>
      <form
        className="lSearch"
        onSubmit={(e) => {
          e.preventDefault()
          search()
        }}
      >
        <input
          type="text"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={100}
          aria-label="Fórmula de Lewis"
          placeholder="Ej. CO3^2-"
          value={input}
          onChange={(e) => {
            write(e.target.value)
            list([])
            warn('')
            route('')
          }}
        />
        <button className="primary">Generar</button>
        <Select
          label="Ejemplos de Lewis"
          value={item.id}
          onChange={(e) => load(lessons.find((t) => t.id === e.target.value)!)}
        >
          {lessons.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label} · {t.name}
            </option>
          ))}
        </Select>
      </form>
      {error ? (
        <div role="alert" className="xPanel">
          {error}{' '}
          {solid ? (
            <a href={'#redes/' + solid}>Explorar la red de {solid} →</a>
          ) : (
            <p>Escribe las cargas como NH4+, NO3- o SO4^2-. También se acepta SO₄²⁻.</p>
          )}
          <button type="button" className="link" onClick={() => load(item)}>
            Volver al ejemplo
          </button>
        </div>
      ) : matches.length ? (
        <div className="xPanel">
          <h3>Elige la estructura</h3>
          <p>
            Una fórmula puede representar distintas conectividades o configuraciones. Estas son las
            opciones revisadas.
          </p>
          <div className="row chips">
            {matches.map((m) => (
              <button key={m.id} className="control" onClick={() => load(m)}>
                {m.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <Walkthrough key={epoch} item={item} />
      )}
    </>
  )
}
