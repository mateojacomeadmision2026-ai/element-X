import { physicalPlots } from './physicalPractices'
import { diffusion, osmosis, gasReference } from './physical'
import { aqueousPlots, aqueousKnots } from './aqueous'
import { controls, isAqueous, isPhysical, type ChartKind, type Conditions } from './conditions'
import {
  reactionHeat,
  kinetics,
  arrhenius,
  catalysis,
  equilibrium,
  shift,
  observations,
} from './reactions'

type Values = [number, number?, number?]
type Row = { x: number; y: number; other?: number; third?: number }
export type Plot = {
  label: string
  axis: string
  primary: string
  secondary?: string
  tertiary?: string
  at: (x: number) => Values
}
export function reactionPlots(kind: ChartKind, p: Conditions): Plot[] {
  if (isAqueous(kind)) return aqueousPlots(kind, p)
  if (isPhysical(kind)) return physicalPlots(kind, p)
  switch (kind) {
    case 'exotermicas':
    case 'endotermicas': {
      const heatAt = (x: number) => reactionHeat(kind, { ...p, x })
      return [
        {
          label: 'Calor',
          axis: 'Calor (J)',
          primary: 'Reacción',
          secondary: 'Baño',
          at: (x) => {
            const q = heatAt(x).heat
            return [q, -q]
          },
        },
        {
          label: 'Temperatura',
          axis: 'Temperatura (°C)',
          primary: 'Baño',
          at: (x) => [heatAt(x).temperature],
        },
      ]
    }
    case 'velocidad': {
      const real = p.variant === 'ciclobutano'
      const modes: Plot[] = [
        {
          label: 'Concentración',
          axis: 'Concentración (mol/L)',
          primary: real ? 'C₄H₈' : 'A',
          secondary: real ? 'C₂H₄' : 'B',
          at: (x) => {
            const m = kinetics({ ...p, x })
            return [m.a, m.b]
          },
        },
        {
          label: 'Velocidad',
          axis: 'Desaparición (mmol/(L·s))',
          primary: 'Instantánea',
          secondary: 'Media',
          at: (x) => {
            const m = kinetics({ ...p, x })
            return [1000 * m.rate, 1000 * m.mean]
          },
        },
      ]
      if (!real)
        modes.push({
          label: 'Tres órdenes',
          axis: '[A] (mol/L)',
          primary: 'Orden cero',
          secondary: 'Primer orden',
          tertiary: 'Segundo orden',
          at: (x) => [
            kinetics({ ...p, x, variant: 'cero' }).a,
            kinetics({ ...p, x, variant: 'primero' }).a,
            kinetics({ ...p, x, variant: 'segundo' }).a,
          ],
        })
      return modes
    }
    case 'activacion':
      return [
        {
          label: 'Constante',
          axis: 'k (L/(mol·s))',
          primary: 'Estimación',
          at: (x) => [arrhenius({ ...p, x }).k],
        },
      ]
    case 'catalizadores': {
      const primary = p.variant === 'con' ? 'Con catalizador' : 'Sin catalizador'
      const secondary = p.variant === 'con' ? 'Sin catalizador' : 'Con catalizador'
      return [
        {
          label: 'Producto',
          axis: '[B] (mol/L)',
          primary,
          secondary,
          at: (x) => {
            const m = catalysis({ ...p, x })
            return [m.selected.b, m.other.b]
          },
        },
        {
          label: 'Velocidad',
          axis: 'Velocidad neta (mmol/(L·s))',
          primary,
          secondary,
          at: (x) => {
            const m = catalysis({ ...p, x })
            return [1000 * m.selected.net, 1000 * m.other.net]
          },
        },
      ]
    }
    case 'equilibrio':
      return [
        {
          label: 'Concentración',
          axis: 'Concentración (mol/L)',
          primary: 'B',
          secondary: 'A',
          at: (x) => {
            const m = equilibrium({ ...p, x })
            return [m.b, m.a]
          },
        },
        {
          label: 'Velocidad',
          axis: 'Velocidad (mmol/(L·s))',
          primary: 'Directa',
          secondary: 'Inversa',
          at: (x) => {
            const m = equilibrium({ ...p, x })
            return [1000 * m.forward, 1000 * m.backward]
          },
        },
      ]
    case 'lechatelier':
      return [
        {
          label: 'Fracción',
          axis: 'Unidades NO₂ en dímeros (%)',
          primary: 'Fracción combinada',
          at: (x) => [shift({ ...p, x }).percent],
        },
        {
          label: 'Cantidad',
          axis: 'Cantidad (mmol)',
          primary: 'NO₂',
          secondary: 'N₂O₄',
          at: (x) => {
            const m = shift({ ...p, x })
            return [m.monomer, m.paired]
          },
        },
      ]
  }
}

export function reactionPoints(kind: ChartKind, p: Conditions, mode = 0, includeCurrent = true) {
  const plot = reactionPlots(kind, p)[mode]
  const { min, max } = controls[kind][0]
  const knots = new Set([min, max])
  if (includeCurrent) knots.add(p.x)
  if (kind !== 'exotermicas' && kind !== 'endotermicas')
    for (let i = 1; i < 120; i++) {
      // Muestreo más denso al inicio de las trazas cinéticas rápidas.
      const u = i / 120
      if (kind === 'pilas' || kind === 'difusion') {
        knots.add(min + (max - min) * (kind === 'pilas' ? 1 - (1 - u) ** 2 : u * u))
        continue
      }
      knots.add(min + (max - min) * (kind === 'catalizadores' || kind === 'equilibrio' ? u * u : u))
    }
  if (isAqueous(kind)) aqueousKnots(kind, p).forEach((x) => knots.add(x))
  if (isPhysical(kind)) {
    if (kind === 'difusion') {
      const m = diffusion(p)
      for (const x of [m.double, (p.z ** 2 - p.y ** 2) / (2 * m.D)])
        if (x >= min && x <= max) knots.add(x)
    } else if (kind === 'osmosis') {
      const x = osmosis(p).threshold
      if (x <= max) knots.add(x)
    } else if (kind !== 'redox' && kind !== 'pilas') knots.add(gasReference[kind])
  }
  if (kind === 'activacion') observations.forEach((row) => knots.add(row.t))
  if (kind === 'velocidad') {
    if (plot.tertiary) {
      for (const variant of ['cero', 'primero', 'segundo'] as const) {
        const law = kinetics({ ...p, variant })
        knots.add(law.half)
        if (law.stop !== undefined) knots.add(law.stop)
      }
    }
    const m = kinetics(p)
    if (m.stop !== undefined) {
      knots.add(m.stop)
      if (mode === 1) knots.add(m.stop - 0.0001)
    }
    knots.add(m.half)
  }
  return [...knots]
    .sort((a, b) => a - b)
    .map((x): Row => {
      const [y, other, third] = plot.at(x)
      const row: Row = { x, y }
      if (other !== undefined) row.other = other
      if (third !== undefined) row.third = third
      return row
    })
}
