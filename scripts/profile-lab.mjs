// Ejecutar contra la vista previa de producción. Mide llamadas de dibujo en Canvas 2D.
import { chromium } from '@playwright/test'
import { strict as assert } from 'node:assert'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const mode = process.argv[3] || 'Automática'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1180, height: 820 },
    deviceScaleFactor: 2,
    hasTouch: true,
    serviceWorkers: 'block',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const draws = (window.crystalFrames = [])
    const pen = CanvasRenderingContext2D.prototype
    const clear = pen.clearRect,
      draw = pen.drawImage
    pen.clearRect = function (...args) {
      if (this.canvas.closest('.xCrystal')) draws.push({ time: performance.now(), sites: 0 })
      return clear.apply(this, args)
    }
    pen.drawImage = function (...args) {
      if (this.canvas.closest('.xCrystal')) draws.at(-1).sites++
      return draw.apply(this, args)
    }
  })
  await page.goto(url + '#redes/CaF2')
  const canvas = page.locator('.xCrystal canvas')
  await page.getByRole('button', { name: '3 × 3 × 3' }).tap()
  await page.waitForFunction(() => window.crystalFrames.at(-1)?.sites === 388)
  if (mode !== 'Automática') {
    await page.locator('.xInfo summary').filter({ hasText: 'Rendimiento de la red' }).click()
    await page.getByLabel('Calidad de la red').selectOption(mode)
    await canvas.scrollIntoViewIfNeeded()
    await page.waitForTimeout(220)
  }
  const [w, h] = await canvas.evaluate((c) => [c.width, c.height])
  assert.ok(w * h <= { Alta: 1250000, Ahorro: 300000, Automática: 980000, Equilibrada: 610000 }[mode])
  const idle = async () => {
    await page.waitForTimeout(420)
    const count = () => page.evaluate(() => window.crystalFrames.length)
    const start = await count()
    await page.waitForTimeout(1200)
    return (await count()) - start
  }
  const before = await idle()
  assert.equal(before, 0)
  const image = () => canvas.evaluate((c) => c.toDataURL())
  const initial = await image()
  const box = await canvas.boundingBox()
  await canvas.evaluate((c) =>
    c.addEventListener(
      'pointerdown',
      (e) => {
        window.dragId = e.pointerId
      },
      { once: true },
    ),
  )
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  const samples = await canvas.evaluate(async (c) => {
    const start = performance.now()
    window.crystalFrames.length = 0
    const { x, y, width, height } = c.getBoundingClientRect()
    await new Promise((resolve) => {
      function frame() {
        const ms = performance.now() - start
        if (ms >= 3100) {
          resolve()
          return
        }
        c.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            buttons: 1,
            pointerId: window.dragId,
            pointerType: 'mouse',
            clientX: x + width / 2 + 120 * Math.sin(ms / 500),
            clientY: y + height / 2 + 70 * Math.sin(ms / 371),
          }),
        )
        requestAnimationFrame(frame)
      }
      frame()
    })
    return window.crystalFrames
  })
  const motion = await canvas.evaluate((c) => [c.width, c.height])
  if (mode === 'Automática') assert.ok(motion[0] * motion[1] < w * h)
  await page.mouse.up()
  await page.waitForTimeout(150)
  assert.deepEqual(await canvas.evaluate((c) => [c.width, c.height]), [w, h])
  assert.ok(initial !== (await image()), 'El arrastre no cambió la vista')
  assert.ok(samples.length > 2 && samples.every((f) => f.sites === 388))
  const after = await idle()
  assert.equal(after, 0)
  const sorted = samples
    .slice(1)
    .map(({ time }, i) => time - samples[i].time)
    .sort((a, b) => a - b)
  const elapsed = samples.at(-1).time - samples[0].time
  const percentile = (p) => +sorted[Math.floor((sorted.length - 1) * p)].toFixed(1)
  console.log({
    browser: browser.version(),
    mode,
    motion,
    w,
    h,
    sites: samples[0].sites,
    frames: samples.length,
    elapsedMs: Math.round(elapsed),
    fps: +((sorted.length * 1000) / elapsed).toFixed(1),
    medianMs: percentile(0.5),
    p95Ms: percentile(0.95),
    before,
    after,
  })
  await page.getByRole('link', { name: 'Prácticas' }).tap()
  await page.getByRole('button', { name: 'Equivalencia' }).tap()
  await page.waitForSelector('.xNumbers b:text-is("7,00")')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
