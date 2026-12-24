import '../helpers/touchLaptop.js'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import Input from '/core/io/Input.js'

let Scene, viewport

before(async() => {
  createPageElements()
  Scene = (await import('/core/Scene.js')).default
  ;({ viewport } = await import('/core/io/canvas2d.js'))
})

const newScene = (t, options) => {
  const scene = new Scene({ canvas: document.createElement('canvas'), ...options })
  t.after(() => scene.end())
  return scene
}

test('a narrow window on a touch screen with a mouse is played as it stands, with no request to turn it', t => {
  const scene = newScene(t)
  assert.equal(document.querySelector('.turn-phone'), null)
  assert.equal(scene.pausePolicy.upright, null, 'it is not paused as a phone turned upright')
  assert.equal(viewport.sideways, false, 'a 2D world is laid out for the window as it stands')
})

test('the ring, the fire button and the keyboard drive together, and the list of keys is kept too', t => {
  const input = new Input({ buttonDict: { attack: 'fire' } })
  t.after(() => input.end())
  const key = (type, code) => document.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }))
  const finger = (type, y) => document.body.dispatchEvent(new PointerEvent(type,
    { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: 100, clientY: y }))

  finger('pointerdown', 400)
  finger('pointermove', 340)
  assert.equal(input.up, true, 'the thumb drives')
  key('keydown', 'Space')
  assert.equal(input.attack, true, 'while a key fires')
  key('keyup', 'Space')
  finger('pointerup', 340)
  assert.equal(input.up, false)
  key('keydown', 'ArrowUp')
  assert.equal(input.up, true, 'and the keys drive again')
  key('keyup', 'ArrowUp')
  assert.ok(document.querySelector('.game-btn'))

  assert.ok(newScene(t).ui.controlsUI, 'its player can read the keys')
})
