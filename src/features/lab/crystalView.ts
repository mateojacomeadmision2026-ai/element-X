import type { Quality } from '../atomic-viewer/scene'
import { crystal, shell, type Ion, type Mineral } from '../../chemistry/lab/lattice'

export type CrystalOptions = {
  mineral: Mineral
  size: number
  focus: 'all' | 'plus' | 'minus'
  labels: boolean
  quality: Quality
}
// Máximo de píxeles y densidad del lienzo. La escala CSS de los controles es independiente.
const budgets: Record<Quality, [number, number]> = {
  Automática: [980000, 1.65],
  Ahorro: [300000, 1],
  Equilibrada: [610000, 1.35],
  Alta: [1250000, 2],
}
const origin = { horizontal: -0.51, vertical: 0.31, zoom: 1 }
const distance = (pts: Map<number, { x: number; y: number }>) => {
  const [a, b] = [...pts.values()]
  return Math.hypot(a.x - b.x, a.y - b.y)
}
function sprite(positive: boolean) {
  const image = document.createElement('canvas')
  image.width = image.height = 128
  const pen = image.getContext('2d')!
  const glow = pen.createRadialGradient(44, 32, 2, 63, 63, 64)
  const colors = positive
    ? ['#f2ffff', '#91c6ff', '#428afc', '#1b409d', '#5a96e9']
    : ['#edffff', '#84f4dc', '#23c9ad', '#086358', '#38baa4']
  ;[0, 0.18, 0.55, 0.95, 1].forEach((stop, i) => glow.addColorStop(stop, colors[i]))
  pen.fillStyle = glow
  pen.beginPath()
  pen.arc(64, 64, 63, 0, 2 * Math.PI)
  pen.fill()
  return image
}
export function crystalView(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const images = [sprite(false), sprite(true)]
  const pointers = new Map<number, { x: number; y: number }>()
  let view = { ...origin },
    options: CrystalOptions
  let sites: Ion[] = [],
    edges: number[][] = []
  let w = 0,
    h = 0,
    raf = 0,
    visible = true
  function draw() {
    raf = 0
    if (!visible || document.hidden || !w || !h || !options) return
    const moving = options.quality === 'Automática' && pointers.size > 0 && sites.length >= 100
    const [budget, density] = moving ? [300000, 1] : budgets[options.quality]
    const ratio = Math.min(density, window.devicePixelRatio || 1, Math.sqrt(budget / (w * h)))
    const width = Math.floor(w * ratio),
      height = Math.floor(h * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const local = options.focus !== 'all'
    const r = local ? 0.168 : 0.121
    const extent = local
      ? Math.max(...sites.map((p) => Math.hypot(p.x, p.y, p.z))) * 2
      : options.size * 1.57
    const unit = (Math.min(w, h) * view.zoom) / (extent + 2 * r + 0.12)
    const ca = Math.cos(view.horizontal),
      sa = Math.sin(view.horizontal)
    const cb = Math.cos(view.vertical),
      sb = Math.sin(view.vertical)
    function project(p: Ion) {
      const x = p.x * ca - p.z * sa
      const z = p.x * sa + p.z * ca
      return { x: w / 2 + x * unit, y: h / 2 + (p.y * cb - z * sb) * unit, depth: p.y * sb + z * cb }
    }
    const points = sites
      .map((p, i) => ({ ...project(p), i, sign: p.positive }))
      .sort((a, b) => a.depth - b.depth)
    const segment = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
    }
    ctx.beginPath()
    if (local) {
      const center = project({ x: 0, y: 0, z: 0, positive: true })
      for (const p of points) if (p.i) segment(center, p)
    } else {
      for (const [x, y, z, dx, dy, dz] of edges)
        segment(
          project({ x, y, z, positive: false }),
          project({ x: x + dx, y: y + dy, z: z + dz, positive: false }),
        )
    }
    ctx.strokeStyle = local ? '#a7cee7' : '#a6c9fa77'
    ctx.lineWidth = local ? 1.9 : 1.15
    ctx.setLineDash(local ? [5, 4] : [])
    ctx.stroke()
    const m = options.mineral
    for (const p of points) {
      const size = r * unit * (p.sign ? 0.82 : 1)
      ctx.drawImage(images[+p.sign], p.x - size, p.y - size, size * 2, size * 2)
      if (options.labels && size > 12) {
        const q = p.sign ? m.cation : m.anion
        ctx.font = 'bold ' + Math.min(16, size * 0.8) + 'px system-ui'
        ctx.fillStyle = '#021530'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText((Math.abs(q) > 1 ? '2' : '') + (q > 0 ? '+' : '−'), p.x, p.y)
      }
    }
  }
  function schedule() {
    if (visible && !document.hidden && !raf) raf = requestAnimationFrame(draw)
  }
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    schedule()
  }
  function zoom(by: number) {
    view.zoom = Math.min(3, Math.max(0.55, view.zoom * by))
    schedule()
  }
  function rotate(x: number, y: number) {
    view.horizontal += x
    view.vertical += y
    schedule()
  }
  function start(e: PointerEvent) {
    if (pointers.size >= 2) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  function drag(e: PointerEvent) {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const old = pointers.size === 2 ? distance(pointers) : 0
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (old > 6) zoom(distance(pointers) / old)
    else rotate((e.clientX - prev.x) * -0.011, (e.clientY - prev.y) * -0.011)
  }
  function end(e: PointerEvent) {
    if (pointers.delete(e.pointerId) && !pointers.size) schedule()
  }
  function reset() {
    view = { ...origin }
    schedule()
  }
  function update(next: CrystalOptions) {
    if (
      !options ||
      options.size !== next.size ||
      options.focus !== next.focus ||
      options.mineral !== next.mineral
    ) {
      const { mineral: m, size: n, focus } = next,
        half = n / 2
      edges = []
      if (focus === 'all') {
        sites = crystal(m.family, n).map((p) => ({ ...p, x: p.x - half, y: p.y - half, z: p.z - half }))
        for (let i = -half; i <= half; i++)
          for (let j = -half; j <= half; j++)
            edges.push([-half, i, j, n, 0, 0], [i, -half, j, 0, n, 0], [i, j, -half, 0, 0, n])
      } else {
        const positive = focus === 'plus'
        sites = [{ positive, x: 0, y: 0, z: 0 }, ...shell(m, positive).neighbors]
      }
      view.zoom = 1
    }
    options = next
    schedule()
  }
  const observer = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  observer.observe(canvas)
  visibility.observe(canvas)
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', drag)
  canvas.addEventListener('lostpointercapture', end)
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
  document.addEventListener('visibilitychange', schedule)
  resize()
  return {
    rotate,
    zoom,
    reset,
    update,
    dispose() {
      observer.disconnect()
      visibility.disconnect()
      cancelAnimationFrame(raf)
      pointers.clear()
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', drag)
      canvas.removeEventListener('lostpointercapture', end)
      canvas.removeEventListener('pointerup', end)
      canvas.removeEventListener('pointercancel', end)
      document.removeEventListener('visibilitychange', schedule)
    },
  }
}
