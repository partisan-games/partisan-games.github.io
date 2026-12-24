import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, MathUtils, Vector3 } from 'three'
import controlSurfaces from '/core3d/actor/aircraft/controlSurfaces.js'

const travels = { 'aileron-left': [-22.7, 11.3], 'aileron-right': [-22.7, 11.3], elevator: [-25, 20], rudder: [-25, 25], 'rudder-2': [-25, 25] }

function plane() {
  const model = new Group()
  for (const [name, travel] of Object.entries(travels)) {
    const part = new Group()
    part.name = name
    part.userData.travel = travel
    model.add(part)
  }
  const body = { steering: { across: 0, climb: 0 } }
  const controller = controlSurfaces(model, body)
  const settle = () => {
    for (let i = 0; i < 120; i++) controller.update(1 / 30)
  }
  const angle = name => MathUtils.radToDeg(model.getObjectByName(name).rotation.x)
  return { body, angle, settle }
}

test('a roll to the right lifts the right aileron and lowers the left, a turn puts every rudder a third over, a climb lifts the elevator', () => {
  const { body, angle, settle } = plane()
  body.steering = { across: 1, climb: 1 }
  settle()
  assert.ok(Math.abs(angle('aileron-right') + 22.7) < .01)
  assert.ok(Math.abs(angle('aileron-left') - 11.3) < .01)
  assert.ok(Math.abs(angle('rudder') - 25 / 3) < .01)
  assert.ok(Math.abs(angle('rudder-2') - 25 / 3) < .01)
  assert.ok(Math.abs(angle('elevator') + 25) < .01)
})

test('the surfaces ease toward the stick, and back to none when it is let go', () => {
  const { body, angle, settle } = plane()
  body.steering = { across: 0, climb: -1 }
  assert.equal(angle('elevator'), 0)
  settle()
  assert.ok(angle('elevator') > 19.9)
  body.steering = { across: 0, climb: 0 }
  settle()
  assert.ok(Math.abs(angle('elevator')) < .01)
})

test('a model without surfaces has no controller', () => {
  assert.equal(controlSurfaces(new Group(), { steering: { across: 0, climb: 0 } }), null)
})

test('a surface whose node is turned in the model turns about its own x axis and rests where the model put it', () => {
  const model = new Group()
  const rudder = new Group()
  rudder.name = 'rudder'
  rudder.userData.travel = [-25, 25]
  rudder.quaternion.setFromAxisAngle(new Vector3(1, 1, 0).normalize(), Math.PI)
  model.add(rudder)
  const rest = rudder.quaternion.clone()
  const body = { steering: { across: 0, climb: 0 } }
  const controller = controlSurfaces(model, body)
  controller.update(1 / 30)
  assert.ok(rudder.quaternion.angleTo(rest) < 1e-6)
  body.steering = { across: 1, climb: 0 }
  for (let i = 0; i < 120; i++) controller.update(1 / 30)
  assert.ok(Math.abs(rudder.quaternion.angleTo(rest) - MathUtils.degToRad(25 / 3)) < 1e-6)
  const hingeBefore = new Vector3(1, 0, 0).applyQuaternion(rest)
  assert.ok(new Vector3(1, 0, 0).applyQuaternion(rudder.quaternion).angleTo(hingeBefore) < 1e-6)
})
