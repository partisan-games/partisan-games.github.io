import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { markAt } from '/scenes/ostrelj/EnemyMarks.js'

const width = 800, height = 600
const camera = new THREE.PerspectiveCamera(60, width / height, .1, 1000)
camera.updateMatrixWorld()
// the camera looks along -z
const markOf = (x, y, z) => markAt(new THREE.Vector3(x, y, z).project(camera), width, height)

test('an enemy in view is marked over himself', () => {
  const mark = markOf(0, 2, -50)
  assert.equal(mark.onScreen, true)
  assert.equal(mark.x, width / 2)
  assert.ok(mark.y < height / 2)
})

test('an enemy out of view has an arrow at the edge of the screen the way to him', () => {
  const right = markOf(200, 0, -10)
  assert.equal(right.onScreen, false)
  assert.ok(right.x > width * .9 && right.x < width, `${right.x}`)
  assert.ok(Math.abs(right.angle) < .1)
  const left = markOf(-200, 0, -10)
  assert.ok(left.x < width * .1 && left.x > 0, `${left.x}`)
})

test('an enemy behind the gunner points the arrow his way, not the way the projection turns him', () => {
  const behindLeft = markOf(-5, 0, 30)
  assert.equal(behindLeft.onScreen, false)
  assert.ok(behindLeft.x < width / 2, `${behindLeft.x}`)
  const straightBehind = markOf(0, 0, 30)
  assert.ok(straightBehind.y > height * .9, `${straightBehind.y}`)
})
