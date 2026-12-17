import { test, before, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let WaterSplash
const drawn = []
const context = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => drawn.push(args) }

before(async() => {
  createPageElements()
  mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  ;({ default: WaterSplash } = await import('/core/actor/effects/WaterSplash.js'))
})

test('a splash plays its eight drawn phases once from the point struck, as wide as asked, and hides', () => {
  const splash = new WaterSplash({ width: 64 })
  assert.equal(splash.visible, false, 'hidden until it starts')
  assert.equal(splash.scaleX, 64 / 256)
  splash.start(300, 200)
  Object.defineProperty(splash.image, 'naturalWidth', { value: 3072 })
  splash.render()
  const [, sourceX, , , , x, y] = drawn.at(-1)
  assert.deepEqual([sourceX, x, y], [0, -128, -182], 'the first phase, its struck point on the spot')
  splash.update(.6)
  splash.render()
  assert.equal(drawn.at(-1)[1], 7 * 256, 'the last drawn phase, not the blank cells after it')
  splash.update(.05)
  assert.equal(splash.visible, false, 'gone after 640 ms')
})
