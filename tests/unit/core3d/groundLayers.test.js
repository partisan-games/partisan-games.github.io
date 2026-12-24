import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { groundLayers } from '/core3d/terrain/groundLayers.js'

test('ground layers reach the shader by name, with the world place, the slope and per-vertex cover, and go with the material', () => {
  const soil = new THREE.Texture(), stone = new THREE.Texture()
  const material = groundLayers(new THREE.MeshLambertMaterial(), {
    key: 'test-ground', textures: { soilMap: soil, stoneMap: stone }, attributes: { grassCover: 'float' },
    fragment: 'diffuseColor *= texture2D(soilMap, vGround) * vSlope * vGrassCover;',
  })
  const shader = {
    uniforms: {},
    vertexShader: THREE.ShaderLib.lambert.vertexShader,
    fragmentShader: THREE.ShaderLib.lambert.fragmentShader,
  }
  material.onBeforeCompile(shader)
  assert.equal(shader.uniforms.soilMap.value, soil)
  assert.equal(shader.uniforms.stoneMap.value, stone)
  assert.match(shader.vertexShader, /attribute float grassCover;/)
  assert.match(shader.vertexShader, /vGround = \(modelMatrix \* vec4\(transformed, 1\.\)\)\.xz;/)
  assert.match(shader.vertexShader, /vGrassCover = grassCover;/)
  assert.match(shader.fragmentShader, /uniform sampler2D stoneMap;/)
  assert.match(shader.fragmentShader, /varying float vGrassCover;/)
  assert.match(shader.fragmentShader, /diffuseColor \*= texture2D\(soilMap, vGround\)/)
  assert.doesNotMatch(shader.fragmentShader, /#include <map_fragment>/)
  assert.equal(material.customProgramCacheKey(), 'test-ground')

  let freed = 0
  soil.addEventListener('dispose', () => freed++)
  stone.addEventListener('dispose', () => freed++)
  material.dispose()
  assert.equal(freed, 2)
})
