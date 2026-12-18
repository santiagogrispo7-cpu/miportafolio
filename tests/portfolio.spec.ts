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

test('permite manejar al personaje con flechas en escritorio y con joystick táctil en móvil', async ({ page }, testInfo) => {
  test.setTimeout(60_000)
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible({ timeout: 20_000 })
  const readAvatar = async () => ({
    x: Number(await canvas.getAttribute('data-avatar-x')),
    z: Number(await canvas.getAttribute('data-avatar-z')),
    heading: Number(await canvas.getAttribute('data-avatar-heading')),
    moving: await canvas.getAttribute('data-avatar-moving'),
    mode: await canvas.getAttribute('data-avatar-mode'),
    yaw: Number(await canvas.getAttribute('data-camera-yaw')),
    tilt: Number(await canvas.getAttribute('data-camera-tilt')),
    zoom: Number(await canvas.getAttribute('data-camera-zoom')),
  })
  await expect.poll(async () => canvas.getAttribute('data-avatar-mode'), { timeout: 15_000 }).not.toBeNull()
  const initial = await readAvatar()
  expect(initial.mode).toBe('auto')
  expect(initial.moving).toBe('false')
  expect(Math.abs(initial.x)).toBeLessThan(0.05)
  expect(Math.abs(initial.z)).toBeLessThan(0.05)
  expect({ yaw: initial.yaw, tilt: initial.tilt, zoom: initial.zoom }).toEqual({ yaw: 0, tilt: 0, zoom: 1 })

  const touch = Boolean(testInfo.project.use.hasTouch)
  if (touch) {
    await expect(page.locator('.hint-touch')).toBeVisible()
    await expect(page.locator('.hint-desktop')).toBeHidden()
    const pad = page.locator('.joystick-pad')
    await expect(pad).toBeVisible()
    const client = await page.context().newCDPSession(page)

    const box = await pad.boundingBox()
    expect(box).not.toBeNull()
    const cx = box!.x + box!.width / 2
    const cy = box!.y + box!.height / 2
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy + 18, id: 1 }] })
    for (let step = 1; step <= 6; step++) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy + 18 - step * 8, id: 1 }] })
      await page.waitForTimeout(25)
    }
    await expect.poll(async () => (await readAvatar()).mode).toBe('manual')
    await expect.poll(async () => (await readAvatar()).moving).toBe('true')
    await expect(pad).toHaveClass(/is-active/)
    await page.waitForTimeout(500)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(async () => (await readAvatar()).moving).toBe('false')
    const afterJoystick = await readAvatar()
    expect(Math.hypot(afterJoystick.x, afterJoystick.z)).toBeGreaterThan(0.4)
    expect(afterJoystick.x).toBeLessThan(-0.2)
    expect(afterJoystick.z).toBeLessThan(-0.2)
    expect(afterJoystick.yaw).toBe(0)
    await expect(pad).not.toHaveClass(/is-active/)
    await expect(page.locator('.joystick-knob')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
    await page.waitForTimeout(250)
    const settled = await readAvatar()
    expect(Math.hypot(settled.x - afterJoystick.x, settled.z - afterJoystick.z)).toBeLessThan(0.05)

    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 280, y: 470, id: 1 }] })
    for (let step = 1; step <= 8; step++) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 280 - step * 14, y: 470 + step * 4, id: 1 }] })
      await page.waitForTimeout(20)
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(async () => Math.abs((await readAvatar()).yaw - settled.yaw)).toBeGreaterThan(0.2)
    await expect.poll(async () => Math.abs((await readAvatar()).tilt - settled.tilt)).toBeGreaterThan(0.05)
    expect(await page.locator('.project-panel').count()).toBe(0)

    const zoomBeforePinch = (await readAvatar()).zoom
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 165, y: 480, id: 1 }, { x: 225, y: 480, id: 2 }] })
    for (let step = 1; step <= 6; step++) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 165 - step * 10, y: 480, id: 1 }, { x: 225 + step * 10, y: 480, id: 2 }] })
      await page.waitForTimeout(25)
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(async () => zoomBeforePinch - (await readAvatar()).zoom).toBeGreaterThan(0.08)
    const afterCamera = await readAvatar()
    expect(Math.hypot(afterCamera.x - settled.x, afterCamera.z - settled.z)).toBeLessThan(0.05)
    expect(afterCamera.mode).toBe('manual')

    await selectProject(page, /Rulito/)
    await expect(page.locator('.project-panel')).toBeVisible()
    await expect(page.locator('.touch-joystick')).toHaveCount(0)
    await expect.poll(async () => (await readAvatar()).mode).toBe('auto')
    await expect.poll(async () => {
      const avatar = await readAvatar()
      return Math.hypot(avatar.x - afterCamera.x, avatar.z - afterCamera.z)
    }, { timeout: 10_000 }).toBeGreaterThan(0.5)
    await expect.poll(async () => {
      const avatar = await readAvatar()
      return avatar.moving === 'false' && Math.hypot(avatar.x - 2.655, avatar.z - 1.975) < 0.06
    }, { timeout: 12_000 }).toBe(true)
  } else {
    await expect(page.locator('.hint-desktop')).toBeVisible()
    await expect(page.locator('.hint-touch')).toBeHidden()
    await expect(page.locator('.touch-joystick')).toBeHidden()

    await page.keyboard.down('ArrowUp')
    await page.waitForTimeout(550)
    await page.keyboard.up('ArrowUp')
    await expect.poll(async () => (await readAvatar()).moving).toBe('false')
    const forward = await readAvatar()
    expect(forward.mode).toBe('manual')
    expect(forward.x).toBeLessThan(-0.35)
    expect(forward.z).toBeLessThan(-0.35)
    expect(Math.abs(forward.x - forward.z)).toBeLessThan(0.3)
    expect(forward.yaw).toBe(0)
    expect(forward.zoom).toBe(1)

    await page.keyboard.down('ArrowRight')
    await page.waitForTimeout(420)
    await page.keyboard.up('ArrowRight')
    await expect.poll(async () => (await readAvatar()).moving).toBe('false')
    const afterRight = await readAvatar()
    expect(afterRight.x - forward.x).toBeGreaterThan(0.3)
    expect(afterRight.z - forward.z).toBeLessThan(-0.3)

    await page.keyboard.down('KeyD')
    await page.waitForTimeout(350)
    await page.keyboard.up('KeyD')
    await expect.poll(async () => (await readAvatar()).moving).toBe('false')
    const afterD = await readAvatar()
    expect(afterD.x).toBeGreaterThan(afterRight.x + 0.2)

    const box = await canvas.boundingBox()
    expect(box).not.toBeNull()
    await page.mouse.move(box!.x + box!.width * 0.62, box!.y + box!.height * 0.72)
    await page.mouse.down()
    for (let step = 1; step <= 8; step++) {
      await page.mouse.move(box!.x + box!.width * 0.62 - step * 14, box!.y + box!.height * 0.72 + step * 4)
      await page.waitForTimeout(16)
    }
    await page.mouse.up()
    await expect.poll(async () => Math.abs((await readAvatar()).yaw - afterD.yaw)).toBeGreaterThan(0.2)
    await expect.poll(async () => Math.abs((await readAvatar()).tilt - afterD.tilt)).toBeGreaterThan(0.04)
    const zoomBeforeWheel = (await readAvatar()).zoom
    await page.mouse.wheel(0, -240)
    await expect.poll(async () => zoomBeforeWheel - (await readAvatar()).zoom).toBeGreaterThan(0.05)
    const afterCamera = await readAvatar()
    expect(Math.hypot(afterCamera.x - afterD.x, afterCamera.z - afterD.z)).toBeLessThan(0.05)
    expect(afterCamera.mode).toBe('manual')
    expect(await page.locator('.project-panel').count()).toBe(0)

    await selectProject(page, /JC Barber/)
    await expect(page.locator('.project-panel')).toBeVisible()
    await expect.poll(async () => (await readAvatar()).mode).toBe('auto')
    await expect.poll(async () => {
      const avatar = await readAvatar()
      return Math.hypot(avatar.x - afterCamera.x, avatar.z - afterCamera.z)
    }, { timeout: 10_000 }).toBeGreaterThan(0.5)
    await expect.poll(async () => {
      const avatar = await readAvatar()
      return avatar.moving === 'false' && Math.hypot(avatar.x - 2.692, avatar.z + 0.973) < 0.06
    }, { timeout: 12_000 }).toBe(true)
  }
})
