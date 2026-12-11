import { test } from 'node:test'
import assert from 'node:assert/strict'
import textBoard from '/core3d/geometry/textBoard.js'

test('a board shrinks its lettering until its longest line fits across it', t => {
  const drawn = []
  // a 2D context whose letters are half as wide as they are high; happy-dom has none
  const context = {
    font: '',
    measureText(text) {
      return { width: text.length * Number.parseFloat(this.font.split(' ')[1]) / 2 }
    },
    fillRect() {},
    fillText(text) {
      drawn.push(this.measureText(text).width)
    },
  }
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  const board = textBoard('KOSOVSKA MITROVICA 80 m →', { width: 2.6, height: .45 })
  const { width } = board.material.map.image
  assert.equal(drawn.length, 1)
  assert.ok(drawn[0] <= width * .9, `${drawn[0]} of ${width}`)
  assert.ok(drawn[0] > width * .8, 'it shrinks no more than it must')
})
