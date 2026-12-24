// Reads the triangles the catalogue shows for every 3D story, in each of its looks, and saves
// the fewest of each story for its lowpoly filter, on its own server that it stops when done.
// Usage: node scripts/catalog-triangles.mjs [address...]  (with addresses, only those, keeping the others)
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const list = 'data/catalogTriangles.json'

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
const browser = await chromium.launch()
const failed = []
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } })
  await page.goto(`http://localhost:${port}/pages/katalog.html`)
  // every 3D story, by its address, with the address of each of its looks
  const stories = await page.evaluate(async() => {
    const { addressOf, slug, withSubgroups } = await import('/catalog/catalog.js')
    const kinds = withSubgroups(await (await fetch('/catalog/storyIndex.json')).json())
    return kinds.flatMap(kind => kind.stories.filter(story => story.dimension === '3d').map(story => {
      const address = addressOf(kind, story)
      return { address, name: story.name, looks: story.looks?.map(look => `${address}/${slug(look.name)}`) ?? [address] }
    }))
  })
  const chosen = process.argv.slice(2)
  const counted = chosen.length && existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {}
  for (const { address, name, looks } of stories.filter(story => !chosen.length || chosen.includes(story.address)))
    try {
      const counts = []
      for (const look of looks) {
        await page.evaluate(hash => {
          location.hash = hash
        }, look)
        await page.waitForFunction(title => document.querySelector('#catalog-panel h2')?.textContent.includes(title), name,
          { timeout: 60_000 })
        await page.waitForLoadState('networkidle')
        await page.waitForTimeout(500)
        // the number the panel shows for the model, as the stage counts it
        counts.push(Number((await page.locator('#catalog-panel .catalog-triangles').textContent({ timeout: 10_000 })).replace(/\D/g, '')))
      }
      const fewest = Math.min(...counts.filter(count => count > 0))
      if (!Number.isFinite(fewest)) throw new Error('nothing on the stage')
      counted[address] = fewest
      console.log(address, fewest)
    } catch (error) {
      failed.push(`${address}: ${error.message.split('\n')[0]}`)
    }

  const sorted = Object.fromEntries(Object.entries(counted).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(list, JSON.stringify(sorted, null, 2) + '\n')
} finally {
  await browser.close()
  server.kill()
}
if (failed.length) console.log(`failed:\n${failed.join('\n')}`)
process.exitCode = failed.length ? 1 : 0
