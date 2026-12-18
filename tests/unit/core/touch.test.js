import { test } from 'node:test'
import assert from 'node:assert/strict'
import Touch from '/core/io/Touch.js'

test('what stands in the bottom right corner moves above the touch buttons, and back once they are gone', t => {
  const cornerRule = Object.assign(document.createElement('style'), { textContent: '.bottom-right { position: absolute; bottom: 8px }' })
  document.head.append(cornerRule)
  const corner = Object.assign(document.createElement('button'), { className: 'bottom-right' })
  t.after(() => {
    cornerRule.remove()
    corner.remove()
  })

  const touch = new Touch({ useJoystick: true, buttonDict: { jump: 'jump' } })
  document.body.append(corner)
  // the test page does not work out nested CSS variables, so it sees only that the corner no longer stands at its own place
  assert.notEqual(getComputedStyle(corner).bottom, '8px', 'above the touch buttons')

  touch.end()
  assert.equal(getComputedStyle(corner).bottom, '8px')
})

test('when the buttons wrap into more rows, what stands in the corner rises above all of them, and drops back once they are gone', t => {
  const cornerRule = Object.assign(document.createElement('style'), { textContent: '.bottom-right { position: absolute; bottom: 8px }' })
  document.head.append(cornerRule)
  const corner = Object.assign(document.createElement('button'), { className: 'bottom-right' })
  const { ResizeObserver } = globalThis
  let resized
  globalThis.ResizeObserver = class {
    constructor(callback) {
      resized = callback
    }
    observe() {}
    disconnect() {}
  }
  t.after(() => {
    globalThis.ResizeObserver = ResizeObserver
    cornerRule.remove()
    corner.remove()
  })

  const touch = new Touch({ useJoystick: true, buttonDict: { jump: 'jump', attack: 'attack', attack2: 'attack2', special: 'special' } })
  document.body.append(corner)
  resized([{ contentRect: { height: 136 } }])
  assert.equal(document.documentElement.style.getPropertyValue('--touch-buttons-height'), '136px', 'above two rows of buttons')
  assert.notEqual(getComputedStyle(corner).bottom, '8px')

  touch.end()
  assert.equal(getComputedStyle(corner).bottom, '8px')
})

test('holding a touch button does not open the browser menu', t => {
  const touch = new Touch({ useJoystick: true, buttonDict: { attack: 'attack' } })
  t.after(() => touch.end())
  for (const button of document.querySelectorAll('.game-btn')) {
    const longPress = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    button.dispatchEvent(longPress)
    assert.ok(longPress.defaultPrevented)
  }
})

test('the ring holds only the ways its game uses', t => {
  const touch = new Touch({ useJoystick: true, arrows: ['down', 'left', 'right'] })
  t.after(() => touch.end())
  const finger = (type, y) => document.body.dispatchEvent(new PointerEvent(type,
    { bubbles: true, pointerType: 'touch', pointerId: 3, clientX: 100, clientY: 400 + y }))
  finger('pointerdown', 0)
  finger('pointermove', -60)
  assert.equal(touch.up, false)
  finger('pointermove', 60)
  assert.equal(touch.down, true)
  finger('pointerup', 60)
  assert.equal(touch.down, false)
})

test('a game may show the cross of arrows kept in reserve instead of the ring, only the arrows it uses', t => {
  const touch = new Touch({ useJoystick: true, arrowPad: true, arrows: ['down', 'left', 'right'] })
  t.after(() => touch.end())
  const arrows = document.querySelectorAll('.joystick-btn')
  assert.equal(arrows.length, 3)
  assert.equal(document.querySelector('.joystick-knob'), null)
  arrows[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))
  assert.equal(touch.down, true)
  arrows[0].dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true }))
  assert.equal(touch.down, false)
})

test('a game may show its arrows in one row in the middle of the bottom edge', t => {
  const touch = new Touch({ useJoystick: true, arrowPad: true, centerArrows: true, arrows: ['up', 'down'] })
  t.after(() => touch.end())
  const pad = document.querySelector('.joystick')
  assert.equal(getComputedStyle(pad).left, '50%')
  const [up, down] = pad.querySelectorAll('.joystick-btn')
  assert.equal(up.style.gridRow, '', 'one row, not the cross')
  down.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))
  assert.deepEqual([touch.up, touch.down], [false, true])
  down.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true }))
  assert.equal(touch.down, false)
})

test('the fire button over the ring fires as the one on the right does, and goes with the ring', t => {
  const touch = new Touch({ useJoystick: true, leftFire: true, buttonDict: { attack: 'fire' } })
  t.after(() => touch.end())
  const left = document.querySelector('.left-fire')
  left.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 4 }))
  assert.equal(touch.attack, true)
  left.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 4 }))
  assert.equal(touch.attack, false)
  touch.end()
  assert.equal(document.querySelector('.left-fire'), null)
})
