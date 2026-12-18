// Ejecutar sobre dist con la vista previa ya iniciada. Solo para medición local.
import { chromium } from '@playwright/test'
import { strict as assert } from 'node:assert'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--enable-precise-memory-info'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 } })
  page.on('pageerror', (error) => {
    throw error
  })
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
  const button = (name) => page.getByRole('button', { name, exact: true })
  const snapshot = () =>
    page.evaluate(() => {
      const { resources, contexts, frames, long } = window.audit
      return {
        resources,
        contexts,
        frame: frames.at(-1),
        heap: performance.memory.usedJSHeapSize,
        longTasks: long.length,
        maxLong: Math.max(...long, 0),
      }
    })
  await page.goto(url)
  await page.waitForSelector('#atom-8')
  await page.waitForTimeout(900)
  console.log(
    'Inicio',
    await page.evaluate(() => ({
      load: performance.getEntriesByType('navigation')[0].loadEventEnd,
      lcp: window.audit.lcp,
      cls: window.audit.cls,
      long: window.audit.long,
    })),
  )
  await button('Atlas 3D').click()
  await page.waitForSelector('.camera')
  const atom = page.getByLabel('Átomo', { exact: true })
  for (const z of [8, 118]) {
    await atom.selectOption(String(z))
    await page.waitForTimeout(1200)
    await page.evaluate(() => (window.audit.frames.length = 0))
    await page.waitForTimeout(3000)
    const fps = await page.evaluate(() => {
      const f = window.audit.frames
      return ((f.length - 1) * 1000) / (f.at(-1).time - f[0].time)
    })
    console.log('Z', z, 'FPS', fps, await snapshot())
  }
  await button('Pausar').click()
  async function idle() {
    await page.waitForTimeout(500)
    await page.evaluate(() => (window.audit.frames.length = 0))
    await page.waitForTimeout(1200)
    assert.equal(await page.evaluate(() => window.audit.frames.length), 0)
  }
  await idle()
  for (let run = 1; run <= 2; run++) {
    for (const n of [1, 26, 2, 6, 29, 8, 79, 118, 57, 4, 92, 25, 12, 88, 24, 7]) {
      await atom.selectOption(String(n))
      await page.waitForFunction(
        (n) => document.querySelector('.stats b').textContent === n + ' protones',
        n,
      )
    }
    const s = await snapshot()
    console.log('Átomos', run, s)
    assert.equal(s.contexts, 1)
  }
  await button('Cerrar').click()
  await button('Orbitales').click()
  const ready = () => page.waitForSelector('.qView[data-status=ready]')
  await ready()
  const orientation = page.getByLabel('Orbital real', { exact: true })
  for (let run = 1; run <= 2; run++) {
    for (const [n, l] of [
      [1, 's'],
      [2, 'p'],
      [3, 'd'],
      [4, 'f'],
    ]) {
      await button('Nivel ' + n).click()
      await button(l).click()
      for (const value of await orientation
        .locator('option')
        .evaluateAll((list) => list.map((o) => o.value))) {
        await orientation.selectOption(value)
        await ready()
      }
    }
    const s = await snapshot()
    console.log('Orbitales', run, s)
    assert.equal(s.contexts, 2)
  }
  await page.locator('dialog').getByRole('button', { name: 'Comparar', exact: true }).click()
  await page.locator('.qNames strong').nth(1).waitFor()
  console.log('Comparación', await snapshot())
  const expected = (await snapshot()).frame.triangles
  await idle()
  // Arrastre común en 4f y 5f con dos regiones por fotograma.
  const rect = await page.locator('.qView canvas').boundingBox()
  await page.mouse.move(rect.x + rect.width * 0.3, rect.y + rect.height * 0.5)
  await page.mouse.down()
  const stats = await page.locator('.qView canvas').evaluate(async (canvas) => {
    const bounds = canvas.getBoundingClientRect()
    const frames = window.audit.frames
    frames.length = 0
    const start = performance.now()
    while (performance.now() - start < 3100) {
      const t = (performance.now() - start) * 0.003
      canvas.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          pointerId: 1,
          pointerType: 'mouse',
          buttons: 1,
          clientX: bounds.left + bounds.width * (0.3 + 0.18 * Math.sin(t)),
          clientY: bounds.top + bounds.height * (0.5 + 0.21 * Math.sin(2 * t)),
        }),
      )
      await new Promise(requestAnimationFrame)
    }
    const times = frames.filter((_, i) => i % 2 === 0).map((f) => f.time)
    const delta = times
      .slice(1)
      .map((t, i) => t - times[i])
      .sort((a, b) => a - b)
    return {
      frames: times.length,
      fps: (1000 * (times.length - 1)) / (times.at(-1) - times[0]),
      p50: delta[Math.floor(delta.length * 0.5)],
      p95: delta[Math.floor(delta.length * 0.95)],
    }
  })
  assert.ok(stats.frames > 1)
  assert.ok((await snapshot()).frame.triangles < expected)
  await page.mouse.up()
  await page.waitForFunction((t) => window.audit.frames.at(-1)?.triangles === t, expected)
  console.log('Giro sincronizado 4f y 5f', stats)
  await idle()
  console.log('Sin fotogramas en pausa del atlas ni en reposo de orbitales.')
} finally {
  await browser.close()
}
