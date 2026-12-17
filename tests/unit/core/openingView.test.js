import { test } from 'node:test'
import assert from 'node:assert/strict'
import OpeningView from '/core/actor/soldiers/OpeningView.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'

/** A figure 100 px tall standing on 200, its upper 40 px above the opening's bottom at 140. */
const figure = () => ({ x: 0, y: 150, height: 100, body: { dead: false }, sounds: [], children: [], update() {}, render() {} })
const opening = { left: -50, right: 50, bottom: 140 }

test('a figure is seen only inside its opening, anywhere in a doorway', () => {
  const shown = new OpeningView(figure(), { opening })
  assert.equal(shown.seen(0, 100), true)
  assert.equal(shown.seen(0, 150), false, 'below the cover')
  assert.equal(shown.seen(60, 100), false, 'beside the window')
  assert.equal(new OpeningView(figure()).seen(1000, 1000), true)
})

test('it rises out of its opening over its rise time and sinks back when it ducks', () => {
  let up = true
  const shown = new OpeningView(figure(), { opening, riseTime: .4, risen: () => up })
  assert.equal(shown.sunk, 1, 'it starts hidden')
  shown.update(.2)
  assert.equal(shown.sunk, .5)
  shown.update(.2)
  assert.equal(shown.sunk, 0)
  up = false
  shown.update(.4)
  assert.equal(shown.sunk, 1)
  const instant = new OpeningView(figure(), { opening, riseTime: 0 })
  instant.update(1 / 60)
  assert.equal(instant.sunk, 0, 'with no rise time it is up at once')
})

test('a fallen figure that sinks goes out of sight in a soldier\'s fall, one that does not stays where it fell', () => {
  const view = figure(), lying = figure()
  const sinking = new OpeningView(view, { opening, riseTime: 0, sinks: true })
  const staying = new OpeningView(lying, { opening, riseTime: 0 })
  sinking.update(.1)
  staying.update(.1)
  view.body.dead = lying.body.dead = true
  sinking.update(frontSoldier.fallTime / 2)
  staying.update(frontSoldier.fallTime)
  assert.ok(Math.abs(sinking.sunk - .2) < 1e-9, 'half of what showed above the cover')
  assert.equal(staying.sunk, 0)
  sinking.update(frontSoldier.fallTime)
  const ctx = { save: () => assert.fail('a figure sunk out of sight is not drawn') }
  sinking.render(ctx, { x: -100, y: 0, width: 200, height: 300 })
})
