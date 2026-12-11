import test from 'node:test'
import assert from 'node:assert/strict'
import { NearestFilter, NearestMipmapLinearFilter, Texture } from 'three'
import { pixelate } from '/core3d/assets/pixelArt.js'

test('a pixel-art texture is sharp up close and takes the nearest pixel of a smaller copy from afar', () => {
  const texture = new Texture()
  assert.equal(pixelate(texture), texture)
  assert.equal(texture.magFilter, NearestFilter)
  assert.equal(texture.minFilter, NearestMipmapLinearFilter)
})
