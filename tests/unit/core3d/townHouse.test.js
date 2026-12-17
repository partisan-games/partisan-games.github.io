import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modelOf } from '/core3d/actor/buildings/TownHouse.js'

test('the ruin with its balcony rail on cards is loaded to show the rail only where its picture is', () => {
  assert.equal(modelOf('ruins-building').alphaTest, .5)
  assert.equal('alphaTest' in modelOf('storey-house'), false)
})
