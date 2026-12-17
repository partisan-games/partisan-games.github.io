import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { groundTexture } from '/core3d/helpers.js'

test('a ground picture is in true colours, smooth close up and sharp at a slant', () => {
  const ground = groundTexture({ file: 'terrain/dirt.jpg', repeat: 40 })
  assert.equal(ground.colorSpace, THREE.SRGBColorSpace)
  assert.equal(ground.magFilter, THREE.LinearFilter)
  assert.equal(ground.minFilter, THREE.LinearMipmapLinearFilter)
  assert.equal(ground.anisotropy, 8)
  assert.equal(ground.repeat.x, 40)
  assert.equal(groundTexture({ file: 'terrain/dirt.jpg', anisotropy: 4 }).anisotropy, 4)
})
