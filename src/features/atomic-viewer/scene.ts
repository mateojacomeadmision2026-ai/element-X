import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { shells, type Atom } from '../../chemistry/elements'
export type Quality = 'Automática' | 'Ahorro' | 'Equilibrada' | 'Alta'
export type View = {
  quality: Quality
  play: boolean
  speed: number
  level: number
  nucleus: boolean
  spread: boolean
}
export type Command = 'Frente' | 'Arriba' | 'Acercar' | 'Alejar'
export function createScene(
  canvas: HTMLCanvasElement,
  e: Atom,
  a: number,
  params: View,
  onLoss: () => void,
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
  const light = new T.DirectionalLight(0xfafcff, 3.1)
  light.position.set(-5, 7, 6)
  scene.add(light, new T.HemisphereLight(0xdceeff, 0x455fbe, 1.6))
  // Adapt the mesh detail and pixel budget together, without changing CSS labels.
  const profiles = [
    { segments: 12, pixelRatio: 1 },
    { segments: 18, pixelRatio: 1.5 },
    { segments: 26, pixelRatio: 2 },
  ]
  const tier = (q: Quality) =>
    q === 'Alta' ? 2 : q === 'Ahorro' || (q === 'Automática' && a > 140) ? 0 : 1
  let quality = tier(params.quality)
  const geometry = (index: number) =>
    new T.SphereGeometry(1, profiles[index].segments, Math.ceil(profiles[index].segments * 0.72))
  let sphere = geometry(quality)
  const material = new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.18 })
  const core = new T.InstancedMesh(sphere, material, a)
  scene.add(core)
  const proton = new T.Color('#459bff'),
    neutron = new T.Color('#aa87ff')
  const m = new T.Matrix4()
  // Fill sites nearest to the origin in an FCC lattice, then centre the cluster.
  const sites: T.Vector3[] = []
  for (let x = -6; x <= 6; x++)
    for (let y = -6; y <= 6; y++)
      for (let z = -6; z <= 6; z++) {
        if ((x + y + z) % 2 === 0) sites.push(new T.Vector3(x, y, z))
      }
  const points = sites.sort((p, q) => p.lengthSq() - q.lengthSq()).slice(0, a)
  const center = points.reduce((p, v) => p.add(v), new T.Vector3()).divideScalar(a)
  const radius = 1.35 / (1 + Math.cbrt(a))
  function positionCore() {
    points.forEach((p, i) => {
      const shift = p
        .clone()
        .sub(center)
        .multiplyScalar(radius * 1.4 * (params.spread ? 1.48 : 1))
      core.setMatrixAt(i, m.makeScale(radius, radius, radius).setPosition(shift))
      core.setColorAt(i, Math.floor(((i + 1) * e.z) / a) > Math.floor((i * e.z) / a) ? proton : neutron)
    })
    core.instanceMatrix.needsUpdate = true
    core.computeBoundingSphere()
  }
  positionCore()
  const electron = new T.MeshBasicMaterial({ color: '#82f5ff' })
  const lines = new T.LineBasicMaterial({ color: '#4a9bef', transparent: true, opacity: 0.62 })
  const levels = shells(e)
  const rings = levels.map((n, i) => {
    const r = 2.35 + (2.8 * (i + 1)) / levels.length
    const path = Array.from(
      { length: 161 },
      (_, j) => new T.Vector3(Math.cos((j * Math.PI) / 80) * r, Math.sin((j * Math.PI) / 80) * r, 0),
    )
    const line = new T.Line(new T.BufferGeometry().setFromPoints(path), lines)
    const cloud = new T.InstancedMesh(sphere, electron, n)
    for (let j = 0; j < n; j++) {
      const angle = (j * 2 * Math.PI) / n + i * 0.57
      cloud.setMatrixAt(
        j,
        m.makeScale(0.12, 0.12, 0.12).setPosition(Math.cos(angle) * r, Math.sin(angle) * r, 0),
      )
    }
    line.add(cloud)
    scene.add(line)
    return line
  })
  let frame = 0,
    last = 0,
    disposed = false,
    home = 19
  function draw() {
    if (disposed || document.hidden) return
    core.scale.setScalar(params.nucleus ? 2 : 1)
    rings.forEach((line, i) => {
      line.visible = !params.nucleus && (!params.level || params.level === i + 1)
    })
    renderer.render(scene, camera)
  }
  let sampleStart = 0,
    samples = 0
  function applyQuality(next: number) {
    if (next === quality) return
    quality = next
    const previous = sphere
    sphere = geometry(quality)
    core.geometry = sphere
    for (const ring of rings) (ring.children[0] as T.InstancedMesh).geometry = sphere
    previous.dispose()
    renderer.setPixelRatio(Math.min(devicePixelRatio, profiles[quality].pixelRatio))
  }
  function adapt(now: number) {
    if (params.quality !== 'Automática') return
    if (!sampleStart) sampleStart = now
    samples++
    if (now - sampleStart < 1600) return
    const fps = (1000 * (samples - 1)) / (now - sampleStart)
    if (fps < 30 && quality > 0) applyQuality(quality - 1)
    if (fps > 54 && quality < 1 && a <= 140) applyQuality(quality + 1)
    samples = 0
    sampleStart = 0
  }
  function animate(now: number) {
    frame = 0
    if (disposed || document.hidden || !params.play || params.nucleus) return
    adapt(now)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    rings.forEach((r, i) => {
      r.rotation.z += (dt * params.speed) / (i + 1)
    })
    draw()
    frame = requestAnimationFrame(animate)
  }
  function refresh() {
    samples = 0
    sampleStart = 0
    if (frame) cancelAnimationFrame(frame)
    draw()
    animate(performance.now())
  }
  function reset() {
    camera.position.set(0, 0, home)
    controls.update()
    draw()
  }
  const observer = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, profiles[quality].pixelRatio))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    home = 18 / Math.min(1, camera.aspect)
    reset()
  })
  observer.observe(canvas)
  controls.addEventListener('change', draw)
  document.addEventListener('visibilitychange', refresh)
  canvas.addEventListener('webglcontextlost', onLoss)
  refresh()
  return {
    update(v: View) {
      const changed = params.spread !== v.spread
      if (v.quality !== params.quality) applyQuality(tier(v.quality))
      params = v
      if (changed) positionCore()
      refresh()
    },
    camera(cmd: Command) {
      if (cmd === 'Frente') reset()
      else if (cmd === 'Arriba') camera.position.set(0, home, 0.001)
      else camera.position.multiplyScalar(cmd === 'Acercar' ? 0.82 : 1.22)
      controls.update()
      draw()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', refresh)
      canvas.removeEventListener('webglcontextlost', onLoss)
      controls.dispose()
      core.dispose()
      for (const ring of rings) {
        ring.geometry.dispose()
        ;(ring.children[0] as T.InstancedMesh).dispose()
      }
      sphere.dispose()
      lines.dispose()
      electron.dispose()
      material.dispose()
      renderer.dispose()
      if (!canvas.isConnected) renderer.forceContextLoss()
    },
  }
}
