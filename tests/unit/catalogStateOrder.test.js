import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inStandardOrder } from '/catalog/stateOrder.js'

test('every block lists its states in the standard order, a variant after its standard name', () => {
  assert.deepEqual(inStandardOrder(['idle', 'move', 'dead', 'attack', 'wreck']), ['idle', 'move', 'attack', 'dead', 'wreck'])
  assert.deepEqual(inStandardOrder(['crouch', 'crouchAttack', 'crouchHit', 'crouchDead', 'standUp', 'walk', 'idle',
    'attack', 'hit', 'dead', 'run', 'kneel']),
  ['idle', 'walk', 'run', 'crouch', 'kneel', 'standUp', 'attack', 'crouchAttack', 'hit', 'crouchHit', 'dead', 'crouchDead'])
  assert.deepEqual(inStandardOrder(['idle', 'drive', 'commanderHit', 'attack', 'dead']), ['idle', 'drive', 'attack', 'commanderHit', 'dead'])
  assert.deepEqual(inStandardOrder(['idle', 'move', 'attack', 'land', 'dead', 'parked', 'wreck']),
    ['idle', 'move', 'parked', 'land', 'attack', 'dead', 'wreck'])
})

test('a name of the block\'s own stands before the hit, in the block\'s order', () => {
  assert.deepEqual(inStandardOrder(['dead', 'hit', 'pursue', 'idle', 'closed', 'attack']), ['idle', 'attack', 'pursue', 'closed', 'hit', 'dead'])
})
