import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { showCrosshair, hideCrosshair } from '/core/io/crosshair.js'
import { iconImages } from '/core/io/icons.js'
import { ImageUtils } from '@gltf-transform/core'
import { EXTTextureWebP } from '@gltf-transform/extensions'

test('aiming with the mouse, the pointer is the same sight a first-person view shows, pointing with its middle', async() => {
  const image = await readFile(`assets/images/${iconImages.sight}`)
  EXTTextureWebP.register()
  const [width, height] = ImageUtils.getSize(image, ImageUtils.getMimeType(image))
  const x = width / 2, y = height / 2
  showCrosshair()
  assert.equal(document.body.style.cursor, `url(/assets/images/${iconImages.sight}) ${x} ${y}, crosshair`)
  hideCrosshair()
  assert.equal(document.body.style.cursor, '')
})
