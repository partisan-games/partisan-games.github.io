import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Object3D, Vector3 } from 'three'
import rodMotion from '/core3d/actor/derived/rodMotion.js'

const axle = new Vector3(-1, 0, 0)
const crank = [0, 0, -.15]

/** A model with a wheel and the rod its crank pin carries, standing where the pin stands before the wheel turns. */
function locomotive() {
  const mesh = new Group()
  const wheel = Object.assign(new Object3D(), { name: 'wheel-front-left' })
  wheel.position.set(.5, .4, 1)
  const rod = Object.assign(new Object3D(), { name: 'rod-front-left', userData: { crank } })
  rod.position.set(.6, .4, .85)
  mesh.add(wheel, rod)
  return { mesh, wheel, rod }
}

test('a rod goes round a circle of the crank radius as its wheel turns, and is back where it stood after a full turn', () => {
  const { mesh, wheel, rod } = locomotive()
  const motion = rodMotion(mesh)
  const rest = rod.position.clone()
  const pinOf = angle => new Vector3(...crank).applyAxisAngle(axle, angle)
  for (const angle of [Math.PI / 2, Math.PI, 4]) {
    wheel.quaternion.setFromAxisAngle(axle, angle)
    motion.update()
    const moved = rod.position.clone().sub(rest)
    assert.ok(moved.distanceTo(pinOf(angle).sub(new Vector3(...crank))) < 1e-9, `at ${angle} the rod moved as its pin did`)
    assert.ok(rod.position.clone().sub(rest).add(new Vector3(...crank)).length() - .15 < 1e-9, 'its pin stays at the crank radius from the axle')
    assert.ok(rod.quaternion.angleTo(new Object3D().quaternion) < 1e-9, 'the rod does not turn')
  }
  wheel.quaternion.setFromAxisAngle(axle, 2 * Math.PI)
  motion.update()
  assert.ok(rod.position.distanceTo(rest) < 1e-9)
})

test('the rods return to their place when the motion ends, and a model without rods has no motion', () => {
  const { mesh, wheel, rod } = locomotive()
  const motion = rodMotion(mesh)
  const rest = rod.position.clone()
  wheel.quaternion.setFromAxisAngle(axle, 1)
  motion.update()
  assert.ok(rod.position.distanceTo(rest) > .1)
  motion.dispose()
  assert.ok(rod.position.equals(rest))
  assert.equal(rodMotion(new Group()), null)
})
