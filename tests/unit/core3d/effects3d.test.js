import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import Impacts, { impactKinds } from '/core3d/actor/Impacts.js'
import TracerBursts from '/core3d/actor/TracerBursts.js'
import DustPuffs from '/core3d/actor/DustPuffs.js'
import FlyingShell from '/core3d/actor/FlyingShell.js'

test('a strike throws up a burst of its kind that spreads and fades, from a pool reused in turn', () => {
  const scene = new THREE.Scene()
  const impacts = new Impacts(scene, { count: 2 })
  assert.equal(scene.children.length, 2 * Object.keys(impactKinds).length)
  impacts.burst({ x: 1, y: 0, z: 2 }, 'stone')
  impacts.update(.1)
  const [first] = impacts.pools.stone.bursts
  assert.equal(first.mesh.visible, true)
  assert.ok(first.mesh.scale.x > 1 && first.mesh.material.opacity < 1)
  impacts.update(1)
  assert.equal(first.mesh.visible, false)
  impacts.burst({ x: 0, y: 0, z: 0 }, 'stone')
  impacts.burst({ x: 0, y: 0, z: 0 }, 'stone')
  assert.equal(impacts.pools.stone.next, 1, 'the third burst takes the first one again')
})

test('a burst of tracers flies round after round and tells where each lands', () => {
  const scene = new THREE.Scene(), landed = []
  const tracers = new TracerBursts(scene, point => landed.push(point.clone()))
  tracers.burst(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 8), 3)
  tracers.update(.05)
  assert.deepEqual(tracers.rounds.map(({ mesh }) => mesh.visible), [true, false, false])
  for (let i = 0; i < 20; i++) tracers.update(.05)
  assert.equal(landed.length, 3)
  assert.ok(landed.every(point => point.distanceTo(new THREE.Vector3(0, 0, 8)) < 1e-9))
  assert.equal(scene.children.length, 0)
})

test('dust puffs grow and fade where rounds land, then are gone', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const scene = new THREE.Scene()
  const dust = new DustPuffs(scene)
  dust.puff(new THREE.Vector3(1, 0, 1))
  const [puff] = scene.children, size = puff.scale.x
  dust.update(.6)
  assert.ok(puff.scale.x > size && puff.material.opacity < .55)
  dust.update(1)
  assert.equal(scene.children.length, 0)
  dust.end()
})

test('a shell flies nose first along its physics body\'s velocity', () => {
  const velocity = { x: () => 3, y: () => 0, z: () => 0 }
  const ball = { position: new THREE.Vector3(1, 2, 3), userData: { body: { getLinearVelocity: () => velocity } } }
  const shell = new FlyingShell(ball, .078)
  assert.deepEqual(shell.mesh.position.toArray(), [1, 2, 3])
  const nose = new THREE.Vector3(0, 1, 0).applyQuaternion(shell.mesh.quaternion)
  assert.ok(nose.distanceTo(new THREE.Vector3(1, 0, 0)) < 1e-9)
})
