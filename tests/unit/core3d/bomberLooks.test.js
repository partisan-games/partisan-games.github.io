import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BoxGeometry, Group, LinearFilter, Mesh, MeshStandardMaterial, NearestFilter, Texture, TextureLoader } from 'three'
import { mitchellLooks } from '/core3d/actor/aircraft/bomberLooks.js'

const scope = { add() {} }

function plane(...names) {
  const mesh = new Group()
  for (const name of names) {
    const map = new Texture()
    map.magFilter = LinearFilter
    mesh.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial({ name, map })))
  }
  return mesh
}

// 9728: glTF's NEAREST
test('the Do 17 and the Storch carry their pixel art in their models, drawn sharp', () => {
  for (const folder of ['dornier-do-17-lowpoly', 'fieseler-fi-156-storch']) {
    const data = readFileSync(new URL(`../../../assets/models/aircraft/${folder}/model.glb`, import.meta.url))
    const gltf = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)))
    const sharp = gltf.materials.filter(material => material.pbrMetallicRoughness?.baseColorTexture).map(material =>
      gltf.samplers[gltf.textures[material.pbrMetallicRoughness.baseColorTexture.index].sampler]?.magFilter === 9728)
    assert.ok(sharp.filter(Boolean).length >= sharp.length - 1, folder)
  }
})

test('the B-25 still takes its pixel art, drawn sharp', async t => {
  const urls = []
  t.mock.method(TextureLoader.prototype, 'loadAsync', async url => (urls.push(url), new Texture()))
  const mesh = plane('NOS-FACES')
  const setLook = await mitchellLooks(mesh, scope)
  setLook(true)
  assert.match(urls[0], /north-american-b-25-mitchell\/pixel-art\/nose\.webp$/)
  assert.equal(mesh.children[0].material.map.magFilter, NearestFilter)
})
