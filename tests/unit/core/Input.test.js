import { test } from 'node:test'
import assert from 'node:assert/strict'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { fpsTouchButtons } from '/scenes/fpsTouchButtons.js'

const press = (element, type) => element.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true }))

/** A thumb that touches the left half of the game and pushes the ring `x` and `y` of its radius, then lets go on `up()`. */
function thumb(x, y) {
  const finger = (type, dx = 0, dy = 0) => document.body.dispatchEvent(new PointerEvent(type,
    { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: 100 + dx, clientY: 400 + dy }))
  finger('pointerdown')
  finger('pointermove', x * 60, y * 60)
  return { up: () => finger('pointerup', x * 60, y * 60) }
}

test('on a touch screen without a keyboard, a held touch control counts as a pressed key', t => {
  const input = new Input({ useKeyboard: false, screenControls: true })
  t.after(() => input.end())

  const held = thumb(0, .8)
  assert.equal(input.down, true)
  assert.equal(input.keyPressed, true)
  assert.equal(input.controlsPressed, true)

  held.up()
  assert.equal(input.keyPressed, false)
  assert.equal(input.controlsPressed, false)
})

test('inputs remove every document and window listener they add', t => {
  const active = new Set()
  for (const target of [document, window]) {
    const add = target.addEventListener.bind(target)
    const remove = target.removeEventListener.bind(target)
    t.mock.method(target, 'addEventListener', (type, listener, options) => {
      active.add(listener)
      add(type, listener, options)
    })
    t.mock.method(target, 'removeEventListener', (type, listener, options) => {
      active.delete(listener)
      remove(type, listener, options)
    })
  }

  new Input({ useKeyboard: true, useJoystick: false }).end()
  new Input({ ...inputLayouts.firstPerson, useJoystick: false }).end()
  assert.equal(active.size, 0)
})

test('the ring on the screen leans the way its key is held on the keyboard', t => {
  const input = new Input({ useKeyboard: true, screenControls: true })
  t.after(() => input.end())
  const knob = document.querySelector('.joystick-knob')
  const key = type => document.dispatchEvent(new KeyboardEvent(type, { code: 'ArrowUp', bubbles: true }))

  key('keydown')
  assert.match(knob.style.translate, /-50% \+ -90%/)
  key('keyup')
  assert.equal(knob.style.translate, '')
})

test('the ring appears under the thumb, holds the ways it is pushed past its middle, and runs at its edge', t => {
  const input = new Input({ useKeyboard: false, screenControls: true })
  t.after(() => input.end())
  const ring = document.querySelector('.joystick')

  const gentle = thumb(.2, -.5)
  assert.ok(ring.classList.contains('held'))
  assert.equal(ring.style.left, '100px')
  assert.equal(input.up, true)
  assert.equal(input.right, false, 'a slight push aside is not a way')
  assert.ok(input.stick.y < 0 && input.stick.y > -1, 'up, as far as it is pushed')
  assert.ok(!input.run)
  gentle.up()
  assert.ok(!ring.classList.contains('held'))
  assert.equal(input.stick, null)

  const hard = thumb(0, -3)
  assert.equal(input.stick.y, -1, 'no farther than the edge')
  assert.ok(input.run, 'pushed to the edge, it runs')
  hard.up()

  const right = new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 8, clientX: 900, clientY: 400 })
  document.body.dispatchEvent(right)
  assert.ok(!ring.classList.contains('held'), 'the right half is left to aiming')
})

test('switching between mouse and screen controls changes the live input without replacing it', t => {
  const input = new Input({ useKeyboard: true, screenControls: true, buttonDict: { attack: 'fire' }, mode: 'mouse' })
  const { screen } = input
  t.after(() => input.end())
  const key = type => document.dispatchEvent(new KeyboardEvent(type, { code: 'ArrowUp', bubbles: true }))

  key('keydown')
  assert.equal(input.up, true)
  key('keyup')

  input.setMode('screen')
  assert.equal(input.screen, screen)
  key('keydown')
  assert.equal(input.up, true, 'the keyboard works in screen mode too')
  key('keyup')
  thumb(0, -.8)
  assert.equal(input.up, true, 'the screen joystick works in screen mode')

  input.setMode('mouse')
  assert.equal(input.up, false, 'switching modes releases held screen controls')
  key('keydown')
  assert.equal(input.up, true, 'the keyboard works again in mouse mode')
})

test('without a touch screen a game shows no buttons or ring, though it names them', t => {
  const input = new Input({ useKeyboard: true, screenControls: false, buttonDict: { attack: 'fire' } })
  t.after(() => input.end())
  assert.equal(document.querySelectorAll('.joystick, .game-btn').length, 0)
  document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }))
  assert.equal(input.attack, true)
})

test('first-person screen arrows strafe while keyboard arrows still turn', t => {
  const input = new Input({ ...inputLayouts.firstPerson, screenControls: true, mode: 'screen' })
  t.after(() => input.end())

  let held = thumb(-.8, 0)
  assert.equal(input.left, false)
  assert.equal(input.turnLeft, false)
  assert.equal(input.strafeLeft, true)
  held.up()

  held = thumb(.8, 0)
  assert.equal(input.right, false)
  assert.equal(input.strafeRight, true)
  held.up()

  input.setMode('mouse')
  document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true }))
  assert.equal(input.turnLeft, true)
  assert.equal(input.strafeLeft, false)
  document.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft', bubbles: true }))
})

test('A and D turn a body seen from behind instead of stepping it aside', t => {
  const input = new Input({ useKeyboard: true, sidesTurn: true })
  t.after(() => input.end())

  for (const [code, turn, strafe] of [['KeyA', 'turnLeft', 'strafeLeft'], ['KeyD', 'turnRight', 'strafeRight']]) {
    document.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }))
    assert.equal(input[turn], true)
    assert.equal(input[strafe], false)
    document.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }))
  }
})

test('a first-person screen tap queues one shot and is ignored in mouse mode', t => {
  const input = new Input({ ...inputLayouts.firstPerson, useJoystick: false, mode: 'screen' })
  t.after(() => input.end())
  input.queueTapAttack()
  assert.equal(input.consumeTapAttack(), true)
  assert.equal(input.consumeTapAttack(), false)

  input.queueTapAttack()
  document.dispatchEvent(new Event('game-input-reset'))
  assert.equal(input.consumeTapAttack(), false)

  input.setMode('mouse')
  input.queueTapAttack()
  assert.equal(input.consumeTapAttack(), false)
})

test('the first-person screen Run button toggles running on each tap', t => {
  const input = new Input({
    ...inputLayouts.firstPerson, useKeyboard: false, useJoystick: false, screenControls: true, mode: 'screen', buttonDict: fpsTouchButtons,
  })
  t.after(() => input.end())
  const run = [...input.screen.presses].find(([, { key }]) => key === 'run')[0]

  press(run, 'pointerdown')
  assert.equal(input.run, true)
  press(run, 'pointerup')
  assert.equal(input.run, true)
  assert.ok(run.classList.contains('held'))

  press(run, 'pointerdown')
  assert.equal(input.run, false)
  press(run, 'pointerup')
  assert.equal(input.run, false)
  assert.ok(!run.classList.contains('held'))
})

test('screen buttons expose movement, running, crouching and combat without forcing a joystick', t => {
  const input = new Input({
    useKeyboard: true, useJoystick: false, screenControls: true, mode: 'screen',
    buttonDict: {
      ...fpsTouchButtons, crouch: 'sneak',
    },
  })
  t.after(() => input.end())
  assert.equal(document.querySelector('.joystick'), null)

  const button = name => [...input.screen.presses]
    .find(([, { key }]) => key === name)?.[0]
  for (const action of ['jump', 'run']) {
    const element = button(action)
    assert.ok(element, `${action} has a screen button`)
    press(element, 'pointerdown')
    assert.equal(input[action], true, `${action} is held`)
    assert.equal(input.keyPressed, true)
    press(element, 'pointerup')
    assert.equal(input[action], false, `${action} releases`)
  }
  const crouch = button('crouch')
  press(crouch, 'pointerdown')
  press(crouch, 'pointerup')
  assert.equal(input.crouch, true, 'a tap crouches, as a thumb that drives cannot hold it')
  press(crouch, 'pointerdown')
  press(crouch, 'pointerup')
  assert.equal(input.crouch, false, 'and another stands up')
  assert.equal(button('attack'), undefined)
  assert.equal(button('strafeLeft'), undefined)
  assert.equal(button('strafeRight'), undefined)

  const regularInput = new Input({ useKeyboard: false, useJoystick: false, screenControls: true, mode: 'screen', buttonDict: { run: 'run' } })
  t.after(() => regularInput.end())
  const regularRun = [...regularInput.screen.presses].find(([, { key }]) => key === 'run')[0]
  press(regularRun, 'pointerdown')
  assert.equal(regularInput.run, true)
  press(regularRun, 'pointerup')
  assert.equal(regularInput.run, false, 'other games keep the held-button behavior')
})

test('switching to screen controls preserves a scene that disables its joystick', t => {
  const input = new Input({
    useKeyboard: true, useJoystick: false, mode: 'mouse', buttonDict: { attack: 'fire' },
  })
  t.after(() => input.end())

  input.setMode('screen')
  assert.equal(document.querySelector('.joystick'), null)
  assert.ok(document.querySelector('.game-btn'), 'the scene-specific fire button remains available')
})

test('on a touch screen, a game that reads an action with no button for it there is reported once, as the bombs of Kozara were', t => {
  const errors = t.mock.method(console, 'error', () => {})
  const onTouch = options => {
    const input = new Input({ ...options, screenControls: true })
    t.after(() => input.end())
    input.onTouchScreen = true
    return input
  }
  const plain = onTouch({ useKeyboard: true })
  void plain.attack2
  void plain.attack2
  assert.equal(errors.mock.callCount(), 1)
  assert.match(errors.mock.calls[0].arguments[0], /attack2/)

  const plane = onTouch(inputLayouts.freePlane)
  void plane.attack
  void plane.attack2
  const fps = onTouch(inputLayouts.firstPerson)
  void fps.attack
  assert.equal(errors.mock.callCount(), 1, 'its buttons, a tap or the left fire button do it')
})
