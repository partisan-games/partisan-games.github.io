import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadImages } from '../helpers/images.js'

before(createPageElements)

test('a top-down player accumulates cached damage without a whole-plane flash and repairs without changing its silhouette or hit box', async t => {
  const { default: FighterBomber } = await import('/core/gameplay/bodies/aircraft/FighterBomber.js')
  const { default: FighterBomberSprite } = await import('/core/actor/aircraft/FighterBomberSprite.js')
  const { topProjection } = await import('/core/actor/projection.js')
  loadImages(t, { 'spitfire-top.webp': [450, 365], 'aircraft-top-damage.webp': [792, 264] })
  const createElement = document.createElement.bind(document)
  const canvases = []
  t.mock.method(document, 'createElement', (tag, ...args) => {
    if (tag !== 'canvas') return createElement(tag, ...args)
    const canvas = { layers: [], getContext() {
      return { drawImage(image, ...area) {
        canvas.layers.push({ image, area, blend: this.globalCompositeOperation })
      } }
    } }
    canvases.push(canvas)
    return canvas
  })
  const body = new FighterBomber()
  const view = new FighterBomberSprite(body, { src: 'game-ready/avioni/spitfire-top.webp', projection: topProjection({ pxPerMeter: 14 }) })
  await view.imageLoaded
  const size = structuredClone(body.size)
  assert.equal(view.picture, view.image)
  body.takeHit(1)
  view.update(0)
  const drawn = []
  const ctx = { filter: 'none', globalAlpha: 1, save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage(image) {
    drawn.push({ image, filter: this.filter })
  } }
  view.render(ctx)
  assert.equal(drawn[0].filter, 'none', 'a hit must not brighten the entire aircraft')
  await null
  const light = view.picture
  assert.notEqual(light, view.image)
  assert.deepEqual([light.width, light.height], [view.image.naturalWidth, view.image.naturalHeight])
  assert.equal(light.layers[1].blend, 'source-atop', 'damage stays within the original aircraft alpha')
  assert.equal(view.picture, light, 'drawing another frame reuses the composed picture')
  body.shield = 1
  body.takeHit(1)
  view.update(0)
  assert.equal(view.picture, light, 'a shielded hit adds no damage')
  body.shield = 0
  body.takeHit(body.health.maximum / 2)
  view.update(0)
  const heavy = view.picture
  assert.notEqual(heavy, light)
  assert.deepEqual(heavy.layers.slice(0, 2), light.layers, 'earlier holes are carried into heavier damage')
  body.repair(1)
  assert.equal(view.picture, view.image)
  body.takeHit(body.health.maximum)
  view.update(0)
  const dead = view.picture
  assert.deepEqual(dead.layers.slice(0, 3), heavy.layers, 'destruction keeps all earlier damage')
  assert.equal(view.picture, dead)
  assert.deepEqual(body.size, size)
  assert.equal(canvases.length, 3, 'only three stage pictures are built, never one per frame')
})
