import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Texture } from 'three'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import CoverSoldierSprite, { coverSoldierArt } from '/core3d/actor/soldiers/CoverSoldierSprite.js'
import ParachutistSprite, { parachutistArt } from '/core3d/actor/soldiers/ParachutistSprite.js'
import Parachutist from '/core/gameplay/bodies/characters/Parachutist.js'
import Body from '/core/gameplay/bodies/Body.js'
import frontEnemyArt from '/core/actor/soldiers/frontEnemyArt.js'

/** The size of a lossless WebP picture, from its header. */
const webpSize = file => {
  const bytes = readFileSync(`assets/images/${file}`)
  const bits = bytes.readUInt32LE(21)
  return { width: (bits & 0x3fff) + 1, height: (bits >> 14 & 0x3fff) + 1 }
}

const textures = () => ({ texture: new Texture(webpSize(coverSoldierArt.picture)),
  flashPicture: new Texture({ width: 19, height: 21 }) })
const { width, height, gutter } = coverSoldierArt
const xAt = (column, image) => (column * (width + 2 * gutter) + gutter) / image.width
const yAt = (row, image) => 1 - (row * (height + 2 * gutter) + gutter + height) / image.height

const run = (body, view, seconds, dt = 1 / 30) => {
  for (let t = 0; t < seconds; t += dt) {
    body.update(dt)
    view.update(dt)
  }
}

test('behind cover he is out of sight until he rises, his head just above it', () => {
  const body = new FrontSoldier({ y: .9 })
  const view = new CoverSoldierSprite(body, textures())
  body.moveTo({ x: 1, z: 0, cover: 1.2 })
  run(body, view, 1)
  assert.equal(view.whole.visible, false)
  assert.equal(view.upper.visible, false)
  body.fireAt(new Body())
  view.update(0)
  assert.equal(view.upper.visible, true)
  const head = view.upper.position.y + view.upper.scale.y
  assert.ok(Math.abs(head - (1.2 + coverSoldierArt.headroom)) < 1e-9)
})

test('in the open his whole figure stands on the ground and lies where he falls', () => {
  const body = new FrontSoldier({ y: .9 })
  const view = new CoverSoldierSprite(body, textures())
  assert.equal(view.whole.visible, true)
  assert.equal(view.mesh.position.y, 0)
  body.takeHit(body.health.maximum)
  run(body, view, 1)
  const { image, offset } = view.whole.material.map
  assert.equal(offset.x, xAt(3, image))
  assert.equal(offset.y, yAt(5, image))
})

test('standing in the open he is drawn as tall as the body that takes the hits', () => {
  const body = new FrontSoldier({ y: .9 })
  const view = new CoverSoldierSprite(body, textures())
  assert.notEqual(coverSoldierArt.picture, frontEnemyArt.rifleman.src)
  const standing = view.whole.scale.y * coverSoldierArt.standingPixels / height
  assert.ok(Math.abs(standing - body.size.height) < .01, `${standing} m`)
})

test('idle breathing completes a gentle cycle around a fixed boot anchor', () => {
  const body = new FrontSoldier({ y: .9 })
  const view = new CoverSoldierSprite(body, textures())
  const { offset } = view.whole.material.map
  const standing = offset.clone()
  const bootAnchor = view.whole.center.clone()
  const rest = view.whole.scale.y
  const heights = []
  for (let i = 0; i < 4; i++) {
    body.update(.7)
    view.update(.7)
    assert.deepEqual(offset, standing)
    assert.deepEqual(view.whole.center, bootAnchor)
    assert.equal(view.mesh.position.y, 0)
    heights.push(view.whole.scale.y)
  }
  assert.ok(heights[0] > rest && heights[1] > heights[0] && heights[2] < heights[1])
  assert.ok(Math.abs(heights[3] - rest) < 1e-9)
  body.update(.7)
  view.update(.7)
  body.fireAt(new Body())
  view.update(0)
  assert.equal(view.whole.scale.y, rest)
})

test('the billboard turns into the direction seen by the camera and walks through all four steps', () => {
  const body = new FrontSoldier({ y: .9 })
  const camera = new PerspectiveCamera()
  const view = new CoverSoldierSprite(body, { ...textures(), camera })
  body.moveTo({ x: 3, z: 0 })
  body.vx = body.speed
  const quarterStrideTime = coverSoldierArt.stride / 4 / body.vx
  const { image, offset } = view.whole.material.map
  for (let frame = 0; frame < 4; frame++) {
    view.update(quarterStrideTime * (frame === 0 ? .5 : 1))
    assert.equal(offset.x, xAt(frame, image))
    assert.equal(offset.y, yAt(2, image))
  }
  camera.rotateY(Math.PI)
  camera.updateMatrixWorld()
  view.update(0)
  assert.equal(offset.y, yAt(1, image))
})

test('the shot flash follows the muzzle in the open and above cover', () => {
  const body = new FrontSoldier({ y: .9 })
  const view = new CoverSoldierSprite(body, textures())
  body.target = new Body()
  body.setState('attack')
  view.update(0)
  assert.equal(view.flash.visible, true)
  const openHeight = view.flash.position.y
  body.goal = { x: 0, z: 0, cover: 1.2 }
  body.inCover = true
  view.update(0)
  assert.equal(view.flash.visible, true)
  assert.ok(view.flash.position.y > body.goal.cover && view.flash.position.y < openHeight)
  body.update(.09)
  view.update(.09)
  assert.equal(view.flash.visible, false)
})

test('a paratrooper shows his canopy only in the air', () => {
  const body = new Parachutist({ y: 10 })
  const size = webpSize(parachutistArt.picture)
  const view = new ParachutistSprite(body, { texture: new Texture(size) })
  assert.equal(view.mesh.visible, true)
  assert.equal(view.mesh.center.y, 0)
  assert.equal(view.mesh.position.y, body.feet)
  assert.ok(Math.abs(view.mesh.scale.y * 180 / size.height - body.size.height) < 1e-6)
  run(body, view, 5)
  assert.equal(body.landed, true)
  assert.equal(view.mesh.visible, false)
})
