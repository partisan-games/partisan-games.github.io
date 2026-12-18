import assert from 'node:assert/strict'
import { test } from 'node:test'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import CoverPlaces from '/core/gameplay/controllers/CoverPlaces.js'
import ParatrooperAI from '/scenes/drvar/ParatrooperAI.js'

function setup(options = {}) {
  const body = new FrontSoldier({ x: 40, speed: 10, groundAt: () => 0, throwsGrenades: true })
  const places = new CoverPlaces()
  const target = { alive: true, x: 0, z: 0 }
  const rubble = [{ x: 30, z: 0, height: 1.2 }, { x: 25, z: 5, height: 1.3 }]
  const ctrl = new ParatrooperAI(body, {
    id: 1, targets: [target], places, rubble, open: [], objective: target,
    covers: { reach: 45, behind: 1 }, range: 50, fireRange: 50, burst: 1.35, rise: .07,
    route: () => [], clear: () => true, allowed: () => true, sees: () => true,
    firingPosition: () => true, allowFire: () => true, throwGrenade: () => false, random: () => 0,
    ...options,
  })
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      ctrl.update(.02)
      body.update(.02)
    }
  }
  return { body, ctrl, places, rubble, step }
}

test('the first reachable position is reserved on landing, released when lost, and replaced by a different one', () => {
  let blocked
  const state = setup({
    firingPosition: point => !blocked || point.x < 27,
    route: (_, to) => to.x > 31.5 ? null : [],
  })
  const { body, ctrl, places, rubble, step } = state
  step()
  assert.equal(body.goal.x, 31)
  assert.equal(places.holder(rubble[0]), 1)
  step(90)
  assert.equal(ctrl.held, rubble[0])
  assert.equal(body.inCover, true)

  rubble[0].active = false
  blocked = true
  ctrl.ai.scene.sees = () => false
  step()
  assert.equal(places.holder(rubble[0]), undefined)
  assert.equal(places.holder(rubble[1]), 1)
  assert.equal(body.state, 'move')

  ctrl.end()
  assert.equal(places.holder(rubble[1]), undefined)
})

test('a direct blocked candidate is tried before another position and never reserves an unreachable place', () => {
  const { body, places, rubble, step } = setup({ route: (_, to) => to.x >= 30 ? null : [{ x: 34, z: 10 }] })
  step()
  assert.equal(places.holder(rubble[0]), undefined)
  assert.equal(places.holder(rubble[1]), 1)
  assert.deepEqual(body.waypoint, { x: 34, z: 10 })
})

test('an unarmed transition away from cover does not interrupt a throw already in progress', () => {
  let calls = 0
  const { body, ctrl, step } = setup({
    rubble: [], rise: 0, throwGrenade: () => {
      calls++
      return body.throwGrenade({ x: 0, z: 0 }, 1)
    },
  })
  step()
  assert.equal(calls, 0, 'landing gets the first decision')
  step()
  assert.equal(calls, 1)
  ctrl.ai.pin()
  step(10)
  assert.equal(body.state, 'throw')
  assert.equal(calls, 1)
  step(50)
  assert.equal(body.state, 'idle')
  assert.equal(ctrl.ai.intent.kind, 'shelter')
})

test('a paratrooper hit in the open seeks nearby shelter and frees it if he falls on the way', () => {
  const { body, places, rubble, step } = setup({ firingPosition: () => false, rise: 0 })
  step()
  assert.equal(body.state, 'idle')
  body.takeHit(1)
  step()
  assert.equal(body.state, 'move')
  assert.equal(places.holder(rubble[0]), 1)
  body.takeHit(1000)
  step()
  assert.equal(places.holder(rubble[0]), undefined)
})
