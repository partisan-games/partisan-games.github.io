import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { looks } from '/core3d/actor/derived/ww2/SSSoldier.js'

/** The centres of the triangles of his pouches (`mat_9`) along x, behind him positive, as his file names them. */
const pouchCentres = skin => {
  const { geometry } = skin, materials = [skin.material].flat(), { position } = geometry.attributes
  const at = i => geometry.index ? geometry.index.getX(i) : i
  return geometry.groups.filter(group => /^mat_9-/.test(materials[group.materialIndex].name)).flatMap(group =>
    Array.from({ length: group.count / 3 }, (_, t) =>
      [0, 1, 2].reduce((sum, k) => sum + position.getX(at(group.start + t * 3 + k)), 0) / 3))
}

test('the SS rifleman wears no pouch on his back, which stood as a hump, and keeps those on his belt', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const bytes = await readFile('assets/models/character/soldier/nazi/model.fbx')
  const root = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  const skin = root.getObjectByProperty('isSkinnedMesh', true)
  const before = pouchCentres(skin)
  assert.ok(before.some(x => x > 0), 'his file has a pouch behind him')
  looks[1].dressOf({})(root, new Map())
  const after = pouchCentres(skin)
  assert.ok(after.every(x => x <= 0), 'none behind him')
  assert.equal(after.length, before.filter(x => x <= 0).length, 'every one in front')
})
