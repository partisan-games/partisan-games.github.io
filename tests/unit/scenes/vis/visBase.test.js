import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'
import { loadImages } from '../../helpers/images.js'

let canvas2d

before(async() => {
  createPageElements()
  canvas2d = (await import('/core/io/canvas2d.js')).default
})

test('the base comes down from above the screen at its speed and stops before its top shows', async t => {
  loadImages(t, { '/scenery/vis/baza.webp': [1536, 1024] })
  const { default: Baza } = await import('/scenes/vis/Baza.js')
  const base = new Baza({ speed: 100, area: { left: 0, top: 0, width: canvas2d.width } })
  base.update(1)
  assert.equal(base.arrived, false, 'the runway cannot be reached before the image loads')
  await base.imageLoaded
  assert.equal(base.y + base.height, 0, 'the entire island starts above the screen')
  assert.equal(base.width, canvas2d.width)
  assert.equal(base.height, canvas2d.width / 1536 * 1024)
  base.update(1)
  assert.equal(base.y + base.height, 100, 'only one second of movement has entered the frame')
  for (let i = 0; i < base.height; i++) base.update(1)
  assert.ok(base.y < 0 && base.y + 100 >= 0)
})
