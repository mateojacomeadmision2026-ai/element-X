import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const close = async (page: Page) => {
  await button(page, 'Cerrar').click()
  await expect(page.locator('dialog')).toHaveCount(0)
}
test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.cell')).toHaveCount(118)
})
test('búsqueda, estructura, isótopos, tema y favoritos', async ({ page }) => {
  await button(page, 'Activar modo claro').click()
  const box = page.getByRole('textbox')
  await box.fill('oxigeno')
  await box.press('Enter')
  const d = page.locator('dialog')
  await expect(d).toContainText('Oxígeno')
  await d.getByRole('button', { name: /Añadir a favoritos/ }).click()
  await button(page, 'Isótopos').click()
  await button(page, 'O-18').click()
  await expect(d).toContainText('18 − 8 = 10')
  await button(page, 'Estructura').click()
  await expect(d).toContainText('1s² 2s² 2p⁴')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('dialog')).toContainText('Oxígeno')
  await close(page)
  await button(page, 'Favoritos').click()
  await expect(d).toContainText('Oxígeno')
  await close(page)
  await button(page, 'Historial').click()
  await expect(d).toContainText('Oxígeno')
})
test('navegación, filtros acumulados y representaciones', async ({ page }) => {
  const cell = page.locator('#atom-8')
  await cell.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#atom-9')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('dialog')).toContainText('Flúor')
  await close(page)
  await button(page, 'Gases nobles').click()
  await expect(page.locator('.cell:enabled')).toHaveCount(7)
  await button(page, 'Filtros').click()
  await page.getByLabel('Período').selectOption('2')
  await button(page, 'Ver resultados (1)').click()
  await expect(page.locator('.cell:enabled')).toHaveCount(1)
  await button(page, 'Limpiar filtros').click()
  await page.getByLabel('Color y propiedad').selectOption('electronegativity')
  await expect(page.locator('.missing')).toHaveCount(33)
  await expect(page.locator('.scale')).toContainText('3,98')
  await page.getByLabel('Color y propiedad').selectOption('Estado físico')
  await page.getByLabel('Temperatura en kelvin').fill('80')
  await expect(cell).toHaveClass(/f5/)
  await page.getByLabel('Vista', { exact: true }).selectOption('Extendida')
  await expect(page.locator('.cell')).toHaveCount(118)
  await page.getByLabel('Vista', { exact: true }).selectOption('Práctica')
  await expect(cell).toContainText('?')
  await cell.click()
  await expect(cell).toContainText('O')
  await page.getByLabel('Vista', { exact: true }).selectOption('Lista')
  await expect(page.locator('.elementList .row')).toHaveCount(118)
})
test('comparación y descarga', async ({ page }) => {
  await button(page, 'Comparar').click()
  const add = page.getByLabel('Añadir elemento')
  for (const n of [8, 9, 11, 20, 46, 118]) await add.selectOption(String(n))
  await expect(add).toHaveCount(0)
  await expect(page.locator('tbody')).toContainText('Oganesón')
  const pending = page.waitForEvent('download')
  await button(page, 'CSV').click()
  const csv = await readFile(await (await pending).path(), 'utf8')
  expect(csv).toContain('Oxígeno')
  expect(csv).toContain('[294]')
  await button(page, 'Quitar Flúor').click()
  await expect(add).toHaveCount(1)
})
test('masa molar, error e historial', async ({ page }) => {
  await button(page, 'Cálculos').click()
  await button(page, 'Ca(OH)2').click()
  await expect(page.locator('.result')).toContainText('74,092')
  await page.getByLabel('Fórmula química').fill('Xx')
  await button(page, 'Calcular').click()
  await expect(page.getByRole('alert')).toContainText('inválido')
  await page.reload()
  await expect(page.locator('dialog')).toContainText('Historial local')
})
test('exportación, borrado e importación con validación', async ({ page }) => {
  await page.locator('.hero:visible .iconButton').click()
  await button(page, 'Configuración').click()
  const pending = page.waitForEvent('download')
  await button(page, 'Exportar JSON').click()
  const backup = await (await pending).path()
  page.on('dialog', (d) => d.accept())
  await button(page, 'Restablecer').click()
  await expect(page.locator('dialog')).toContainText('0 favoritos')
  const file = page.locator('input[type=file]')
  await file.setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":1}'),
  })
  await expect(page.locator('dialog')).toContainText('inválido')
  await file.setInputFiles(backup)
  await expect(page.locator('dialog')).toContainText('1 favorito')
})
test('vista 3D, rotación, isótopos y cambio repetido', async ({ page, browserName }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await button(page, 'Atlas 3D').click()
  await expect(page.locator('.stage .atomArt, .camera')).toBeVisible({ timeout: 15000 })
  await expect(page.locator('.stats')).toContainText('8 protones')
  if (await page.locator('.stage .atomArt').count()) {
    expect(browserName).not.toBe('chromium')
    await expect(page.locator('.stage')).toContainText('Vista 2D')
    return
  }
  await button(page, 'Pausar').click()
  for (const q of ['Alta', 'Ahorro', 'Equilibrada', 'Automática']) {
    await page.getByLabel('Calidad gráfica').selectOption(q)
    await expect(page.getByLabel('Calidad gráfica')).toHaveValue(q)
  }
  const canvas = page.locator('canvas')
  const box = (await canvas.boundingBox())!
  const before = await canvas.screenshot()
  await page.mouse.move(box.x + 100, box.y + 90)
  await page.mouse.down()
  await page.mouse.move(box.x + 215, box.y + 180, { steps: 4 })
  await page.mouse.up()
  expect(before.equals(await canvas.screenshot())).toBe(false)
  await page.getByLabel('Isótopo').selectOption('18')
  await expect(page.locator('.stats')).toContainText('10 neutrones')
  await page.getByLabel('Especie', { exact: true }).selectOption('-2')
  await expect(page.locator('.stats')).toContainText('10 e⁻')
  await button(page, 'Solo núcleo').click()
  await button(page, 'Separar nucleones').click()
  for (const n of [26, 118, 2, 1, 29, 6, 8, 79, 5, 7]) {
    await page.getByLabel('Átomo', { exact: true }).selectOption(String(n))
    await expect(button(page, 'Solo núcleo')).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(1)
  }
  expect(errors).toEqual([])
})
test('offline en subdirectorio con módulos sin visitar', async ({ page, context }) => {
  await expect(page.locator('.offline')).toBeAttached()
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.cell')).toHaveCount(118)
  await page.locator('#atom-29').click()
  await expect(page.locator('dialog')).toContainText('Cobre')
  await close(page)
  await button(page, 'Cálculos').click()
  await button(page, 'Calcular').click()
  await expect(page.locator('.result')).toContainText('18,015')
  await context.setOffline(false)
})
test('resoluciones, selección táctil y controles', async ({ browser, browserName }, testInfo) => {
  const sizes = [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [768, 1024],
    [820, 1180],
    [1180, 820],
    [1024, 1366],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ]
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true })
    await page.goto('http://127.0.0.1:4173/element-x/')
    await expect(page.locator('#atom-118')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBe(width)
    if (browserName === 'chromium') await page.screenshot({ path: testInfo.outputPath(width + '.png') })
    await page.locator('#atom-8').tap()
    await expect(page.locator('dialog')).toContainText('Oxígeno')
    expect(
      await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
      String(width),
    ).toBeLessThanOrEqual(1)
    await close(page)
    await page.close()
  }
})
test('balanceador con cargas y detección de ambigüedad', async ({ page }) => {
  await button(page, 'Cálculos').click()
  await button(page, 'Balanceo').click()
  await button(page, 'Fe + O2 → Fe2O3').click()
  await expect(page.locator('.result h2')).toHaveText('4Fe + 3O2 → 2Fe2O3')
  await page.getByLabel('Ecuación sin coeficientes').fill('C + O2 = CO + CO2')
  await button(page, 'Balancear').click()
  await expect(page.getByRole('alert')).toContainText('varias soluciones')
})
test('uso en memoria sin IndexedDB', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw new Error('Acceso denegado')
      },
    }),
  )
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('almacenamiento local')
  await page.locator('#atom-1').click()
  await expect(page.locator('dialog')).toContainText('Hidrógeno')
})

test('ficha, fuentes, Lewis, construcción y salto a 2p', async ({ page }) => {
  await page.locator('#atom-8').click()
  await button(page, 'Propiedades').click()
  await page.locator('summary').filter({ hasText: 'Calor específico' }).click()
  await expect(page.locator('details[open]')).toContainText('25 °C y 1 bar')
  await expect(page.locator('.ionStep')).toHaveCount(4)
  await expect(page.locator('.ionStep').first()).toContainText('13,618055 ± 0,000007')
  await button(page, 'Usos').click()
  await expect(page.locator('.elementNote')).toContainText('siderurgia')
  await button(page, 'Practica').click()
  const boxes = page.locator('.exercise button')
  await boxes.nth(0).click()
  await boxes.nth(0).click()
  await button(page, 'Comprobar').click()
  await expect(page.locator('.detail [role=status]')).toContainText('Pauli')
  await button(page, 'Reiniciar').click()
  for (let i = 0; i < 3; i++) await boxes.nth(i).click()
  await button(page, 'Espín ↓').click()
  await boxes.nth(0).click()
  await button(page, 'Comprobar').click()
  await expect(page.locator('.detail [role=status]')).toContainText('Correcto')
  await button(page, 'Estructura').click()
  await expect(page.locator('.lewis circle')).toHaveCount(6)
  await button(page, 'Explorar 2p en hidrógeno').click()
  await expect(page.locator('.qNames')).toHaveText('2pₓ', { timeout: 18000 })
  await expect(button(page, 'd')).toBeDisabled()
})
test('orbitales, comparación y recarga sin red desde subruta', async ({
  page,
  context,
  browserName,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await context.setOffline(true)
  await page.reload()
  await button(page, 'Orbitales').click()
  const stage = page.locator('.qView')
  await expect(page.locator('.qNames')).toHaveText('3dₓᵧ', { timeout: 20000 })
  if (browserName === 'chromium') {
    await expect(stage).toHaveAttribute('data-status', 'ready')
    await page.getByLabel('Plano de corte').selectOption('X')
    await button(page, 'Superficie').click()
    await button(page, 'Vista YZ').click()
    await button(page, 'Restablecer cámara').click()
    await button(page, 'Mixta').click()
  }
  await page.locator('dialog').getByRole('button', { name: 'Comparar', exact: true }).click()
  await expect(page.locator('.qNames strong')).toHaveCount(2, { timeout: 10000 })
  await expect(page.locator('.qPlot circle')).not.toHaveAttribute('cy', '6')
  await button(page, 'f').click()
  await expect(page.getByLabel('Orbital real', { exact: true }).locator('option')).toHaveCount(7)
  await page.getByLabel('Orbital real', { exact: true }).selectOption('15')
  await button(page, 'Nivel 7').click()
  await expect(page.locator('.qNames strong').last()).toContainText('7f', { timeout: 15000 })
  await expect(page.locator('.qNodes')).toContainText('3 Nodos radiales')
  if (browserName === 'chromium') await expect(stage.locator('canvas')).toHaveCount(1)
  for (const [width, height] of [
    [1180, 820],
    [820, 1180],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height })
    expect(
      await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
    ).toBeLessThanOrEqual(1)
  }
  await button(page, 'Quitar comparación').click()
  await button(page, 'Nivel 1').click()
  await expect(page.locator('.qNames')).toHaveText('1s', { timeout: 15000 })
  await expect(button(page, 'p')).toBeDisabled()
  expect(errors).toEqual([])
  await context.setOffline(false)
})
test('recuperación de WebGL y alternativa 2D al denegar el contexto', async ({ page, browserName }) => {
  if (browserName !== 'chromium') {
    await page.addInitScript(() => {
      const prototype = HTMLCanvasElement.prototype
      prototype.getContext = new Proxy(prototype.getContext, {
        apply(fn, canvas, args) {
          return String(args[0]).startsWith('webgl') ? null : Reflect.apply(fn, canvas, args)
        },
      })
    })
    await page.reload()
    await button(page, 'Atlas 3D').click()
    await expect(page.locator('.stage .atomArt')).toBeVisible()
    await close(page)
    await button(page, 'Orbitales').click()
    await expect(page.locator('.qProjection canvas')).toBeVisible({ timeout: 15000 })
    await expect(page.locator('.qView')).toHaveAttribute('data-status', 'fallback')
    await button(page, 'Nivel 1').click()
    await expect(page.locator('.qNames')).toHaveText('1s')
    return
  }
  await button(page, 'Atlas 3D').click()
  await button(page, 'Pausar').click()
  await button(page, 'Rendimiento').click()
  await expect(page.locator('.metrics')).toContainText('3 llamadas · 48 triángulos')
  const canvas = page.locator('.stage canvas')
  const gl = await canvas.evaluateHandle((el: HTMLCanvasElement) => el.getContext('webgl2')!)
  for (const z of [118, 79, 6, 26, 8]) {
    await page.getByLabel('Átomo', { exact: true }).selectOption(String(z))
    await expect(page.locator('.stats')).toContainText(z + ' protones')
    expect(
      await canvas.evaluate((el: HTMLCanvasElement, context) => el.getContext('webgl2') === context, gl),
    ).toBe(true)
  }
  await button(page, 'Solo núcleo').click()
  await button(page, 'Corte central').click()
  await button(page, 'Etiquetas + y 0').click()
  await expect(page.locator('.metrics')).toContainText('1 llamada · 32 triángulos')
  const extension = await gl.evaluateHandle((g) => g.getExtension('WEBGL_lose_context')!)
  await extension.evaluate((e) => e.loseContext())
  await expect(page.locator('.stage')).toContainText('interrumpido')
  await extension.evaluate((e) => e.restoreContext())
  await expect(button(page, 'Corte central')).toHaveAttribute('aria-pressed', 'true', { timeout: 15000 })
  await expect(page.locator('.metrics')).toContainText('32 triángulos')
  await close(page)
  await button(page, 'Orbitales').click()
  const view = page.locator('.qView')
  await expect(view).toHaveAttribute('data-status', 'ready', { timeout: 15000 })
  const ext = await view
    .locator('canvas')
    .evaluateHandle((el: HTMLCanvasElement) =>
      el.getContext('webgl2')!.getExtension('WEBGL_lose_context')!,
    )
  await ext.evaluate((e) => e.loseContext())
  await expect(view).toHaveAttribute('data-status', 'lost')
  await ext.evaluate((e) => e.restoreContext())
  await expect(view).toHaveAttribute('data-status', 'ready', { timeout: 15000 })
})

test('materiales y galería con créditos, caché local y salto al constructor', async ({
  page,
  context,
}) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await page.locator('#atom-29').click()
  await button(page, 'Propiedades').click()
  const copper = page.locator('.scientific').filter({ hasText: 'Conductividad eléctrica' })
  await copper.locator('summary').click()
  await expect(copper).toContainText('59,6 MS/m')
  await expect(copper).toContainText('293 K')
  await page.locator('summary').filter({ hasText: 'Estructura cristalina' }).click()
  await expect(page.locator('.lattice')).toContainText('361,49')
  await button(page, 'Galería').click()
  await expect(page.locator('figcaption')).toContainText('Cobre nativo')
  await expect(page.getByRole('link', { name: /CC BY 3/ })).toHaveAttribute('href', /creativecommons/)
  await button(page, 'Foto siguiente').click()
  await expect(page.locator('.photo')).toHaveAttribute('alt', 'Cristales de cobre')
  await expect
    .poll(() => page.locator('.photo').evaluate((e: HTMLImageElement) => e.naturalWidth))
    .toBeGreaterThan(0)
  await expect
    .poll(() =>
      page.evaluate(
        async () => !!(await caches.match('./gallery/copper-crystal-2.jpg', { ignoreVary: true })),
      ),
    )
    .toBe(true)
  await context.setOffline(true)
  await page.reload()
  await button(page, 'Galería').click()
  await button(page, 'Foto siguiente').click()
  await expect
    .poll(() => page.locator('.photo').evaluate((e: HTMLImageElement) => e.naturalWidth))
    .toBeGreaterThan(0)
  await page.getByLabel('Galería del elemento').selectOption('8')
  await page.getByRole('link', { name: 'Agua', exact: true }).click()
  await expect(page.locator('.mStageHead')).toContainText('H₂O')
  await expect(page.locator('.mData').first()).toContainText('Angular')
  await context.setOffline(false)
})
test('editor, valencia, enlaces, guardado y archivos de intercambio', async ({ page }) => {
  await button(page, 'Moléculas').click()
  await expect(page.locator('.mStageHead')).toContainText('Cafeína')
  await button(page, 'Nuevo').click()
  await button(page, 'Añadir C').click()
  await button(page, 'Añadir C').click()
  await button(page, 'Doble').click()
  await button(page, 'Completar H').click()
  await expect(page.locator('.mStageHead')).toContainText('C₂H₄')
  await button(page, 'Añadir H').click()
  await expect(page.getByRole('alert')).toContainText('valencia')
  await button(page, 'Deshacer').click()
  await expect(page.locator('.mStageHead')).not.toContainText('H₄')
  await button(page, 'Rehacer').click()
  await button(page, 'Guardar').click()
  await page.getByLabel('Nombre del modelo').fill('Mi eteno')
  await button(page, 'Guardar copia').click()
  await expect(page.locator('.mNotice')).toContainText('Guardado')
  await page.reload()
  await page.getByRole('button', { name: /Biblioteca/ }).click()
  await button(page, 'Duplicar Mi eteno').click()
  await expect(page.locator('.mSaved')).toHaveCount(2)
  await page.locator('.mSaved').filter({ hasText: 'Copia de' }).locator('button').first().click()
  await button(page, 'Archivo').click()
  const pending = page.waitForEvent('download')
  await button(page, 'Exportar SDF').click()
  const data = await readFile(await (await pending).path(), 'utf8')
  expect(data).toContain('  6  5')
  expect(data).toContain('M  END')
  const file = page.waitForEvent('download')
  await button(page, 'Exportar JSON').click()
  const path = await (await file).path()
  await button(page, 'Nuevo').click()
  await button(page, 'Archivo').click()
  await page.locator('.mCollection input[type=file]').setInputFiles(path)
  await expect(page.locator('.mStageHead')).toContainText('C₂H₄')
  await page.getByLabel('Representación molecular').selectOption('lewis')
  await expect(page.locator('.mDiagram text')).toHaveCount(6)
  await button(page, 'Quitar enlace').click()
  await expect(page.locator('.mData').nth(1)).toContainText('2 fragmentos')
})
test('biblioteca, gestos, contexto 3D y alternativa 2D', async ({ page, browserName }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  if (browserName !== 'chromium') {
    await page.addInitScript(() => {
      const proto = HTMLCanvasElement.prototype
      proto.getContext = new Proxy(proto.getContext, {
        apply(fn, canvas, args) {
          return String(args[0]).startsWith('webgl') ? null : Reflect.apply(fn, canvas, args)
        },
      })
    })
    await page.reload()
  }
  await button(page, 'Moléculas').click()
  const stage = page.locator('.mStage'),
    canvas = stage.locator('canvas')
  await expect(stage).toHaveAttribute('data-status', browserName === 'chromium' ? 'ready' : 'failed', {
    timeout: 15000,
  })
  const ctx =
    browserName === 'chromium'
      ? await canvas.evaluateHandle((el: HTMLCanvasElement) => el.getContext('webgl2')!)
      : null
  await page.getByRole('button', { name: /Biblioteca/ }).click()
  await page.getByLabel('Buscar molécula').fill('glucosa')
  await expect(page.locator('.mGrid button')).toHaveCount(2)
  await page.getByLabel('Buscar molécula').fill('')
  await page.getByLabel('Colección').selectOption('VSEPR')
  await expect(page.locator('.mGrid button')).toHaveCount(10)
  await page.locator('.mGrid button').filter({ hasText: 'Metano' }).click()
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [820, 1180],
    [1180, 820],
  ]) {
    await page.setViewportSize({ width, height })
    expect(
      await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
    ).toBeLessThanOrEqual(1)
  }
  if (ctx) {
    expect(await canvas.evaluate((c: HTMLCanvasElement, g) => c.getContext('webgl2') === g, ctx)).toBe(
      true,
    )
    await page.getByLabel('Átomo activo').selectOption('1')
    await canvas.click()
    await expect(page.getByLabel('Átomo activo')).toHaveValue('0')
    await page.getByLabel('Representación molecular').selectOption('local')
    await expect(page.locator('.mLocal')).toContainText('Tetraédrica')
    await page.locator('.mData summary').filter({ hasText: 'Rendimiento 3D' }).click()
    for (const profile of ['Ahorro', 'Equilibrada', 'Alta', 'Automática']) {
      await page.getByLabel('Calidad molecular').selectOption(profile)
      const size = await canvas.evaluate((c: HTMLCanvasElement) => c.width * c.height)
      expect(size).toBeLessThanOrEqual(profile === 'Ahorro' ? 330000 : 1250000)
    }
    await page.getByLabel('Representación molecular').selectOption('space')
    await page.getByLabel('Representación molecular').selectOption('frame')
    await ctx.evaluate((gl) => gl.getExtension('WEBGL_lose_context')!.loseContext())
    await expect(stage).toHaveAttribute('data-status', 'failed')
  }
  await expect(page.locator('.mDiagram text')).toHaveCount(5)
  if (ctx) {
    await page.locator('.mRetry').click()
    await expect(stage).toHaveAttribute('data-status', 'ready')
  }
  expect(errors).toEqual([])
})

test('galería opcional, celda de cobre y apertura de otra colección en modo avión', async ({
  page,
  context,
}) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await page.locator('#atom-29').click()
  await expect(page.locator('dialog')).toContainText('Metal de tono rojizo')
  await button(page, 'Galería').click()
  await page.locator('summary').filter({ hasText: 'Celda cristalina' }).click()
  await expect(page.locator('.gallery svg[role=img] circle')).toHaveCount(14)
  await page.getByRole('slider', { name: /Girar/ }).press('ArrowRight')
  await expect(page.locator('.gallery')).toContainText('31°')
  await page.locator('summary').filter({ hasText: 'Fotos sin conexión' }).click()
  await page.getByRole('button', { name: /Guardar galería/ }).click()
  await expect(page.locator('.gallery [role=status]')).toContainText('Galería disponible', {
    timeout: 40000,
  })
  await context.setOffline(true)
  await page.getByLabel('Galería del elemento').selectOption('79')
  await expect
    .poll(() => page.locator('.photo').evaluate((e: HTMLImageElement) => e.naturalWidth))
    .toBeGreaterThan(0)
  await context.setOffline(false)
})

test('Lewis progresivo, resonancia, isómeros y enlace con el constructor', async ({ page }) => {
  await button(page, 'Laboratorio').click()
  await page.getByRole('link', { name: 'Lewis y resonancia' }).click()
  const drawing = page.locator('.lScene .mDiagram')
  const panel = page.locator('.lPanel')
  await expect(panel).toContainText('24 e⁻')
  await expect(drawing.locator('line')).toHaveCount(0)
  for (const [lines, dots] of [
    [3, 0],
    [3, 0],
    [3, 18],
    [4, 16],
    [4, 16],
  ]) {
    await button(page, 'Siguiente').click()
    await expect(drawing.locator('line')).toHaveCount(lines)
    await expect(drawing.locator('circle')).toHaveCount(dots)
  }
  await expect(drawing).toContainText('N⁺')
  await page.getByLabel('Átomo de Lewis').selectOption('1')
  await expect(panel).toContainText('6 − 6 − 1 = −1')
  await button(page, 'Paso 7 · Resonancia').click()
  await expect(panel).toContainText('1,333')
  await button(page, 'Forma 2').click()
  await expect(drawing.locator('text').nth(2)).toHaveText('O')
  await button(page, 'Híbrido').click()
  await page.getByLabel('Átomo de Lewis').selectOption('3')
  await expect(panel).toContainText('Carga formal media −0,667')
  await expect(drawing.locator('line[stroke-dasharray]')).toHaveCount(3)
  await button(page, 'Paso 9 · Geometría molecular').click()
  await expect(panel).toContainText('AX₃')
  await page.getByRole('link', { name: 'Abrir modelo 3D' }).click()
  await expect(page).toHaveURL(/#moleculas\/943$/)
  await page.locator('.mTutor').click()
  await expect(page).toHaveURL(/#lewis\/943$/)
  const input = page.getByLabel('Fórmula de Lewis')
  await input.fill('SO₄²⁻')
  await button(page, 'Generar').click()
  await button(page, 'Paso 7 · Resonancia').click()
  await expect(page.locator('.lForms [aria-label]')).toHaveCount(6)
  await page.getByRole('checkbox', { name: /Usar 8/ }).check()
  await expect(panel).toContainText('una sola representación')
  await input.fill('C2H6O')
  await button(page, 'Generar').click()
  await button(page, 'Éter dimetílico').click()
  await expect(page.locator('.lScene')).toContainText('Éter dimetílico')
  await input.fill('FeCl3')
  await input.press('Enter')
  await expect(page.getByRole('alert')).toContainText('conectividad revisada')
})
test('Redes iónicas, coordinación periódica y simulación de disolución sin conexión', async ({
  page,
  context,
}) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.goto('./#lewis')
  await page.reload()
  await page.getByLabel('Fórmula de Lewis').fill('NaCl')
  await button(page, 'Generar').click()
  await page.getByRole('link', { name: /Explorar la red/ }).click()
  const crystal = page.getByLabel('Cristal', { exact: true })
  await crystal.selectOption('CaF2')
  await button(page, '3 × 3 × 3').click()
  await expect(page.locator('.xPanel')).toContainText('108 unidades fórmula')
  const canvas = page.locator('.xCrystal canvas')
  await expect
    .poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.width * c.height))
    .toBeGreaterThan(1000)
  expect(await canvas.evaluate((c: HTMLCanvasElement) => c.width * c.height)).toBeLessThanOrEqual(980000)
  const frame = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const before = await frame()
  await canvas.press('ArrowRight')
  await expect.poll(frame).not.toBe(before)
  await page.locator('.xInfo summary').filter({ hasText: 'Rendimiento de la red' }).click()
  for (const [mode, limit] of [
    ['Ahorro', 300000],
    ['Equilibrada', 610000],
    ['Alta', 1250000],
    ['Automática', 980000],
  ] as const) {
    await page.getByLabel('Calidad de la red').selectOption(mode)
    await expect(page.locator('.xInfo[open] summary')).toContainText(mode)
    await canvas.scrollIntoViewIfNeeded()
    await expect
      .poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.width * c.height))
      .toBeLessThanOrEqual(limit)
  }
  await button(page, 'Entorno de Ca²⁺').click()
  await expect(page.locator('.xPanel h3')).toContainText('8 vecinos')
  await button(page, 'Entorno de F⁻').click()
  await expect(page.locator('.xPanel h3')).toContainText('4 vecinos')
  await crystal.selectOption('KCl')
  await page.getByRole('link', { name: /Simular disolución/ }).click()
  await expect(page.getByLabel('Sal', { exact: true })).toHaveValue('KCl')
  await expect(page.locator('.xNumbers')).toContainText('34,2 g')
  await button(page, 'Saturar').click()
  await expect(page.locator('.xReading')).toContainText('sin exceso de sólido')
  await context.setOffline(false)
})
test('Instrumentos, equivalencia, gráfica, cuestionario y exportación CSV', async ({ page }) => {
  await button(page, 'Laboratorio').click()
  const data = page.locator('.xNumbers')
  const bench = page.locator('.xApparatus')
  await expect(data).toContainText('1,95')
  const graph = page.locator('.xChart circle')
  const x = await graph.getAttribute('cx')
  const box = (await bench.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.28)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.32, { steps: 4 })
  await page.mouse.up()
  await expect(graph).not.toHaveAttribute('cx', x!)
  // Algunos navegadores omiten el click sintético del primer toque tras un arrastre.
  const tapWithoutClick = async (name: string) => {
    const target = button(page, name)
    await target.scrollIntoViewIfNeeded()
    await target.evaluate((el) => {
      const r = el.getBoundingClientRect()
      for (const type of ['pointerdown', 'pointerup']) {
        el.dispatchEvent(
          new PointerEvent(type, {
            pointerType: 'touch',
            isPrimary: true,
            pointerId: 4,
            clientX: r.x + r.width / 2,
            clientY: r.y + r.height / 2,
            bubbles: true,
          }),
        )
      }
    })
  }
  await tapWithoutClick('Equivalencia')
  await expect(data).toContainText('7,00')
  await button(page, 'Anotar').click()
  await button(page, 'Aumentar NaOH añadido').click()
  await expect(page.locator('.xReading')).toContainText('Exceso de base')
  const kind = page.getByLabel('Práctica', { exact: true })
  await kind.selectOption('dilucion')
  await button(page, '+10 mL').click()
  await button(page, 'Duplicar volumen').click()
  await expect(data).toContainText('0,1 mol/L')
  await button(page, 'Los moles de soluto').click()
  await expect(page.locator('.xQuiz [role=status]')).toContainText('Correcto')
  await button(page, 'Anotar · 1').click()
  await kind.selectOption('gases')
  await tapWithoutClick('Mitad del volumen')
  await page
    .getByRole('button', { name: /Mitad del volumen/ })
    .evaluate((el) => el.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true })))
  await expect(data).toContainText('199,55 kPa')
  await button(page, 'Repetir').click()
  await expect(data).toContainText('99,77 kPa')
  const [saved] = await Promise.all([page.waitForEvent('download'), button(page, 'CSV').click()])
  const csv = await readFile(await saved.path(), 'utf8')
  expect(csv).toContain('pH 7,00')
  expect(csv).toContain('Concentración 0,1 mol/L')
  await page.reload()
  await button(page, 'Recuperar lectura 1').click()
  await expect(data).toContainText('7,00')
  await button(page, 'Recuperar lectura 2').click()
  await expect(kind).toHaveValue('dilucion')
  await button(page, 'Vaciar cuaderno').click()
  await button(page, 'Confirmar borrado').click()
  await expect(button(page, 'CSV')).toBeDisabled()
})
test('Laboratorio adaptable en teléfono y tableta', async ({ page }) => {
  for (const [route, selector] of [
    ['laboratorio', '.xApparatus'],
    ['redes', '.xCrystal canvas'],
    ['lewis', '.lScene'],
  ]) {
    await page.goto('./#' + route)
    await expect(page.locator(selector)).toBeVisible()
    if (route === 'lewis') {
      await page.getByLabel('Ejemplos de Lewis').selectOption('SO4^2-')
      await button(page, 'Paso 7 · Resonancia').click()
    }
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [820, 1180],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height })
      expect(
        await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
      ).toBeLessThanOrEqual(1)
    }
  }
})

test('Importa un perfil de 0.3 y recupera su cuaderno tras exportar y restablecer', async ({ page }) => {
  page.on('dialog', (d) => d.accept())
  await button(page, 'Configuración').click()
  const file = page.locator('input[type=file]')
  const old = {
    version: 1,
    last: 26,
    theme: 'light',
    history: ['CO2'],
    favorites: [26, 8],
    recent: [26],
  }
  await file.setInputFiles({
    name: 'v1.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(old)),
  })
  await expect(page.locator('dialog')).toContainText('2 favoritos')
  await expect(page.locator('dialog')).toContainText('0 lecturas')
  await close(page)
  await button(page, 'Laboratorio').click()
  await button(page, 'Equivalencia').click()
  await button(page, 'Anotar').click()
  await close(page)
  await button(page, 'Configuración').click()
  const [copy] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Exportar JSON').click(),
  ])
  const path = await copy.path()
  const saved = JSON.parse(await readFile(path, 'utf8'))
  expect(saved.version).toBe(3)
  expect(saved.favorites).toEqual(old.favorites)
  expect(saved.notebook[0].p.x).toBe(25)
  await button(page, 'Restablecer').click()
  await expect(page.locator('dialog')).toContainText('0 lecturas')
  await file.setInputFiles(path)
  await expect(page.locator('dialog')).toContainText('1 lectura')
  await close(page)
  await button(page, 'Laboratorio').click()
  await button(page, 'Recuperar lectura 1').click()
  await expect(page.locator('.xNumbers')).toContainText('7,00')
})

test('Precipitación, umbral, iones libres y control desde la gráfica', async ({ page }) => {
  await page.goto('./#laboratorio/precipitacion')
  const data = page.locator('.xNumbers')
  await expect(data).toContainText('7,3557 µg')
  await button(page, 'Umbral').click()
  await expect(page.locator('#param-x')).toHaveValue('2.5')
  await expect(page.locator('.xReading')).toContainText('Q = Kₚₛ')
  await expect(data).toContainText('0 µg')
  await button(page, 'Aumentar Volumen añadido').click()
  await expect(page.locator('.xReading')).toContainText('Q > Kₚₛ')
  await page.getByLabel('Reactivo', { exact: true }).selectOption('NaBr')
  await button(page, 'Repetir').click()
  await expect(data).toContainText('37,4033 µg')
  const graph = page.locator('.xChart svg')
  await graph.scrollIntoViewIfNeeded()
  const [x, y] = await graph.evaluate((el) => {
    const p = new DOMPoint(269, 90).matrixTransform((el as SVGSVGElement).getScreenCTM()!)
    return [p.x, p.y]
  })
  await page.mouse.click(x, y)
  expect(Math.abs(Number(await page.locator('#param-x').inputValue()) - 5)).toBeLessThan(0.04)
  await page.locator('.xInfo summary').click()
  await expect(page.locator('.xInfo')).toContainText('5,0 × 10⁻¹³')
  await button(page, 'La mezcla está saturada, sin precipitado neto').click()
  await expect(page.locator('.xQuiz [role=status]')).toContainText('Correcto')
})

test('Balanza y globo con los mismos reactivos y masa total en CSV', async ({ page }) => {
  await page.goto('./#laboratorio/masa')
  await expect(page.locator('.xChart polyline')).toHaveCount(2)
  const data = page.locator('.xNumbers b')
  await expect(data).toHaveText(['42 g', '42 g', '0,7858 g', '0 g', '42 g'])
  await button(page, 'Anotar').click()
  await page.getByLabel('Sistema', { exact: true }).selectOption('abierto')
  await expect(data).toHaveText(['42 g', '41,2142 g', '0 g', '0,7858 g', '42 g'])
  await button(page, 'Anotar · 1').click()
  await button(page, 'Completar').click()
  await expect(page.locator('#param-x')).toHaveValue('100')
  await page.locator('.xInfo summary').click()
  await expect(page.locator('.xInfo')).toContainText('NaHCO₃ restante0 g')
  await button(page, 'Volver al inicio').click()
  await expect(data).toHaveText(['42 g', '42 g', '0 g', '0 g', '42 g'])
  const [file] = await Promise.all([page.waitForEvent('download'), button(page, 'CSV').click()])
  const csv = await readFile(await file.path(), 'utf8')
  expect(csv).toContain('Cerrado · Con globo')
  expect(csv).toContain('Abierto · Sin globo')
  expect(csv).toContain('Balanza 41,2142 g')
  await page.reload()
  await button(page, 'Recuperar lectura 2').click()
  await expect(page.getByLabel('Sistema', { exact: true })).toHaveValue('abierto')
  await expect(data.nth(1)).toHaveText('41,2142 g')
})

test('Busca el conductímetro, ajusta la celda y compara con el agua', async ({ page }) => {
  const box = page.getByRole('textbox')
  await box.fill('conductimetro')
  await box.press('Enter')
  const data = page.locator('.xNumbers b')
  await expect(data.first()).toHaveText('1409,33 µS/cm')
  await button(page, 'Aumentar Separación de placas').click()
  await expect(data.first()).toHaveText('1409,33 µS/cm')
  await expect(data.nth(1)).toHaveText('1342,219 µS')
  const sample = page.getByLabel('Muestra', { exact: true })
  await sample.selectOption('KCl-10')
  await expect(data.first()).toHaveText('108621,1 µS/cm')
  await button(page, '+5 °C').click()
  await expect(data.first()).toHaveText('118241,2 µS/cm')
  await button(page, 'A 25 °C').click()
  await sample.selectOption('agua')
  await expect(data.first()).toHaveText('1,1 µS/cm')
  await expect(page.locator('.xChart svg')).toHaveAccessibleName(/µS\/cm/)
  await button(page, 'G se reduce a la mitad').click()
  await expect(page.locator('.xQuiz [role=status]')).toContainText('Correcto')
})

test('Importa la versión 0.4 y combina lecturas de ambos cuadernos sin conexión', async ({
  page,
  context,
}) => {
  page.on('dialog', (d) => d.accept())
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.reload()
  await button(page, 'Configuración').click()
  const backup = {
    version: 2,
    last: 17,
    theme: 'light',
    history: ['NaCl'],
    favorites: [8],
    recent: [],
    notebook: [{ kind: 'sales', p: { x: 40, y: 100, z: 20, salt: 'KCl' } }],
  }
  await page.locator('input[type=file]').setInputFiles({
    name: 'v2.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  })
  await expect(page.locator('dialog')).toContainText('1 lectura')
  await close(page)
  for (const id of ['precipitacion/NaBr', 'masa/abierto', 'conductividad/KCl-1']) {
    await page.goto('./#laboratorio/' + id)
    await expect(page.locator('.xSolutionBench')).toBeVisible()
    await page.locator('.xInfo summary').click()
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [820, 1180],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height })
      expect(
        await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
      ).toBeLessThanOrEqual(1)
    }
  }
  await expect(page.locator('.xNumbers')).toContainText('12825,7 µS/cm')
  await button(page, 'Anotar · 1').click()
  await button(page, 'Recuperar lectura 1').click()
  await expect(page.getByLabel('Sal', { exact: true })).toHaveValue('KCl')
  await expect(page.locator('.xNumbers')).toContainText('34,2 g')
  await page.reload()
  await button(page, 'Recuperar lectura 2').click()
  await expect(page.getByLabel('Muestra', { exact: true })).toHaveValue('KCl-1')
  await context.setOffline(false)
})

test('Fases del agua, reloj, avance inverso y recuperación del signo en CSV', async ({ page }) => {
  await page.goto('./#laboratorio/estados')
  const data = page.locator('.xNumbers b')
  await expect(data).toHaveText(['0 °C', '50 g', '50 g', '16,7 kJ', '83,5 s'])
  await page.getByLabel('Proceso', { exact: true }).selectOption('solidificacion')
  await expect(data.nth(3)).toHaveText('-16,7 kJ')
  await button(page, 'Anotar').click()
  await button(page, 'Iniciar').click()
  await expect.poll(async () => Number(await page.locator('#param-x').inputValue())).toBeGreaterThan(50)
  await button(page, 'Pausar').click()
  const paused = await page.locator('#param-x').inputValue()
  await page.waitForTimeout(230)
  await expect(page.locator('#param-x')).toHaveValue(paused)
  await button(page, 'Completar').click()
  await expect(data).toHaveText(['0 °C', '0 g', '100 g', '-33,4 kJ', '167 s'])
  await button(page, 'Al inicio').click()
  await page.getByLabel('Proceso', { exact: true }).selectOption('vaporizacion')
  await button(page, 'Completar').click()
  await expect(data.nth(3)).toHaveText('225,6 kJ')
  await button(page, 'Se forma más hielo a 0 °C').click()
  await expect(page.locator('.xQuiz [role=status]')).toContainText('Correcto')
  const [file] = await Promise.all([page.waitForEvent('download'), button(page, 'CSV').click()])
  const csv = await readFile(await file.path(), 'utf8')
  expect(csv).toContain('Solidificación')
  expect(csv).toContain('"-16,7"')
  await button(page, 'Recuperar lectura 1').click()
  await expect(data.nth(3)).toHaveText('-16,7 kJ')
})

test('Calentamiento con cinco tramos, mesetas, reloj y cambio de eje', async ({ page }) => {
  await page.goto('./#laboratorio/calentamiento')
  const data = page.locator('.xNumbers b')
  await expect(data).toHaveText(['50 °C', '58,51 kJ', '25,11 kJ', '33,4 kJ', '292,55 s'])
  await button(page, '1 Hielo').click()
  await expect(data.first()).toHaveText('-10 °C')
  await button(page, 'Siguiente tramo').click()
  await expect(page.locator('#param-x')).toHaveValue('41.8')
  await expect(data.first()).toHaveText('0 °C')
  await button(page, '2 Fusión').click()
  await expect(page.locator('.xReading')).toContainText('50 %')
  await button(page, '4 Ebullición').click()
  await expect(data.first()).toHaveText('100 °C')
  await button(page, 'Tiempo').click()
  await expect(page.locator('.xChart svg')).toContainText('Tiempo (s)')
  await expect(page.locator('.xChart rect')).toHaveCount(2)
  await button(page, 'Siguiente tramo').click()
  await expect(page.locator('#param-x')).toHaveValue('3050.4')
  await button(page, 'Velocidad ×60').click()
  await button(page, 'Iniciar').click()
  await expect(data.first()).toHaveText('120 °C')
  await expect(button(page, 'Reiniciar')).toBeVisible()
  await page.locator('.xInfo summary').click()
  await expect(page.locator('.xInfo')).toContainText('309080 J')
  await button(page, 'Al inicio').click()
  await expect(data.first()).toHaveText('-20 °C')
  await expect(page.locator('.xNumbers b').nth(1)).toHaveText('0 kJ')
})

test('Calorímetro, equilibrio, inversión del flujo de calor y cambio de material', async ({ page }) => {
  const field = page.getByRole('textbox')
  await field.fill('calorimetro')
  await field.press('Enter')
  const data = page.locator('.xNumbers b')
  await expect(data).toHaveText(['25,078 °C', '-2125,5 J', '2125,5 J', '0 J'])
  await page.getByLabel('Muestra', { exact: true }).selectOption('agua')
  await expect(data).toHaveText(['50 °C', '-12558 J', '12558 J', '0 J'])
  await button(page, 'Igualar a 20 °C').click()
  await expect(data).toHaveText(['20 °C', '0 J', '0 J', '0 J'])
  await page.locator('#param-x').press('Home')
  await expect(data).toHaveText(['10 °C', '4186 J', '-4186 J', '0 J'])
  await expect(page.locator('.xReading')).toContainText('El baño cede calor')
  await page.locator('.xInfo summary').click()
  await expect(page.locator('.xInfo')).toContainText('418,6 J/°C')
  await button(page, '−500 J').click()
  await expect(page.locator('.xQuiz [role=status]')).toContainText('Correcto')
})

test('Laboratorio térmico sin red, rotación y restauración de lecturas', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.reload()
  for (const [i, id] of ['estados/condensacion', 'calentamiento', 'calorimetria/hierro'].entries()) {
    await page.goto('./#laboratorio/' + id)
    await expect(page.locator('.xThermalScene')).toBeVisible()
    await expect(page.locator('.xControls')).toBeInViewport()
    await button(page, i ? 'Anotar · ' + i : 'Anotar').click()
    await page.locator('.xInfo summary').click()
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [820, 1180],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height })
      expect(
        await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
      ).toBeLessThanOrEqual(1)
    }
    await page.locator('.xNotebook').scrollIntoViewIfNeeded()
  }
  await page.reload()
  await button(page, 'Recuperar lectura 1').click()
  await expect(page.getByLabel('Proceso', { exact: true })).toHaveValue('condensacion')
  await expect(page.locator('.xNumbers')).toContainText('-112,8 kJ')
  await button(page, 'Recuperar lectura 2').click()
  await expect(page.locator('.xNumbers')).toContainText('50 °C')
  await button(page, 'Recuperar lectura 3').click()
  await expect(page.getByLabel('Muestra', { exact: true })).toHaveValue('hierro')
  await context.setOffline(false)
})

test('Termoquímica · inversión, gráfica de calor y cuaderno', async ({ page }) => {
  await page.goto('./#laboratorio/exotermicas')
  const metrics = page.locator('.xNumbers b')
  await expect(metrics).toHaveText(['-64,47 kJ/mol', '15 mmol', '-967,05 J', '967,05 J', '26,155 °C'])
  await button(page, 'Anotar').click()
  await button(page, 'Invertir reacción').click()
  await expect(metrics).toHaveText(['64,47 kJ/mol', '15 mmol', '967,05 J', '-967,05 J', '23,845 °C'])
  await expect(page.getByLabel('Práctica', { exact: true })).toHaveValue('endotermicas')
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Descargar curva CSV').click(),
  ])
  expect(await readFile(await file.path(), 'utf8')).toContain('"75";"967,05";"-967,05"')
  await button(page, 'Temperatura').click()
  await expect(page.locator('.rxChart > svg')).toContainText('Temperatura (°C)')
  await page.getByLabel('Reacción', { exact: true }).selectOption('amoniaco')
  await button(page, 'Completar').click()
  await expect(metrics.nth(2)).toHaveText('1836 J')
  await button(page, 'Reacción + y baño −').click()
  await expect(page.locator('.xQuiz [role=status]')).toContainText('Correcto')
  await button(page, 'Recuperar lectura 1').click()
  await expect(metrics.nth(2)).toHaveText('-967,05 J')
})

test('Cinética · órdenes, intervalo, reloj y descomposición del ciclobutano', async ({ page }) => {
  await page.goto('./#laboratorio/velocidad')
  const law = page.getByLabel('Ley de velocidad', { exact: true })
  const clock = page.locator('#param-x')
  await button(page, 'Vida media').click()
  await expect(clock).toHaveValue('34.7')
  await button(page, 'Iniciar').click()
  await expect.poll(async () => Number(await clock.inputValue())).toBeGreaterThan(34.7)
  await button(page, 'A 60 s').click()
  await expect(button(page, 'Iniciar')).toBeVisible()
  await law.selectOption('cero')
  await expect(page.locator('.xReading')).toContainText('agotó')
  await law.selectOption('segundo')
  await button(page, 'Vida media').click()
  await expect(clock).toHaveValue('50')
  await button(page, 'Tres órdenes').click()
  await expect(page.locator('.rxChart polyline')).toHaveCount(3)
  await expect(page.locator('.rxLegend')).toContainText('Segundo orden · 0,25')
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Descargar curva CSV').click(),
  ])
  const csv = await readFile(await file.path(), 'utf8')
  expect(csv).toContain('"50";"0";"0,1839397206";"0,25"')
  await law.selectOption('ciclobutano')
  await expect(button(page, 'Tres órdenes')).toHaveCount(0)
  await button(page, 'A 175 s').click()
  await button(page, 'Intervalo de 5 s').click()
  await expect(page.locator('.xNumbers b').first()).toHaveText('0,09994 mol/L')
  await expect(page.locator('.xReading')).toContainText('172,5 a 177,5 s')
  await button(page, 'Velocidad').click()
  await expect(page.locator('.rxLegend')).toContainText('Instantánea')
  await expect(page.locator('.rxChart rect')).toHaveCount(1)
  await button(page, 'Anotar').click()
  await page.reload()
  await button(page, 'Recuperar lectura 1').click()
  await expect(law).toHaveValue('ciclobutano')
  await expect(clock).toHaveValue('175')
  await expect(page.locator('#param-z')).toHaveValue('5')
})

test('Arrhenius · búsqueda, ajuste, extrapolación y exportación de datos', async ({ page }) => {
  const field = page.getByRole('textbox')
  await field.fill('arrhenius')
  await field.press('Enter')
  await expect(page.locator('.xNumbers')).toContainText('185,43 kJ/mol')
  await button(page, '555 K').click()
  await expect(page.locator('.xNumbers')).toContainText('3,520e-7')
  await button(page, 'Aumentar Dato inicial').click()
  await expect(page.locator('.xReading')).toContainText('Extrapolación')
  await page.locator('.xInfo summary').click()
  await expect(page.locator('.xInfo [aria-current="step"]')).toHaveCount(2)
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Descargar curva CSV').click(),
  ])
  const csv = await readFile(await file.path(), 'utf8')
  expect(csv).toContain('"575";"781";"555"')
  expect(csv).toContain('Dato de HI')
  expect(
    csv
      .split('\r\n')
      .slice(1)
      .filter((row) => !row.endsWith('""')),
  ).toHaveLength(5)
})

test('Catálisis · tiempo al 95 %, reversibilidad y equilibrio dinámico', async ({ page }) => {
  await page.goto('./#laboratorio/catalizadores')
  const values = page.locator('.xNumbers b')
  await button(page, '95 % del cambio').click()
  await expect(page.locator('#param-x')).toHaveValue('21.6')
  await page.getByLabel('Ruta activa', { exact: true }).selectOption('sin')
  await button(page, '95 % del cambio').click()
  await expect(page.locator('#param-x')).toHaveValue('239.7')
  await expect(values.nth(3)).toHaveText('0,8 mol/L')
  await page.locator('#param-y').press('Home')
  await expect(button(page, '95 % del cambio')).toBeDisabled()
  await button(page, 'Ver equilibrio').click()
  await expect(page.locator('#param-z')).toHaveValue('280')
  await button(page, 'Solo B').click()
  await expect(page.locator('.xReading')).toContainText('B → A')
  await button(page, 'Equilibrio a 300 K').click()
  await expect(values).toHaveText(['0,2 mol/L', '0,8 mol/L', '2 mmol/(L·s)', '2 mmol/(L·s)', '4'])
  await button(page, 'Velocidad').click()
  await expect(page.locator('.rxLegend')).toContainText('Inversa')
  await button(page, 'Solo A').click()
  await expect(page.locator('.xReading')).toContainText('A → B')
})

test('Le Châtelier · desplazamientos del equilibrio y balance de unidades NO₂', async ({ page }) => {
  await page.goto('./#laboratorio/lechatelier')
  const reading = page.locator('.xReading')
  await button(page, 'Referencia').click()
  await expect(reading).toContainText('Qₚ = Kₚ')
  await button(page, 'Comprimir').click()
  await expect(reading).toContainText('Qₚ < Kₚ')
  await button(page, 'Calentar').click()
  await expect(reading).toContainText('Qₚ > Kₚ')
  await button(page, 'Añadir NO₂').click()
  await expect(reading).toContainText('Se forma N₂O₄')
  await button(page, 'Cantidad').click()
  await expect(page.locator('.rxChart polyline')).toHaveCount(2)
  await page.locator('.xInfo summary').click()
  await expect(page.locator('.rxTable tbody tr')).toHaveCount(3)
  await expect(page.locator('.xInfo')).toContainText('30 mmol')
})

test('Reacciones · siete prácticas sin conexión, rotación y persistencia', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.reload()
  for (const [i, id] of [
    'exotermicas/dioxido',
    'endotermicas/amoniaco',
    'velocidad/segundo',
    'activacion',
    'catalizadores/sin',
    'equilibrio',
    'lechatelier',
  ].entries()) {
    await page.goto('./#laboratorio/' + id)
    await expect(page.getByLabel('Práctica', { exact: true })).toHaveValue(id.split('/')[0])
    await expect(page.locator('.rxScene')).toBeVisible()
    await button(page, i ? 'Anotar · ' + i : 'Anotar').click()
    await page.locator('.xInfo summary').click()
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [820, 1180],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height })
      expect(
        await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
        id + ' ' + width,
      ).toBeLessThanOrEqual(1)
    }
  }
  await page.reload()
  await button(page, 'Recuperar lectura 1').click()
  await expect(page.getByLabel('Reacción', { exact: true })).toHaveValue('dioxido')
  await expect(page.locator('.xNumbers b').first()).toHaveText('-57,12 kJ/mol')
  await button(page, 'Recuperar lectura 5').click()
  await expect(page.getByLabel('Ruta activa', { exact: true })).toHaveValue('sin')
  await context.setOffline(false)
})

test('Redox · balance, proporción exacta y transferencia a la pila', async ({ page }) => {
  await page.goto('./#laboratorio/redox')
  const data = page.locator('.xNumbers b')
  await expect(data).toHaveText(['10 mmol', '5 mmol', '7 mmol', '317,73 mg', '964,85 C'])
  await page.getByLabel('Par redox', { exact: true }).selectOption('CuAg')
  await button(page, 'Proporción exacta').click()
  await button(page, 'Completar').click()
  await expect(data.nth(0)).toHaveText('16 mmol')
  await expect(data.nth(1)).toHaveText('0 mmol')
  await expect(data.nth(2)).toHaveText('0 mmol')
  await button(page, 'Masas').click()
  await expect(page.locator('.rxChart polyline')).toHaveCount(2)
  await page.locator('.xInfo summary').click()
  await expect(page.locator('.xInfo')).toContainText('2 Ag⁺(ac) + 2 e⁻ → 2 Ag(s)')
  await button(page, 'Dos').click()
  await expect(page.locator('.xQuiz [role=status]')).toContainText('Correcto')
  await button(page, 'Ver pila').click()
  await expect(page.getByLabel('Par redox', { exact: true })).toHaveValue('CuAg')
  await expect(data.first()).toHaveText('0,4626 V')
})

test('Nernst · dilución de cada semicelda, voltaje y CSV', async ({ page }) => {
  const search = page.getByRole('textbox')
  await search.fill('Nernst')
  await search.press('Enter')
  const data = page.locator('.xNumbers b')
  await expect(data.first()).toHaveText('1,0988 V')
  await button(page, 'Diluir cátodo').click()
  await expect(data.first()).toHaveText('1,0396 V')
  await expect(page.locator('.xReading')).toContainText('Q > 1')
  await button(page, 'Diluir ánodo').click()
  await expect(data.first()).toHaveText('1,158 V')
  await button(page, 'Estado estándar').click()
  await button(page, 'Al 50 %').click()
  await expect(data.nth(2)).toHaveText('3')
  await button(page, 'Iones').click()
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Descargar curva CSV').click(),
  ])
  expect(await readFile(await file.path(), 'utf8')).toContain('"50";"1500";"500"')
  await button(page, 'Ver redox').click()
  await expect(page.getByLabel('Práctica', { exact: true })).toHaveValue('redox')
})

test('Difusión · reloj, máximo y posición de sonda', async ({ page }) => {
  await page.goto('./#laboratorio/difusion')
  const data = page.locator('.xNumbers b')
  await expect(data.nth(4)).toHaveText('670 µm²/s')
  await button(page, 'Sonda al centro').click()
  await expect(data.first()).toHaveText('0,57639 mmol/L')
  await button(page, 'Duplicar σ').click()
  await expect(page.locator('#param-x')).toHaveValue('89.6')
  await button(page, 'Anchura').click()
  await button(page, 'Iniciar').click()
  await expect
    .poll(async () => Number(await page.locator('#param-x').inputValue()))
    .toBeGreaterThan(89.6)
  await button(page, 'Anotar').click()
  await expect(button(page, 'Iniciar')).toBeVisible()
  await page.getByLabel('Soluto en agua', { exact: true }).selectOption('hemoglobina')
  await page.locator('#param-y').press('End')
  await expect(button(page, 'Duplicar σ')).toBeDisabled()
  await button(page, 'Recuperar lectura 1').click()
  await expect(data.nth(4)).toHaveText('670 µm²/s')
})

test('Ósmosis · sentido del agua, compensación y disociación ideal', async ({ page }) => {
  await page.goto('./#laboratorio/osmosis')
  const data = page.locator('.xNumbers b')
  await expect(data.first()).toHaveText('124,72 kPa')
  await button(page, 'Compensar').click()
  await expect(page.locator('.xReading')).toContainText('Sin flujo neto')
  await button(page, 'Superar π').click()
  await expect(page.locator('.xReading')).toContainText('Ósmosis inversa')
  await page.getByLabel('Soluto', { exact: true }).selectOption('calcio')
  await expect(data.first()).toHaveText('374,15 kPa')
  await expect(page.locator('.xReading')).toContainText('Ósmosis directa')
  await button(page, 'Diferencia').click()
  await expect(page.locator('.rxChart polyline')).toHaveCount(1)
  await button(page, 'Agua pura').click()
  await expect(data.first()).toHaveText('0 kPa')
})

test('Leyes de los gases · comparación de tres estados y conservación del cociente o producto', async ({
  page,
}) => {
  for (const [kind, index, atHalf, atDouble] of [
    ['boyle', 0, '249,43 kPa', '62,36 kPa'],
    ['charles', 1, '2,494 L', '9,977 L'],
    ['gaylussac', 0, '62,36 kPa', '249,43 kPa'],
    ['avogadro', 1, '2,494 L', '9,977 L'],
  ] as const) {
    await page.goto('./#laboratorio/' + kind)
    await expect(page.getByLabel('Práctica', { exact: true })).toHaveValue(kind)
    const values = page.locator('.xNumbers b')
    const fixed = await values.last().innerText()
    await button(page, 'Mitad').click()
    await expect(values.nth(index)).toHaveText(atHalf)
    await button(page, 'Doble').click()
    await expect(values.nth(index)).toHaveText(atDouble)
    await expect(values.last()).toHaveText(fixed)
    await button(page, 'Proporciones').click()
    await expect(page.locator('.rxChart polyline')).toHaveCount(2)
    await page.locator('.xInfo summary').click()
    await expect(page.locator('.rxTable tbody tr')).toHaveCount(3)
    await expect(page.locator('.rxTable [aria-current="step"]')).toHaveCount(1)
  }
})

test('Laboratorio 0.8 · ocho prácticas sin red, rotación y cuaderno', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.reload()
  for (const [i, id] of [
    'redox/FeCu',
    'pilas/ZnAg',
    'difusion/oxigeno',
    'osmosis/sal',
    'boyle',
    'charles',
    'gaylussac',
    'avogadro',
  ].entries()) {
    await page.goto('./#laboratorio/' + id)
    await expect(page.getByLabel('Práctica', { exact: true })).toHaveValue(id.split('/')[0])
    await expect(page.locator('.phScene')).toBeVisible()
    await button(page, i ? 'Anotar · ' + i : 'Anotar').click()
    await page.locator('.xInfo summary').click()
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [820, 1180],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height })
      expect(
        await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
        id + ' ' + width,
      ).toBeLessThanOrEqual(1)
    }
  }
  await page.reload()
  await button(page, 'Recuperar lectura 2').click()
  await expect(page.getByLabel('Par redox', { exact: true })).toHaveValue('ZnAg')
  await button(page, 'Recuperar lectura 4').click()
  await expect(page.getByLabel('Soluto', { exact: true })).toHaveValue('sal')
  await button(page, 'Recuperar lectura 8').click()
  await expect(page.getByLabel('Práctica', { exact: true })).toHaveValue('avogadro')
  await context.setOffline(false)
})

test('Laboratorio 0.9 · sales y dos estados de concentración', async ({ page }) => {
  await page.goto('./#laboratorio/saturacion')
  const numbers = page.locator('.xNumbers b')
  await expect(numbers.nth(1)).toHaveText('5,8 g')
  await button(page, 'Calentar a 60 °C').click()
  await expect(numbers.nth(1)).toHaveText('0 g')
  await button(page, 'Enfriar a 0 °C').click()
  await expect(numbers.nth(1)).toHaveText('12 g')
  await button(page, 'Justo al límite').click()
  await expect(page.locator('.xReading')).toContainText('Saturación exacta')
  await button(page, 'Límite').click()
  await expect(page.locator('.rxLegend')).toContainText('Sal total')
  await page.getByLabel('Práctica', { exact: true }).selectOption('concentracion')
  await button(page, 'Doble del volumen').click()
  await expect(numbers.nth(1)).toHaveText('0,05 mol/L')
  await button(page, 'Anotar').click()
  await page.getByRole('link', { name: 'Calcular lectura 1' }).click()
  await expect(page.locator('.scResult h2')).toHaveText('0,050000 mol/L')
  await expect(page.getByLabel('Unidad de Cantidad de soluto')).toHaveValue('mmol')
})
test('Ácido y base · equivalencia, dilución y color', async ({ page }) => {
  await page.goto('./#laboratorio/neutralizacion')
  const numbers = page.locator('.xNumbers b')
  await button(page, 'Antes').click()
  await expect(numbers.nth(1)).toHaveText('0,01 mmol')
  await button(page, 'Sin exceso').click()
  await expect(numbers.first()).toHaveText('7')
  await button(page, 'Después').click()
  await expect(numbers.nth(2)).toHaveText('0,01 mmol')
  await page.getByLabel('Práctica', { exact: true }).selectOption('ph')
  await button(page, 'Básica').click()
  await button(page, 'Diluir 100 veces').click()
  await expect(numbers.first()).toHaveText('10')
  await button(page, 'Punto neutro').click()
  await expect(numbers.first()).toHaveText('7')
  await page.getByLabel('Práctica', { exact: true }).selectOption('indicadores')
  await expect(numbers.nth(2)).toHaveText('50 %')
  await button(page, 'pK + 1').click()
  await expect(numbers.nth(2)).toHaveText('90,91 %')
  await button(page, 'Usar como referencia').click()
  await expect(numbers.nth(3)).toHaveText(await numbers.nth(4).innerText())
  await page.getByLabel('Indicador', { exact: true }).selectOption('verde')
  await button(page, 'Mitad de cada forma').click()
  await expect(page.locator('#param-x')).toHaveValue('7')
  const pending = page.waitForEvent('download')
  await button(page, 'Descargar curva CSV').click()
  expect(await readFile(await (await pending).path(), 'utf8')).toContain('"7";"50";"50"')
  await button(page, '50 %').click()
  await expect(page.locator('.xQuiz')).toContainText('Correcto.')
  await button(page, 'Repetir').click()
  await expect(page.locator('#param-x')).toHaveValue('3.4')
})
test('Cuaderno · de voltímetro a Nernst e historial recuperado', async ({ page }) => {
  await page.goto('./#laboratorio/pilas')
  await button(page, 'Diluir cátodo').click()
  await button(page, 'Anotar').click()
  await page.getByRole('link', { name: 'Calcular lectura 1' }).click()
  await expect(page.locator('.scResult h2')).toHaveText('1,0396 V')
  await page.getByLabel('Unidad del resultado').selectOption('mV')
  await page.getByLabel('Cifras significativas').selectOption('4')
  await button(page, 'Calcular').click()
  await expect(page.locator('.scResult h2')).toHaveText('1040 mV')
  await button(page, 'Limpiar').click()
  await expect(page.locator('.scResult')).toHaveCount(0)
  await page.goto('./#calculos/nernst')
  await page.reload()
  await page.locator('.scHistory button').first().click()
  await expect(page.locator('.scResult h2')).toHaveText('1040 mV')
  await page.getByLabel('Electrones transferidos').fill('0,5')
  await button(page, 'Calcular').click()
  await expect(page.getByRole('alert')).toContainText('entero')
  await page.getByLabel('Cargar lectura').selectOption('0')
  await expect(page.locator('.scResult h2')).toHaveText('1,040 V')
})
test('Calculadoras · catálogo, teclado, conversiones y dominios', async ({ page }) => {
  await button(page, 'Cálculos').click()
  const list = page.getByRole('navigation', { name: 'Herramientas científicas' })
  await expect(list.getByRole('link')).toHaveCount(40)
  const area = await list.boundingBox(),
    dialog = await page.locator('dialog').boundingBox()
  expect(area!.x).toBeGreaterThan(dialog!.x)
  await page.getByLabel('Buscar calculadora').fill('presiones')
  await list.getByRole('link', { name: 'Presiones parciales' }).click()
  await button(page, 'Ejemplo resuelto').click()
  await expect(page.locator('.scResult h2')).toHaveText('21,278 kPa')
  await page.setViewportSize({ width: 820, height: 1180 })
  const select = page.getByLabel('Calculadora', { exact: true })
  await select.selectOption('unidades')
  await page.getByLabel('Magnitud', { exact: true }).selectOption({ label: 'Temperatura' })
  await page.getByLabel('Unidad de Valor').selectOption('°F')
  await page.getByLabel('Valor', { exact: true }).fill('32')
  await button(page, 'Calcular').click()
  await expect(page.locator('.scResult h2')).toHaveText('0,0000 °C')
  await page.getByLabel('Valor', { exact: true }).fill('-500')
  await button(page, 'Calcular').click()
  await expect(page.getByRole('alert')).toContainText('cero absoluto')
  await select.selectOption('dilucion')
  await page.getByLabel('Operación').selectOption({ label: 'Concentración final' })
  await page.getByLabel('Concentración inicial', { exact: true }).fill('1,5')
  await page.getByLabel('Volumen final', { exact: true }).press('Enter')
  await expect(page.locator('.scResult h2')).toHaveText('0,15000 mol/L')
})
test('Cálculos · proporciones enteras, estequiometría, exceso y empate', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 })
  await page.goto('./#calculos/empirica')
  const select = page.getByLabel('Calculadora', { exact: true }),
    result = page.locator('.scResult h2')
  await button(page, 'Ejemplo resuelto').click()
  await expect(result).toHaveText('CH2O')
  await select.selectOption('molecular')
  await button(page, 'Calcular').click()
  await expect(result).toHaveText('C6H12O6')
  await select.selectOption('limitante')
  await button(page, 'Calcular').click()
  await expect(result).toHaveText('H2')
  await select.selectOption('exceso')
  await button(page, 'Calcular').click()
  await expect(result).toHaveText('N2 · 0,50000 mol')
  await page.getByLabel('Cantidades en orden', { exact: false }).fill('1 3')
  await button(page, 'Calcular').click()
  await expect(result).toHaveText('Sin exceso')
  await select.selectOption('estequiometria')
  await page.getByLabel('Operación').selectOption('1')
  await button(page, 'Ejemplo resuelto').click()
  await expect(result).toHaveText('NH3 · 34,062 g')
})
test('Laboratorio 0.9 y calculadoras · sin red y en ambos formatos de iPad', async ({
  page,
  context,
}) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await page.reload()
  for (const id of [
    'laboratorio/saturacion',
    'laboratorio/concentracion',
    'laboratorio/ph',
    'laboratorio/neutralizacion',
    'laboratorio/indicadores',
    'calculos/calor',
    'calculos/nernst',
    'calculos/combinada',
    'calculos/normalidad',
    'calculos/empirica',
  ]) {
    await page.goto('./#' + id)
    const [area, k] = id.split('/')
    await expect(
      page.locator(area === 'laboratorio' ? '[aria-label="Práctica"]' : '[aria-label="Calculadora"]'),
    ).toHaveValue(k)
    if (area === 'laboratorio') {
      await expect(page.locator('.aqScene')).toBeVisible()
      await page.locator('.xInfo summary').click()
    } else {
      await button(page, 'Ejemplo resuelto').click()
      await expect(page.locator('.scResult h2')).toBeVisible()
    }
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [820, 1180],
      [1180, 820],
    ]) {
      await page.setViewportSize({ width, height })
      expect(
        await page.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth),
        id + ' ' + width,
      ).toBeLessThanOrEqual(1)
    }
  }
  await context.setOffline(false)
})
