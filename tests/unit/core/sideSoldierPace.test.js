import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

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

test('walking left he plays the walk drawn that way, unmirrored, and mirrors the walk right only where none is drawn', async() => {
  const { sentryViews } = await import('/core/actor/soldiers/frontEnemyArt.js')
  const walker = (art, way) => {
    const body = new SideSoldier({ kind: { ...sideSoldiers.germanInfantry, kneel: undefined }, x: 10, y: .9, yaw: way < 0 ? Math.PI : 0 })
    const view = new SideSoldierSprite(body, { art, projection: sideProjection({ pxPerMeter: 40, groundY: 400 }) })
    body.setState('move')
    body.update(.1)
    view.update(.1)
    return view.animation.name
  }
  assert.equal(walker(sentryViews.front, -1), 'walkLeft')
  assert.equal(walker(sentryViews.front, 1), 'walk')
  const { walkLeft, ...walkRightOnly } = sentryViews.front.parts[0].clips
  assert.ok(walkLeft)
  const mirrored = { ...sentryViews.front, parts: [{ ...sentryViews.front.parts[0], clips: walkRightOnly }] }
  assert.equal(walker(mirrored, -1), 'walk')
})

test('the gunner kneeling under his harness is lower at ease than firing, and a figure with a fall drawn leaves a body', async() => {
  const { coveredGunnerViews } = await import('/core/actor/soldiers/frontEnemyArt.js')
  const body = new SideSoldier({ kind: { ...sideSoldiers.germanInfantry, kneel: undefined }, x: 10, y: .9 })
  const view = new SideSoldierSprite(body, { art: coveredGunnerViews.front, projection: sideProjection({ pxPerMeter: 40, groundY: 400 }) })
  const { targetPixels, bounds: [, top, , bottom] } = coveredGunnerViews.front
  assert.ok(Math.abs(view.targetHeight - view.height * targetPixels.idle / (bottom - top)) < 1e-9)
  body.setState('attack')
  assert.ok(Math.abs(view.targetHeight - view.height * targetPixels.attack / (bottom - top)) < 1e-9)
  assert.ok(view.targetHeight < view.height)
  assert.equal(view.leavesBody, true)
})

test('a soldier made walking walks the way he faces', () => {
  const body = new SideSoldier({ kind: sideSoldiers.germanPackInfantry, initial: 'move', yaw: Math.PI })
  body.update(1)
  assert.equal(body.state, 'move')
  assert.ok(Math.abs(body.x + sideSoldiers.germanPackInfantry.speed) < 1e-9)
})
