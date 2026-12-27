// Pemeriksaan hasil build. Jalankan `npm run preview -- --port 4173 --strictPort` di terminal lain.
// CHROMIUM_PATH dapat menunjuk Chrome atau Edge yang sudah terpasang.
import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'

const origin = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173'
const shots = '.local/qa'
await mkdir(shots, { recursive: true })
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH, channel: process.env.BROWSER_CHANNEL,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const slugs = ['bfc-motion-studio', 'goalkeeper', 'robo-soccer-arena', 'localization', 'surface-inclination', 'smorphi']
const paths = ['', ...slugs.map((slug) => `work/${slug}/`)].flatMap((path) => [`/${path}`, `/id/${path}`])
const problems = []
const passed = (text) => console.log(`✓ ${text}`)

async function open(path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })
  const page = await context.newPage()
  page.on('pageerror', (error) => problems.push(`${path} ${error.message}`))
  page.on('console', (message) => { if (message.type() === 'error') problems.push(`${path} ${message.text()}`) })
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${path} ${response.status()} ${response.url()}`) })
  await page.addInitScript(() => {
    window.shift = 0
    new PerformanceObserver((list) => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shift += entry.value }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto(origin + path, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  return { page, close: () => context.close() }
}
const scrollThrough = async (page) => {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto'
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((done) => setTimeout(done, 90)) }
    await new Promise((done) => setTimeout(done, 900))
    scrollTo(0, 0)
  })
}

try {
  for (const path of paths) {
    const { page, close } = await open(path)
    await page.waitForTimeout(500)
    await scrollThrough(page)
    const state = await page.evaluate(() => ({
      lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length, shift: window.shift,
      broken: [...document.images].filter((image) => image.complete && !image.naturalWidth).map((image) => image.src),
    }))
    assert.equal(state.lang, path.startsWith('/id/') ? 'id' : 'en')
    assert.equal(state.h1, 1, `${path} harus punya satu h1`)
    if (path === '/') assert.equal(await page.locator('[data-fade]').count(), 4)
    assert.deepEqual(state.broken, [], `${path} gambar rusak`)
    assert.ok(state.shift < 0.05, `${path} layout shift ${state.shift}`)
    await page.addScriptTag({ content: axe })
    const issues = await page.evaluate(async () => (await window.axe.run()).violations.map(({ id, nodes }) => `${id}: ${nodes.slice(0, 3).map(({ target }) => target).join(' | ')}`))
    assert.deepEqual(issues, [], `${path} aksesibilitas`)
    await page.screenshot({ path: `${shots}/${path.replace(/\W+/g, '-') || 'home'}.png`, fullPage: true })
    await close()
  }
  passed(`${paths.length} halaman: bahasa, satu h1, gambar, layout shift, dan axe tanpa pelanggaran`)

  for (const width of [360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    for (const path of ['/', '/id/', '/work/bfc-motion-studio/', '/id/work/goalkeeper/']) {
      const { page, close } = await open(path, { viewport: { width, height: 860 } })
      const extra = await page.evaluate(() => {
        document.body.style.overflowX = 'visible'
        return document.documentElement.scrollWidth - innerWidth
      })
      assert.ok(extra <= 0, `${path} melebar ${extra}px pada ${width}px`)
      if (path === '/' || path === '/id/') await page.screenshot({ path: `${shots}/w${width}${path.replace(/\W+/g, '-')}.png` })
      await close()
    }
  }
  passed('Tidak ada scroll horizontal pada 360 sampai 1920 px')

  {
    const { page, close } = await open('/')
    const canvas = page.locator('section canvas').first()
    await page.waitForFunction(() => document.querySelector('canvas')?.dataset.ready === 'true', null, { timeout: 30000 })
    const frame = async () => Number(await canvas.getAttribute('data-frame'))
    const box = await canvas.boundingBox()
    await page.mouse.move(720, 500); await page.waitForTimeout(700)
    const before = await frame()
    await page.mouse.move(box.x + 300, box.y + 400); await page.mouse.down(); await page.mouse.move(box.x + 500, box.y + 400, { steps: 12 }); await page.waitForTimeout(150); await page.mouse.up()
    await page.waitForTimeout(900)
    const after = await frame()
    assert.notEqual(before, after)
    const slider = page.locator('section input[type=range]').first()
    await slider.fill('180'); await page.mouse.move(720, 500); await page.waitForTimeout(1200)
    assert.equal(await frame(), 36)
    await slider.focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(700)
    assert.equal(await frame(), 37)
    const idle = await page.evaluate(async () => {
      let draws = 0
      const original = CanvasRenderingContext2D.prototype.drawImage
      CanvasRenderingContext2D.prototype.drawImage = function (...rest) { draws++; return original.apply(this, rest) }
      await new Promise((done) => setTimeout(done, 1200))
      return draws
    })
    assert.equal(idle, 0)
    passed('Robot berputar dengan seret, slider, dan keyboard, lalu berhenti menggambar saat diam')

    await slider.fill('0')
    await page.locator('.hero [data-pitch=ready]').waitFor({ state: 'attached' })
    const facing = async (x) => { await page.mouse.move(x, 640, { steps: 6 }); await page.waitForTimeout(2600); return ((await frame()) + 36) % 72 - 36 }
    const [left, right] = [await facing(560), await facing(1400)]
    assert.ok(left < right - 8, `robot harus menoleh ke bola: ${left} dan ${right}`)
    const hero = page.locator('.hero')
    await page.mouse.click(600, 640); await hero.getByText('1 goal', { exact: true }).waitFor({ timeout: 8000 })
    await page.waitForTimeout(3500)
    await hero.getByRole('button', { name: 'Shoot' }).press('Enter'); await hero.getByText('2 goals').waitFor({ timeout: 8000 })
    await hero.getByRole('button', { name: 'Pause' }).click()
    const redraws = await page.evaluate(async () => {
      let draws = 0
      const original = WebGL2RenderingContext.prototype.drawArrays
      WebGL2RenderingContext.prototype.drawArrays = function (...rest) { draws++; return original.apply(this, rest) }
      await new Promise((done) => setTimeout(done, 800))
      return draws
    })
    assert.equal(redraws, 0)
    await hero.getByRole('button', { name: 'Resume' }).click()
    passed('Robot menoleh ke bola, klik dan tombol mencetak gol, dan jeda menghentikan gambar')

    await page.locator('#studio').scrollIntoViewIfNeeded()
    const studio = page.locator('[data-studio]')
    await studio.scrollIntoViewIfNeeded()
    await studio.locator('canvas').waitFor({ timeout: 20000 })
    await page.waitForTimeout(4200)
    await studio.getByRole('button', { name: /^Wave/ }).click()
    await studio.getByLabel('Right elbow').fill('-20')
    assert.equal(await studio.getByLabel('Right elbow').inputValue(), '-20')
    await studio.getByRole('button', { name: 'Play' }).click()
    await studio.getByRole('button', { name: 'Stop' }).waitFor()
    await studio.getByRole('button', { name: 'Play' }).waitFor({ timeout: 6000 })
    await studio.getByRole('button', { name: 'Restore the wave' }).click()
    assert.equal(await studio.getByLabel('Right elbow').inputValue(), '-110')
    passed('Demo Studio: pose, sudut, putar, selesai sendiri, dan kembali ke awal')

    const keeper = page.locator('[data-keeper]')
    await keeper.getByLabel('Keeper from goal').fill('120')
    await keeper.getByText('Retreat into the area').waitFor()
    await keeper.getByLabel('Keeper from goal').fill('66')
    await keeper.getByLabel('Ball from goal').fill('80')
    await keeper.getByText('Prepare to save').waitFor()
    await keeper.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(300)
    const plane = await keeper.locator('.cursor-crosshair').boundingBox()
    await page.mouse.move(plane.x + plane.width * 0.6, plane.y + plane.height * 0.55); await page.waitForTimeout(500)
    await page.mouse.down(); await page.mouse.up()
    const placed = Number(await keeper.getByLabel('Ball from goal').inputValue())
    assert.ok(placed > 220 && placed < 380, `bola mengikuti kursor di lapangan miring: ${placed}`)
    passed('Demo kiper: mundur, bersiap menyelamatkan, dan bola mengikuti klik')

    await page.locator('#skills').scrollIntoViewIfNeeded()
    await page.locator('[data-cloud=ready]').waitFor({ timeout: 10000 })
    passed('Robot titik di bagian keahlian')

    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(800)
    await page.getByRole('link', { name: 'Bahasa Indonesia' }).click()
    await page.waitForURL(/\/id\//)
    await page.getByRole('link', { name: 'Lihat proyek' }).waitFor()
    await page.getByRole('link', { name: 'Cara saya membuatnya' }).click()
    await page.waitForURL(/\/id\/work\/bfc-motion-studio\//)
    await page.goBack(); await page.waitForURL(/\/id\/$|\/id\/#/)
    passed('Ganti bahasa, buka proyek, dan kembali')
    await close()
  }

  {
    const { page, close } = await open('/work/goalkeeper/#t-9')
    await page.waitForFunction(() => Math.abs((document.querySelector('video')?.currentTime ?? 0) - 9) < 0.5, null, { timeout: 15000 })
    await close()
    const second = await open('/work/localization/')
    await second.page.getByRole('button', { name: 'Resample' }).click()
    await second.page.getByText('concentrates around poses').waitFor(); await second.close()
    const third = await open('/work/surface-inclination/')
    await third.page.getByLabel('Tilt the surface').fill('55')
    await third.page.getByText('Slope 55°').waitFor(); await third.close()
    passed('Rekaman langsung ke detik 9, demo lokalisasi, dan demo kemiringan')
  }

  {
    const { page, close } = await open('/', { reducedMotion: 'reduce' })
    await page.waitForTimeout(600)
    const running = await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running').length)
    assert.equal(running, 0); await close()
    const context = await browser.newContext({ javaScriptEnabled: false })
    const plain = await context.newPage(); await plain.goto(`${origin}/id/`)
    assert.match(await plain.locator('body').innerText(), /Perjalanan engineering[\s\S]*SMKN 1 Batam/)
    await context.close()
    const noGl = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const flat = await noGl.newPage()
    flat.on('pageerror', (error) => problems.push(`tanpa WebGL ${error.message}`))
    await flat.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return kind.startsWith('webgl') ? null : get.call(this, kind, ...rest) } })
    await flat.goto(origin); await flat.locator('[data-studio]').scrollIntoViewIfNeeded(); await flat.waitForTimeout(1500)
    assert.ok(await flat.locator('[data-studio] img').isVisible())
    await noGl.close()
    const old = await (await browser.newContext()).newPage()
    await old.goto(`${origin}/work/humanoid-motion/`); await old.waitForURL(/bfc-motion-studio/); await old.context().close()
    passed('Reduced motion, tanpa JavaScript, tanpa WebGL, dan alamat lama')
  }
  assert.deepEqual(problems, [])
  passed('Tidak ada error di console, halaman, atau permintaan berkas')
} finally {
  await browser.close()
}
