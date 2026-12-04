import { test } from 'node:test'
import assert from 'node:assert/strict'
import { attackControls } from '/catalog/attackControls.js'

test('one attack keeps its state and aiming target without a duplicate shot or action', () => {
  const controls = attackControls({ states: ['idle', 'attack', 'dead'], acts: ['attack', 'surrender'],
    anim: { actions: { attack: {}, walk: {} } }, shots: { straight: {} } })
  assert.deepEqual(controls.states, ['idle', 'attack', 'dead'])
  assert.deepEqual(controls.shots, [])
  assert.deepEqual(controls.acts, ['surrender'])
  assert.deepEqual(controls.animations, ['walk'])
  assert.equal(controls.primary, 'straight')
})

test('different attacks replace the generic attack, and automatic weapons remain separately aimable', () => {
  const controls = attackControls({ states: ['idle', 'attack', 'dead'],
    shots: { straight: {}, drop: {}, behind: { automatic: true } } })
  assert.deepEqual(controls.states, ['idle', 'dead'])
  assert.deepEqual(controls.shots, ['straight', 'drop', 'behind'])
  const single = attackControls({ states: ['attack'], shots: { straight: {}, behind: { automatic: true } } })
  assert.deepEqual(single.shots, ['behind'])
})

test('a barrel that aims straight and up keeps its attack and its other shots, without the two aimed ones', () => {
  const controls = attackControls({ states: ['idle', 'attack', 'dead'], shots: { straight: {}, up: {}, behind: {} } })
  assert.equal(controls.barrel, true)
  assert.deepEqual(controls.states, ['idle', 'attack', 'dead'])
  assert.deepEqual(controls.shots, ['behind'])
})

test('an actor without an attack state retains its shot control', () => {
  assert.deepEqual(attackControls({ states: ['idle'], shots: { up: {} } }).shots, ['up'])
})

test('a plane shows the standard states, not those it passes through on its own', () => {
  const controls = attackControls({ states: ['idle', 'move', 'parked', 'land', 'attack', 'extend', 'flown', 'falling', 'dead'] })
  assert.deepEqual(controls.states, ['idle', 'move', 'parked', 'land', 'attack', 'dead'])
})
