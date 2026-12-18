import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createPageElements } from '../helpers/dom.js'

test('a German gun shows no fireball before its first shell bursts, its shell in flight, and a fireball where it bursts', async() => {
  createPageElements()
  const { default: EnemyGunModel } = await import('/core3d/actor/artillery/EnemyGunModel.js')
  const shell = { flying: false, start: new THREE.Vector3(0, 1.2, 0), position: new THREE.Vector3(), velocity: new THREE.Vector3(0, 0, 150) }
  const gun = { yaw: 0, alive: true, dead: false, state: 'attack', shotsFired: 0, blasts: 0, hitsTaken: 0, shell,
    lastBlast: new THREE.Vector3(0, 1, 30) }
  const model = new EnemyGunModel(gun, { visual: new THREE.Object3D(), wreck: new THREE.Object3D() })
  model.update(1 / 30, 0)
  assert.equal(model.explosion.mesh.visible, false, 'nothing bursts at the start')
  Object.assign(gun, { shotsFired: 1 })
  Object.assign(shell, { flying: true, position: new THREE.Vector3(0, 1.1, 15) })
  model.update(1 / 30, 0)
  assert.ok(model.tracer.mesh.visible && model.tracer.mesh.position.z === 15, 'its shell is seen where it flies')
  assert.equal(model.explosion.mesh.visible, false, 'nothing bursts while it flies')
  shell.flying = false
  Object.assign(gun, { blasts: 1 })
  model.update(1 / 30, 0)
  assert.equal(model.tracer.mesh.visible, false)
  assert.equal(model.explosion.mesh.visible, true, 'the first burst shows it')
})
