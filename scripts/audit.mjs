export async function instrument(page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const frames = [],
      resources = { Buffer: 0, Program: 0, Texture: 0, VertexArray: 0 }
    window.audit = { frames, resources, contexts: 0, long: [], cls: 0 }
    const contexts = new WeakSet()
    for (const key of Object.keys(resources)) {
      const create = gl['create' + key],
        remove = gl['delete' + key]
      const active = new WeakSet()
      gl['create' + key] = function (...args) {
        const handle = create.apply(this, args)
        if (handle) {
          active.add(handle)
          resources[key]++
        }
        return handle
      }
      gl['delete' + key] = function (handle) {
        if (active.delete(handle)) resources[key]--
        return remove.call(this, handle)
      }
    }
    const clear = gl.clear
    gl.clear = function (...args) {
      if (!contexts.has(this)) {
        contexts.add(this)
        window.audit.contexts++
      }
      frames.push({ time: performance.now(), calls: 0, triangles: 0 })
      return clear.apply(this, args)
    }
    for (const key of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const draw = gl[key]
      gl[key] = function (...args) {
        const f = frames.at(-1)
        if (f) {
          f.calls++
          const indexed = key.includes('Elements')
          if (args[0] === this.TRIANGLES)
            f.triangles += (args[indexed ? 1 : 2] * (key.endsWith('Instanced') ? args.at(-1) : 1)) / 3
        }
        return draw.apply(this, args)
      }
    }
    for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask']) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (type === 'layout-shift' && !entry.hadRecentInput) window.audit.cls += entry.value
          if (type === 'largest-contentful-paint') window.audit.lcp = entry.startTime
          if (type === 'longtask') window.audit.long.push(entry.duration)
        }
      }).observe({ type, buffered: true })
    }
  })
}
