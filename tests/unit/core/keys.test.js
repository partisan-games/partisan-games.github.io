import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let Keyboard, controls, Controls

before(async() => {
  createPageElements()
  Keyboard = (await import('/core/io/Keyboard.js')).default
  controls = await import('/ui/Controls.js')
  Controls = controls.default
})

const codes = [
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyC', 'KeyV',
  'PageUp', 'PageDown', 'ShiftLeft', 'ShiftRight', 'CapsLock', 'Space', 'Enter', 'Escape', 'KeyX', 'ControlLeft',
]

// which keys turn each action on: a body that does not aim moves on either the arrows or WASD, one that aims moves on
// WASD and aims on the arrows, and the left thumb fires (owner)
const recorded = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  forward: ['KeyW'],
  back: ['KeyS'],
  strafeLeft: ['KeyA'],
  strafeRight: ['KeyD'],
  turnLeft: ['ArrowLeft'],
  turnRight: ['ArrowRight'],
  lookUp: ['ArrowUp'],
  lookDown: ['ArrowDown'],
  run: [],
  jump: ['KeyE'],
  brake: ['Space'],
  attack: ['Space'],
  attack2: ['Enter'],
  special: ['Enter'],
}

function press(type, code, capsLock = false) {
  const event = new KeyboardEvent(type, { code })
  event.getModifierState = key => key === 'CapsLock' && capsLock // happy-dom does not track lock keys
  document.dispatchEvent(event)
}

/** Presses every key alone and lists the keys that turn the action on. */
function keysFor(keyboard, action) {
  return codes.filter(code => {
    press('keydown', code)
    const on = Boolean(keyboard[action])
    press('keyup', code)
    return on
  }).sort()
}

for (const [action, expected] of Object.entries(recorded))
  test(`the ${action} action listens to the same keys`, t => {
    const keyboard = new Keyboard()
    t.after(() => keyboard.end())
    assert.deepEqual(keysFor(keyboard, action), [...expected].sort())
  })

test('the attack key can be set per game, the pointer included', t => {
  const keyboard = new Keyboard({ attackKey: 'pointer' })
  t.after(() => keyboard.end())
  assert.deepEqual(keysFor(keyboard, 'attack'), [])
  document.dispatchEvent(new PointerEvent('pointerdown', { button: 0 }))
  assert.equal(keyboard.attack, true)
  document.dispatchEvent(new PointerEvent('pointerup', { button: 0 }))
})

test('a first-person game fires on Space and on the mouse button alike', t => {
  const keyboard = new Keyboard({ attackKey: ['Space', 'pointer'] })
  t.after(() => keyboard.end())
  assert.deepEqual(keysFor(keyboard, 'attack'), ['Space'])
  document.dispatchEvent(new PointerEvent('pointerdown', { button: 0 }))
  assert.equal(keyboard.attack, true)
  document.dispatchEvent(new PointerEvent('pointerup', { button: 0 }))
  assert.equal(Boolean(keyboard.attack), false)
})

test('CapsLock turns running on and off by its lock state, not while it is held', t => {
  const keyboard = new Keyboard()
  t.after(() => keyboard.end())

  press('keydown', 'CapsLock')
  assert.equal(Boolean(keyboard.run), false)
  press('keyup', 'CapsLock', true)
  assert.equal(Boolean(keyboard.run), true)
  press('keydown', 'CapsLock')
  press('keyup', 'CapsLock', false)
  assert.equal(Boolean(keyboard.run), false)
})

/** The text of a controls list as the player opens it. */
function controlsText(controlKeys) {
  const list = new Controls({ controlKeys })
  const text = list.div.querySelector('div').innerHTML
  list.end()
  return text
}

test('the controls lists keep secret aliases hidden', () => {
  for (const preset of [controls.avatarControls, controls.fpsControls, controls.thirdPersonControls])
    assert.doesNotMatch(controlsText(preset), /PgUp|PgDn|PageUp|PageDown/)
})

test('left Shift crouches, and only it', async t => {
  const { keys } = await import('/core/io/keys.js')
  const keyboard = new Keyboard()
  t.after(() => keyboard.end())
  assert.deepEqual(codes.filter(code => {
    press('keydown', code)
    const on = keyboard.isDown(keys.crouch)
    press('keyup', code)
    return on
  }), ['ShiftLeft'])
})

/** Holds each key alone for one frame, then releases it, and lists what the vehicle did for it. */
function actionsOf(vehicle, methods, reset = () => {}) {
  const result = {}
  let current
  for (const name of methods) vehicle[name] = () => result[current].push(name)
  for (const code of codes) {
    current = code
    result[code] = []
    press('keydown', code)
    vehicle.handleInput(1 / 60)
    press('keyup', code)
    vehicle.handleInput(1 / 60)
    reset()
    if (!result[code].length) delete result[code]
  }
  return result
}

/** A tank body that only records the commands its keys give. */
async function tankOn(t, playerKeys) {
  const { default: TankKeys } = await import('/core/gameplay/controllers/TankKeys.js')
  const { default: Tank } = await import('/core/gameplay/bodies/vehicles/Tank.js')
  const keyboard = new Keyboard()
  t.after(() => keyboard.end())
  const body = new Tank({ x: 10 })
  const controller = new TankKeys(body, { keyboard, keys: playerKeys })
  return Object.assign(body, { handleInput: dt => controller.handleInput(dt) })
}

/** What each key does to a tank: holding fire charges the shot, and letting it go fires it, which uncharges it. */
const tankActions = async(t, playerKeys) => {
  const { shotForce } = await import('/core/gameplay/bodies/vehicles/Tank.js')
  const tank = await tankOn(t, playerKeys)
  return actionsOf(tank, ['drive', 'raiseBarrel', 'lowerBarrel', 'launch'], () => {
    tank.force = shotForce.min
  })
}

test('the left tank drives, aims and fires with A, D, W, S and Space', async t => {
  const { leftPlayerKeys } = await import('/core/io/keys.js')
  assert.deepEqual(await tankActions(t, leftPlayerKeys), {
    KeyA: ['drive'], KeyD: ['drive'], KeyW: ['raiseBarrel'], KeyS: ['lowerBarrel'], Space: ['launch'],
  })
})

test('the right tank drives, aims and fires with the arrows and Enter', async t => {
  const { rightPlayerKeys } = await import('/core/io/keys.js')
  assert.deepEqual(await tankActions(t, rightPlayerKeys), {
    ArrowLeft: ['drive'], ArrowRight: ['drive'], ArrowUp: ['raiseBarrel'], ArrowDown: ['lowerBarrel'], Enter: ['launch'],
  })
})

test('the ustanak gun aims with W and S and fires when Space is released', async t => {
  const { default: FieldGun, fieldGun } = await import('/core/gameplay/bodies/artillery/FieldGun.js')
  const { default: CannonKeys } = await import('/core/gameplay/controllers/CannonKeys.js')
  const keyboard = new Keyboard()
  t.after(() => keyboard.end())
  const { leftPlayerKeys } = await import('/core/io/keys.js')
  const cannon = new FieldGun({ x: 23 })
  const player = new CannonKeys(cannon, { keyboard, keys: leftPlayerKeys })
  // the scene gives the keys to the gun's player, which the test drives as the gun's input
  cannon.handleInput = dt => player.handleInput(dt)
  const elevations = {}
  for (const code of ['KeyW', 'KeyS']) {
    cannon.elevation = .3
    press('keydown', code)
    cannon.handleInput(1)
    press('keyup', code)
    elevations[code] = cannon.elevation
  }
  assert.deepEqual(elevations, { KeyW: fieldGun.highest, KeyS: fieldGun.lowest })
  assert.deepEqual(actionsOf(cannon, ['launch'], () => {
    cannon.force = fieldGun.minForce // what firing does
  }), { Space: ['launch'] })
})

test('on a touch screen the joystick aims the mortar and the button charges it and, let go, fires', async() => {
  const { default: CannonKeys } = await import('/core/gameplay/controllers/CannonKeys.js')
  const { leftPlayerKeys } = await import('/core/io/keys.js')
  const calls = []
  const gun = { charged: false, charge: () => {
    gun.charged = true
    calls.push('charge')
  }, launch: () => calls.push('launch'), turnBarrel: way => calls.push(way > 0 ? 'up' : 'down') }
  const screen = { up: true, attack: true }
  const player = new CannonKeys(gun, { keyboard: { isDown: () => false }, keys: leftPlayerKeys, screen })
  player.handleInput(.1)
  Object.assign(screen, { up: false, down: true, attack: false })
  player.handleInput(.1)
  assert.deepEqual(calls, ['charge', 'up', 'launch', 'down'])
})

test('the Enter by the numpad does what the Enter does', t => {
  const keyboard = new Keyboard({ attackKey: 'Enter' })
  t.after(() => keyboard.end())
  press('keydown', 'NumpadEnter')
  assert.ok(keyboard.attack, 'it attacks')
  assert.ok(keyboard.attack2, 'it fires the second weapon')
  press('keyup', 'NumpadEnter')
  assert.equal(keyboard.attack, false)
})
