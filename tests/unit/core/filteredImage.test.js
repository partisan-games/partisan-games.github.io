import { test } from 'node:test'
import assert from 'node:assert/strict'
import Renderer2D from '/core/Renderer2D.js'
import { origins } from '/core/constants.js'

test('a picture with a filter is filtered once, not on the screen each frame', t => {
  const filters = []
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({
    set filter(value) {
      filters.push(value)
    },
    drawImage() {},
  }))
  const screen = { filter: 'none', drawn: [], drawImage(image) {
    this.drawn.push(image)
  } }
  const renderer = new Renderer2D({ canvas: { getContext: () => screen } })
  const bunker = { image: { naturalWidth: 8, naturalHeight: 4 }, imageFilter: 'saturate(125%)', width: 8, height: 4,
    origin: origins.topLeft }
  renderer.drawFrame(bunker)
  renderer.drawFrame(bunker)
  assert.equal(screen.filter, 'none', 'the screen draws without a filter')
  assert.deepEqual(filters, ['saturate(125%)'], 'the picture is filtered once')
  assert.equal(screen.drawn[0], screen.drawn[1])
  assert.deepEqual([screen.drawn[0].width, screen.drawn[0].height], [8, 4])
})
