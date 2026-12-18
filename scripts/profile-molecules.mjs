import { instrument } from './audit.mjs'
// Ejecutar sobre dist con la vista previa ya iniciada. Solo para medición local.
import { chromium } from '@playwright/test'
import { strict as assert } from 'node:assert'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--enable-precise-memory-info'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1180, height: 820 },
    deviceScaleFactor: 2,
    hasTouch: true,
  })
  page.on('pageerror', (error) => {
    throw error
  })
  await instrument(page)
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
  async function idle() {
    await page.waitForTimeout(500)
    await page.evaluate(() => (window.audit.frames.length = 0))
    await page.waitForTimeout(1200)
    assert.equal(await page.evaluate(() => window.audit.frames.length), 0)
  }

  await page.goto(url + '#moleculas')
  await page.waitForSelector('.mStage[data-status=ready] canvas')
  await page.waitForTimeout(800)
  const canvas = page.locator('.mStage canvas')
  const size = () => canvas.evaluate((c) => [c.width, c.height])
  const original = await size()
  console.log('Cafeína', original, await snapshot())
  assert.ok(original[0] * original[1] <= 1100000)
  await idle()
  let counts
  for (let run = 1; run <= 2; run++) {
    for (const cid of [962, 702, 241, 222, 297, 2244, 2519, 5988]) {
      await page.getByRole('button', { name: /Biblioteca/ }).tap()
      await page.getByLabel('Buscar molécula').fill(String(cid))
      await page.locator('.mGrid button').first().tap()
      await page.locator('.mOrigin a[href$="/' + cid + '"]').waitFor()
    }
    await page.waitForTimeout(250)
    const s = await snapshot()
    console.log('Serie', run, s)
    assert.equal(s.contexts, 1)
    if (counts) assert.deepEqual(s.resources, counts)
    counts = s.resources
  }
  await idle()
  const rect = await page.locator('.mStage canvas').boundingBox()
  await page.mouse.move(rect.x + rect.width * 0.3, rect.y + rect.height * 0.5)
  await page.mouse.down()
  const stats = await page.locator('.mStage canvas').evaluate(async (canvas) => {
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
    const times = frames.map((f) => f.time)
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

  console.log('Giro de sacarosa', await size(), stats, await snapshot())
  await page.mouse.up()
  await idle()
  assert.deepEqual(await size(), original)
  await button('Cerrar').click()
  await page.waitForTimeout(300)
  console.log('Cierre', await snapshot())
} finally {
  await browser.close()
}
