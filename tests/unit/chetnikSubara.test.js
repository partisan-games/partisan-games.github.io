import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

/** The figure's model file loads from disk, its pictures as blank ones. */
function modelFiles(t) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
}

/** What the shader of `material` is given when it is compiled. */
function compiled(material) {
  const shader = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <map_fragment>' }
  material.onBeforeCompile(shader)
  return shader
}

test('two Chetnik gunners, one with another face, each paint their own over the same shader', async t => {
  modelFiles(t)
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { sovietPartisanModel } = await import('/core3d/actor/derived/ww2/SovietPartisan.js')
  const { dressSubaraOf, subaraFaces } = await import('/core3d/actor/derived/ww2/ChetnikSubara.js')
  // his figure alone, without its clips
  const model = { ...sovietPartisanModel, animDict: {} }
  await requestModels([model])
  const figures = [subaraFaces.angular, undefined].map(face => {
    const figure = clone(loadedModel(model))
    dressSubaraOf(face)(figure)
    return compiled(figure.getObjectByProperty('isSkinnedMesh', true).material)
  })
  const [angular, own] = figures
  assert.equal(angular.uniforms.chetnikFaceShown.value, true)
  assert.equal(own.uniforms.chetnikFaceShown.value, false, 'his own face, unpainted')
  assert.ok(angular.uniforms.chetnikHairShown.value && own.uniforms.chetnikHairShown.value, 'both with the beard over it')
  assert.equal(angular.fragmentShader, own.fragmentShader, 'one program for both')
})
