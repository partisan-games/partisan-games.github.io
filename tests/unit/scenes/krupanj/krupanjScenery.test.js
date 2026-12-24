import { test } from 'node:test'
import assert from 'node:assert/strict'

test('Krupanj reuses its scenery between frames, rebuilds on resize and keeps growth clear of actors', async t => {
  let imagesDrawn = 0, fillsFiltered = 0
  const contextOf = () => new Proxy({ filter: 'none' }, { get: (own, name) => {
    if (name === 'drawImage') return () => imagesDrawn++
    if (name === 'createLinearGradient' || name === 'createRadialGradient') return () => ({ addColorStop() {} })
    if (name === 'fill') return () => {
      if (own.filter !== 'none') fillsFiltered++
    }
    return () => {}
  } })
  // each canvas asks for its context once
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', contextOf)
  const canvas = document.createElement('canvas')
  canvas.id = 'canvas-2d'
  document.body.append(canvas)
  t.after(() => canvas.remove())
  const { default: Scenery, clearOfActors, growthClearOfActors, riverCourse } = await import('/scenes/krupanj/Scenery.js')
  for (const [width, height, yardHeight] of [[1920, 1200, 900], [960, 480, 450]]) {
    const river = riverCourse(width, height, yardHeight)
    assert.ok(river.length > 2)
    for (const { y, half } of river) {
      assert.ok(y - half > yardHeight, 'the river stays beyond the minefield')
      assert.ok(y + half < height, 'land remains on the farther bank')
    }
    assert.ok(Math.max(...river.map(p => p.y)) - Math.min(...river.map(p => p.y)) > 4, 'the watercourse bends')
  }
  assert.deepEqual(riverCourse(960, 450, 450), [], 'a short viewport keeps the river outside the view')
  const actors = [{ x: 140, y: 240, radius: 32 }, { x: 840, y: 40, radius: 170 }]
  assert.equal(clearOfActors(180, 240, 30, actors), false, 'growth cannot hide a mine')
  assert.equal(clearOfActors(760, 80, 60, actors), false, 'growth cannot hide the bunker')
  assert.equal(clearOfActors(400, 300, 30, actors), true)
  assert.equal(growthClearOfActors({ x: 120, y: 10, width: 40, height: 250 }, actors), false,
    'an upright canopy cannot hide an actor even when its root is elsewhere')
  assert.equal(growthClearOfActors({ x: 350, y: 10, width: 40, height: 250 }, actors), true)
  const scenery = new Scenery({ yard: { width: 960, height: 450 }, actors })
  for (const { image } of scenery.children) {
    Object.defineProperty(image, 'naturalWidth', { value: 128 })
    Object.defineProperty(image, 'naturalHeight', { value: 128 })
    image.width = image.height = 128
  }
  scenery.render()
  assert.ok(scenery.growth.every(placement => growthClearOfActors(placement, actors)))
  const original = scenery.picture.canvas
  const before = imagesDrawn
  for (let frame = 0; frame < 30; frame++) {
    scenery.update(1 / 30)
    scenery.render()
  }
  assert.equal(scenery.picture.canvas, original)
  assert.equal(fillsFiltered, 0, 'the pictures are filtered once, not every patch painted with them')
  assert.equal(scenery.builds, 1)
  assert.deepEqual([original.width, original.height], [canvas.width, canvas.height], 'copied to the screen pixel for pixel')
  assert.equal(imagesDrawn - before, 30, 'one cached picture per frame, instead of redrawing every plant and patch')
  canvas.width += 120
  scenery.render()
  assert.equal(scenery.builds, 2)
  assert.equal(scenery.picture.canvas.width, canvas.width)
})
