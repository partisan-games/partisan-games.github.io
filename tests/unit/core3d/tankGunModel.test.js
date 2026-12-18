import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import * as THREE from 'three'
import { createPageElements } from '../helpers/dom.js'

register('../setup/ammo-node.js', import.meta.url)

test('the flash, trail and impact play in order', async() => {
  createPageElements()
  const { default: TankGunModel } = await import('/core3d/physics/TankGunModel.js')
  const from = new THREE.Vector3(0, 1, 2), to = new THREE.Vector3(0, 1, 62)
  const shell = { flying: false, start: new THREE.Vector3(0, 1, 2), position: new THREE.Vector3(), velocity: new THREE.Vector3(0, 0, 240) }
  const gun = { tank: { mesh: new THREE.Object3D() }, shell, power: 70, lastShot: null, blasts: 0, lastScar: null, lastBlast: to }
  const model = new TankGunModel(gun)
  const sounds = []
  model.audioScene = { emit: name => sounds.push(name) }
  model.update(0)
  gun.power = 20
  gun.lastShot = { from, way: new THREE.Vector3(0, 0, 1), age: 0 }
  Object.assign(shell, { flying: true, position: from.clone() })
  model.update(0)
  assert.ok(model.flash.mesh.visible && model.flash.mesh.position.distanceTo(from) < .2)
  assert.ok(model.smoke.visible)
  assert.equal(model.tracer.mesh.visible, false)
  assert.equal(model.fireball.visible, false)

  gun.lastShot.age = .125
  shell.position.set(0, 1, 32)
  model.update(.125)
  assert.ok(model.tracer.mesh.visible && model.tracer.mesh.position.z === 32, 'the shell is drawn where it flies')
  assert.ok(model.tracer.trail.scale.z > 0 && model.tracer.trail.scale.z < 1)
  assert.equal(model.flash.mesh.visible, false)
  assert.deepEqual(sounds, [])

  gun.lastShot.age = .25
  shell.flying = false
  gun.blasts++
  model.update(.125)
  assert.equal(model.tracer.mesh.visible, false)
  assert.ok(model.fireball.visible && model.fireball.position.distanceTo(to) < .3)
  assert.ok(model.dust[0].visible)
  gun.lastShot.age += 2
  model.update(2)
  assert.equal(model.smoke.visible, false)
  assert.ok(model.dust.every(cloud => !cloud.visible))
  assert.deepEqual(sounds, ['explosion.mp3'])
})
