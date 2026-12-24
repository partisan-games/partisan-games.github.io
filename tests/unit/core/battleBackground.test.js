import { test, before, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let BattleBackground, battlefields, places

before(async() => {
  createPageElements()
  // happy-dom has no 2D canvas
  mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({}))
  ;({ default: BattleBackground } = await import('/core/objects/BattleBackground.js'))
  ;({ battlefields } = await import('/scenes/syrmian-front/battlefields.js'))
  ;({ places } = await import('/scenes/uprising/Battlefield.js'))
})

test('smoke over the ruined city follows the signed wind', () => {
  const positions = []
  const ctx = { beginPath() {}, moveTo() {}, arc(x) {
    positions.push(x)
  }, fill() {} }
  const city = new BattleBackground({ getContext: () => ctx }, battlefields.city)
  city.crtez = ctx
  const profile = { x: 520, y: 241, faza: 2.7, broj: 4, trajanje: 16, speed: 18, vetar: 2, sirenje: 4, vijuganje: 5, seme: 1, nijansa: 36 }
  city.gustiDim(2, profile, 12)
  const right = [...positions]
  positions.length = 0
  city.gustiDim(2, profile, -12)
  assert.equal(positions.length, right.length)
  // Smoke born at this moment has not drifted yet.
  assert.ok(right.every((x, i) => x >= positions[i]))
  assert.ok(right.filter((x, i) => x > positions[i]).length > right.length / 2)
})

test('the city burns on its own time, and its fire is heard only while it is shown', () => {
  const city = new BattleBackground({ width: 800, height: 600, getContext: () => ({}) }, battlefields.city)
  const playing = []
  city.fireSound.setPlaying = value => playing.push(value)
  city.update(.5)
  city.active = false
  city.update(.25)
  assert.equal(city.vreme, .75)
  assert.deepEqual(playing, [true, false])
})

test('the city draws nothing until its picture has loaded', () => {
  const drawn = []
  const city = new BattleBackground({ width: 800, height: 600, getContext: () => ({ drawImage: () => drawn.push(1) }) }, battlefields.city)
  city.render()
  assert.equal(drawn.length, 0)
})

test('a picture is drawn with its own ground strip on the scene ground line', async() => {
  const calls = []
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  // the screen shows 800 × 600 of the world
  Object.assign(canvas2d, { width: 800, height: 600 })
  viewport.required = null
  const canvas = { getContext: () => ({ drawImage: (...args) => calls.push(args) }) }
  const background = new BattleBackground(canvas, { ...battlefields.sremFront1945, preserveAspect: false }, { groundY: 480 })
  const { width, height, ground } = battlefields.sremFront1945
  background.drawOnGround('picture', width, height)
  assert.deepEqual(calls.map(call => call.slice(1)), [
    [0, 0, width, height * ground, 0, 0, 800, 480],
    [0, height * ground, width, height * (1 - ground), 0, 480, 800, 120],
  ])
  assert.equal(background.toCanvas(width / 2, height * ground).y, 480, 'effects keep to the same ground')
})

test('a battlefield where nothing burns is not heard burning', () => {
  const quiet = new BattleBackground({ width: 800, height: 600, getContext: () => ({}) }, battlefields.drvar)
  const playing = []
  quiet.fireSound.setPlaying = value => playing.push(value)
  quiet.update(.1)
  assert.deepEqual(playing, [false])
})

test('a smaller battlefield only scales source coordinates, leaving ground and fire in place', async() => {
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  Object.assign(canvas2d, { width: 640, height: 360 })
  viewport.required = null
  const draws = []
  const canvas = { getContext: () => ({ drawImage: (...args) => draws.push(args.slice(1)) }) }
  const place = { ...places.grahovo, props: [], paintedSmoke: false }
  const background = new BattleBackground(canvas, place, { groundY: 290 })
  background.drawOnGround({ naturalWidth: 1536, naturalHeight: 1024 }, 1536, 1024)
  background.drawOnGround({ naturalWidth: 512, naturalHeight: 341 }, 1536, 1024)
  assert.deepEqual(draws.slice(2).map(call => call.slice(4)), draws.slice(0, 2).map(call => call.slice(4)))
  assert.equal(draws[2][2], 512)
  assert.equal(draws[3][1], place.ground * 341)
  assert.equal(background.toCanvas(0, place.height * place.ground).y, 290)
})

function layerLoading(t, response = { ok: true, json: async() => ({ width: 1536, height: 1024 }) }) {
  const images = []
  t.mock.method(globalThis, 'fetch', async() => response)
  t.mock.method(globalThis, 'Image', class {
    constructor() {
      const image = Object.assign(new EventTarget(), { complete: false, naturalWidth: 0 })
      images.push(image)
      return image
    }
  })
  const background = new BattleBackground({ width: 800, height: 600, getContext: () => ({}) }, battlefields.batina)
  const loaded = image => {
    image.complete = true
    image.naturalWidth = 1536
    image.dispatchEvent(new Event('load'))
  }
  return { background, images, loaded }
}

test('the scene waits for Batina clouds as well as its environment plate, and loads no living things there', async t => {
  const { background, images, loaded } = layerLoading(t)
  const { default: Scene } = await import('/core/Scene2D.js')
  let ready = false
  const waiting = Scene.prototype.imagesLoaded.call({ children: [], background }).then(() => {
    ready = true
  })
  loaded(images[0])
  await Promise.resolve()
  assert.equal(ready, false, 'the clouds are still loading')
  loaded(images[1])
  for (const image of background.scenery.images.values()) loaded(image)
  await waiting
  assert.equal(ready, true)
  assert.equal(images.length, 2 + background.scenery.images.size, 'base, clouds and the chosen still props')
  assert.equal(background.layers.images.actors, undefined)
  assert.equal(background.scene.width, 1536)
  assert.equal(background.scene.height, 1024)
})

test('a failed Batina layout reaches the scene loading error path', async t => {
  const { background } = layerLoading(t, { ok: false })
  const { default: Scene } = await import('/core/Scene2D.js')
  await assert.rejects(Scene.prototype.imagesLoaded.call({ children: [], background }), /Background layout could not be loaded/)
})

test('a missing Batina cloud layer reaches the scene loading error path', async t => {
  const { background, images, loaded } = layerLoading(t)
  const { default: Scene } = await import('/core/Scene2D.js')
  const waiting = assert.rejects(Scene.prototype.imagesLoaded.call({ children: [], background }), /Image could not be loaded/)
  loaded(images[0])
  images[1].dispatchEvent(new Event('error'))
  await waiting
})

test('optional props are awaited and put together once, without changing the source background image', async t => {
  const images = [], calls = []
  t.mock.method(globalThis, 'Image', class {
    constructor() {
      const image = Object.assign(new EventTarget(), { complete: false, naturalWidth: 0, naturalHeight: 0 })
      images.push(image)
      return image
    }
  })
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({
    save() {}, restore() {}, translate() {}, scale() {},
    clearRect: () => calls.push('clear'), drawImage: image => calls.push(image),
  }))
  const props = [{ id: 'partisan-fallen-prone', x: 700, y: 780 }]
  const background = new BattleBackground({ width: 800, height: 600, getContext: () => ({}) }, { ...places.grahovo, paintedSmoke: false, props })
  const { default: Scene } = await import('/core/Scene2D.js')
  let ready = false
  const waiting = Scene.prototype.imagesLoaded.call({ children: [], background }).then(() => {
    ready = true
  })
  images[0].complete = true
  images[0].naturalWidth = 1536
  images[0].naturalHeight = 1024
  images[0].dispatchEvent(new Event('load'))
  await Promise.resolve()
  assert.equal(ready, false)
  images[1].complete = true
  images[1].naturalWidth = 128
  images[1].naturalHeight = 64
  images[1].dispatchEvent(new Event('load'))
  await waiting
  const picture = background.picture(0)
  assert.notEqual(picture, background.image)
  assert.equal(picture.width, 1536)
  assert.equal(picture.height, 1024)
  assert.equal(background.picture(2), picture)
  assert.deepEqual(calls, ['clear', images[0], images[1]], 'not again each frame')
  assert.equal(background.image, images[0])
})

test('a still battlefield is painted once and then copied to the screen, and one where nothing burns draws no effects', async t => {
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  Object.assign(canvas2d, { width: 800, height: 600 })
  viewport.required = null
  let painted = 0, copied = 0, cleared = 0
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({ save() {}, restore() {}, setTransform() {},
    clearRect: () => cleared++, drawImage: () => painted++ }))
  const screen = { save() {}, restore() {}, setTransform() {}, drawImage: () => copied++ }
  const quiet = new BattleBackground({ getContext: () => screen }, { ...battlefields.drvar, props: [] })
  Object.defineProperties(quiet.image, { complete: { value: true }, naturalWidth: { value: 1536 }, naturalHeight: { value: 1024 } })
  for (let frame = 0; frame < 10; frame++) quiet.render()
  assert.equal(painted, 2, 'above and below the ground line, once')
  assert.equal(copied, 10)
  assert.equal(cleared, 0, 'no layer of effects')
  canvas2d.width = 900
  quiet.render()
  assert.equal(painted, 4, 'painted anew for another screen')
})

test('portrait scenery preserves its proportions and maps effects onto the same cropped ground', async t => {
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  const original = { width: canvas2d.width, height: canvas2d.height }
  t.after(() => Object.assign(canvas2d, original))
  Object.assign(canvas2d, { width: 390, height: 844 })
  viewport.required = null
  const draws = []
  const background = new BattleBackground({ getContext: () => ({ drawImage: (...args) => draws.push(args) }) },
    { ...places.grahovo, props: [], paintedSmoke: false }, { groundY: 600 })
  background.drawOnGround('picture', 1536, 1024)
  const [, , , sourceWidth, sourceHeight, left, , width, height] = draws[0]
  assert.ok(left < 0, 'portrait crops the sides rather than making tall narrow houses')
  assert.ok(Math.abs(width / sourceWidth - height / sourceHeight) < 1e-9)
  assert.equal(background.toCanvas(384, 512 * places.grahovo.ground).x, 195)
  assert.equal(background.toCanvas(384, 512 * places.grahovo.ground).y, 600)
  Object.assign(canvas2d, { width: 844, height: 390 })
  background.sceneGroundY = 200
  draws.length = 0
  background.drawOnGround('picture', 1536, 1024)
  const wide = draws[0]
  assert.ok(wide[2] > 0, 'a wide low viewport crops the top instead of flattening the mountains')
  assert.ok(Math.abs(wide[7] / wide[3] - wide[8] / wide[4]) < 1e-9)
  assert.ok(background.toCanvas(384, 0).y < 0, 'effects share the vertical crop')
})

test('painted smoke keeps its frame at a fixed scene time and follows signed wind without drawing circles', () => {
  const draws = []
  const background = new BattleBackground({ getContext: () => ({ drawImage: (...args) => draws.push(args) }) },
    { ...places.grahovo, props: [] })
  background.crtez = { drawImage: (...args) => draws.push(args) }
  Object.defineProperties(background.smokeImage, { complete: { value: true }, naturalWidth: { value: 1024 } })
  const profile = places.grahovo.stuboviDima[0]
  background.gustiDim(2, profile, 12)
  const right = draws.splice(0)
  background.gustiDim(2, profile, 12)
  assert.deepEqual(draws, right, 'scene pause freezes frame, position and size')
  draws.length = 0
  background.gustiDim(2, profile, -12)
  assert.equal(draws.length, right.length)
  assert.ok(right.some((args, i) => args[5] > draws[i][5]))
  assert.ok(draws.every(args => args[0] === background.smokeImage && args[1] % 128 === 0 && args[3] === 128))
})
