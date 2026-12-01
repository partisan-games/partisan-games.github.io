import { expect } from '@playwright/test'
import { test, watchProblems, waitForScene } from './helpers.js'

// 2D and 3D games with listeners, DOM controls, orbit controls and start screens of their own
const games = ['krupanj', 'crveni-krst', 'avatar', 'jablanica', 'vis', 'drvar']
const switches = 20
// bunker (2D) right after drvar (3D), in the third and fourth round
const [gpuFirst, gpuLast] = [2 * games.length, 3 * games.length]

/** Counts what a game can leave behind: document and window listeners, WebGL contexts and the objects in them, and page elements. */
function countLeftovers() {
  const listeners = new Map()
  for (const [name, target] of [['document', document], ['window', window]]) {
    const add = target.addEventListener.bind(target)
    const remove = target.removeEventListener.bind(target)
    target.addEventListener = (type, listener, options) => {
      listeners.set(`${name} ${type}`, (listeners.get(`${name} ${type}`) ?? new Set()).add(listener))
      return add(type, listener, options)
    }
    target.removeEventListener = (type, listener, options) => {
      listeners.get(`${name} ${type}`)?.delete(listener)
      return remove(type, listener, options)
    }
  }

  const contexts = new WeakSet()
  let contextCount = 0
  const { getContext } = HTMLCanvasElement.prototype
  HTMLCanvasElement.prototype.getContext = function(type, ...rest) {
    const context = getContext.call(this, type, ...rest)
    if (String(type).startsWith('webgl') && context && !contexts.has(context)) {
      contexts.add(context)
      contextCount++
    }
    return context
  }

  // textures and buffers that a game created on the graphics card and never deleted
  const gpuObjects = { Texture: 0, Buffer: 0 }
  for (const Context of [WebGLRenderingContext, WebGL2RenderingContext])
    for (const kind of Object.keys(gpuObjects)) {
      const create = Context.prototype[`create${kind}`]
      const remove = Context.prototype[`delete${kind}`]
      Context.prototype[`create${kind}`] = function(...args) {
        gpuObjects[kind]++
        return create.apply(this, args)
      }
      Context.prototype[`delete${kind}`] = function(object) {
        if (object) gpuObjects[kind]--
        return remove.call(this, object)
      }
    }

  window.gpuObjects = () => ({ ...gpuObjects })
  window.leftovers = () => ({
    listeners: Object.fromEntries([...listeners].map(([key, set]) => [key, set.size]).filter(([, size]) => size)),
    contexts: contextCount,
    bodyElements: document.body.children.length,
    headElements: [...document.head.children].map(element => element.outerHTML.slice(0, 60)).sort(),
  })
}

test(`${switches} game switches leave no listeners, WebGL contexts, graphics card objects or elements behind`, async({ page }) => {
  test.setTimeout(10 * 60_000)
  const problems = watchProblems(page)
  await page.addInitScript(countLeftovers)

  let afterSecond, gpuInEarlierRound
  for (let i = 0; i <= switches; i++) {
    // Twenty switches span three daily allowances, using the real coin door.
    await page.clock.setFixedTime(new Date(2026, 10, 14 + Math.floor(i / 10), 12))
    const game = games[i % games.length]
    if (i === 0) await page.goto(`/#${game}`)
    else await page.evaluate(name => {
      location.hash = name
    }, game)
    await waitForScene(page)
    // in a 2D game right after a 3D one, the 3D game's textures and buffers on the graphics card must be gone; the
    // shared renderer keeps its shaders, and compiles one for a kept model's material only once it comes into view, as
    // a guard of Crveni krst that wanders in front of the camera in one round and not in another, so they are not counted
    if (i === gpuFirst) gpuInEarlierRound = await page.evaluate(() => window.gpuObjects())
    if (i === gpuLast) expect(await page.evaluate(() => window.gpuObjects())).toEqual(gpuInEarlierRound)
    if (i === 2) afterSecond = await page.evaluate(() => window.leftovers())
  }

  // the last switch opens the same game as switch 2
  expect(switches % games.length).toBe(2)
  expect(gpuLast).toBeLessThanOrEqual(switches)
  expect(await page.evaluate(() => window.leftovers())).toEqual(afterSecond)
  expect(problems).toEqual([])
})
