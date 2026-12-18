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
