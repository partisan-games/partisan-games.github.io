import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import { description, models } from '/core3d/actor/derived/ww2/SSSoldier.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('the reduced SS rifleman keeps his load budget and plays every combat pose with his rifle', async t => {
  t.mock.method(console, 'warn', () => {})
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, ready) => {
    const texture = new THREE.Texture({ width: 256, height: 256 })
    queueMicrotask(() => ready?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const bytes = await readFile('assets/models/character/soldier/nazi/model.fbx')
  assert.ok(bytes.length < 420000, 'the original detailed body stays within its reduced file budget')
  await requestModels(models)
  const loaded = loadedModel(description.model)
  let triangles = 0
  loaded.traverse(part => {
    if (part.isSkinnedMesh) triangles += (part.geometry.index ?? part.geometry.attributes.position).count / 3
  })
  assert.ok(triangles > 5000 && triangles <= 5600)
  const { model } = makeCharacter(description)
  assert.ok(model.anim.twoHandedWeapon, 'his rifle is fitted to the hands')
  for (const state of Object.keys(description.animDict)) {
    const action = model.anim.actions[state]
    assert.ok(action, state)
    for (const phase of [.2, .65]) {
      model.anim.mixer.stopAllAction()
      action.reset().setEffectiveWeight(1).play()
      model.anim.mixer.update(action.getClip().duration * phase)
      model.anim.grip.fitHands()
      model.mesh.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(model.mesh, true)
      assert.ok([...box.min, ...box.max].every(Number.isFinite), `${state} has finite skin and weapon bounds`)
      assert.ok(box.getSize(new THREE.Vector3()).length() < 4, `${state} keeps limbs and weapon together`)
    }
  }
  model.end?.()
})
