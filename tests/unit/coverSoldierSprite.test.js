import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Texture, TextureLoader, Vector3 } from 'three'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import CoverSoldierSprite, { coverSoldierArt, coverSoldierViews } from '/core3d/actor/soldiers/CoverSoldierSprite.js'
import ParachutistSprite, { parachutistArt, parachuteCollapseArt, parachutistLandingArt } from '/core3d/actor/soldiers/ParachutistSprite.js'
import Parachutist from '/core/gameplay/bodies/characters/Parachutist.js'
import Body from '/core/gameplay/bodies/Body.js'
import frontEnemyArt from '/core/actor/soldiers/frontEnemyArt.js'
import World from '/core/World.js'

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

test('the Drvar catalogue keeps one billboard soldier, his shared steps and selected combat atlas', async t => {
  t.mock.method(TextureLoader.prototype, 'loadAsync', async src => new Texture(src.endsWith('pucanje.png')
    ? { width: 19, height: 21 } : webpSize(src.split('/images/')[1])))
  const { soldiers } = await import('/catalog/stories/drvar.js')
  const story = soldiers.find(story => story.id === 'nemacki-vojnik-spreda')
  assert.deepEqual(story.looks.map(look => look.value), ['front', 'side'])
  assert.equal(story.art, coverSoldierArt)
  assert.equal(coverSoldierViews.front.parts[0], coverSoldierViews.side.parts[0])
  for (const combatView of ['front', 'side']) {
    const stage = { camera: new PerspectiveCamera(), controllers: [], add(body, view) {
      this.view = view
    } }
    const body = await story.create(stage, 1, combatView)
    const { view } = stage
    const art = coverSoldierViews[combatView]
    assert.equal(view.art, art)
    assert.equal(view.whole.visible, true)
    assert.equal(view.mesh.position.y, 0)
    assert.equal(view.whole.center.y, 1 - art.anchor.y / art.height)
    const pose = (sprite, sheet, column, row, top = 0, visibleHeight = sheet.height) => {
      const { map } = sprite.material
      assert.equal(map.repeat.x, sheet.width / map.image.width)
      assert.equal(map.repeat.y, visibleHeight / map.image.height)
      assert.equal(map.offset.x, (column * (sheet.width + 8) + 4) / map.image.width)
      assert.equal(map.offset.y, 1 - (row * (sheet.height + 8) + 4 + top + visibleHeight) / map.image.height)
    }
    pose(view.whole, art, 0, 0)
    body.setState('move')
    body.vx = body.speed
    view.update(coverSoldierArt.stride / body.speed * .375)
    assert.equal(view.whole.visible, false)
    assert.equal(view.walker.visible, true)
    pose(view.walker, coverSoldierArt, 1, 2)
    assert.equal(view.walker.center.y, 1 - coverSoldierArt.anchor.y / coverSoldierArt.height)
    assert.equal(view.walker.scale.y * coverSoldierArt.standingPixels / coverSoldierArt.height, body.size.height)
    body.setState('attack')
    view.update(0)
    assert.equal(view.walker.visible, false)
    assert.equal(view.whole.visible, true)
    assert.equal(view.flash.visible, true)
    pose(view.whole, art, 0, art.clips.attack.row)
    assert.equal(view.flash.position.x, (art.muzzle[0] - art.anchor.x) / view.pixelsPerMeter)
    body.goal = { x: body.x, z: body.z, cover: 1.1 }
    body.inCover = true
    view.update(0)
    assert.equal(view.whole.visible, false)
    assert.equal(view.upper.visible, true)
    const top = art.coverTop?.attack ?? 17
    pose(view.upper, art, 0, art.clips.attack.row, top, view.upperHeight)
    assert.ok(view.flash.position.y > body.goal.cover)
    body.inCover = false
    body.takeHit(1)
    view.update(0)
    pose(view.whole, art, 0, art.clips.hit.row)
    assert.equal(view.flash.visible, false)
    body.takeHit(body.health.maximum)
    body.update(1)
    view.update(1)
    pose(view.whole, art, 3, art.clips.dead.row)
    view.update(1)
    pose(view.whole, art, 3, art.clips.dead.row)
  }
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

test('the paratrooper catalogue story loads only its own art and collapsing canvas', async t => {
  const loaded = []
  t.mock.method(TextureLoader.prototype, 'loadAsync', async src => {
    loaded.push(src)
    const picture = [parachutistArt.picture, parachuteCollapseArt.picture, parachutistLandingArt.picture].find(path => src.endsWith(path))
    return new Texture(webpSize(picture))
  })
  const { soldiers } = await import('/catalog/stories/drvar.js')
  const objects = []
  const body = await soldiers.find(story => story.id === 'nemacki-padobranac').create({
    add: (...added) => objects.push(...added),
  })
  const view = objects.find(object => object instanceof ParachutistSprite)
  assert.deepEqual(objects, [body, view], 'no ground fighter is created by this story')
  assert.equal(loaded.length, 3)
  assert.ok(loaded.some(src => src.endsWith(parachutistArt.picture)))
  assert.ok(loaded.some(src => src.endsWith(parachuteCollapseArt.picture)))
  assert.ok(loaded.some(src => src.endsWith(parachutistLandingArt.picture)))
  assert.equal(view.mesh.children.length, 3)
  body.setState('collapse')
  view.update(0)
  assert.equal(view.canopy.visible, false)
  assert.equal(view.cloth.visible, true)
  assert.equal(view.landedMan.visible, true)
  assert.equal(objects.length, 2, 'landing does not add or replace the character')
  view.update(4)
  assert.equal(view.cloth.visible, false)
  assert.equal(view.landedMan.visible, true, 'the same man remains after his canvas disappears')
})

for (const killed of [false, true]) test(`the same parachutist draws ${killed ? 'his casualty fall' : 'a short touchdown directly into a lasting bowed crouch'}`, () => {
  const body = new Parachutist({ x: 4, z: -2, y: 10, groundAt: () => 1.25 })
  const landingTexture = new Texture(webpSize(parachutistLandingArt.picture))
  assert.deepEqual([landingTexture.image.width, landingTexture.image.height], [1856, 432])
  const view = new ParachutistSprite(body, {
    texture: new Texture(webpSize(parachutistArt.picture)),
    collapseTexture: new Texture(webpSize(parachuteCollapseArt.picture)), landingTexture,
  })
  const sprite = view.landedMan
  assert.equal(sprite.visible, false)
  body.takeHit(killed ? body.health.maximum : 10)
  body.y = 1.25 + body.size.height / 2
  body.update(0)
  view.update(0)
  assert.equal(view.canopy.visible, false)
  assert.equal(sprite.visible, true)
  assert.deepEqual(sprite.position.toArray(), [4, 1.25, -2])
  assert.equal(view.landingFinished, false, 'the game cannot replace the man on first contact')
  const frames = new Set()
  const times = killed ? [.05, .2, .4, .7] : [.05, .1, .2, .35]
  for (const time of times) {
    const dt = time - view.collapseAge
    body.update(dt)
    view.update(dt)
    assert.equal(view.landedMan, sprite, 'the same sprite object and person persists')
    assert.equal(sprite.visible, true)
    const { map } = sprite.material
    assert.deepEqual(map.repeat.toArray(), [224 / 1856, 208 / 432])
    assert.equal(map.offset.y, 1 - ((killed ? 216 : 0) + 4 + 208) / 432)
    frames.add(Math.round((map.offset.x * 1856 - 4) / 232))
  }
  assert.deepEqual([...frames], killed ? [0, 1, 2, 3] : [0, 1, 6, 7], 'living landing skips the roll and recovery')
  if (!killed) {
    const crouch = sprite.material.map.offset.toArray()
    view.update(.15)
    assert.deepEqual(sprite.material.map.offset.toArray(), crouch, 'the bowed crouch is held after half a second')
  }
  view.update(4)
  assert.equal(view.cloth.visible, false)
  assert.equal(sprite.visible, true)
  assert.equal(view.landingFinished, true)
  const final = sprite.material.map.offset.toArray()
  view.update(1)
  assert.deepEqual(sprite.material.map.offset.toArray(), final, 'final crouch or casualty is held')
  assert.deepEqual(landingTexture.repeat.toArray(), [1, 1])
  view.detachSoldier()
  view.update(.1)
  assert.equal(sprite.visible, false, 'the game transfer cannot leave a second man behind')
})

test('a fatal hit during landing interrupts recovery and never returns to the healthy crouch', () => {
  const body = new Parachutist({ y: .9 })
  const view = new ParachutistSprite(body, {
    texture: new Texture(webpSize(parachutistArt.picture)), landingTexture: new Texture(webpSize(parachutistLandingArt.picture)),
  })
  view.update(.5)
  body.takeHit(body.health.maximum)
  view.update(0)
  assert.equal(view.deathAge, 0)
  const { map } = view.landedMan.material
  assert.equal(map.offset.y, 1 - (216 + 4 + 208) / 432)
  view.update(2)
  const final = map.offset.toArray()
  view.update(2)
  assert.deepEqual(map.offset.toArray(), final)
  assert.equal(view.landedMan.visible, true)
})

for (const killed of [false, true]) test(`the canvas collapses separately from ${killed ? 'a casualty' : 'the living soldier'} and retires after the body transfer`, () => {
  const body = new Parachutist({ x: 4, z: -2, y: 10, groundAt: () => 1.25 })
  const source = new Texture(webpSize(parachuteCollapseArt.picture))
  assert.deepEqual([source.image.width, source.image.height], [1696, 264])
  const view = new ParachutistSprite(body, {
    texture: new Texture(webpSize(parachutistArt.picture)), collapseTexture: source,
  })
  assert.equal(view.cloth.visible, false)
  if (killed) body.takeHit(body.health.maximum)
  body.y = 1.25 + body.size.height / 2
  body.update(0)
  view.update(0)
  assert.equal(view.canopy.visible, false)
  assert.equal(view.cloth.visible, true)
  const world = new World()
  world.add(body, view)
  world.remove(body)
  const frames = new Set()
  for (const time of [0, .3, .7, 1.2, 1.6]) {
    world.update(time - view.collapseAge)
    const { map } = view.cloth.material
    const frame = Math.round((map.offset.x * map.image.width - 4) / 424)
    frames.add(frame)
    assert.deepEqual(map.repeat.toArray(), [416 / 1696, 256 / 264])
    assert.equal(view.canopy.visible, false, 'the old picture never shrinks the attached man with the cloth')
  }
  assert.equal(frames.size, 4)
  assert.ok(Math.abs(view.cloth.position.y - body.feet) < 1e-9, 'collapsed cloth rests at the soldier’s feet level')
  assert.equal(view.cloth.position.z, body.z, 'cloth and boots share the same ground depth')
  const paused = [view.collapseAge, view.cloth.position.y]
  world.update(0)
  assert.deepEqual([view.collapseAge, view.cloth.position.y], paused)
  world.update(1.1)
  assert.ok(view.cloth.material.opacity > 0 && view.cloth.material.opacity < 1)
  world.update(.4)
  assert.equal(view.collapseFinished, true)
  assert.equal(view.cloth.visible, false)
  assert.equal(body.dead, killed)
  assert.deepEqual([source.repeat.x, source.repeat.y], [1, 1], 'shared source texture is untouched')
  let disposed = 0
  for (const sprite of [view.canopy, view.cloth]) {
    sprite.material.addEventListener('dispose', () => disposed++)
    sprite.material.map.addEventListener('dispose', () => disposed++)
  }
  view.dispose()
  assert.equal(disposed, 4)
})

test('collapsed canvas stays on the projected boot baseline from different catalogue angles', () => {
  const body = new Parachutist({ x: 4, z: -2, y: 2.15, groundAt: () => 1.25 })
  body.setState('landed')
  const view = new ParachutistSprite(body, {
    texture: new Texture(webpSize(parachutistArt.picture)),
    collapseTexture: new Texture(webpSize(parachuteCollapseArt.picture)),
    landingTexture: new Texture(webpSize(parachutistLandingArt.picture)),
  })
  view.update(1.6)
  const feet = new Vector3(body.x, body.feet, body.z)
  for (const offset of [[8, 2, 6], [-6, 8, 5], [0, 4, -8]]) {
    const camera = new PerspectiveCamera(60, 1, .1, 100)
    camera.position.copy(feet).add(new Vector3(...offset))
    camera.lookAt(feet)
    camera.updateMatrixWorld()
    view.cloth.onBeforeRender(null, null, camera)
    const cloth = view.cloth.getWorldPosition(new Vector3())
    assert.ok(Math.abs(cloth.y - body.feet) < 1e-9, 'canvas rests on the same ground as the boots')
    const projectedCloth = cloth.project(camera), projectedFeet = feet.clone().project(camera)
    assert.ok(Math.abs(projectedCloth.y - projectedFeet.y) < 1e-9, 'sideways drift does not project below the feet')
    assert.ok(projectedCloth.x > projectedFeet.x, 'canvas drifts visibly sideways')
  }
})
