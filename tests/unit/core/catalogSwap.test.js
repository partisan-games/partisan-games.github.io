import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, Scene } from 'three'
import World from '/core/World.js'
import { createPageElements } from '../helpers/dom.js'

test('a block made anew in the stage replaces the old one only once it is made, the setting staying', async() => {
  createPageElements()
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const floor = new Mesh(), scene = new Scene().add(floor)
  const stage = Object.assign(Object.create(Stage3D.prototype), { scene, world: new World(), setting: new Set([floor]),
    syncSounds() {} })
  const ended = []
  const old = { mesh: new Group(), end: () => ended.push('old block') }
  stage.add(old)
  stage.controllers.push({ end: () => ended.push('old keys') })
  stage.setLook = () => {}
  const fresh = { mesh: new Group() }
  const block = await stage.swap(async() => {
    // the old block is still seen while the new one is made, and its looks are no longer the stage's
    assert.ok(scene.children.includes(old.mesh))
    assert.equal(stage.setLook, undefined)
    stage.add(fresh)
    stage.controllers.push({ name: 'new keys' })
    return fresh
  })
  assert.equal(block, fresh)
  assert.deepEqual(stage.children, [fresh])
  assert.deepEqual(scene.children, [floor, fresh.mesh])
  assert.deepEqual(stage.controllers.map(({ name }) => name), ['new keys'])
  assert.deepEqual(ended, ['old keys', 'old block'])
})
