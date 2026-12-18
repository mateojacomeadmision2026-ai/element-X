import type { Quality } from '../atomic-viewer/scene'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { spheres } from '../atomic-viewer/spheres'
import { palette, maxSites, neighbors, type Graph, type Site } from '../../chemistry/molecules/graph'

const pos = (a: Site) => new T.Vector3(a.x, a.y, a.z)
const up = new T.Vector3(0, 1, 0)
const forward = new T.Vector3(0, 0, 1)
const initial = new T.Vector3(-0.21, 0.33, 1).normalize()
export type Style3D = 'ball' | 'space' | 'frame' | 'local'
export function createViewer(canvas: HTMLCanvasElement, select: (i: number) => void, fail: () => void) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!gl) throw Error('WebGL 2')
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 1200)
  camera.position.copy(initial).multiplyScalar(500)
  const controls = new OrbitControls(camera, canvas)
  controls.screenSpacePanning = true
  controls.minZoom = 0.12
  controls.maxZoom = 12
  const dots = spheres(maxSites, true)
  // Dos triángulos por átomo y una llamada para todas las varillas.
  const sticks = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 12, 1, true),
    new T.MeshPhongMaterial({ shininess: 24 }),
    maxSites * 9,
  )
  sticks.frustumCulled = false
  const halo = new T.Mesh(
    new T.RingGeometry(0.95, 1, 64),
    new T.MeshBasicMaterial({
      color: 0x73eaff,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
      depthWrite: false,
    }),
  )
  const sun = new T.DirectionalLight(0xffffff, 2.5)
  const ambient = new T.HemisphereLight(0xffffff, 0xb6d0ff, 1.55)
  scene.add(dots, sticks, halo, sun, ambient)
  let frame = 0,
    width = 1,
    height = 1,
    scale = 4
  let graph: Graph, mode: Style3D, focus: number
  let radii: number[] = []
  let destroyed = false,
    visible = true
  const original = new T.Vector3()
  let profile: Quality = 'Automática'
  let slow = false,
    previous = 0,
    elapsed = 0,
    samples = 0
  function sample() {
    if (profile !== 'Automática' || !moving || slow) return
    const now = performance.now(),
      ms = now - previous
    previous = now
    if (ms > 150) {
      samples = elapsed = 0
      return
    }
    elapsed += ms
    if (++samples >= 12) {
      if (elapsed > (samples * 1000) / 30) {
        slow = true
        size()
      }
      samples = elapsed = 0
    }
  }
  function draw() {
    frame = 0
    if (destroyed || !visible || document.hidden || !graph) return
    halo.quaternion.copy(camera.quaternion)
    sun.position.set(-3, 5, 6).applyQuaternion(camera.quaternion)
    sample()
    renderer.render(scene, camera)
  }
  function schedule() {
    if (!frame && !destroyed && visible && !document.hidden) frame = requestAnimationFrame(draw)
  }
  // Reducir la resolución solo si la cámara se mueve. Un toque no reasigna el búfer.
  let gesture = false,
    moving = false
  function begin() {
    gesture = true
  }
  function cameraChange() {
    if (gesture && !moving) {
      slow = false
      previous = elapsed = samples = 0
      moving = true
      size()
    } else schedule()
  }
  function end() {
    gesture = false
    if (moving) {
      moving = false
      size()
    }
  }
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    width = w
    height = h
    const [dpr, budget] =
      profile === 'Ahorro'
        ? [1, 330000]
        : profile === 'Equilibrada'
          ? [1.35, 680000]
          : profile === 'Alta'
            ? [1.8, 1250000]
            : !moving
              ? [1.6, 1100000]
              : slow
                ? [0.9, 275000]
                : [1.05, 410000]
    const ratio = Math.min(dpr, window.devicePixelRatio || 1, Math.sqrt(budget / (w * h)))
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio))
      renderer.setDrawingBufferSize(w, h, ratio)
    const half = scale * Math.max(1, h / w)
    camera.top = half
    camera.bottom = -half
    camera.left = (-half * w) / h
    camera.right = (half * w) / h
    camera.updateProjectionMatrix()
    schedule()
  }
  function reset() {
    if (!graph) return
    const box = new T.Box3()
    graph.atoms.forEach((a, i) => {
      if (radii[i])
        box.union(new T.Box3().setFromCenterAndSize(pos(a), new T.Vector3().setScalar(radii[i] * 2)))
    })
    box.getCenter(original)
    const span = box.getSize(new T.Vector3())
    scale = Math.max(1.35, Math.max(span.x, span.y, span.z) * 0.62)
    controls.target.copy(original)
    camera.position.copy(controls.target).addScaledVector(initial, 500)
    camera.zoom = 1
    controls.update()
    size()
  }
  function rebuild() {
    let n = 0,
      m = 0
    const matrix = new T.Matrix4(),
      color = new T.Color()
    const visibleSites =
      mode === 'local' ? new Set([focus, ...neighbors(graph, focus).map((k) => k.index)]) : null
    radii = graph.atoms.map((a, i) => {
      if (visibleSites && !visibleSites.has(i)) return 0
      if (
        mode === 'frame' &&
        a.s === 'H' &&
        neighbors(graph, i).some((k) => graph.atoms[k.index].s === 'C')
      )
        return 0
      const r =
        mode === 'space'
          ? palette[a.s].vdw
          : mode === 'frame'
            ? 0.145
            : a.s === 'H'
              ? 0.255
              : palette[a.s].vdw * 0.265
      dots.setMatrixAt(n, matrix.makeScale(r, r, r).setPosition(pos(a)))
      dots.setColorAt(n++, color.set(palette[a.s].color))
      return r
    })
    dots.count = n
    dots.instanceMatrix.needsUpdate = true
    if (dots.instanceColor) dots.instanceColor.needsUpdate = true
    if (mode !== 'space')
      for (const b of graph.bonds) {
        if (!radii[b.a] || !radii[b.b]) continue
        const a = pos(graph.atoms[b.a]),
          end = pos(graph.atoms[b.b]),
          direction = end.clone().sub(a),
          length = direction.length()
        direction.normalize()
        const axis = direction
          .clone()
          .cross(Math.abs(direction.z) > 0.92 ? up : forward)
          .normalize()
        const rot = new T.Quaternion().setFromUnitVectors(up, direction)
        const radius = b.order === 1 ? 0.091 : 0.061
        const size = new T.Vector3(radius, length, radius)
        for (let j = 0; j < b.order; j++) {
          const center = a
            .clone()
            .lerp(end, 0.5)
            .addScaledVector(axis, (j - (b.order - 1) / 2) * 0.178)
          sticks.setMatrixAt(m++, matrix.compose(center, rot, size))
        }
      }
    sticks.material.color.set(0xa4bad5)
    sticks.count = m
    sticks.visible = m > 0
    sticks.instanceMatrix.needsUpdate = true
  }
  function update(next: Graph, style: Style3D, i: number, fit: boolean) {
    const localChange = style === 'local' && (focus !== i || graph !== next)
    const changed = graph !== next || mode !== style || localChange
    const refit = fit || mode !== style || !graph?.atoms.length || localChange
    graph = next
    mode = style
    focus = i
    if (changed) rebuild()
    halo.visible = !!radii[focus]
    if (halo.visible) {
      halo.position.copy(pos(graph.atoms[focus]))
      halo.scale.setScalar(radii[focus] + 0.078)
    }
    if (refit) reset()
    else if (changed) {
      const extent = Math.max(0, ...graph.atoms.map((a, k) => pos(a).distanceTo(original) + radii[k]))
      if (extent > scale * 0.94) {
        scale = extent * 1.16
        size()
      }
    }
    schedule()
  }
  let down: PointerEvent | undefined
  function start(e: PointerEvent) {
    down = e.isPrimary && e.button === 0 ? e : undefined
  }
  function pick(e: PointerEvent) {
    const start = down
    down = undefined
    if (
      !start ||
      e.pointerId !== start.pointerId ||
      Math.hypot(start.clientX - e.clientX, start.clientY - e.clientY) > 6 ||
      !graph
    )
      return
    const rect = canvas.getBoundingClientRect(),
      u = e.clientX - rect.left,
      v = e.clientY - rect.top
    const unit = (height * camera.zoom) / (camera.top - camera.bottom)
    let best = -1,
      depth = Infinity
    graph.atoms.forEach((a, i) => {
      if (!radii[i]) return
      const p = pos(a).project(camera)
      const d = Math.hypot(u - ((1 + p.x) * width) / 2, v - ((1 - p.y) * height) / 2)
      if (d > Math.max(13, radii[i] * unit)) return
      const z =
        p.z - (2 * Math.sqrt(Math.max(0, radii[i] ** 2 - (d / unit) ** 2))) / (camera.far - camera.near)
      if (z < depth) {
        best = i
        depth = z
      }
    })
    if (best >= 0) select(best)
  }
  function lost(event: Event) {
    event.preventDefault()
    fail()
  }
  const resize = new ResizeObserver(size)
  resize.observe(canvas)
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  view.observe(canvas)
  controls.addEventListener('start', begin)
  controls.addEventListener('change', cameraChange)
  controls.addEventListener('end', end)
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointerup', pick)
  canvas.addEventListener('webglcontextlost', lost)
  document.addEventListener('visibilitychange', schedule)
  size()
  return {
    update,
    reset,
    quality(value: Quality) {
      if (value !== profile) {
        profile = value
        size()
      }
    },
    zoom(factor: number) {
      camera.zoom = T.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom)
      camera.updateProjectionMatrix()
      schedule()
    },
    dispose() {
      destroyed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointerup', pick)
      canvas.removeEventListener('webglcontextlost', lost)
      document.removeEventListener('visibilitychange', schedule)
      controls.removeEventListener('start', begin)
      controls.removeEventListener('change', cameraChange)
      controls.removeEventListener('end', end)
      controls.dispose()
      for (const obj of [dots, sticks, halo]) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
      sticks.dispose()
      dots.dispose()
      renderer.dispose()
      if (!gl.isContextLost()) renderer.forceContextLoss()
    },
  }
}
export type Viewer = ReturnType<typeof createViewer>
