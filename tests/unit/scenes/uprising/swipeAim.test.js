import { test } from 'node:test'
import assert from 'node:assert/strict'
import SwipeAim from '/scenes/uprising/SwipeAim.js'

const finger = (type, x, y) => document.body.dispatchEvent(new PointerEvent(type,
  { bubbles: true, pointerType: 'touch', pointerId: 1, clientX: x, clientY: y }))

test('a finger dragged up or down aims and never fires, however long it stays', t => {
  const swipe = new SwipeAim()
  t.after(() => swipe.end())
  finger('pointerdown', 400, 200)
  finger('pointermove', 405, 195)
  assert.equal(swipe.used, false, 'a finger that wanders a little has not aimed yet: the hint stays')
  finger('pointermove', 400, 160)
  swipe.update(1)
  assert.deepEqual([swipe.up, swipe.down, swipe.attack, swipe.used], [true, false, false, true])
  finger('pointermove', 400, 240)
  assert.deepEqual([swipe.up, swipe.down], [false, true])
  finger('pointerup', 400, 240)
  assert.deepEqual([swipe.up, swipe.down, swipe.attack], [false, false, false])
})

test('a finger held still charges once it has stayed, keeps charging if it then slips, and fires when lifted', t => {
  const swipe = new SwipeAim()
  t.after(() => swipe.end())
  finger('pointerdown', 400, 200)
  swipe.update(.05)
  assert.equal(swipe.attack, false, 'a drag may still begin')
  swipe.update(.1)
  assert.deepEqual([swipe.attack, swipe.used], [true, true])
  finger('pointermove', 400, 100)
  assert.deepEqual([swipe.up, swipe.attack], [false, true])
  finger('pointerup', 400, 100)
  assert.equal(swipe.attack, false)
})

test('once ended, a finger does nothing', () => {
  const swipe = new SwipeAim()
  swipe.end()
  finger('pointerdown', 400, 200)
  swipe.update(1)
  assert.equal(swipe.attack, false)
})
