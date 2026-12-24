// Model pictures each 3D game downloads but shows on no material once it plays: a picture a look always covers, or one
// left over from an old look, costs the player a download for nothing. Pictures a game keeps for later (damage, a
// look chosen in play) are listed with their reason in data/laterPictures.json. Exits with 1 when a game has others.
// Usage: npm run unseen-pictures -- [game...]
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const later = JSON.parse(readFileSync('data/laterPictures.json', 'utf8'))
const chosen = process.argv.slice(2)
const games = [...readFileSync('index.html', 'utf8').matchAll(/data-path="([^"]+)"/g)].map(([, path]) => path)
  .filter(game => !chosen.length || chosen.includes(game))

const freePort = () => new Promise(done => {
  const probe = createServer().listen(0, () => {
    const { port } = probe.address()
    probe.close(() => done(port))
  })
})

/**
 * Remembers the address of each picture decoded into a bitmap, which keeps none: the GLTF loader fetches a model's
 * pictures and decodes them so.
 */
function addressBitmaps() {
  const blobAddresses = new WeakMap()
  window.bitmapAddresses = new WeakMap()
  const { blob } = Response.prototype
  Response.prototype.blob = async function() {
    const data = await blob.call(this)
    blobAddresses.set(data, this.url)
    return data
  }
  const decode = window.createImageBitmap
  window.createImageBitmap = async(data, ...rest) => {
    const bitmap = await decode(data, ...rest)
    if (blobAddresses.has(data)) window.bitmapAddresses.set(bitmap, blobAddresses.get(data))
    return bitmap
  }
}

/** The addresses of every picture a material in the scene shows, hidden parts included, and whether the scene is 3D. */
function shownPictures() {
  const { scene, webglRenderer, weaponView } = window.sceneManager.instance.scene
  if (!scene?.isScene) return null
  // the first-person arms and gun, drawn over the world from a scene of their own
  const scenes = [scene, weaponView?.overlay?.scene].filter(Boolean)
  const shown = new Set()
  const add = texture => {
    const { image } = texture?.isTexture ? texture : {}
    const source = image && (image.currentSrc || image.src || window.bitmapAddresses.get(image))
    if (source) shown.add(decodeURIComponent(new URL(source, location.href).pathname))
  }
  for (const each of scenes) each.traverse(object => {
    for (const material of [object.material].flat().filter(Boolean)) {
      Object.values(material).forEach(add)
      Object.values(material.uniforms ?? {}).forEach(uniform => add(uniform?.value))
      // what a material's own shader adds once compiled, such as a face painted over its picture
      Object.values(webglRenderer?.properties.get(material).uniforms ?? {}).forEach(uniform => add(uniform?.value))
    }
  })
  return [...shown]
}

const port = await freePort()
const server = spawn(process.execPath, ['scripts/serve.js'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] })
await new Promise(ready => {
  server.stdout.once('data', ready)
})
const browser = await chromium.launch()
try {
  for (const game of games) {
    const page = await browser.newPage()
    const loaded = new Map()
    page.on('response', async response => {
      const { pathname } = new URL(response.url())
      if (!/^\/assets\/models\/.*\.(webp|png|jpe?g)$/i.test(pathname)) return
      const body = await response.body().catch(() => null)
      if (body) loaded.set(decodeURIComponent(pathname), body.length)
    })
    try {
      await page.addInitScript(addressBitmaps)
      await page.addInitScript(() => import('/scenes/SceneManager.js').then(module => {
        window.sceneManager = module.default
      }))
      await page.goto(`http://localhost:${port}/#${game}`)
      // a game shows its start screen only after its intro picture, if it has one; one without starts itself
      await page.waitForFunction(() => {
        const scene = window.sceneManager?.instance?.scene
        return scene?.ui?.screen === 'start' || scene?.session?.state === 'running'
      }, null, { timeout: 120_000, polling: 100 })
      if (!await page.evaluate(() => window.sceneManager.instance.scene.scene?.isScene)) {
        await page.close()
        continue
      }
      const start = page.locator('#start, #start-screen input[type="image"]').first()
      if (await start.count()) await start.click()
      await page.waitForFunction(() => window.sceneManager.instance.scene.session.state === 'running', null, { timeout: 120_000, polling: 100 })
      // what the first moments of play bring in
      await page.waitForTimeout(3000)
      const shown = new Set(await page.evaluate(shownPictures))
      const unseen = [...loaded].filter(([path]) => !shown.has(path) && !later[path.replace('/assets/models/', '')])
      const bytes = unseen.reduce((sum, [, size]) => sum + size, 0)
      console.log(`${game}: ${loaded.size} pictures, ${unseen.length} unseen${unseen.length ? `, ${(bytes / 1024).toFixed(1)} kB` : ''}`)
      for (const [path, size] of unseen.sort(([, a], [, b]) => b - a)) console.log(`  ${(size / 1024).toFixed(1)} kB ${path}`)
      if (unseen.length) process.exitCode = 1
    } catch (error) {
      const state = await page.evaluate(() => window.sceneManager?.instance?.scene?.session?.state).catch(() => undefined)
      console.log(`${game}: FAILED in state ${state}: ${error.message.split('\n')[0]}`)
      process.exitCode = 1
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.kill()
}
