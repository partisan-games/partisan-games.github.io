import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

test('a hat colour leaves a figure drawn in one run per material, every triangle kept', () => {
  const head = Object.assign(new THREE.Bone(), { name: 'mixamorigHead' })
  const hips = Object.assign(new THREE.Bone(), { name: 'mixamorigHips' })
  // twelve triangles of the green cloth, every other one on the head, so the hat cuts the cloth into twelve runs
  const triangles = 12
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Array(triangles * 9).fill(0), 3))
  const joints = [], weights = []
  for (let t = 0; t < triangles; t++) for (let corner = 0; corner < 3; corner++) {
    joints.push(t % 2 ? 0 : 1, 0, 0, 0)
    weights.push(1, 0, 0, 0)
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(joints, 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  geometry.setIndex([...Array(triangles * 3).keys()])
  geometry.addGroup(0, triangles * 3, 0)
  const cloth = Object.assign(new THREE.MeshLambertMaterial(), { name: 'army.green' })
  const figure = new THREE.SkinnedMesh(geometry, [cloth])
  figure.bind(new THREE.Skeleton([head, hips]))

  dressFighter(figure, undefined, new Map(), 0x553311)

  const { groups } = figure.geometry
  assert.equal(groups.length, 2)
  assert.equal(groups.reduce((sum, { count }) => sum + count, 0), triangles * 3)
  assert.equal(figure.material[groups.find(({ materialIndex }) => materialIndex === 1).materialIndex].color.getHex(), 0x553311)
})
