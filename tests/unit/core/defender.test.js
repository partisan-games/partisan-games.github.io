import { test } from 'node:test'
import assert from 'node:assert/strict'
import Defender from '/core/gameplay/controllers/Defender.js'
import Body from '/core/gameplay/bodies/Body.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import Parachutist from '/core/gameplay/bodies/characters/Parachutist.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { firearmOf } from '/core/gameplay/Firearm.js'

const dt = 1 / 30
const play = (body, controller, seconds) => {
  for (let t = 0; t < seconds; t += dt) {
    controller.update(dt)
    body.update(dt)
  }
}

test('a defender shoots down a paratrooper in the air, but not a soldier ducked behind cover', () => {
  const hidden = new FrontSoldier({ x: 30, z: 5, y: .9 })
  Object.assign(hidden, { inCover: true, goal: { x: 30, z: 5, cover: 1.2 } })
  const falling = new Parachutist({ x: 40, y: 30, z: -10 })
  falling.update = () => {}
  const body = new Character({ walks: false, reach: 300, damage: [200, 200], actions: { attack: .1 }, crouch: true,
    pitchRange: { min: -Math.PI / 2, max: Math.PI / 2 }, targets: [hidden, falling] })
  const gun = { ...firearmOf('mauserM24'), reach: 300 }
  const defender = new Defender(body, { enemies: [hidden, falling], gun, sees: () => true, random: () => .5 })
  play(body, defender, 6)
  assert.equal(falling.dead, true)
  assert.equal(hidden.alive, true)
})

test('a comrade pops up for the last shot, then reloads below the wall before standing again', () => {
  const enemy = new Body({ x: 20, y: 1.4, size: { length: 1, height: 1.6, width: 1 }, health: 1000 })
  const body = new Character({ strikeHeight: .82, targets: [enemy], reach: 60, actions: { attack: .1 }, crouch: { height: .57, speed: .55, pace: 4.4 } })
  const gun = { ...firearmOf('mauserM24'), magazine: 1 }
  const defender = new Defender(body, { enemies: [enemy], gun, sees: () => true, random: () => .5 })
  const step = () => {
    defender.update(.025)
    body.update(.025)
  }
  assert.equal(body.crouched, true)
  for (let i = 0; i < 80; i++) step()
  assert.equal(body.shotsFired, 1)
  assert.ok(defender.reload > 0 && body.size.height < 1.05)
  for (let i = 0; i < 45; i++) step()
  assert.equal(body.shotsFired, 1)
  assert.equal(body.crouched, true)
  for (let i = 0; i < 100; i++) step()
  assert.equal(body.shotsFired, 2)
})

test('behind a low cover a defender fires crouched, never rising', () => {
  const enemy = new Body({ x: 20, y: .9, size: { length: 1, height: 1.6, width: 1 }, health: 1000 })
  const body = new Character({ targets: [enemy], reach: 60, actions: { attack: .1 }, crouch: true })
  const defender = new Defender(body, { enemies: [enemy], gun: firearmOf('mauserM24'), sees: () => true, rises: false,
    random: () => .5 })
  let rose = false
  for (let t = 0; t < 5; t += dt) {
    defender.update(dt)
    body.update(dt)
    rose ||= !body.crouched
  }
  assert.ok(body.shotsFired > 0 && !rose)
})

test('a soldier swings round to a target behind him at his own pace and may fire only once he faces it', async() => {
  const { swingTo, soldierTurn } = await import('/core/gameplay/Firearm.js')
  const body = { yaw: 0 }, from = { x: 0, z: 0 }, behind = { x: -10, z: 0 }
  assert.equal(swingTo(body, from, behind, .5), false, 'half round takes him a second')
  assert.ok(Math.abs(body.yaw - soldierTurn * .5) < 1e-9 || Math.abs(body.yaw + soldierTurn * .5) < 1e-9)
  assert.equal(swingTo(body, from, behind, .5), true, 'then he faces it')
})
