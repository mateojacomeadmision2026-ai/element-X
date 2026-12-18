import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { shells, type Atom } from '../../chemistry/elements'
import { spheres } from './spheres'
export type Quality = 'Automática' | 'Ahorro' | 'Equilibrada' | 'Alta'
export type View = {
  quality: Quality
  play: boolean
  speed: number
  level: number
  nucleus: boolean
  spread: boolean
  cut: boolean
  translucent: boolean
  labels: boolean
}
export type Command = 'Frente' | 'Arriba' | 'Acercar' | 'Alejar'
export type Stats = {
  fps: number | null
  calls: number
  triangles: number
  width: number
  height: number
}
const sites: T.Vector3[] = []
for (let x = -6; x <= 6; x++)
  for (let y = -6; y <= 6; y++)
    for (let z = -6; z <= 6; z++) {
      if ((x + y + z) % 2 === 0) sites.push(new T.Vector3(x, y, z))
    }
sites.sort((p, q) => p.lengthSq() - q.lengthSq())
const segments = 160
const ringRadius = (i: number, length: number) => 2.35 + (2.8 * (i + 1)) / length
const profiles = [
  { ratio: 1, maxPixels: 240000 },
  { ratio: 1.5, maxPixels: 520000 },
  { ratio: 2, maxPixels: 950000 },
]

export function createScene(
  canvas: HTMLCanvasElement,
  params: View,
  loss: (lost: boolean) => void,
  measure: (s: Stats) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(37, 1, 0.1, 160)
  camera.position.z = 19
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minDistance = 7
  controls.maxDistance = 65
  const core = spheres(320, true),
    electrons = spheres(118, false)
  const proton = new T.Color('#459bff'),
    neutron = new T.Color('#aa87ff'),
    electron = new T.Color('#82f5ff')
  const vertices = new T.BufferAttribute(new Float32Array(7 * segments * 6), 3)
  const geometry = new T.BufferGeometry().setAttribute('position', vertices)
  const rings = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ color: '#4a9bef', transparent: true, opacity: 0.68 }),
  )
  rings.frustumCulled = false
  scene.add(core, electrons, rings)
  const center = new T.Vector3(),
    shift = new T.Vector3(),
    m = new T.Matrix4()
  let levels: number[] = [],
    a = 0,
    quality = 1,
    home = 19,
    elapsed = 0
  let frame = 0,
    last = 0,
    start = 0,
    samples = 0,
    stable = 0,
    lost = false,
    disposed = false
  const moving = () => params.play && !params.nucleus
  const tier = (q: Quality) => (q === 'Alta' ? 2 : q === 'Ahorro' ? 0 : 1)
  function positionCore() {
    const radius = 1.35 / (1 + Math.cbrt(a))
    for (let i = 0; i < a; i++) {
      shift.subVectors(sites[i], center).multiplyScalar(radius * 1.4 * (params.spread ? 1.48 : 1))
      core.setMatrixAt(i, m.makeScale(radius, radius, radius).setPosition(shift))
    }
    core.instanceMatrix.needsUpdate = true
  }
  function configure() {
    const { nucleus, level, cut, translucent, labels } = params
    core.scale.setScalar(nucleus ? (params.spread ? 2 : 2.7) : 1)
    const mat = core.material
    mat.uniforms.cut.value = nucleus && cut
    mat.uniforms.labels.value = labels && a <= 20 && nucleus
    mat.uniforms.opacity.value = nucleus && translucent ? 0.42 : 1
    mat.transparent = nucleus && translucent
    mat.depthWrite = !mat.transparent
    rings.visible = electrons.visible = !nucleus
    geometry.setDrawRange(
      level ? (level - 1) * segments * 2 : 0,
      (level ? 1 : levels.length) * segments * 2,
    )
  }
  function orbit() {
    let k = 0
    for (let i = 0; i < levels.length; i++) {
      if (params.level && params.level !== i + 1) continue
      const r = ringRadius(i, levels.length)
      for (let j = 0; j < levels[i]; j++) {
        const angle = (j * 2 * Math.PI) / levels[i] + i * 0.57 + elapsed / (i + 1)
        electrons.setMatrixAt(
          k++,
          m.makeScale(0.12, 0.12, 0.12).setPosition(Math.cos(angle) * r, Math.sin(angle) * r, 0),
        )
      }
    }
    electrons.count = k
    electrons.instanceMatrix.needsUpdate = true
  }
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h || lost) return
    const { ratio, maxPixels } = profiles[quality]
    const ratioUsed = Math.min(devicePixelRatio, ratio, Math.sqrt(maxPixels / (w * h)))
    if (canvas.width !== Math.floor(w * ratioUsed) || canvas.height !== Math.floor(h * ratioUsed))
      renderer.setDrawingBufferSize(w, h, ratioUsed)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const nextHome = 18 / Math.min(1, camera.aspect)
    camera.position.multiplyScalar(nextHome / home)
    home = nextHome
  }
  function stats(fps: number | null) {
    const { calls, triangles } = renderer.info.render
    measure({ fps, calls, triangles, width: canvas.width, height: canvas.height })
  }
  function draw() {
    if (disposed || lost || document.hidden || !a) return
    renderer.render(scene, camera)
  }
  function animate(now: number) {
    frame = 0
    if (disposed || lost || document.hidden || !moving() || !a) return
    elapsed += Math.min((now - last) / 1000, 0.05) * params.speed
    last = now
    orbit()
    draw()
    if (!samples) start = now
    samples++
    if (now - start >= 1500) {
      const fps = (1000 * (samples - 1)) / (now - start)
      stats(fps)
      if (params.quality === 'Automática') {
        stable = fps >= 54 ? stable + 1 : 0
        if ((fps < 34 && quality > 0) || (stable >= 3 && quality < 1)) {
          quality = quality ? 0 : 1
          stable = 0
          size()
        }
      }
      samples = 0
    }
    frame = requestAnimationFrame(animate)
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    samples = 0
    stable = 0
  }
  function refresh() {
    stop()
    if (disposed || lost || document.hidden || !a) return
    configure()
    if (!params.nucleus) orbit()
    draw()
    stats(null)
    if (moving()) {
      last = performance.now()
      frame = requestAnimationFrame(animate)
    }
  }
  function changed() {
    if (!frame) draw()
  }
  function onLoss(ev: Event) {
    ev.preventDefault()
    lost = true
    stop()
    loss(true)
  }
  function onRestore() {
    lost = false
    size()
    refresh()
    loss(false)
  }
  const observer = new ResizeObserver(() => {
    size()
    refresh()
  })
  observer.observe(canvas)
  controls.addEventListener('change', changed)
  document.addEventListener('visibilitychange', refresh)
  canvas.addEventListener('webglcontextlost', onLoss)
  canvas.addEventListener('webglcontextrestored', onRestore)
  return {
    setAtom(e: Atom, mass: number, v: View) {
      a = mass
      levels = shells(e)
      elapsed = 0
      params = v
      quality = tier(v.quality)
      core.count = a
      center.setScalar(0)
      for (let i = 0; i < a; i++) {
        center.add(sites[i])
        core.setColorAt(
          i,
          Math.floor(((i + 1) * e.z) / a) > Math.floor((i * e.z) / a) ? proton : neutron,
        )
      }
      center.divideScalar(a)
      core.instanceColor!.needsUpdate = true
      for (let i = 0; i < 118; i++) electrons.setColorAt(i, electron)
      electrons.instanceColor!.needsUpdate = true
      positionCore()
      let k = 0
      for (let i = 0; i < levels.length; i++) {
        const r = ringRadius(i, levels.length)
        for (let j = 0; j < segments; j++)
          for (let end = 0; end < 2; end++) {
            const angle = (2 * Math.PI * (j + end)) / segments
            vertices.setXYZ(k++, Math.cos(angle) * r, Math.sin(angle) * r, 0)
          }
      }
      vertices.needsUpdate = true
      size()
      refresh()
    },
    update(v: View) {
      if (v === params) return
      const changed = v.spread !== params.spread
      if (v.quality !== params.quality) {
        quality = tier(v.quality)
        size()
      }
      params = v
      if (changed) positionCore()
      refresh()
    },
    camera(cmd: Command) {
      if (cmd === 'Frente') camera.position.set(0, 0, home)
      else if (cmd === 'Arriba') camera.position.set(0, home, 0.001)
      else camera.position.multiplyScalar(cmd === 'Acercar' ? 0.82 : 1.22)
      controls.update()
    },
    dispose() {
      disposed = true
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', refresh)
      canvas.removeEventListener('webglcontextlost', onLoss)
      canvas.removeEventListener('webglcontextrestored', onRestore)
      controls.dispose()
      for (const mesh of [core, electrons]) {
        mesh.dispose()
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      geometry.dispose()
      rings.material.dispose()
      renderer.dispose()
      if (!canvas.isConnected) renderer.forceContextLoss()
    },
  }
}
