import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import drawBothSides from '/core3d/actor/characters/drawBothSides.js'

test('a figure drawn from both sides gets its own double-sided copies of its materials, the shared ones untouched', () => {
  const shared = new THREE.MeshPhongMaterial()
  const mesh = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(), shared),
    new THREE.Mesh(new THREE.BoxGeometry(), [shared, shared]))
  drawBothSides(mesh)
  const materials = mesh.children.flatMap(part => [part.material].flat())
  assert.ok(materials.every(material => material.side === THREE.DoubleSide && material !== shared))
  assert.equal(shared.side, THREE.FrontSide)
})
