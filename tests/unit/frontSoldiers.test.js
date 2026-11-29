import { test } from 'node:test'
import assert from 'node:assert/strict'
import FrontSoldier, { frontSoldier, occupier, trenchSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { createPageElements } from './helpers/dom.js'
import { loadAtlas } from './helpers/atlas.js'

const live = (body, seconds) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) body.update(1 / 30)
}

test('a trench soldier hides until set to rise, aims for his while, then fires until he is hit', () => {
  const soldier = new FrontSoldier(trenchSoldier)
  assert.deepEqual(soldier.states, ['idle', 'move', 'aim', 'attack', 'dead'])
  live(soldier, 5)
  assert.equal(soldier.state, 'idle')
  assert.equal(soldier.standing, false, 'hidden, he cannot be hit')
  soldier.setState('aim')
  assert.equal(soldier.standing, true)
  live(soldier, frontSoldier.aimTime - .1)
  assert.equal(soldier.state, 'aim')
  live(soldier, .2)
  assert.equal(soldier.state, 'attack')
  live(soldier, 5)
  assert.equal(soldier.state, 'attack', 'he keeps firing')
})

test('a dead soldier stays down until a new soldier takes the post', () => {
  const soldier = new FrontSoldier(trenchSoldier)
  soldier.setState('dead')
  assert.equal(soldier.standing, false)
  live(soldier, frontSoldier.fallTime + .1)
  soldier.setState('move')
  assert.equal(soldier.state, 'dead')
})

test('an occupier walks the way he faces, stands to fire, and stays where he falls', () => {
  const right = new FrontSoldier({ ...occupier, x: 0, initial: 'move' }), left = new FrontSoldier({ ...occupier, x: 50, yaw: Math.PI, initial: 'move' })
  assert.deepEqual(right.states, ['idle', 'move', 'aim', 'attack', 'dead'])
  live(right, 1); live(left, 1)
  assert.ok(Math.abs(right.x - occupier.speed) < 1e-9)
  assert.ok(Math.abs(left.x - (50 - occupier.speed)) < 1e-9)
  right.setState('attack')
  live(right, 1)
  assert.ok(Math.abs(right.x - occupier.speed) < 1e-9, 'he stands while firing')
  right.setState('dead')
  assert.equal(right.alive, false)
  live(right, 1)
  assert.ok(Math.abs(right.x - occupier.speed) < 1e-9)
})

test('front-facing soldier views load their own poses and draw without owning a trench', async t => {
  createPageElements()
  const draws = []
  const context = { globalAlpha: 1, save() {}, restore() {}, translate() {}, rotate() {},
    scale() {}, fillRect() {}, beginPath() {}, rect() {}, clip() {}, drawImage: (...args) => draws.push(args) }
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  const { default: FrontSoldierSprite } = await import('/core/actor/soldiers/FrontSoldierSprite.js')
  const { germanTrenchArt, chetnikTrenchArt } = await import('/core/actor/soldiers/frontStandingArt.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  for (const faction of ['nemci', 'cetnici']) for (const scale of [1, .5]) {
    const body = new FrontSoldier({ ...trenchSoldier, x: 10 })
    const view = new FrontSoldierSprite(body, { art: { nemci: germanTrenchArt, cetnici: chetnikTrenchArt }[faction], scale, inTrench: true, projection: sideProjection({ pxPerMeter: 22, groundY: 500 }) })
    assert.ok(view.image.src.endsWith(view.art.src))
    loadAtlas(view.clip, 992, 1320)
    assert.deepEqual([view.width, view.height], [68 * scale, 76 * scale])
    assert.equal(view.y, 500 - 24 * scale)
    draws.length = 0
    view.render(context)
    assert.equal(draws.length, 0, 'hidden shows neither a soldier nor a trench')
    for (const state of ['aim', 'attack', 'dead']) {
      body.setState(state)
      body.update(.2)
      view.update(.2)
      view.render(context)
    }
    assert.ok(draws.length > 0)
    assert.ok(draws.every(([image]) => image === view.clip.image), 'both armies draw from their one atlas')
  }
})

test('the full front figure steps only as it covers ground', async() => {
  createPageElements()
  const { default: FrontSoldierSprite } = await import('/core/actor/soldiers/FrontSoldierSprite.js')
  const { germanTrenchArt } = await import('/core/actor/soldiers/frontStandingArt.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const projection = sideProjection({ pxPerMeter: 100, groundY: 500 })
  const frameOf = body => {
    const view = new FrontSoldierSprite(body, { art: germanTrenchArt, projection })
    loadAtlas(view.clip, 992, 1320)
    body.setState('move')
    body.update(.2)
    view.update(.2)
    let frame
    view.render({ save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage: (_, x) => {
      frame = (x - 4) / 248
    } })
    return frame
  }
  assert.equal(frameOf(new FrontSoldier(trenchSoldier)), 0, 'his short first step stays in the first walking pose')
  assert.notEqual(frameOf(new FrontSoldier(occupier)), 0, 'walking farther advances the step')
})

test('the redrawn German and Chetnik have a hit reaction and a terminal fall in both games', async() => {
  createPageElements()
  const { default: FrontSoldierSprite } = await import('/core/actor/soldiers/FrontSoldierSprite.js')
  const { germanTrenchArt, chetnikTrenchArt } = await import('/core/actor/soldiers/frontStandingArt.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  for (const faction of ['nemci', 'cetnici']) for (const body of [new FrontSoldier(trenchSoldier), new FrontSoldier({ ...occupier, health: 10 })]) {
    const view = new FrontSoldierSprite(body, { art: { nemci: germanTrenchArt, cetnici: chetnikTrenchArt }[faction], projection: sideProjection({ pxPerMeter: 100, groundY: 500 }) })
    loadAtlas(view.clip, 992, 1320)
    const draws = []
    const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args) }
    body.takeHit(1)
    view.update(0)
    view.render(ctx)
    assert.equal(draws.at(-1)[2], 884)
    body.takeHit(1000)
    body.update(2)
    view.update(2)
    view.render(ctx)
    assert.deepEqual(draws.at(-1).slice(1, 5), [748, 1104, 240, 212])
    body.setState('move')
    assert.equal(body.state, 'dead')
  }
})

test('seen from the front a soldier shows a hit over his steps and fires each shot only for its burst', async() => {
  const { default: frontAnimation } = await import('/core/actor/soldiers/frontAnimation.js')
  const { coverSoldierArt: art } = await import('/core3d/actor/soldiers/CoverSoldierSprite.js')
  const soldier = new FrontSoldier({ shotInterval: 1 })
  const view = { hitTime: Infinity, walkName: 'walkLeft', walked: 0, burst: .4 }
  soldier.moveTo({ x: 5, z: 0 })
  assert.equal(frontAnimation(soldier, art, view).name, 'walkLeft')
  assert.equal(frontAnimation(soldier, art, { ...view, hitTime: 0 }).name, 'hit')
  soldier.setState('attack')
  live(soldier, .2)
  assert.equal(frontAnimation(soldier, art, view).name, 'attack')
  live(soldier, .4)
  assert.equal(frontAnimation(soldier, art, view).name, 'idle')
  soldier.takeHit(soldier.health.maximum)
  assert.equal(frontAnimation(soldier, art, { ...view, hitTime: 0 }).name, 'dead')
})
