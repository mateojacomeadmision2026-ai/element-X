import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { Model } from '../../workers/orbitals'

export type Display = {
  mode: 'Mixta' | 'Superficie' | 'Nube'
  opacity: number
  density: number
  cut: string
  phase: boolean
  axes: boolean
}
const teal = new T.Color('#21ddec'),
  violet = new T.Color('#ae7aff')
function geometry(positions: Float32Array, signs: Float32Array) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(positions, 3))
  const rgb = new Float32Array(positions.length)
  signs.forEach((s, i) => (s > 0 ? teal : violet).toArray(rgb, 3 * i))
  geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
  return geo
}

function build(m: Model) {
  const surface = geometry(m.vertices, m.phase)
  surface.setIndex(new T.BufferAttribute(m.faces, 1))
  surface.computeVertexNormals()
  const cloud = geometry(m.points, m.sign)
  const mesh = new T.Mesh(
    surface,
    new T.MeshPhongMaterial({
      side: T.DoubleSide,
      transparent: true,
      vertexColors: true,
      specular: 0xaadcff,
      shininess: 32,
    }),
  )
  const particles = new T.Points(
    cloud,
    new T.PointsMaterial({
      size: 1.35,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  particles.renderOrder = 2
  const group = new T.Group()
  // Mientras se arrastra, compartir las posiciones y los colores de la
  // isosuperficie. El índice reducido recorre toda la malla y ambas fases.
  const preview = new T.BufferGeometry()
  preview.setAttribute('position', surface.getAttribute('position'))
  preview.setAttribute('color', surface.getAttribute('color'))
  const count = Math.min(6000, m.phase.length)
  preview.setIndex(Array.from({ length: count }, (_, i) => Math.floor((i * m.phase.length) / count)))
  const outline = new T.Points(
    preview,
    new T.PointsMaterial({
      size: 2.2,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  outline.visible = false
  group.add(mesh, particles, outline)
  group.scale.setScalar(1 / m.extent)
  const plane = new T.Plane()
  const planes = [plane]
  function update(d: Display, fast = false) {
    const showSurface = d.mode !== 'Nube' && d.opacity > 0
    mesh.visible = showSurface && !fast
    outline.visible = showSurface && fast
    outline.material.opacity = d.opacity * 0.48
    particles.visible = d.mode !== 'Superficie'
    particles.material.opacity = d.mode === 'Nube' ? 0.48 : 0.14
    const visible = Math.round(m.sign.length * d.density)
    cloud.setDrawRange(0, fast ? Math.min(visible, 4000) : visible)
    mesh.material.opacity = d.opacity
    mesh.material.depthWrite = d.opacity >= 0.95
    const axis = 'XYZ'.indexOf(d.cut)
    if (axis >= 0) plane.normal.setScalar(0).setComponent(axis, -1)
    for (const mat of [mesh.material, particles.material, outline.material]) {
      mat.clippingPlanes = axis >= 0 ? planes : null
      if (mat.vertexColors !== d.phase) {
        mat.vertexColors = d.phase
        mat.color.copy(d.phase ? new T.Color(0xffffff) : teal)
        mat.needsUpdate = true
      }
    }
  }
  function dispose() {
    preview.dispose()
    outline.material.dispose()
    surface.dispose()
    cloud.dispose()
    mesh.material.dispose()
    particles.material.dispose()
  }
  return { group, update, dispose }
}
function makeAxes() {
  const axes = new T.Group()
  const lineMaterial = new T.LineDashedMaterial({
    color: 0x96c8f6,
    dashSize: 0.028,
    gapSize: 0.021,
    transparent: true,
    opacity: 0.55,
  })
  const segments = new T.BufferGeometry().setFromPoints([
    new T.Vector3(-0.9, 0, 0),
    new T.Vector3(0.9, 0, 0),
  ])
  const labels = ['x', 'y', 'z'].map((letter, i) => {
    const line = new T.Line(segments, lineMaterial)
    line.computeLineDistances()
    if (i === 1) line.rotation.z = Math.PI / 2
    if (i === 2) line.rotation.y = -Math.PI / 2
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#c7deff'
    ctx.font = 'italic 52px serif'
    ctx.textAlign = 'center'
    ctx.fillText(letter, 32, 45)
    const tag = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(canvas) }))
    tag.position.setComponent(i, 0.96)
    tag.scale.setScalar(0.1)
    axes.add(line, tag)
    return tag
  })
  return {
    axes,
    dispose() {
      labels.forEach((tag) => {
        tag.material.map?.dispose()
        tag.material.dispose()
      })
      segments.dispose()
      lineMaterial.dispose()
    },
  }
}
export function createViewer(canvas: HTMLCanvasElement, lost: () => void, restored: () => void) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  renderer.localClippingEnabled = true
  const scene = new T.Scene()
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 24)
  cam.up.set(0, 0, 1)
  cam.position.set(1.25, -2.35, 4)
  const light = new T.DirectionalLight(0xfaffff, 2.7)
  light.position.set(-3, 4, 5)
  cam.add(light)
  const rim = new T.DirectionalLight(0x90daff, 2.3)
  rim.position.set(3, 0, -2)
  cam.add(rim)
  const { axes, dispose: freeAxes } = makeAxes()
  scene.add(cam, axes, new T.AmbientLight(0xd2deff, 0.85))
  const controls = new OrbitControls(cam, canvas)
  controls.enablePan = false
  controls.minZoom = 0.5
  controls.maxZoom = 4
  controls.update()
  const models = new Map<Model, ReturnType<typeof build>>()
  let live = true,
    blocked = false,
    scheduled = 0
  let dragging = false,
    reduced = false
  let display: Display
  function start() {
    dragging = true
  }
  function finish() {
    dragging = false
    if (reduced) rotate()
  }
  function rotate() {
    if (!scheduled && !blocked && !document.hidden)
      scheduled = requestAnimationFrame(() => {
        scheduled = 0
        if (reduced !== dragging) {
          reduced = dragging
          for (const item of models.values()) item.update(display, reduced)
        }
        draw()
      })
  }
  function draw() {
    if (!live || blocked || document.hidden || !models.size) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const count = models.size
    const aspect = w / count / h
    cam.right = 1.03 * Math.max(1, aspect)
    cam.left = -cam.right
    cam.top = 1.03 * Math.max(1, 1 / aspect)
    cam.bottom = -cam.top
    cam.updateProjectionMatrix()
    renderer.setScissorTest(true)
    let i = 0
    for (const item of models.values()) {
      const x = Math.round((i * w) / count),
        width = Math.round(((i + 1) * w) / count) - x
      renderer.setViewport(x, 0, width, h)
      renderer.setScissor(x, 0, width, h)
      item.group.visible = true
      renderer.render(scene, cam)
      item.group.visible = false
      i++
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h || blocked) return
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio, 1.7, Math.sqrt(1150000 / (w * h))))
    draw()
  }
  function loss(ev: Event) {
    ev.preventDefault()
    blocked = true
    lost()
  }
  function restore() {
    blocked = false
    resize()
    restored()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  controls.addEventListener('change', rotate)
  controls.addEventListener('start', start)
  controls.addEventListener('end', finish)
  canvas.addEventListener('pointercancel', finish)
  window.addEventListener('blur', finish)
  document.addEventListener('visibilitychange', draw)
  canvas.addEventListener('webglcontextlost', loss)
  canvas.addEventListener('webglcontextrestored', restore)
  return {
    update(data: Model[], d: Display) {
      display = d
      reduced = false
      for (const [m, item] of models) {
        scene.remove(item.group)
        if (!data.includes(m)) item.dispose()
      }
      const next = data.map((m) => models.get(m) ?? build(m))
      models.clear()
      axes.visible = d.axes
      next.forEach((item, i) => {
        item.group.visible = false
        item.update(d)
        scene.add(item.group)
        models.set(data[i], item)
      })
      draw()
    },
    camera(cmd: string) {
      if (cmd === 'reset') {
        controls.reset()
        return
      }
      if (cmd === '+' || cmd === '-')
        cam.zoom = T.MathUtils.clamp(cam.zoom * (cmd === '+' ? 1.24 : 1 / 1.24), 0.5, 4)
      else if (cmd === 'XY') cam.position.set(0, -0.0001, 5)
      else if (cmd === 'XZ') cam.position.set(0, -5, 0)
      else cam.position.set(5, 0, 0)
      controls.update()
      draw()
    },
    dispose() {
      live = false
      cancelAnimationFrame(scheduled)
      observer.disconnect()
      canvas.removeEventListener('pointercancel', finish)
      window.removeEventListener('blur', finish)
      controls.dispose()
      canvas.removeEventListener('webglcontextlost', loss)
      canvas.removeEventListener('webglcontextrestored', restore)
      document.removeEventListener('visibilitychange', draw)
      models.forEach((m) => m.dispose())
      freeAxes()
      renderer.dispose()
      if (!canvas.isConnected) renderer.forceContextLoss()
    },
  }
}
