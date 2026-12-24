import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createPropeller } from '/core3d/geometry/propeller.js'
import { propellerOf } from '/core3d/actor/aircraft/makeInterceptor.js'

test('a plane with its own spinner adds only blades, without a second cone ahead of its shaft', () => {
  const body = { size: { length: 12 } }
  const { propeller, propellerPlace } = propellerOf(body, {
    drawnPropeller: { blades: 4, across: 3.13, at: [0, 1.563508, 0], spinner: false },
  })
  assert.equal(propeller.children.length, 4)
  assert.ok(propeller.children.every(part => part.geometry.type === 'BoxGeometry'))
  assert.deepEqual(propellerPlace, [0, 1.563508, 0])
  assert.equal(createPropeller({ blades: 4, across: 3.13 }).children.length, 5)
})

test('a drawn propeller reaches its span across the line of flight, about which it turns', () => {
  const propeller = createPropeller({ blades: 3, across: 3.1 })
  propeller.updateMatrixWorld(true)
  let tip = 0
  const point = new THREE.Vector3()
  propeller.traverse(part => {
    if (!part.isMesh) return
    const { position } = part.geometry.attributes
    for (let i = 0; i < position.count; i++) tip = Math.max(tip, Math.hypot(...point.fromBufferAttribute(position, i)
      .applyMatrix4(part.matrixWorld).toArray().slice(0, 2)))
  })
  assert.ok(Math.abs(tip - 3.1 / 2) < .1, `its tips reach ${tip} m from its hub`)
  const size = new THREE.Box3().setFromObject(propeller).getSize(new THREE.Vector3())
  assert.ok(size.z < 3.1 / 4, 'short along the line of flight')
})

test('a plane whose propeller is grown into its model gets one drawn on its nose; one with none gets none', () => {
  const body = { size: { length: 10 } }
  const { propeller, propellerPlace } = propellerOf(body, { drawnPropeller: { blades: 3, across: 3.1, at: [0, .5, -3.6] } })
  assert.ok(propeller.isObject3D)
  assert.deepEqual(propellerPlace, [0, .5, -.36])
  assert.deepEqual(propellerOf(body, {}), {})
})
