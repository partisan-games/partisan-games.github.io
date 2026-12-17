import { test, before, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'
import Terrain from '/scenes/uprising/Terrain.js'

let Battlefield, placeOrder
const drawn = []

/** A 2D context that keeps the images it draws; happy-dom has none. */
const context = new Proxy({ drawImage: image => drawn.push(image), createLinearGradient: () => ({ addColorStop() {} }) },
  { get: (target, name) => target[name] ?? (() => ({ setTransform() {} })), set: () => true })

before(async() => {
  createPageElements()
  mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  ;({ default: Battlefield, placeOrder } = await import('/scenes/uprising/Battlefield.js'))
})

/** A battlefield whose pictures have loaded. */
function loaded() {
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 600
  const field = new Battlefield({ canvas, groundY: 450, terrain: new Terrain({ floorY: 480 }) })
  placeOrder.forEach((id, index) => field.placeAt(index))
  for (const { image } of field.places)
    Object.defineProperties(image, { complete: { value: true }, naturalWidth: { value: 1536 }, naturalHeight: { value: 1024 } })
  return field
}

test('every match begins at Grahovo, as played again, and each round is fought on the next place', () => {
  const shown = []
  for (const match of [loaded(), loaded()])
    for (let round = 0; round < 3; round++) {
      match.startRound()
      shown.push(placeOrder[match.places.indexOf(match.place)])
    }
  assert.deepEqual(shown, [...placeOrder, ...placeOrder])
})

test('only the place shown loads before the start; each round makes the next, to load while it is fought', () => {
  const canvas = document.createElement('canvas')
  const field = new Battlefield({ canvas, groundY: 450, terrain: new Terrain({ floorY: 480 }) })
  assert.equal(field.places.length, 1)
  field.startRound()
  assert.equal(field.places.length, 2)
})

test('only the place being fought on is heard burning', () => {
  const field = loaded()
  field.startRound()
  for (const place of field.places) assert.equal(place.fireSound.desired, place === field.place)
})
