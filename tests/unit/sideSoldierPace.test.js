import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

let SideSoldier, sideSoldiers, SideSoldierSprite, sideProjection, partisanWomanDrvar
before(async() => {
  createPageElements()
  ;({ default: SideSoldier, sideSoldiers } = await import('/core/gameplay/bodies/soldiers/SideSoldier.js'))
  ;({ default: SideSoldierSprite } = await import('/core/actor/soldiers/SideSoldierSprite.js'))
  ;({ sideProjection } = await import('/core/actor/projection.js'))
  ;({ partisanWomanDrvar } = await import('/core/actor/soldiers/partisanWomenArt.js'))
})

/** She goes ten twentieths of a second at `speed` metres a second, the way `way`; her clip and its time. */
function going(speed, way) {
  const body = new SideSoldier({ kind: { ...sideSoldiers.runner, speed }, x: 10, y: .9, yaw: way < 0 ? Math.PI : 0 })
  const view = new SideSoldierSprite(body, { art: partisanWomanDrvar, projection: sideProjection({ pxPerMeter: 40, groundY: 400 }) })
  body.setState('move')
  for (let step = 0; step < 10; step++) {
    body.update(.05)
    view.update(.05)
  }
  return view.animation
}

test('one drawn both walking and running walks at a walking pace and runs at a running one, either way', () => {
  for (const way of [1, -1]) {
    assert.equal(going(1.2, way).name, 'walk')
    assert.equal(going(3.5, way).name, 'run')
  }
})

test('a run steps its own stride: at a running pace its legs keep the time of the ground it covers', () => {
  const { run } = partisanWomanDrvar.clips
  const cycle = run.ms.reduce((sum, ms) => sum + ms, 0) / 1000
  const { time } = going(3.5, 1)
  // half a second at 3.5 m/s covers 1.75 m, which is that part of her 2.8 m stride
  assert.ok(Math.abs(time - 1.75 / run.stride * cycle) < 1e-6)
})
