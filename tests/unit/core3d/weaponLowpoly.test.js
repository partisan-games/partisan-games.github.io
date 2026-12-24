import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { rifleOriginal, rifle } from '/core3d/actor/weaponModels.js'

for (const [name, sourceModel, lightModel, expected] of [['Kar98k', rifleOriginal, rifle, 400]])
  test(`${name} lowpoly preserves the source grip frame while reducing its mesh`, async t => {
    t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
    const load = async file => {
      const raw = await readFile('assets/models/' + file)
      const buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)
      return file.endsWith('.glb') ? (await new GLTFLoader().parseAsync(buffer, '')).scene : new FBXLoader().parse(buffer, '')
    }
    const a = await load(sourceModel.file), b = await load(lightModel.file)
    const source = new Box3().setFromObject(a), light = new Box3().setFromObject(b)
    const tolerance = source.getSize(new Vector3()).length() * .002
    for (const corner of ['min', 'max']) for (const axis of ['x', 'y', 'z'])
      assert.ok(Math.abs(source[corner][axis] - light[corner][axis]) < tolerance, `${corner}.${axis} keeps the grip frame`)
    assert.deepEqual(lightModel.hold, sourceModel.hold)
    assert.equal(lightModel.angle, sourceModel.angle)
    assert.equal(lightModel.scale, sourceModel.scale)
    let triangles = 0
    b.traverse(part => {
      if (part.isMesh) triangles += (part.geometry.index ?? part.geometry.attributes.position).count / 3
    })
    assert.equal(triangles, expected)
  })
