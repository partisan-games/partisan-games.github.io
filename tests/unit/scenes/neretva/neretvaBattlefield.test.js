import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'

let Battlefield, canvas2d, viewport

before(async() => {
  createPageElements()
  ;({ default: Battlefield } = await import('/scenes/neretva/Battlefield.js'))
  ;({ canvas2d, viewport } = await import('/core/io/canvas2d.js'))
})

test('the battlefield and its background are painted once for a world of fractional height, and again as the army changes', t => {
  Object.assign(canvas2d, { width: 800, height: 591 })
  viewport.required = { width: 1280, height: 720 }
  t.after(() => {
    viewport.required = null
  })
  const painted = [], copied = []
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({ createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() {}, save() {}, restore() {}, setTransform() {}, drawImage() {} }))
  const background = name => ({ image: { complete: true, naturalWidth: 1536 }, render: () => painted.push(name) })
  const battlefield = new Battlefield()
  const screen = { drawImage: canvas => copied.push(canvas), save() {}, restore() {}, fillRect() {}, setTransform() {} }
  const render = () => battlefield.render(screen, viewport.width, viewport.height)
  battlefield.setFormation([], background('river'))
  render()
  render()
  assert.deepEqual(painted, ['river'])
  assert.equal(copied.length, 2)
  battlefield.setFormation([], background('trenches'))
  render()
  assert.deepEqual(painted, ['river', 'trenches'])
})
