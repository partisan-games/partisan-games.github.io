// Saves a small picture of every model the encyclopedia links, as the catalogue first shows it, and the list of
// them the encyclopedia reads, on its own server that it stops when done. Usage: node scripts/thumbnails.mjs [address...]
// Without addresses it pictures every model; with some, only those, keeping the others.
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from '@playwright/test'

const list = 'assets/images/thumbnails/thumbnails.json'
const [width, height] = [160, 120]

const freePort = () => new Promise(done => {
  const probe = createServer().listen(0, () => {
    const { port } = probe.address()
    probe.close(() => done(port))
  })
})

const port = await freePort()
const server = spawn(process.execPath, ['scripts/serve.js'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] })
await new Promise(ready => {
  server.stdout.once('data', ready)
})
const base = `http://localhost:${port}`
const browser = await chromium.launch()
const failed = []
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
  // three.js tells its developer tools of each scene it makes, which is how the stage's model is found to hide it
  await page.addInitScript(() => {
    window.thumbnailScenes = []
    window.__THREE_DEVTOOLS__ = new EventTarget()
    window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail }) => detail.isScene && window.thumbnailScenes.push(detail))
  })
  await page.goto(`${base}/pages/catalog.html`)
  const all = await page.evaluate(async() => {
    const json = path => import(path, { with: { type: 'json' } }).then(module => module.default)
    const [{ picturedModel }, ...tables] = await Promise.all([import('/pages/karakteristike.js'),
      ...['tanks', 'armoredVehicles', 'aircraft', 'ships'].map(name => json(`/data/theatre/${name}.json`).then(({ records }) => records)),
      json('/data/theatre/infantryWeapons.json'), json('/data/modelStatistics.json').then(machines => Object.values(machines)
        .filter(({ group }) => ['truck', 'car', 'motorcycle', 'gun'].includes(group)))])
    const records = tables.flat()
    return [...new Set(records.filter(({ outOfWar }) => !outOfWar).map(picturedModel).filter(Boolean))]
  })
  const chosen = process.argv.slice(2)
  const addresses = chosen.length ? chosen : all
  const saved = new Set(chosen.length ? JSON.parse(readFileSync(list, 'utf8')) : [])
  await page.addStyleTag({ content: 'body > :not(canvas) { display: none !important }' })
  for (const address of addresses) {
    await page.evaluate(hash => {
      location.hash = hash
    }, address)
    try {
      // the catalogue turns a short address into the story's full one once it shows it
      await page.waitForFunction(name => document.querySelector('#catalog-panel h2') && location.hash.slice(1) !== name
        && location.hash.endsWith('/' + name.split('/').at(-1)), address, { timeout: 60_000 })
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(800)
      let picture
      // a model the first view does not hold, as a long train, is seen from farther away, and one it shows small, as
      // a mortar framed with its crew, from nearer
      for (let tries = 0; tries < 8 && (!picture || !picture.whole || picture.small); tries++) {
        if (picture) {
          await page.evaluate(nearer => document.querySelector(`#catalog-panel [aria-label="${nearer ? 'Približi' : 'Udalji'}"]`).click(),
            picture.whole)
          await page.waitForTimeout(300)
        }
        const next = await pictureOf(page)
        if (picture?.whole && !next?.whole) break
        picture = next
      }
      if (!picture) throw new Error('nothing on the stage')
      const file = `assets/images/thumbnails/${address}.webp`
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, Buffer.from(picture.webp, 'base64'))
      saved.add(address)
      console.log(address)
    } catch (error) {
      failed.push(`${address}: ${error.message.split('\n')[0]}`)
    }
  }
  writeFileSync(list, JSON.stringify([...saved].sort(), null, 2) + '\n')
} finally {
  await browser.close()
  server.kill()
}
if (failed.length) console.log(`failed:\n${failed.join('\n')}`)
process.exitCode = failed.length ? 1 : 0

/**
 * Sets what stands on the stage, all but its light and its floor, which is hundreds of metres wide, as `shown`, and
 * whether the sun casts a shadow, which a plane casts far from itself.
 */
function setStage(page, { shown, shadow }) {
  return page.evaluate(async({ shown, shadow }) => {
    const { Box3 } = await import('three')
    const scene = window.thumbnailScenes.findLast(({ children }) => children.length)
    for (const child of scene.children) {
      const size = new Box3().setFromObject(child).getSize(child.position.clone())
      if (child.isLight) child.castShadow = shadow && 'shadow' in child
      else if (Math.max(size.x, size.y, size.z) < 400) child.visible = shown
    }
  }, { shown, shadow })
}

/**
 * The stage's picture cut down to the model, what differs from the stage without it, both without the shadow, and
 * whether all of the model is in the view; null where it shows none.
 */
async function pictureOf(page) {
  const view = page.locator('#canvas-3d')
  const take = async setting => {
    await setStage(page, setting)
    await page.waitForTimeout(200)
    return (await view.screenshot()).toString('base64')
  }
  const casts = await page.evaluate(() => window.thumbnailScenes.findLast(({ children }) => children.length)
    .children.some(child => child.isLight && child.castShadow))
  const shot = (await view.screenshot()).toString('base64')
  const model = await take({ shown: true, shadow: false })
  const empty = await take({ shown: false, shadow: false })
  await setStage(page, { shown: true, shadow: casts })
  return page.evaluate(async({ shot, model, empty, width, height }) => {
    const pixels = async source => {
      const image = new Image()
      image.src = `data:image/png;base64,${source}`
      await image.decode()
      const context = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d')
      context.drawImage(image, 0, 0)
      return { image, data: context.getImageData(0, 0, image.width, image.height).data }
    }
    const [{ image }, { data }, { data: stage }] = await Promise.all([pixels(shot), pixels(model), pixels(empty)])
    let left = image.width, right = -1, top = image.height, bottom = -1
    for (let y = 0; y < image.height; y++)
      for (let x = 0; x < image.width; x++) {
        const at = (y * image.width + x) * 4
        if (Math.abs(data[at] - stage[at]) + Math.abs(data[at + 1] - stage[at + 1]) + Math.abs(data[at + 2] - stage[at + 2]) < 30) continue
        left = Math.min(left, x), right = Math.max(right, x), top = Math.min(top, y), bottom = Math.max(bottom, y)
      }

    if (right < 0) return null
    // a 4 : 3 box around it, with a little room
    let w = (right - left) * 1.1, h = (bottom - top) * 1.1
    if (w / h > width / height) h = w * height / width
    else w = h * width / height
    const picture = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')
    picture.imageSmoothingQuality = 'high'
    picture.drawImage(image, (left + right - w) / 2, (top + bottom - h) / 2, w, h, 0, 0, width, height)
    const whole = left > 0 && top > 0 && right < image.width - 1 && bottom < image.height - 1
    const small = right - left < image.width / 4 && bottom - top < image.height / 4
    return { webp: picture.canvas.toDataURL('image/webp', .8).split(',')[1], whole, small }
  }, { shot, model, empty, width, height })
}
