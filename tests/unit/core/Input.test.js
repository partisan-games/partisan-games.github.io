import { test } from 'node:test'
import assert from 'node:assert/strict'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { fpsTouchButtons } from '/scenes/fpsTouchButtons.js'

const press = (element, type) => element.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true }))

test('on a touch screen without a keyboard, a held touch control counts as a pressed key', t => {
  const input = new Input({ useKeyboard: false, useJoystick: true })
  t.after(() => input.end())
  const down = document.querySelectorAll('.joystick-btn')[1]

  press(down, 'pointerdown')
  assert.equal(input.down, true)
  assert.equal(input.keyPressed, true)
  assert.equal(input.controlsPressed, true)

  press(down, 'pointerup')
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

test('an arrow on the screen looks pressed while its key is held on the keyboard', t => {
  const input = new Input({ useKeyboard: true, useJoystick: true })
  t.after(() => input.end())
  const up = document.querySelectorAll('.joystick-btn')[0]
  const key = type => document.dispatchEvent(new KeyboardEvent(type, { code: 'ArrowUp', bubbles: true }))

  key('keydown')
  assert.ok(up.classList.contains('held'))
  key('keyup')
  assert.ok(!up.classList.contains('held'))
})

test('switching between mouse and screen controls changes the live input without replacing it', t => {
  const input = new Input({ useKeyboard: true, useJoystick: true, buttonDict: { attack: 'fire' }, mode: 'mouse' })
  const { screen } = input
  t.after(() => input.end())
  const key = type => document.dispatchEvent(new KeyboardEvent(type, { code: 'ArrowUp', bubbles: true }))

  key('keydown')
  assert.equal(input.up, true)
  key('keyup')

  input.setMode('screen')
  assert.equal(input.screen, screen)
  key('keydown')
  assert.equal(input.up, false, 'the keyboard is inactive in screen mode')
  const up = document.querySelector('.joystick-btn')
  press(up, 'pointerdown')
  assert.equal(input.up, true, 'the screen joystick works in screen mode')
  press(up, 'pointerup')

  input.setMode('mouse')
  assert.equal(input.up, false, 'switching modes releases held screen controls')
  key('keydown')
  assert.equal(input.up, true, 'the keyboard works again in mouse mode')
})

test('first-person screen arrows strafe while keyboard arrows still turn', t => {
  const input = new Input({ ...inputLayouts.firstPerson, useJoystick: true, mode: 'screen' })
  t.after(() => input.end())
  const [, , left, right] = document.querySelectorAll('.joystick-btn')

  press(left, 'pointerdown')
  assert.equal(input.left, false)
  assert.equal(input.strafeLeft, true)
  press(left, 'pointerup')

  press(right, 'pointerdown')
  assert.equal(input.right, false)
  assert.equal(input.strafeRight, true)
  press(right, 'pointerup')

  input.setMode('mouse')
  document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true }))
  assert.equal(input.left, true)
  assert.equal(input.strafeLeft, false)
  document.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft', bubbles: true }))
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
    ...inputLayouts.firstPerson, useKeyboard: false, useJoystick: false, mode: 'screen', buttonDict: fpsTouchButtons,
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
    useKeyboard: true, useJoystick: false, mode: 'screen',
    buttonDict: {
      ...fpsTouchButtons, crouch: 'sneak',
    },
  })
  t.after(() => input.end())
  assert.equal(document.querySelector('.joystick'), null)

  const button = name => [...input.screen.presses]
    .find(([, { key }]) => key === name)?.[0]
  for (const action of ['jump', 'run', 'crouch']) {
    const element = button(action)
    assert.ok(element, `${action} has a screen button`)
    press(element, 'pointerdown')
    assert.equal(input[action], true, `${action} is held`)
    assert.equal(input.keyPressed, true)
    press(element, 'pointerup')
    assert.equal(input[action], false, `${action} releases`)
  }
  assert.equal(button('attack'), undefined)
  assert.equal(button('strafeLeft'), undefined)
  assert.equal(button('strafeRight'), undefined)

  const regularInput = new Input({ useKeyboard: false, useJoystick: false, mode: 'screen', buttonDict: { run: 'run' } })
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
