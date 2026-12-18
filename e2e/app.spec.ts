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
