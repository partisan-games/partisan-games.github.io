import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import WarplaneModel from '/core3d/actor/aircraft/WarplaneModel.js'
import Warplane from '/core/gameplay/bodies/aircraft/Warplane.js'
import GameClock from '/core/runtime/GameClock.js'
import { createPageElements } from '../helpers/dom.js'

test('a plane has its wheels out on the ground and coming down to land, drawn up in flight', () => {
  createPageElements()
  const mesh = new THREE.Group()
  const gear = new THREE.Group()
  gear.name = 'gear-1'
  mesh.add(gear)
  const body = new Warplane({ clock: new GameClock(), size: { length: 9, height: 3, width: 10 }, y: 30 })
  const model = new WarplaneModel(body, { mesh, impactAt: () => null })
  const wheels = model.mesh.getObjectByName('gear-1')
  model.update(1 / 30, 0)
  assert.equal(wheels.visible, false, 'in flight')
  body.setState('land')
  model.update(1 / 30, 0)
  assert.equal(wheels.visible, true, 'landing')
  body.setState('still')
  model.update(1 / 30, 0)
  assert.equal(wheels.visible, true, 'on the ground')
  model.end()
})
