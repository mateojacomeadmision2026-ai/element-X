// Ejecutar contra el sitio compilado. La métrica termina en la mutación del DOM, antes del pintado.
import { chromium } from '@playwright/test'
import { strict as assert } from 'node:assert'

const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await chromium.launch()
const thermal = process.argv.includes('--thermal')
const gestures = thermal
  ? [
      ['estados', 'x', [29, 171], [29, 286], 0],
      ['calentamiento', 'x', [29, 237], [29, 55], 3090.8],
      ['calentamiento', 'z', [321, 299], [428, 299], 500],
      ['calorimetria', 'x', [29, 108], [29, 288], 0],
      ['calorimetria', 'z', [245, 184], [245, 116], 300],
    ]
  : [
      ['precipitacion', 'x', [144, 222], [144, 62], 0],
      ['masa', 'x', [56, 91], [56, 223], 0],
      ['conductividad', 'x', [65, 214], [65, 69], 50],
      ['conductividad', 'y', [303, 221], [339, 221], 2],
    ]

try {
  console.log('Chromium', browser.version())
  const page = await browser.newPage({ hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block' })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const cdp = await page.context().newCDPSession(page)
  const touch = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y, id: 0 }] })
  const bench = page.locator(thermal ? '.xThermalScene .xApparatus' : '.xSolutionBench .xApparatus')
  const results = []
  for (const [width, height] of [
    [1180, 820],
    [820, 1180],
  ]) {
    await page.setViewportSize({ width, height })
    for (const [id, key, from, to, expected] of gestures) {
      await page.goto(url + '#laboratorio/' + id)
      await bench.waitFor()
      await page.evaluate(() => document.fonts.ready)
      await bench.scrollIntoViewIfNeeded()
      const [a, b] = await bench.evaluate(
        (el, positions) => {
          const m = el.getScreenCTM()
          return positions.map(([x, y]) => {
            const point = new DOMPoint(x, y).matrixTransform(m)
            return { x: point.x, y: point.y }
          })
        },
        [from, to],
      )
      const field = page.locator('#param-' + key)
      const before = Number(await field.inputValue())
      await bench.evaluate((svg) => {
        let t
        const samples = []
        const start = () => {
          t = performance.now()
        }
        svg.addEventListener('pointermove', start, true)
        const observer = new MutationObserver(() => {
          if (t !== undefined) {
            samples.push(performance.now() - t)
            t = undefined
          }
        })
        observer.observe(document.querySelector('.xNumbers'), {
          subtree: true,
          characterData: true,
          childList: true,
        })
        window.endGesture = () => {
          observer.disconnect()
          svg.removeEventListener('pointermove', start, true)
          return samples.sort((x, y) => x - y)
        }
      })
      await touch('touchStart', a.x, a.y)
      const steps = 48
      for (let i = 1; i <= steps; i++) {
        await touch('touchMove', a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps)
      }
      await touch('touchEnd')
      await page.waitForTimeout(100)
      const after = Number(await field.inputValue())
      const samples = await page.evaluate(() => window.endGesture())
      assert(
        samples.length > 5 && Math.abs(after - expected) < 0.1,
        JSON.stringify({ id, key, before, after, samples }),
      )
      const idle = await bench.evaluate(async (svg) => {
        let n = 0
        const observer = new MutationObserver((m) => {
          n += m.length
        })
        observer.observe(svg, { attributes: true, characterData: true, childList: true, subtree: true })
        await new Promise((done) => setTimeout(done, 1000))
        observer.disconnect()
        return n
      })
      assert.equal(idle, 0)
      const percentile = (p) => +samples[Math.ceil(samples.length * p) - 1].toFixed(2)
      results.push({
        width,
        id,
        key,
        before,
        after,
        n: samples.length,
        medianMs: percentile(0.5),
        p95Ms: percentile(0.95),
        idle,
      })
      await page.getByRole('button', { name: /^Anotar/ }).tap()
      assert.equal(await page.locator('.xEntries > div').count(), results.length)
      await page.getByRole('button', { name: 'Repetir', exact: true }).tap()
      assert.equal(Number(await field.inputValue()), before)
    }
  }
  console.table(results)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
