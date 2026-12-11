import test from 'node:test'
import assert from 'node:assert/strict'
import { slabEntry } from '/core/collision/slab.js'

test('a point enters a box when it crosses a face, and touching one counts only when asked', () => {
  assert.equal(slabEntry([-2, 0], [2, 0], [1, 1]), .5)
  assert.equal(slabEntry([0, 0], [1, 0], [1, 1]), 0)
  assert.equal(slabEntry([-2, 1], [4, 0], [1, 1]), null)
  assert.equal(slabEntry([-2, 1], [4, 0], [1, 1], { touch: true }), .25)
  assert.equal(slabEntry([-3, 0], [1, 0], [1, 1]), null)
  assert.equal(slabEntry([-3, 0], [1, 0], [1, 1], { until: Infinity }), 2)
})
