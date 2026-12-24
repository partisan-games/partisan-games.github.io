import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import Vector from '/core/Vector.js'
import { overlaps, isInside } from '/core/collision/rectangles.js'
import { findFarthestPoints, smoothstep } from '/core/utils/math.js'
import { randomInt, getRandomCoords, seeded } from '/core/utils/random.js'
import Maze from '/core3d/mazes/Maze.js'
import * as algorithms from '/core3d/mazes/algorithms.js'

let granice, canvas2d

before(async() => {
  createPageElements()
  granice = await import('/core/utils/bounds.js')
  canvas2d = document.getElementById('canvas-2d')
  canvas2d.width = 800
  canvas2d.height = 600
})

const box = (x, y, size = 10) => ({ x, y, width: size, height: size })

test('Vector measures distance in 3D and set changes only given axes', () => {
  const v = new Vector(1, 2, 3)
  v.set({ y: 0 })
  assert.deepEqual([v.x, v.y, v.z], [1, 0, 3])
  assert.equal(new Vector().distanceTo({ x: 3, y: 4, z: 0 }), 5)
})

test('sudar detects overlap but not boxes that only touch', () => {
  assert.equal(overlaps(box(0, 0), box(5, 5)), true)
  assert.equal(overlaps(box(0, 0), box(10, 0)), false)
  assert.equal(overlaps(box(0, 0), box(50, 50)), false)
})

test('unutar is true only strictly inside the box', () => {
  assert.equal(isInside({ x: 0, y: 0 }, box(0, 0)), true)
  assert.equal(isInside({ x: 5, y: 0 }, box(0, 0)), false)
})

test('screen bounds: a thing is off the screen once wholly past its edge', () => {
  const { exitedRightFully, offScreen } = granice
  assert.equal(exitedRightFully(box(canvas2d.width + 1, 0)), false)
  assert.equal(exitedRightFully(box(canvas2d.width + 6, 0)), true)
  assert.equal(offScreen(box(400, 300)), false)
})

test('nasumicnoOkruglo returns whole numbers including both limits', () => {
  const results = new Set(Array.from({ length: 500 }, () => randomInt(1, 3)))
  assert.deepEqual([...results].sort(), [1, 2, 3])
})

test('nadjiNajdaljeTacke returns the two farthest points, left one first', () => {
  const points = [{ x: 5, y: 5 }, { x: 10, y: 0 }, { x: 0, y: 0 }, { x: 6, y: 4 }]
  assert.deepEqual(findFarthestPoints(points), [{ x: 0, y: 0 }, { x: 10, y: 0 }])
  assert.deepEqual(findFarthestPoints([{ x: 1, y: 1 }]), [])
})

test('seeded repeats its numbers from the same seed, so a level lies the same each game', () => {
  const first = seeded(1944), again = seeded(1944), other = seeded(1943)
  const numbers = Array.from({ length: 20 }, first)
  assert.deepEqual(Array.from({ length: 20 }, again), numbers)
  assert.notDeepEqual(Array.from({ length: 20 }, other), numbers)
  assert.ok(numbers.every(n => n >= 0 && n < 1))
  assert.equal(numbers[0], 0.9894698911812156, 'the levels laid out by it keep their layout')
})

test('smoothstep eases a share in and out and holds it within 0 and 1', () => {
  assert.equal(smoothstep(-1), 0)
  assert.equal(smoothstep(.5), .5)
  assert.equal(smoothstep(2), 1)
  assert.ok(smoothstep(.1) < .1 && smoothstep(.9) > .9)
})

test('getRandomCoords covers the grid inside the margin and respects n', () => {
  const all = getRandomCoords({ width: 300, height: 200, fieldSize: 100 })
  assert.equal(all.length, 6)
  assert.equal(getRandomCoords({ n: 2, width: 300, height: 200, fieldSize: 100 }).length, 2)
})

const reachableCells = maze => {
  const seen = new Set([maze.first_cell])
  const queue = [maze.first_cell]
  while (queue.length)
    for (const next of Object.values(queue.shift().links))
      if (!seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
  return seen.size
}

const linkCount = maze => [...maze.each_cell()].reduce((sum, cell) => sum + cell.links_length, 0) / 2

// recursive division leaves open rooms by design, so it may contain loops
const { recursiveDivision, ...perfectAlgorithms } = algorithms

for (const [name, algorithm] of Object.entries(perfectAlgorithms))
  test(`${name} builds a perfect maze: every cell reachable, no loops`, () => {
    const maze = new Maze({ rows: 8, columns: 6, algorithm })
    assert.equal(reachableCells(maze), maze.size)
    assert.equal(linkCount(maze), maze.size - 1)
  })

test('recursiveDivision leaves every cell reachable', () => {
  const maze = new Maze({ rows: 8, columns: 6, algorithm: recursiveDivision })
  assert.equal(reachableCells(maze), maze.size)
})
