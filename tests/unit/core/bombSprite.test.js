import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadImages } from '../helpers/images.js'

test('a bomb is drawn as long in metres in every game, so it shrinks with the plane that drops it', async t => {
  createPageElements()
  loadImages(t, { 'items/bomba.png': [48, 114] })
  const { default: BombSprite, bombLength } = await import('/core/actor/projectiles/BombSprite.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const body = { x: 0, y: 10, yaw: 0, pitch: 0, state: 'idle', bursts: 0 }
  for (const pxPerMeter of [30.8, 20]) {
    const sprite = new BombSprite(body, { projection: sideProjection({ pxPerMeter, groundY: 400 }), camera: null })
    await sprite.imageLoaded
    assert.ok(Math.abs(sprite.height - bombLength * pxPerMeter) < 1e-9)
    assert.ok(Math.abs(sprite.width / sprite.height - 48 / 114) < 1e-9, 'in its proportions')
  }
})
