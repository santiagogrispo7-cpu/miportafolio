import { expect, test, type Page } from '@playwright/test'

async function openProjectDirectory(page: Page) {
  if (page.viewportSize()!.width <= 430) {
    await page.getByRole('navigation', { name: 'Navegación principal móvil' }).getByRole('button', { name: 'Proyectos' }).click()
    await expect(page.getByRole('heading', { name: 'Elegí un edificio.' })).toBeVisible()
  }
}

async function selectProject(page: Page, name: RegExp) {
  await openProjectDirectory(page)
  const projectButton = page.viewportSize()!.width <= 430
    ? page.getByRole('button', { name })
    : page.getByRole('navigation', { name: 'Zonas del mapa' }).getByRole('button', { name })
  await projectButton.click()
}

test('renderiza la presentación y no desborda el viewport', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Santiago/i })).toBeVisible()
  await expect(page.getByText('Desarrollador de software')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Navegación principal móvil' })).toHaveCount(page.viewportSize()!.width <= 430 ? 1 : 0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
})

test('permite acceder a los cuatro proyectos desde el menú móvil', async ({ page }) => {
  await page.goto('/')
  await openProjectDirectory(page)
  if (page.viewportSize()!.width > 430) await expect(page.getByRole('navigation', { name: 'Zonas del mapa' })).toBeVisible()
  for (const name of ['Trámites', 'JC Barber', 'SITRAM', 'Rulito']) {
    const projectButton = page.viewportSize()!.width <= 430
      ? page.getByRole('button', { name: new RegExp(name) })
      : page.getByRole('navigation', { name: 'Zonas del mapa' }).getByRole('button', { name: new RegExp(name) })
    await expect(projectButton).toBeVisible()
  }
})

test('abre una alternativa segura para proyecto sin publicación verificable', async ({ page }) => {
  await page.goto('/')
  await selectProject(page, /Trámites/)
  await page.getByRole('button', { name: 'Explorar proyecto' }).click()
  await expect(page.getByText('Sin demo pública verificable')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Volver al mapa' }).last()).toBeVisible()
})

test('muestra la página publicada de JC Barber dentro de la vista previa', async ({ page }) => {
  await page.goto('/')
  await selectProject(page, /JC Barber/)
  await page.getByRole('button', { name: 'Explorar proyecto' }).click()
  await expect(page.getByTitle('Página real de JC Barber')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Vista previa de JC Barber' }).getByRole('link', { name: /Visitar página web/ })).toHaveAttribute('href', 'https://jcbarber.vercel.app')
  await page.getByRole('button', { name: 'Volver al mapa' }).last().click()
  if (page.viewportSize()!.width <= 430) await expect(page.getByRole('navigation', { name: 'Navegación principal móvil' })).toBeVisible()
})

test('Rulito figura publicada y SITRAM en funcionamiento, sin botones de GitHub en proyectos', async ({ page }) => {
  await page.goto('/')
  await selectProject(page, /Rulito/)
  const panel = page.locator('.project-panel')
  await expect(panel.getByText('Página publicada y en funcionamiento').first()).toBeVisible()
  await expect(panel.getByRole('link', { name: /Visitar página web/ })).toHaveAttribute('href', 'https://www.rulito-alfajores-artesanales.com.ar/')
  await expect(panel.getByRole('link', { name: /GitHub/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Explorar proyecto' }).click()
  await expect(page.getByTitle('Página real de Rulito Alfajores Artesanales')).toBeVisible()
  const preview = page.getByRole('dialog', { name: 'Vista previa de Rulito Alfajores Artesanales' })
  await expect(preview.getByRole('link', { name: /Visitar página web/ })).toHaveAttribute('href', 'https://www.rulito-alfajores-artesanales.com.ar/')
  await expect(preview.getByRole('link', { name: /GitHub/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Volver al mapa' }).last().click()

  await selectProject(page, /SITRAM/)
  await expect(page.locator('.project-panel').getByText('Sistema publicado y en funcionamiento').first()).toBeVisible()
  await expect(page.locator('.project-panel').getByRole('link', { name: /GitHub/ })).toHaveCount(0)

  if (page.viewportSize()!.width <= 430) {
    await page.getByRole('navigation', { name: 'Navegación principal móvil' }).getByRole('button', { name: 'Sobre mí' }).click()
    await expect(page.getByRole('link', { name: /Mi perfil de GitHub/ })).toHaveAttribute('href', 'https://github.com/santiagogrispo7-cpu')
  }
})

test('separa Sobre mí y Contacto con WhatsApp e Instagram directos', async ({ page }) => {
  await page.goto('/')
  const mobile = page.viewportSize()!.width <= 430
  if (mobile) await page.getByRole('navigation', { name: 'Navegación principal móvil' }).getByRole('button', { name: 'Sobre mí' }).click()
  else await page.getByRole('navigation', { name: 'Zonas del mapa' }).getByRole('button', { name: /Sobre mí/ }).click()

  const about = page.getByRole('region', { name: 'Sobre Santiago' })
  await expect(about).toBeVisible()
  await expect(about.getByText(/18 años/)).toBeVisible()
  await expect(about.getByText(/Técnico en Programación/)).toBeVisible()
  await expect(about.getByRole('link', { name: /Mi perfil de GitHub/ })).toHaveAttribute('href', 'https://github.com/santiagogrispo7-cpu')

  if (mobile) await page.getByRole('navigation', { name: 'Navegación principal móvil' }).getByRole('button', { name: 'Contacto' }).click()
  else await page.getByRole('navigation', { name: 'Zonas del mapa' }).getByRole('button', { name: /Contacto/ }).click()

  const contactSheet = page.getByRole('region', { name: 'Contacto' })
  await expect(contactSheet).toBeVisible()
  await expect(about).toHaveCount(0)
  const whatsapp = contactSheet.getByRole('link', { name: /Escribime por WhatsApp/ })
  await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/5493329676310\?text=/)
  expect(decodeURIComponent((await whatsapp.getAttribute('href')) ?? '')).toContain('me gustaría contratarte para un proyecto')
  await expect(contactSheet.getByRole('link', { name: /@santi_grispo/ })).toHaveAttribute('href', 'https://www.instagram.com/santi_grispo/')
  await expect(contactSheet.getByText(/3329676310/).first()).toBeVisible()
  await expect(contactSheet.getByRole('link', { name: /GitHub/ })).toHaveCount(0)

  await contactSheet.getByRole('button', { name: 'Cerrar' }).click()
  await expect(contactSheet).toHaveCount(0)
})

test('la vista tradicional conserva acceso a los proyectos', async ({ page }) => {
  await page.goto('/')
  const traditionalButton = page.getByRole('button', { name: 'Vista 2D' })
  if (await traditionalButton.isVisible()) await traditionalButton.click()
  await expect(page.getByRole('heading', { name: /Una ruta clara/ })).toBeVisible()
  await expect(page.getByText('SITRAM — Sistema Interno de Transporte Municipal')).toBeVisible()
  await expect(page.getByText('Sistema publicado y en funcionamiento').first()).toBeVisible()
  await expect(page.getByText('Reemplaza las planillas de papel', { exact: false })).toBeVisible()
  await expect(page.getByText('Página publicada y en funcionamiento').first()).toBeVisible()
  await expect(page.getByText(/tengo 18 años/)).toBeVisible()
  await expect(page.getByRole('link', { name: /Escribime por WhatsApp/ })).toHaveAttribute('href', /^https:\/\/wa\.me\/5493329676310\?text=/)
  await expect(page.getByRole('link', { name: /@santi_grispo/ })).toHaveAttribute('href', 'https://www.instagram.com/santi_grispo/')
})
