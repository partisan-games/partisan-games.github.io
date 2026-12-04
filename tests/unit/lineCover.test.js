import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lineCovers, stopsAt } from '/core3d/actor/buildings/LineCover.js'

test('a burst at a man behind cover stops on stone and sandbags, and goes through logs, a stump, a fence and hay', () => {
  const stopping = Object.keys(lineCovers).filter(kind => stopsAt(kind, .5))
  assert.deepEqual(stopping.sort(), ['barn', 'rocks', 'sandbags', 'wall'])
})

test('a barn stops a burst on its stone footing and lets it through its plank walls', () => {
  assert.equal(stopsAt('barn', .4), true)
  assert.equal(stopsAt('barn', 2), false)
  assert.equal(stopsAt('barn', lineCovers.barn.high + 1), false, 'over the roof nothing stops it')
})
