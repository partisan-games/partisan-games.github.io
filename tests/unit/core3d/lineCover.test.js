import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lineCovers, stopsAt, villageModels } from '/core3d/actor/buildings/LineCover.js'
import { rurals } from '/core3d/actor/buildings/Rural.js'

test('a burst at a man behind cover stops on stone and sandbags, and goes through logs, a stump, a fence and hay', () => {
  const stopping = Object.keys(lineCovers).filter(kind => stopsAt(kind, .5))
  assert.deepEqual(stopping.sort(), ['barn', 'rocks', 'sandbags', 'wall'])
})

test('a barn stops a burst on its stone footing and lets it through its plank walls', () => {
  assert.equal(stopsAt('barn', .4), true)
  assert.equal(stopsAt('barn', 2), false)
  assert.equal(stopsAt('barn', lineCovers.barn.high + 1), false, 'over the roof nothing stops it')
})

test('a cover drawn as a model of the village is as high as its model stands, so a man is hidden as far as it shows', () => {
  for (const [kind, [model]] of Object.entries(villageModels))
    assert.equal(lineCovers[kind].high, rurals[model].model.size, kind)
})
