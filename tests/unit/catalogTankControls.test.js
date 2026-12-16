import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import Character from '/core/gameplay/bodies/characters/Character.js'
import { tankKeys } from '/catalog/tankPlayerControls.js'

function keyboardInput() {
  const pressed = new Set()
  return { pressed, input: { keyboard: { isDown: ({ codes }) => codes.some(code => pressed.has(code)) }, screen: {} } }
}

test('catalogue tank keys retain MOVE preview, override it in reverse, and stop manual movement on release', () => {
  const body = new Character(), { input, pressed } = keyboardInput(), keys = tankKeys(body, input)
  body.setState('move')
  keys.update(.1)
  assert.equal(body.steering.ahead, 1)
  pressed.add('KeyS')
  keys.update(.1)
  assert.equal(body.steering.ahead, -1)
  pressed.delete('KeyS')
  keys.update(.1)
  assert.equal(body.steering.ahead, 0)
  assert.equal(body.state, 'idle')
  keys.update(.1)
  assert.equal(body.steering.ahead, 0)
  pressed.add('KeyA')
  keys.update(.1)
  assert.equal(body.steering.turn, 1)
  assert.equal(body.steering.side, 0)
})

test('tank controls fire and traverse the turret, stop on destruction and end their input when the look changes', () => {
  const body = new Character({ wreckState: true }), turret = new Group()
  let ended = 0
  const input = { attack: true, strafeLeft: true, screen: {}, end: () => ended++ }
  const keys = tankKeys(body, input, [[turret]])
  keys.update(.1)
  assert.equal(body.state, 'attack')
  assert.ok(turret.rotation.y > 0)
  input.strafeLeft = false
  input.screen.right = true
  const before = turret.rotation.y
  keys.update(.1)
  assert.ok(turret.rotation.y < before, 'screen right-traverse button turns the turret back')
  body.setState('wreck')
  const stopped = turret.rotation.y
  keys.update(.2)
  assert.equal(turret.rotation.y, stopped)
  assert.equal(body.state, 'wreck')
  keys.end()
  assert.equal(ended, 1)
})

test('keyboard and screen arrows aim without moving the hull; WASD drives without raising the barrel', () => {
  const body = new Character(), turret = new Group(), gun = new Group(), { input, pressed } = keyboardInput()
  gun.userData.elevation = [-16, 20]
  turret.add(gun)
  const keys = tankKeys(body, input, [[turret, gun]])
  pressed.add('ArrowLeft')
  pressed.add('ArrowUp')
  input.up = input.left = true // Input's merged getters are deliberately not used for driving.
  keys.update(.1)
  assert.equal(body.steering.ahead, 0)
  assert.equal(body.steering.turn, 0)
  assert.ok(turret.rotation.y > 0)
  assert.ok(gun.rotation.x > 0)
  const elevation = gun.rotation.x, traverse = turret.rotation.y
  pressed.clear()
  pressed.add('KeyW')
  keys.update(.1)
  assert.equal(body.steering.ahead, 1)
  assert.equal(gun.rotation.x, elevation)
  assert.equal(turret.rotation.y, traverse)
  pressed.clear()
  input.screen.right = input.screen.down = true
  keys.update(.1)
  assert.equal(body.steering.ahead, 0)
  assert.equal(body.steering.turn, 0)
  assert.ok(turret.rotation.y < traverse)
  assert.ok(gun.rotation.x < elevation)
})
