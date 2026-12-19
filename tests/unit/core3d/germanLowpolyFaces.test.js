import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { faces, snowDressOf, splinterDressOf } from '/core3d/actor/derived/ww2/GermanLowpoly.js'

// figures of one loaded model share its material
const atlas = Object.assign(new THREE.MeshStandardMaterial({ map: new THREE.Texture() }), { name: 'mat_0-1507eda0.jpg' })
const figure = () => new THREE.SkinnedMesh(new THREE.BufferGeometry(), atlas)

test('a face of the low-poly German is one small picture over the uniform of each of his dresses', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  const dressed = dress => {
    const mesh = figure()
    dress(mesh)
    return mesh.material
  }
  const smock = dressed(splinterDressOf(faces.narrow))
  const snow = dressed(snowDressOf(faces.narrow))

  assert.match(smock.map.name, /\/german-lowpoly\/splittertarn\/uniform\.webp$/)
  assert.match(snow.map.name, /\/german-lowpoly\/snow\/uniform\.webp$/)
  assert.match(smock.uniforms.germanFace.value.name, /\/german-lowpoly\/faces\/narrow\.webp$/)
  assert.equal(snow.uniforms.germanFace.value, smock.uniforms.germanFace.value, 'the face is loaded once for every dress')
  assert.equal(smock.customProgramCacheKey(), dressed(splinterDressOf(faces.older)).customProgramCacheKey(),
    'every face is drawn by one program')
  assert.equal(dressed(splinterDressOf(faces.narrow)), smock, 'figures with the same face share its material')
  assert.equal(dressed(splinterDressOf()).uniforms, undefined, 'his own face is the one in his atlas')
})
