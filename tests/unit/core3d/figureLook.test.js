import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel, requestModel } from '/core3d/assets/models.js'
import wearPartyArmband from '/core3d/actor/derived/ww2/partyArmband.js'

function modelFiles(t) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
}

const figure = async(t, file) => {
  modelFiles(t)
  const model = { file, prefix: 'character/soldier/' }
  await requestModel(model)
  return clone(loadedModel(model))
}

const skinOf = mesh => mesh.getObjectByProperty('isSkinnedMesh', true)

test('a figure is drawn from inside too, so its clothes do not show through where they are open', async t => {
  const agent = await figure(t, 'nazi-agent/model.fbx')
  const materials = []
  agent.traverse(part => part.isSkinnedMesh && materials.push(...[part.material].flat()))
  assert.ok(materials.length)
  assert.ok(materials.every(material => material.side === THREE.DoubleSide))
})

test('an SS figure wears its swastika in black on its armband, without the decal that hid it', async t => {
  const soldier = await figure(t, 'nazi/model.fbx')
  const before = skinOf(soldier).geometry.groups.reduce((sum, group) => sum + group.count, 0)
  wearPartyArmband(soldier)
  const skin = skinOf(soldier)
  const armband = skin.material.find(material => material.name === 'mat_19-278A3880.jpg')
  assert.match(armband.map.name, /nazi\/armband\.webp$/)
  // the decal on the right sleeve, nine triangles since the figure was decimated
  assert.equal(before - skin.geometry.groups.reduce((sum, group) => sum + group.count, 0), 27)
  // the officer's decal lost even its picture, a grey patch of twelve triangles
  const officer = await figure(t, 'nazi-officer/model.fbx')
  const patch = skinOf(officer).material.findIndex(material => material.name === 'mat_15-color_0.467440-0.467440-0.467440.jpg')
  wearPartyArmband(officer)
  assert.match(skinOf(officer).material.find(material => material.name === 'mat_5-27d6db40.jpg').map.name, /armband/)
  assert.ok(!skinOf(officer).geometry.groups.some(group => group.materialIndex === patch))
})

test('a woman in another of her looks wears its clothes over her first, and keeps the rest of her dress', async t => {
  modelFiles(t)
  const { inLook } = await import('/core3d/actor/derived/ww2/partisanFigure.js')
  const { danica } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ name: 'Material__02' }))
  const kept = []
  const figure = { looks: danica.looks, description: { dress: part => kept.push(part) } }
  const brown = inLook(figure, 'braon-pantalone')
  brown.description.dress(mesh, new Map())
  assert.deepEqual(kept, [mesh])
  assert.match(mesh.material.map.name, /braon-pantalone-2\.webp$/)
  assert.equal(inLook(figure, 'braon-pantalone'), brown)
})
