import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('the worker stands on the ground with his rifle, and crouched too, though the clips were made on shorter legs', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')
  const { description, models } = await import('/core3d/actor/derived/ww2/ResistanceFighter.js')
  await requestModels(models)
  const { body, model } = makeCharacter(description)
  const lowest = key => {
    model.anim.mixer.stopAllAction()
    model.actions[key].reset().setEffectiveWeight(1).play()
    model.anim.mixer.setTime(0)
    model.place()
    model.mesh.updateMatrixWorld(true)
    let low = Infinity
    const point = new THREE.Vector3()
    for (const skin of model.mesh.getObjectsByProperty('isSkinnedMesh', true))
      for (let i = 0; i < skin.geometry.attributes.position.count; i++)
        low = Math.min(low, skin.localToWorld(skin.getVertexPosition(i, point)).y - body.feet)
    return low
  }
  assert.ok(Math.abs(lowest('idle')) < .015, `standing, his lowest point at ${lowest('idle')} m`)
  assert.ok(Math.abs(lowest('crouch')) < .015, `crouched, his lowest point at ${lowest('crouch')} m`)
})
