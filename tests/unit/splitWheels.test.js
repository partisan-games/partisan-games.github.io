import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import splitWheels from '/core3d/physics/splitWheels.js'

/** A car as its file has it: a body box on four wheels, each a part of its own, and a spare on its bonnet. */
function car() {
  const group = new THREE.Group()
  group.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, 3.6).translate(0, 1, .1)), { name: 'Body' }))
  for (const [name, x, z] of [['Wheel_FL', .74, 1.35], ['Wheel_FR', -.74, 1.35], ['Wheel_BL', .74, -1.15], ['Wheel_BR', -.74, -1.15],
    ['Wheel_Top', 0, 1.46]])
    group.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .23).rotateZ(Math.PI / 2).translate(x, .36, z)), { name }))
  return group
}

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} is not ${expected}`)

test('the road wheels leave the body, which keeps its spare, its middle at its origin', () => {
  const { body } = splitWheels(car())
  const names = []
  body.traverse(part => part.isMesh && names.push(part.name))
  assert.deepEqual(names.sort(), ['Body', 'Wheel_Top'])
  const middle = new THREE.Box3().setFromObject(body).getCenter(new THREE.Vector3())
  close(middle.x, 0)
  close(middle.z, 0)
})

test('the wheel turns about its own middle, and hangs where the file has the wheels', () => {
  const original = new THREE.Box3().setFromObject(car()).getCenter(new THREE.Vector3())
  const { wheel, wheelFront, wheelBack } = splitWheels(car())
  const middle = new THREE.Box3().setFromObject(wheel).getCenter(new THREE.Vector3())
  for (const axis of ['x', 'y', 'z']) close(middle[axis], 0)
  close(wheelFront.x, .74)
  close(wheelFront.z, 1.35 - original.z)
  close(wheelBack.z, -1.15 - original.z)
  assert.ok(wheelFront.y > .36 - original.y, 'the body hangs above the wheels\' middles')
})
