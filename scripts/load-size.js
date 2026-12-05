// What each game of the home page loads before its Start can be pressed, all of which a player on a slow connection waits for:
// one line per game with the megabytes of each kind of file, each file counted once, as a server that lets the browser
// keep it sends it once, and how much of it goes over the network, squeezed by gzip as GitHub Pages sends it. Usage:
// npm run load-size -- [game...]
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'

const chosen = process.argv.slice(2)
const games = [...readFileSync('index.html', 'utf8').matchAll(/data-path="([^"]+)"/g)].map(([, path]) => path)
  .filter(game => !chosen.length || chosen.includes(game))

const freePort = () => new Promise(done => {
  const probe = createServer().listen(0, () => {
    const { port } = probe.address()
    probe.close(() => done(port))
  })
})

/** The kind of a file by its path: motions apart from the models they move, and the pictures models wear apart from the rest. */
const kindOf = path => path.includes('/animations/') ? 'animations'
  : /\.(fbx|glb|gltf|obj|bin|mtl)$/i.test(path) ? 'models'
    : /\.(png|jpe?g|webp|gif)$/i.test(path) ? path.includes('/models/') ? 'model textures' : 'images'
      : /\.(mp3|wav|ogg)$/i.test(path) ? 'sounds'
        : /\.(js|wasm)$/i.test(path) ? 'code' : 'other'

const megabytes = bytes => (bytes / 1048576).toFixed(1)

const port = await freePort()
const server = spawn(process.execPath, ['scripts/serve.js'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] })
await new Promise(ready => {
  server.stdout.once('data', ready)
})
const browser = await chromium.launch()
try {
  for (const game of games) {
    const page = await browser.newPage()
    const sizes = new Map(), sent = new Map()
    page.on('response', async response => {
      // a picture a model carries inside it is read again from memory, not sent
      if (!response.url().startsWith('http')) return
      const { pathname } = new URL(response.url())
      const body = await response.body().catch(() => null)
      if (!body) return
      sizes.set(decodeURIComponent(pathname), body.length)
      // a picture or sound already squeezed comes no smaller
      sent.set(decodeURIComponent(pathname), Math.min(body.length, gzipSync(body).length))
    })
    const line = [`${game}:`]
    try {
      await page.addInitScript(() => import('/scenes/SceneManager.js').then(module => {
        window.sceneManager = module.default
      }))
      await page.goto(`http://localhost:${port}/#${game}`)
      await page.waitForFunction(() => ['ready', 'running'].includes(window.sceneManager?.instance?.scene?.session?.state), null, { timeout: 120_000 })
      const kinds = {}
      for (const [path, bytes] of sizes) kinds[kindOf(path)] = (kinds[kindOf(path)] ?? 0) + bytes
      const sum = files => [...files.values()].reduce((all, bytes) => all + bytes, 0)
      line.push(`${megabytes(sum(sizes))} MB in ${sizes.size} files, ${megabytes(sum(sent))} MB over the network`, ...Object.entries(kinds).sort(([, a], [, b]) => b - a)
        .filter(([, bytes]) => bytes >= 52429).map(([kind, bytes]) => `${kind} ${megabytes(bytes)}`))
      if (process.env.LOAD_SIZE_FILES) for (const [path, bytes] of [...sizes].sort(([, a], [, b]) => b - a).slice(0, Number(process.env.LOAD_SIZE_FILES)))
        line.push(`
  ${megabytes(bytes)} ${kindOf(path)} ${path}`)
    } catch (error) {
      line.push(`FAILED ${error.message.split('\n')[0]}`)
      process.exitCode = 1
    }
    console.log(line.join(' · '))
    await page.close()
  }
} finally {
  await browser.close()
  server.kill()
}
