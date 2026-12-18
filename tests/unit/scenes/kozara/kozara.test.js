import { test } from 'node:test'
import assert from 'node:assert/strict'
import Kozara, { followNose, goal, homeBearing, landedHome, touchdownAtHome } from '/scenes/kozara/Main.js'
import FreePlane, { touchdown } from '/core/gameplay/bodies/aircraft/FreePlane.js'
import { runwayApproach, runwayGuidance } from '/scenes/kozara/runway.js'

const runway = { from: { x: -350, z: 0 }, to: { x: 350, z: 0 } }

test('the chase camera turns after the plane\'s nose, not ahead of it, and the short way round', () => {
  const view = { yaw: 0, pitch: 0 }
  const plane = { yaw: 0, pitch: .5 }
  followNose(view, plane, 1 / 30)
  assert.ok(view.pitch > 0 && view.pitch < .5, 'it lags the nose as the plane climbs')
  for (let i = 0; i < 90; i++) followNose(view, plane, 1 / 30)
  assert.ok(Math.abs(view.pitch - .5) < 1e-3, 'and catches up')

  const across = { yaw: 3, pitch: 0 }
  followNose(across, { yaw: -3, pitch: 0 }, 1 / 30)
  assert.ok(across.yaw > 3, 'it turns across the back, not all the way round')
})

test('the Potez can stop at base with bombs left after choosing to return', () => {
  const home = { x: 0, z: 0 }, plane = { x: 100, z: 0, parked: true, bombsLeft: 3 }
  assert.ok(landedHome(plane, home, true))
  assert.ok(!landedHome(plane, home, false), 'not before the return leg')
  assert.ok(!landedHome({ ...plane, parked: false }, home, true), 'not still rolling or wrecked')
  assert.ok(!landedHome({ ...plane, x: goal.field + 1 }, home, true), 'not landed in a field elsewhere')
})

test('the return key is available only after a vehicle is wrecked in the convoy mission', () => {
  const notices = []
  const scene = Object.assign(Object.create(Kozara.prototype), {
    mission: {}, runway, player: { x: -500, z: 0, alive: true, airborne: true, bombsLeft: 4 },
    ui: { showMessage: message => notices.push(message) },
  })
  scene.returnFromConvoy()
  assert.equal(notices.length, 0)
  scene.wreckedSeen = 1
  scene.returnFromConvoy()
  scene.returnFromConvoy()
  assert.equal(scene.returning, true)
  assert.equal(scene.player.bombsLeft, 4)
  assert.equal(notices.length, 1)
})

test('the arrow home points ahead, to the left or behind as the field lies from the nose', () => {
  const plane = { x: 0, z: 0, yaw: 0 }
  const near = (a, b) => Math.abs(a - b) < 1e-9
  assert.ok(near(homeBearing(plane, { x: 100, z: 0 }), 0), 'ahead')
  assert.ok(near(homeBearing(plane, { x: 0, z: -100 }), Math.PI / 2), 'to the left, north of an east-flying plane')
  assert.ok(near(Math.abs(homeBearing(plane, { x: -100, z: 0 })), Math.PI), 'behind')
  assert.ok(near(homeBearing({ ...plane, yaw: 3 }, { x: 100, z: 1e-9 }), -3), 'the short way round')
})

test('the guide uses either threshold and points down the runway once on approach', () => {
  for (const direction of [-1, 1]) {
    const yaw = direction === 1 ? 0 : Math.PI
    const start = { x: -1000 * direction, z: 500, yaw }
    const approach = runwayApproach(start, runway)
    assert.equal(approach.threshold.x, -350 * direction)
    assert.deepEqual(runwayGuidance(start, approach).target, approach.entry)

    const atEntry = { ...approach.entry, yaw }
    assert.deepEqual(runwayGuidance(atEntry, approach), { target: approach.threshold, final: true })

    const onFinal = { x: -500 * direction, z: 25, yaw }
    const guide = runwayGuidance(onFinal, approach)
    assert.ok(guide.final)
    assert.ok((guide.target.x - onFinal.x) * direction > 0)
    assert.equal(guide.target.z, 0)

    const reciprocal = { ...onFinal, yaw: yaw + Math.PI }
    assert.ok(!runwayGuidance(reciprocal, approach).final)
  }
})

test('landing hints match the actual touchdown limits', () => {
  const plane = new FreePlane()
  const speed = plane.handling.stall * touchdown.speed
  Object.assign(plane, { speed, roll: touchdown.bank, pitch: touchdown.noseDown })
  assert.equal(plane.landingIssue(-touchdown.sink), null)
  assert.ok(plane.gentle(-touchdown.sink))
  plane.speed++
  assert.equal(plane.landingIssue(0), 'speed')
  plane.speed = speed
  plane.roll += .01
  assert.equal(plane.landingIssue(0), 'bank')
  plane.roll = 0
  plane.pitch -= .01
  assert.equal(plane.landingIssue(0), 'nose')
  plane.pitch = 0
  plane.sink = touchdown.sink + .1
  assert.equal(plane.landingIssue(), 'sink')
  assert.ok(!plane.gentle(plane.climbRate))
})

test('a shallow Potez approach survives contact at base, while a dive still crashes', () => {
  const makeApproach = (x, pitch) => {
    const home = { x: 0, z: 0 }
    return new FreePlane({ x, y: .2, pitch, speed: 45, throttle: 0,
      touchdownAt: (x, z) => touchdownAtHome(x, z, home) })
  }
  const near = makeApproach(0, -.09)
  assert.equal(near.landingIssue(), null)
  near.update(.1)
  assert.ok(near.alive && !near.airborne)
  for (let i = 0; i < 400 && !near.parked; i++) near.update(.1)
  assert.ok(near.parked)

  const dive = makeApproach(0, -.5)
  dive.update(.1)
  assert.ok(!dive.alive && !dive.airborne)

  const away = makeApproach(goal.field + 10, -.09)
  assert.equal(away.landingIssue(), 'speed')
  away.update(.1)
  assert.ok(!away.alive && !away.airborne)
})
