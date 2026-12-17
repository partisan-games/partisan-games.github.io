import { test } from 'node:test'
import assert from 'node:assert/strict'
import Tank, { tank, shotForce } from '/core/gameplay/bodies/vehicles/Tank.js'
import TankKeys from '/core/gameplay/controllers/TankKeys.js'
import GameClock from '/core/runtime/GameClock.js'
import { leftPlayerKeys } from '/core/io/keys.js'

/** A keyboard whose held keys the test chooses. */
const fakeKeyboard = () => {
  const held = new Set()
  return { held, isDown: key => held.has(key) }
}

/** A left tank that the left player's keys drive, on a fake keyboard. */
function driven(clock = new GameClock()) {
  const keyboard = fakeKeyboard()
  const tank = new Tank({ x: 10, clock })
  const keys = new TankKeys(tank, { keyboard, keys: leftPlayerKeys })
  /** Holds `key` for one input, then lets it go. */
  const tap = key => {
    keyboard.held.add(key)
    keys.handleInput(1 / 30)
    keyboard.held.delete(key)
    keys.handleInput(1 / 30)
  }
  return { tank, keys, keyboard, tap }
}

test('the tank fires on the release of the fire key, from its muzzle, and recoils', () => {
  const { tank, keys, keyboard } = driven()
  keyboard.held.add(leftPlayerKeys.shoot)
  keys.handleInput(1 / 30)
  assert.equal(tank.shotsFired, 0, 'not while it is held')
  keyboard.held.delete(leftPlayerKeys.shoot)
  keys.handleInput(1 / 30)
  assert.equal(tank.shotsFired, 1)
  assert.ok(tank.vx < 0)
})

test('during the reload a release fires nothing, and the reload waits on game time', () => {
  const clock = new GameClock()
  const { tank, tap } = driven(clock)
  tap(leftPlayerKeys.shoot)
  tap(leftPlayerKeys.shoot)
  assert.equal(tank.shotsFired, 1)
  clock.advance(1)
  tap(leftPlayerKeys.shoot)
  assert.equal(tank.shotsFired, 2)
})

test('left and right drive the tank, up and down raise and lower the barrel', () => {
  const { tank, tap } = driven()
  tap(leftPlayerKeys.right)
  assert.ok(tank.vx > 0)
  tank.vx = 0
  tap(leftPlayerKeys.left)
  assert.ok(tank.vx < 0)
  const start = tank.elevation
  tap(leftPlayerKeys.up)
  assert.ok(tank.elevation > start)
  tap(leftPlayerKeys.down)
  tap(leftPlayerKeys.down)
  assert.ok(tank.elevation < start)
})

test('on a touch screen the joystick drives the tank and raises its barrel, and letting go of the button fires', () => {
  const tank = new Tank({ x: 10, clock: new GameClock() })
  const screen = { right: true, up: true, attack: true }
  const keys = new TankKeys(tank, { keyboard: fakeKeyboard(), keys: leftPlayerKeys, screen })
  const { x, elevation } = tank
  keys.handleInput(1 / 30)
  tank.update(1 / 30)
  assert.ok(tank.x > x || tank.vx > 0, 'it drives right')
  assert.ok(tank.elevation !== elevation, 'its barrel moves')
  const shots = tank.shotsFired
  Object.assign(screen, { right: false, up: false, attack: false })
  keys.handleInput(1 / 30)
  assert.equal(tank.shotsFired, shots + 1)
})

test('a tap fires a little slower than the shell speed; holding fire charges a faster shot, up to a full charge', () => {
  /** The speed of the shell fired after holding fire `seconds`, from a standing tank, and the charge before and after. */
  const fired = seconds => {
    const { tank: body, keys, keyboard } = driven()
    keyboard.held.add(leftPlayerKeys.shoot)
    for (let i = 0; i < seconds * 30; i++) keys.handleInput(1 / 30)
    const charge = body.forceShare
    keyboard.held.delete(leftPlayerKeys.shoot)
    keys.handleInput(1 / 30)
    const [shell] = body.shells.projectiles
    return { speed: Math.hypot(shell.vx, shell.vy), charge, after: body.force }
  }
  const tap = fired(1 / 30), held = fired(.5), full = fired(3)
  assert.ok(tap.speed < tank.shellSpeed && tap.speed > tank.shellSpeed * .8, 'a tap a little slower than before')
  assert.ok(tap.speed < held.speed && held.speed < full.speed, 'the longer held, the faster')
  assert.equal(full.charge, 1, 'up to a full charge')
  assert.ok(Math.abs(full.speed - tank.shellSpeed * tank.force.most) < 1e-9)
  assert.equal(full.after, shotForce.min, 'the next shot starts uncharged')
  assert.ok(new Tank({ clock: new GameClock() }).forceShare > .6, 'at rest the bar shows the share of a tap, as on the Ustanak guns')
})
