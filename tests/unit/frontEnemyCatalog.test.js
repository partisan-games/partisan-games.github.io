import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'
import { loadAtlas } from './helpers/atlas.js'

let stories
before(async() => {
  createPageElements()
  ;({ soldiers: stories } = await import('/catalog/stories/otpisani.js'))
})

test('the remaining enemy candidates remain individually selectable', () => {
  const ids = ['otpisani-strelac', 'otpisani-strazar']
  const selected = ids.map(id => stories.find(story => story.id === id))
  assert.ok(selected.every(Boolean))
  assert.equal(new Set(selected).size, 2)
  assert.ok(selected.every(story => !story.looks), 'distinct roles must not be hidden under skins')
})

for (const [id, marking] of [['otpisani-strelac', 'rifleman'], ['otpisani-strazar', 'sentry']])
  test(`the redrawn ${marking} reads all six action rows inside the atlas margins`, () => checkActionRows(id, marking))

test('the covered gunner shares his crouch, steps, long burst and terminal fall with the game view', async() => {
  const { sideProjection } = await import('/core/actor/projection.js')
  const story = stories.find(({ id }) => id === 'otpisani-mitraljezac')
  let view
  const stage = { width: 800, height: 600, cameraX: 0, cameraY: 0,
    projection: sideProjection({ pxPerMeter: 100, groundY: 500 }),
    add(_, sprite) {
      view = sprite
    } }
  const body = story.create(stage, story.way)
  loadAtlas(view.clip, 1184, 1584)
  Object.defineProperties(view.flash, { naturalWidth: { value: 32 }, naturalHeight: { value: 32 } })
  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args) }
  assert.deepEqual(body.states, ['idle', 'move', 'aim', 'attack', 'dead'])
  const renderRow = row => {
    draws.length = 0
    view.render(ctx)
    assert.equal(draws[0][0], view.clip.image)
    assert.equal(draws[0][2], row * 264 + 4)
  }
  renderRow(0)
  assert.ok(Math.abs(view.targetHeight - 125) < 2, 'low kneeling keeps its physical scale')
  const ground = view.y + view.height / 2
  for (const [yaw, row] of [[Math.PI, 1], [0, 2]]) {
    body.yaw = yaw
    body.setState('move')
    body.update(.2)
    view.update(.2)
    renderRow(row)
    assert.equal(view.y + view.height / 2, ground)
    assert.ok(Number.isFinite(view.animation.time))
  }
  body.setState('attack')
  assert.ok(Math.abs(view.targetHeight - 136) < 1, 'raised kneeling keeps its physical scale')
  for (let i = 0; i < 19; i++) {
    body.update(.1)
    view.update(.1)
    renderRow(3)
    assert.equal(draws.length, 2, 'repeated flashes and recoil continue through the long preview burst')
  }
  body.update(.15)
  view.update(.15)
  assert.equal(body.state, 'idle', 'the catalogue burst ends after two seconds')
  renderRow(0)
  body.takeHit(.1)
  view.update(0)
  renderRow(4)
  body.takeHit(10)
  body.update(2)
  view.update(2)
  renderRow(5)
  assert.deepEqual(draws[0].slice(1, 5), [892, 1324, 288, 256])
  assert.equal(draws.length, 1, 'no firing effect remains after death')
  body.setState('attack')
  assert.equal(body.state, 'dead')
})

test('the automatar walks, sustains a burst, reacts to hits and keeps his final fallen pose', async() => {
  const { sideProjection } = await import('/core/actor/projection.js')
  const { default: FrontSoldier, occupier } = await import('/core/gameplay/bodies/soldiers/FrontSoldier.js')
  const { default: FrontSoldierSprite } = await import('/core/actor/soldiers/FrontSoldierSprite.js')
  const { default: frontEnemyArt } = await import('/core/actor/soldiers/frontEnemyArt.js')
  const story = stories.find(({ id }) => id === 'otpisani-automatar')
  let view
  const stage = { width: 800, height: 600, cameraX: 0, cameraY: 0,
    projection: sideProjection({ pxPerMeter: 100, groundY: 500 }),
    add(_, sprite) {
      view = sprite
    } }
  const body = story.create(stage, story.way)
  loadAtlas(view.clip, 1056, 1584)
  Object.defineProperties(view.flash, { naturalWidth: { value: 32 }, naturalHeight: { value: 32 } })
  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args) }
  assert.equal(view.height, 180)
  assert.equal(view.clip.art.standingPixels, 231)
  for (const [yaw, name] of [[Math.PI, 'walkLeft'], [0, 'walkRight']]) {
    body.yaw = yaw
    body.setState('move')
    body.update(.2)
    view.update(.2)
    assert.equal(view.animation.name, name)
    assert.ok(Number.isFinite(view.animation.time))
  }
  body.setState('attack')
  view.update(0)
  for (let i = 0; i < 7; i++) {
    draws.length = 0
    view.render(ctx)
    assert.equal(draws.length, 2, 'repeated muzzle flashes continue after the first shot')
    assert.equal(view.animation.name, 'attack')
    body.update(.1)
    view.update(.1)
  }
  body.update(.15)
  view.update(.15)
  assert.equal(view.animation.name, 'idle', 'he relaxes between bursts')
  body.update(.6)
  view.update(.6)
  assert.equal(view.animation.name, 'attack', 'the next burst starts')
  const flashPositions = []
  for (const time of [0, .05, .1, .15]) {
    body.stateTime = time
    draws.length = 0
    view.render(ctx)
    if (draws.length === 2) flashPositions.push(draws[1][2])
  }
  assert.equal(new Set(flashPositions).size, 4, 'the flash follows the muzzle through recoil')
  const survivor = new FrontSoldier({ ...occupier, health: 10 })
  const survivorView = new FrontSoldierSprite(survivor, { art: frontEnemyArt.submachineGunner, projection: stage.projection, camera: stage })
  survivor.takeHit(1)
  survivorView.update(0)
  assert.equal(survivorView.animation.name, 'hit')
  body.takeHit(100)
  body.update(2)
  view.update(2)
  draws.length = 0
  view.render(ctx)
  assert.equal(draws.length, 1, 'the fallen actor cannot fire')
  assert.deepEqual(draws[0].slice(1, 5), [796, 1324, 256, 256])
  body.setState('move')
  assert.equal(body.state, 'dead')
})

async function checkActionRows(id, marking) {
  const { sideProjection } = await import('/core/actor/projection.js')
  const story = stories.find(candidate => candidate.id === id)
  let view
  const stage = {
    width: 800, height: 600, cameraX: 0, cameraY: 0,
    projection: sideProjection({ pxPerMeter: 100, groundY: 500 }),
    add(_, sprite) {
      view = sprite
    },
  }
  const body = story.create(stage, story.way)
  loadAtlas(view.clip, 2080, 3120)
  assert.ok(view.clip.image.src.endsWith(`/otpisani-${marking}-pixel-sprites.webp`))
  assert.equal(view.height, 180)
  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args) }
  const assertRow = row => {
    view.render(ctx)
    const [image, x, y, width, height] = draws.pop()
    assert.equal(image, view.clip.image)
    assert.deepEqual([x, y, width, height], [4, row * 520 + 4, 512, 512])
  }
  assertRow(0)
  body.setState('move')
  body.yaw = Math.PI
  assertRow(1)
  body.yaw = 0
  assertRow(2)
  body.setState('attack')
  assertRow(3)
  view.hitTime = 0
  assertRow(4)
  body.setState('dead')
  assertRow(5)
}
