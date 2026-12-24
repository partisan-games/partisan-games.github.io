import { test } from 'node:test'
import assert from 'node:assert/strict'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import Keyboard from '/core/io/Keyboard.js'

const pointer = (type, target, { pointerType = 'touch', x = 0, y = 0, id = 1 } = {}) =>
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType, clientX: x, clientY: y, pointerId: id, button: 0 }))

test('a finger dragged across the game turns the view and raises the aim; a mouse or a drag from a button does not', t => {
  const looks = []
  const look = new TouchLook({ look: (yaw, pitch) => looks.push([yaw, pitch]) })
  const canvas = document.createElement('canvas'), button = document.createElement('button')
  document.body.append(canvas, button)
  t.after(() => {
    look.end(); canvas.remove(); button.remove()
  })
  assert.equal(document.body.style.touchAction, 'none', 'the drag does not scroll the page')
  pointer('pointerdown', canvas, { x: 100, y: 100 })
  pointer('pointermove', canvas, { x: 60, y: 120 })
  look.update()
  const [[yaw, pitch]] = looks
  assert.ok(yaw > 0 && pitch < 0, 'left turns left, down lowers the aim')
  pointer('pointerup', canvas)
  for (const [target, options] of [[canvas, { pointerType: 'mouse' }], [button, {}]]) {
    pointer('pointerdown', target, { ...options, x: 0 })
    pointer('pointermove', target, { ...options, x: 50 })
    pointer('pointerup', target, options)
  }
  looks.length = 0
  look.update()
  assert.deepEqual(looks, [[-0, -0]])
  look.end()
  assert.equal(document.body.style.touchAction, '')
})

test('a first-person game does not fire when a finger only turns the view; the mouse button still fires', t => {
  const keyboard = new Keyboard({ attackKey: 'pointer', touchPressesPointer: false })
  t.after(() => keyboard.end())
  pointer('pointerdown', document.body)
  assert.ok(!keyboard.attack)
  pointer('pointerdown', document.body, { pointerType: 'mouse' })
  assert.ok(keyboard.attack)
})

test('only a short touch without a drag or button fires', t => {
  let shots = 0
  const look = new TouchLook({ look() {} }, { onTap: () => shots++ })
  const canvas = document.createElement('canvas'), button = document.createElement('button')
  document.body.append(canvas, button)
  t.after(() => {
    look.end(); canvas.remove(); button.remove()
  })

  pointer('pointerdown', canvas)
  pointer('pointerup', canvas)
  assert.equal(shots, 1)

  pointer('pointerdown', canvas)
  pointer('pointermove', canvas, { x: 20 })
  pointer('pointerup', canvas)
  assert.equal(shots, 1, 'releasing a drag does not shoot')

  pointer('pointerdown', canvas)
  look.update(.125)
  pointer('pointerup', canvas)
  assert.equal(shots, 2, 'a touch up to 0.125 s shoots')

  pointer('pointerdown', canvas)
  look.update(.126)
  pointer('pointerup', canvas)
  assert.equal(shots, 2, 'a touch longer than 0.125 s does not shoot')

  pointer('pointerdown', button)
  pointer('pointerup', button)
  assert.equal(shots, 2, 'a button does not shoot')

  pointer('pointerdown', canvas)
  pointer('pointerup', button)
  assert.equal(shots, 2, 'releasing over a button does not shoot')

  pointer('pointerdown', canvas)
  pointer('pointercancel', canvas)
  assert.equal(shots, 2, 'a canceled touch does not shoot')

  pointer('pointerdown', canvas)
  document.dispatchEvent(new Event('game-input-reset'))
  pointer('pointerup', canvas)
  assert.equal(shots, 2, 'resetting gameplay input cancels a held touch')
})

test('screen looking is inactive for mouse controls and can be enabled again', t => {
  const looks = []
  const { touchAction } = document.body.style
  const look = new TouchLook({ look: (yaw, pitch) => looks.push([yaw, pitch]) })
  t.after(() => look.end())
  look.setEnabled(false)
  assert.equal(document.body.style.touchAction, touchAction)

  const canvas = document.createElement('canvas')
  document.body.append(canvas)
  t.after(() => canvas.remove())
  pointer('pointerdown', canvas, { x: 100, y: 100 })
  pointer('pointermove', canvas, { x: 60, y: 120 })
  look.update()
  assert.deepEqual(looks, [])

  look.setEnabled(true)
  pointer('pointerdown', canvas, { x: 100, y: 100 })
  pointer('pointermove', canvas, { x: 60, y: 120 })
  look.update()
  assert.equal(looks.length, 1)
})

test('TouchLook removes every document and window listener when it ends', t => {
  let added = 0, removed = 0
  for (const target of [document, window]) {
    const add = target.addEventListener.bind(target)
    const remove = target.removeEventListener.bind(target)
    t.mock.method(target, 'addEventListener', (...args) => {
      added++
      add(...args)
    })
    t.mock.method(target, 'removeEventListener', (...args) => {
      removed++
      remove(...args)
    })
  }

  new TouchLook({ look() {} }).end()
  assert.equal(added, removed)
})

test('where the game has a ring, a finger on the left half drives and does not turn the view', t => {
  const looks = []
  const look = new TouchLook({ look: (yaw, pitch) => looks.push([yaw, pitch]) })
  const ring = Object.assign(document.createElement('div'), { className: 'joystick' })
  document.body.append(ring)
  t.after(() => {
    look.end()
    ring.remove()
  })
  pointer('pointerdown', document.body, { x: 100, y: 300 })
  pointer('pointermove', document.body, { x: 160, y: 300 })
  pointer('pointerup', document.body, { x: 160, y: 300 })
  look.update(1 / 30)
  assert.ok(looks.every(([yaw, pitch]) => !yaw && !pitch), 'the left half drives')
  pointer('pointerdown', document.body, { x: 900, y: 300, id: 2 })
  pointer('pointermove', document.body, { x: 960, y: 300, id: 2 })
  look.update(1 / 30)
  assert.ok(looks.some(([yaw]) => yaw), 'the right half turns the view')
})
