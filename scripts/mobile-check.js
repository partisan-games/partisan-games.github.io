// Plays every game of the home page as a phone lying sideways would, as every game is played, and prints one line per
// game: what breaks, what does not fit or cannot be reached, which touch controls change nothing, and how heavy a frame
// is on a slow phone. Usage: npm run mobile-check -- [game...] [--throttle=4]
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { missingModelTextures } from '../tests/smoke/known-issues.js'

const args = process.argv.slice(2)
const options = Object.fromEntries(args.filter(arg => arg.startsWith('--')).map(arg => arg.slice(2).split('=')))
const chosen = args.filter(arg => !arg.startsWith('--'))
const games = [...readFileSync('index.html', 'utf8').matchAll(/data-path="([^"]+)"/g)].map(([, path]) => path)
  .filter(game => !chosen.length || chosen.includes(game))
const viewport = { width: 844, height: 390 }
const throttle = Number(options.throttle ?? 4)
/** The smallest side of a control a finger hits reliably, in CSS pixels. */
const minTouchSize = 44
const pressMs = 600

const freePort = () => new Promise(done => {
  const probe = createServer().listen(0, () => {
    const { port } = probe.address()
    probe.close(() => done(port))
  })
})

/** In the page, before it loads: counts WebGL draw calls and triangles, whichever renderer or effect draws them. */
const countDraws = () => {
  window.webglDraws = { calls: 0, triangles: 0 }
  const count = (mode, vertices, instances = 1) => {
    window.webglDraws.calls++
    // TRIANGLES, TRIANGLE_STRIP and TRIANGLE_FAN
    if (mode === 4) window.webglDraws.triangles += vertices / 3 * instances
    else if (mode === 5 || mode === 6) window.webglDraws.triangles += Math.max(0, vertices - 2) * instances
  }
  for (const context of [WebGLRenderingContext, WebGL2RenderingContext]) {
    const proto = context.prototype
    for (const [method, read] of [
      ['drawArrays', args => [args[0], args[2]]],
      ['drawElements', args => [args[0], args[1]]],
      ['drawArraysInstanced', args => [args[0], args[2], args[3]]],
      ['drawElementsInstanced', args => [args[0], args[1], args[4]]],
    ]) {
      const original = proto[method]
      if (!original) continue
      proto[method] = function(...args) {
        count(...read(args))
        return original.apply(this, args)
      }
    }
  }
}

/** In the page: what can be seen and touched, as short findings. */
const layoutFindings = ({ minTouchSize }) => {
  const visible = element => {
    const style = getComputedStyle(element)
    const rect = element.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0
  }
  const name = element => element.id ? `#${element.id}` : `${element.tagName.toLowerCase()}${element.classList[0] ? `.${element.classList[0]}` : ''}`
  const touchable = [...document.querySelectorAll('button, input, select, a, .joystick')].filter(visible)
  const boxes = [...document.body.querySelectorAll('*')].filter(element => !['CANVAS', 'SCRIPT', 'STYLE'].includes(element.tagName)
    && ['fixed', 'absolute'].includes(getComputedStyle(element).position) && visible(element) && element.innerText?.trim()?.length)
  const outside = [...touchable, ...boxes].filter(element => {
    const rect = element.getBoundingClientRect()
    return rect.left < -1 || rect.top < -1 || rect.right > innerWidth + 1 || rect.bottom > innerHeight + 1
  }).map(name)
  const small = touchable.filter(element => !element.classList.contains('joystick')).filter(element => {
    const rect = element.getBoundingClientRect()
    return Math.min(rect.width, rect.height) < minTouchSize
  }).map(element => `${name(element)} ${Math.round(element.getBoundingClientRect().width)}x${Math.round(element.getBoundingClientRect().height)}`)
  const overlaps = []
  const controls = touchable.filter(element => element.matches('.joystick, .game-btn, .button-container *, #pause-button, .pause-button'))
  for (const control of controls) {
    const a = control.getBoundingClientRect()
    for (const box of [...boxes, ...controls]) {
      if (box === control || box.contains(control) || control.contains(box)) continue
      const b = box.getBoundingClientRect()
      if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) overlaps.push(`${name(control)}/${name(box)}`)
    }
  }
  const canvas = [...document.querySelectorAll('canvas')].find(visible)
  const rect = canvas?.getBoundingClientRect()
  return {
    outside: [...new Set(outside)], small: [...new Set(small)], overlaps: [...new Set(overlaps)],
    canvas: canvas && `${Math.round(rect.width)}x${Math.round(rect.height)}@${canvas.width}x${canvas.height}`,
  }
}

/** In the page: the numbers that describe the player's body, its gun and the camera, and how many things there are. */
const fingerprint = () => {
  const { scene } = window.sceneManager.instance
  const values = {}
  const read = (prefix, object, depth) => {
    if (!object || depth > 2) return
    for (const [key, value] of Object.entries(object))
      if (typeof value === 'number' && Number.isFinite(value)) values[`${prefix}.${key}`] = value
      else if (value && typeof value === 'object' && !Array.isArray(value) && !ArrayBuffer.isView(value) && !(value instanceof Node)
        && ['position', 'rotation', 'quaternion', 'velocity', 'aim', 'barrel', 'gun', 'turret', 'mesh', 'body', 'player'].includes(key)) read(`${prefix}.${key}`, value, depth + 1)

  }
  // a controller drives a body, a player or a gun, under whichever name; some games aim a gun of the world themselves
  const bodies = new Set([scene.player, ...scene.controllers ?? [], ...(scene.children ?? []).slice(0, 40)].filter(Boolean))
  ;[...bodies].forEach((body, i) => read(`b${i}`, body, 0))
  read('camera', scene.camera, 1)
  values['scene.cameraX'] = scene.cameraX
  values['scene.cameraY'] = scene.cameraY
  values.objects = scene.children?.length
  values.meshes = scene.scene?.children?.length
  return values
}

const changed = (before, after) => Object.keys(after).filter(key => typeof before[key] === 'number'
  && Math.abs(after[key] - before[key]) > 1e-3 * Math.max(1, Math.abs(before[key])))

/** Holds one touch control as a finger would, then waits for what follows its release. */
const press = async(page, control) => {
  await control.dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true })
  await page.waitForTimeout(pressMs)
  await control.dispatchEvent('pointerup', { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true })
  await page.waitForTimeout(300)
}

const touchControls = async page => {
  const controls = page.locator('.joystick-btn, .game-btn')
  const count = await controls.count()
  const dead = []
  // what changes by itself in the same time, as enemies or the wind, is not the control's doing
  const idleBefore = await page.evaluate(fingerprint)
  await page.waitForTimeout(pressMs + 300)
  const idle = new Set(changed(idleBefore, await page.evaluate(fingerprint)))
  for (let i = 0; i < count; i++) {
    const control = controls.nth(i)
    if (!await control.isVisible()) continue
    const before = await page.evaluate(fingerprint)
    await press(page, control)
    const effect = changed(before, await page.evaluate(fingerprint)).filter(key => !idle.has(key))
    if (!effect.length) dead.push(await control.evaluate(element =>
      `${element.className.split(' ')[0]}${element.style.gridRow ? `(${element.style.gridRow},${element.style.gridColumn})` : `#${[...element.parentNode.children].indexOf(element)}`}`))
  }
  return { count, dead }
}

/** The time of the game's own loop for each frame, on a processor `throttle` times slower, and for 3D what is drawn. */
const frameCost = async(page, cdp) => {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  const cost = await page.evaluate(() => new Promise(done => {
    const { scene } = window.sceneManager.instance
    const loop = scene.gameLoop
    const original = loop.sceneLoop
    const times = []
    let draws = null
    loop.sceneLoop = (dt, t) => {
      const counted = { ...window.webglDraws }
      const start = performance.now()
      original(dt, t)
      times.push(performance.now() - start)
      if (window.webglDraws.calls > counted.calls)
        draws = { calls: window.webglDraws.calls - counted.calls, triangles: window.webglDraws.triangles - counted.triangles }
    }
    setTimeout(() => {
      loop.sceneLoop = original
      times.sort((a, b) => a - b)
      done({ frames: times.length, median: times[times.length >> 1], p95: times[Math.floor(times.length * 0.95)], draws })
    }, 3000)
  }))
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  return cost
}

const startGame = async page => {
  // a game that begins with a picture shows its start screen as the picture ends
  await page.waitForFunction(() => document.querySelector('#start-screen')
    || window.sceneManager.instance.scene?.session?.state === 'running', null, { timeout: 90_000 })
  const choice = page.locator('#start-screen button, #start-screen input[type=image]').first()
  if (await choice.count()) await choice.tap()
  await page.waitForFunction(() => window.sceneManager.instance.scene.session?.state === 'running', null, { timeout: 30_000 })
  await page.waitForTimeout(1000)
}

const port = await freePort()
const server = spawn(process.execPath, ['scripts/serve.js'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] })
await new Promise(ready => {
  server.stdout.once('data', ready)
})
const browser = await chromium.launch()
let failed = false
try {
  for (const game of games) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 3, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text())
    })
    page.on('response', response => {
      const { pathname } = new URL(response.url())
      if (response.status() >= 400 && !missingModelTextures.includes(decodeURIComponent(pathname))) errors.push(`http ${response.status()} ${pathname}`)
    })
    const line = [`${game}:`]
    try {
      await page.addInitScript(countDraws)
      await page.addInitScript(() => import('/scenes/SceneManager.js').then(module => {
        window.sceneManager = module.default
      }))
      await page.goto(`http://localhost:${port}/#${game}`)
      await page.waitForFunction(() => window.sceneManager?.instance?.scene, null, { timeout: 90_000 })
      await page.waitForTimeout(1500)
      const start = await page.evaluate(layoutFindings, { minTouchSize })
      await startGame(page)
      const play = await page.evaluate(layoutFindings, { minTouchSize })
      const controls = await touchControls(page)
      const cost = await frameCost(page, await context.newCDPSession(page))
      const list = (label, items) => items.length && line.push(`${label} ${items.join(' ')}`)
      list('start-outside', start.outside)
      list('start-small', start.small)
      list('outside', play.outside)
      list('small', play.small)
      list('overlap', play.overlaps)
      line.push(`canvas ${play.canvas}`, `touch ${controls.count}`)
      list('dead', controls.dead)
      line.push(`frame ${cost.median?.toFixed(1)}/${cost.p95?.toFixed(1)} ms ×${throttle} (${cost.frames} f)`)
      if (cost.draws) line.push(`draws ${cost.draws.calls} tris ${Math.round(cost.draws.triangles / 1000)}k`)
    } catch (error) {
      failed = true
      line.push(`FAILED ${error.message.split('\n')[0]}`)
    }
    if (errors.length) {
      failed = true
      line.push(`errors ${[...new Set(errors)].slice(0, 3).join(' | ')}`)
    }
    console.log(line.join(' · '))
    await context.close()
  }
} finally {
  await browser.close()
  server.kill()
}
process.exitCode = failed ? 1 : 0
