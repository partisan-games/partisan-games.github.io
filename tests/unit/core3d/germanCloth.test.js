import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Color, LoadingManager, NearestFilter, Texture, TextureLoader } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { germanClothDress, germanClothMap } from '/core3d/actor/characters/germanCloth.js'
import { catalogueFaces, withFace } from '/core3d/actor/derived/ww2/GermanLowpoly.js'

test('civilian dyes share one atlas and a helmet-free rig while keeping skin, leather and opacity', async t => {
  const requested = []
  t.mock.method(TextureLoader.prototype, 'load', path => {
    requested.push(path)
    return new Texture()
  })
  const manager = new LoadingManager()
  manager.addHandler(/./, { setPath() {}, load: () => new Texture() })
  const bytes = await readFile('assets/models/character/soldier/german-lowpoly/model.fbx')
  const source = new FBXLoader(manager).parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  const first = clone(source), second = clone(source), third = clone(source)
  const skin = mesh => mesh.getObjectByProperty('isSkinnedMesh', true)
  const original = skin(source), { bones } = skin(first).skeleton
  const corners = mesh => (mesh.geometry.index ?? mesh.geometry.attributes.position).count
  const brown = germanClothDress({ coat: 0x6b4f3a, trousers: 0x3a2f2a, head: 0xd9d3c3 })
  brown(first)
  brown(second)
  germanClothDress({ coat: 0x5d5a52 })(third)
  assert.equal(skin(first).skeleton.bones, bones)
  assert.equal(corners(original) / 3, 732, 'original body stays intact')
  assert.ok(corners(skin(first)) < corners(original), 'no extra body is introduced')
  assert.equal(skin(first).geometry, skin(second).geometry)
  const materialOf = figure => Array.isArray(skin(figure).material) ? skin(figure).material[0] : skin(figure).material
  const material = materialOf(first)
  assert.equal(material, materialOf(second))
  assert.equal(material.map, materialOf(third).map)
  assert.equal(material.map.minFilter, NearestFilter)
  assert.equal(material.map.generateMipmaps, false, 'categorical alpha is never averaged')
  assert.equal(requested.filter(path => path.endsWith(germanClothMap)).length, 1)
  const shader = { uniforms: {}, fragmentShader: '#include <map_fragment>\n#include <color_fragment>' }
  material.onBeforeCompile(shader)
  assert.ok(shader.uniforms.civilianCoat.value.equals(new Color(0x6b4f3a)))
  assert.ok(shader.uniforms.civilianHead.value.equals(new Color(0xd9d3c3)))
  assert.match(shader.fragmentShader, /vec3 dye = vec3\(1\.0\)/, 'zero mask leaves the original RGB')
  assert.match(shader.fragmentShader, /diffuseColor.a = opacity/, 'mask alpha is never transparency')
  const alternate = clone(source)
  const older = catalogueFaces.find(({ id }) => id === 'starije').value
  withFace(germanClothDress({ coat: 0x6b4f3a, trousers: 0x3a2f2a }), older)(alternate)
  const faceShader = { uniforms: {}, fragmentShader: '#include <map_fragment>\n#include <color_fragment>' }
  materialOf(alternate).onBeforeCompile(faceShader)
  assert.ok(faceShader.uniforms.germanFace, 'a face works over civilian clothes too')
  assert.ok(faceShader.uniforms.civilianCoat, 'a face change keeps the cloth shader')
})
