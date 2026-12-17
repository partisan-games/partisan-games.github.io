import test from 'node:test'
import assert from 'node:assert/strict'
import { tunedPlace } from '/catalog/markingTuning.js'

test('a marking is sized, moved over its surface and turned from its place, which stays as it was', () => {
  const base = { mark: 'red-star', at: [0, 0, 1], normal: [0, 0, 1], up: [0, 1, 0], width: .5, height: .25 }
  const place = tunedPlace(base, { size: 2, across: 1, up: 2, turn: 90 })
  assert.deepEqual(place.at, [.5, 1, 1])
  assert.deepEqual(place.up, [1, 0, 0])
  assert.deepEqual([place.width, place.height], [1, .5])
  assert.deepEqual(base.at, [0, 0, 1])
})
