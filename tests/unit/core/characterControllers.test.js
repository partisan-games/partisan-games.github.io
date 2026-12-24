import { test } from 'node:test'
import assert from 'node:assert/strict'
import Character from '/core/gameplay/bodies/characters/Character.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import WalkKeys from '/core/gameplay/controllers/WalkKeys.js'
import CharacterAI from '/core/gameplay/controllers/CharacterAI.js'
import NearestTarget from '/core/gameplay/controllers/NearestTarget.js'

/** Plays `seconds` at 30 frames a second, the controllers deciding before the bodies move, as in a scene. */
const play = (seconds, controllers, bodies) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) {
    controllers.forEach(controller => controller.update(1 / 30))
    bodies.forEach(body => body.update(1 / 30))
  }
}

test('walking keys walk a shooter whose gun fires on its own trigger, so the attack key does not swing', () => {
  const input = { forward: true, attack: true }
  const body = new Character({ actions: { attack: .1 } })
  play(.5, [new WalkKeys(body, input)], [body])
  assert.ok(body.x > .5)
  assert.equal(body.swing, null)
})

test('a character made crouched is down at once, its feet on the ground', () => {
  const body = new Character({ crouch: true, crouched: true })
  assert.equal(body.crouched, true)
  assert.ok(body.heightSettled, 'no posture change left to play')
  assert.ok(body.size.height < body.standingHeight)
  assert.ok(Math.abs(body.feet) < 1e-9)
})

test('a character crouches while crouch is held and gets up when it is let go', () => {
  const input = { crouch: true }
  const body = new Character({ crouch: true })
  const walk = new WalkKeys(body, input)
  walk.update(1 / 30)
  assert.equal(body.crouched, true)
  input.up = true
  play(.5, [walk], [body])
  assert.equal(body.crouched, true, 'it walks crouched while the key is held')
  input.crouch = false
  walk.update(1 / 30)
  assert.equal(body.crouched, false)
})

test('free walk keys leave a walk another set, as a catalogue button, and stop it once they walked', () => {
  const input = {}
  const body = new Character()
  const walk = new WalkKeys(body, input)
  body.setState('move')
  play(.2, [walk], [body])
  assert.equal(body.state, 'move', 'the keys untouched, it keeps walking')
  input.forward = true
  play(.2, [walk], [body])
  input.forward = false
  play(.2, [walk], [body])
  assert.equal(body.state, 'idle', 'let go, the keys stop it')
})

test('a free crouch key leaves a crouch another set', () => {
  const body = new Character({ crouch: true, crouched: true })
  const walk = new WalkKeys(body, {})
  walk.update(1 / 30)
  assert.equal(body.crouched, true)
})

test('keys walk, run, turn and side-step a character, jump it and swing the attack held', () => {
  const input = {}
  const body = new Character({ actions: { attack: .5, attack2: .5, jump: .4 } })
  const keys = new CharacterKeys(body, input)
  input.forward = true
  play(.5, [keys], [body])
  assert.equal(body.state, 'move')
  assert.ok(body.x > .5)
  Object.assign(input, { forward: false, strafeRight: true })
  play(.5, [keys], [body])
  assert.ok(body.z > .5, 'its right is +z')
  Object.assign(input, { strafeRight: false, turnLeft: true, run: true })
  play(1, [keys], [body])
  assert.ok(body.yaw > .5)
  Object.assign(input, { turnLeft: false, run: false, attack2: true })
  keys.update(1 / 30)
  assert.equal(body.swing.kind, 'attack2')
  input.attack2 = false
  play(1, [keys], [body])
  assert.equal(body.state, 'idle')
  input.jump = true
  keys.update(1 / 30)
  assert.ok(body.leap > 0)
})

test('a queued touch tap starts one character attack', () => {
  const body = new Character({ actions: { attack: .1 } })
  const attacks = []
  body.attack = kind => attacks.push(kind)
  let pending = true
  const input = { consumeTapAttack: () => {
    const queued = pending
    pending = false
    return queued
  } }
  const keys = new CharacterKeys(body, input)

  keys.update(1 / 30)
  keys.update(1 / 30)

  assert.deepEqual(attacks, ['attack'])
})

test('keys read no action the character cannot do, so a touch screen lacks no button for it', () => {
  const read = []
  const input = new Proxy({}, { get: (_, name) => (read.push(name), undefined) })
  const body = new Character({ actions: { attack: .1 } })
  new CharacterKeys(body, input).update(1 / 30)
  for (const name of ['attack2', 'special', 'crouch']) assert.ok(!read.includes(name), name)
})

test('a character asked to fire crouched stays down while it fires and after', () => {
  const input = {}
  const body = new Character({ crouch: true, crouched: true, actions: { attack: .5, crouchAttack: .5 } })
  const keys = new CharacterKeys(body, input)
  body.act('crouchAttack')
  play(1, [keys], [body])
  assert.equal(body.crouched, true)
})

test('a wandering character chases a target it sees, swings at it in reach and leaves the dead alone', () => {
  const target = new Character({ x: 6, health: 50 })
  const body = new Character({ reach: 1.5, actions: { attack: .5 }, targets: [target], random: () => 0 })
  const ai = new CharacterAI(body, { target, way: 'wander', random: () => .5 })
  body.face(target)
  play(.1, [ai], [body, target])
  assert.equal(ai.doing, 'pursue')
  assert.ok(body.running)
  play(4, [ai], [body, target])
  assert.ok(target.dead, 'two blows of 35 kill 50')
  assert.equal(ai.target, null)
  assert.equal(ai.doing, 'wander')
})

test('it does not chase a target it cannot see, and a patrol turns back after its distance', () => {
  const target = new Character({ x: 3 })
  const body = new Character()
  const ai = new CharacterAI(body, { target, way: 'patrol', patrolDistance: 2, sees: () => false, random: () => .5 })
  body.face({ x: 0, z: -1 })
  const start = body.yaw
  // a walk of 1 s, then a half turn at its walking turn, π/8 radians a second for each metre a second of its walk
  play(5.3, [ai], [body])
  assert.equal(ai.doing, 'patrol')
  const turned = Math.abs(Math.atan2(Math.sin(body.yaw - start), Math.cos(body.yaw - start)))
  assert.ok(Math.abs(turned - Math.PI) < .01, `it turned back: ${turned}`)
})

test('a follower walks after its target and stops close to it; a fleer runs away', () => {
  const target = new Character({ x: 10 })
  const follower = new Character()
  const follow = new CharacterAI(follower, { target, way: 'follow', followDistance: 2, random: () => .5 })
  play(.1, [follow], [follower])
  assert.equal(follow.doing, 'follow')
  play(8, [follow], [follower])
  assert.equal(follow.doing, 'idle')
  assert.ok(Math.abs(target.x - follower.x - 2) < .5, `stopped near: ${follower.x}`)

  const fleer = new Character({ x: 5 })
  const flee = new CharacterAI(fleer, { target: new Character(), way: 'flee', random: () => .5 })
  play(1, [flee], [fleer])
  assert.equal(flee.doing, 'flee')
  assert.ok(fleer.x > 7, 'it runs away from its target')
})

test('a fighter turns to the nearest living candidate, and to the next when its target falls', () => {
  const body = new Character()
  const ai = new CharacterAI(body, { random: () => .5 })
  const tank = { x: 20, z: 0, alive: true }, comrade = new Character({ x: 5 })
  const pick = new NearestTarget(ai, { candidates: [tank, comrade] })
  pick.update(1 / 30)
  assert.equal(ai.target, comrade)
  comrade.takeHit(1000)
  pick.update(1 / 30)
  assert.equal(ai.target, tank, 'a fallen target is replaced at once')
})

test('a short press of a turn key moves the aim finely, and holding it turns faster', () => {
  const input = { turnLeft: true }
  const body = new Character()
  const keys = new WalkKeys(body, input)
  const turnOver = () => {
    const before = body.yaw
    keys.update(1 / 30)
    return body.yaw - before
  }
  const first = turnOver()
  for (let i = 0; i < 20; i++) keys.update(1 / 30)
  const later = turnOver()
  assert.ok(first > 0)
  assert.ok(later > first * 4, `${later} after holding, ${first} at first`)
  input.turnLeft = false
  keys.update(1 / 30)
  input.turnLeft = true
  assert.ok(Math.abs(turnOver() - first) < 1e-9, 'let go, it starts finely again')
})

test('the look keys raise and lower a character\'s aim within its range', () => {
  const input = { lookUp: true }
  const body = new Character()
  const keys = new WalkKeys(body, input)
  for (let i = 0; i < 60; i++) keys.update(1 / 30)
  assert.equal(body.pitch, body.pitchRange.max)
  Object.assign(input, { lookUp: false, lookDown: true })
  for (let i = 0; i < 60; i++) keys.update(1 / 30)
  assert.equal(body.pitch, body.pitchRange.min)
})

test('a thumb on the ring walks a character as far as it pushes, and steps it aside where the screen strafes', () => {
  const input = { stick: { x: .5, y: -.5 }, screenArrowsStrafe: true }
  const body = new Character()
  const keys = new WalkKeys(body, input)
  keys.update(1 / 30)
  assert.deepEqual([body.steering.ahead, body.steering.side], [.5, .5])
  input.screenArrowsStrafe = false
  keys.update(1 / 30)
  assert.equal(body.steering.side, 0, 'where the screen turns, the ring does not step aside')
})
