import { test, before, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let ScreenPicture, canvas2d, viewport

before(async() => {
  createPageElements()
  ;({ canvas2d, viewport } = await import('/core/io/canvas2d.js'))
  ;({ default: ScreenPicture } = await import('/core/io/ScreenPicture.js'))
})

beforeEach(t => {
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({ setTransform() {} }))
  Object.assign(canvas2d, { width: 844, height: 390 })
  viewport.held = viewport.phone = null
  viewport.required = { width: 1280, height: 720 }
})

const screen = () => {
  const copies = []
  return { copies, save() {}, restore() {}, setTransform(...transform) {
    this.transform = transform
  }, drawImage(canvas, ...at) {
    copies.push({ size: [canvas.width, canvas.height], at, transform: this.transform })
  } }
}

test('the picture of a scaled world is painted once, in the screen\'s own pixels, and copied one to one', () => {
  const picture = new ScreenPicture(), ctx = screen()
  let painted = 0
  for (let frame = 0; frame < 3; frame++) assert.equal(picture.draw(ctx, () => {
    painted++
  }), true)
  assert.equal(painted, 1)
  assert.equal(ctx.copies.length, 3)
  assert.deepEqual(ctx.copies[0], { size: [844, 390], at: [0, 0], transform: [1, 0, 0, 1, 0, 0] })
})

test('the picture is painted again for another screen and when it is outdated', () => {
  const picture = new ScreenPicture(), ctx = screen()
  let painted = 0
  const draw = () => picture.draw(ctx, () => {
    painted++
  })
  draw()
  Object.assign(canvas2d, { width: 900, height: 400 })
  draw()
  assert.equal(painted, 2)
  assert.deepEqual(ctx.copies.at(-1).size, [900, 400])
  picture.outdate()
  draw()
  assert.equal(painted, 3)
})

test('nothing is copied until there is something to paint, and a freed picture is painted anew', () => {
  const picture = new ScreenPicture(), ctx = screen()
  assert.equal(picture.draw(ctx, () => false), false)
  assert.equal(ctx.copies.length, 0)
  assert.equal(picture.draw(ctx, () => true), true)
  const { canvas } = picture
  picture.dispose()
  assert.equal(canvas.width, 0)
  assert.equal(picture.draw(ctx, () => true), true)
})
