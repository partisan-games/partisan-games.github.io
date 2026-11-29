import { test } from 'node:test'
import assert from 'node:assert/strict'
import TrenchSoldier, { trench } from '/core/gameplay/bodies/soldiers/TrenchSoldier.js'
import Occupier, { occupier } from '/core/gameplay/bodies/soldiers/Occupier.js'
import { createPageElements } from './helpers/dom.js'
import { loadAtlas } from './helpers/atlas.js'

const live = (body, seconds) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) body.update(1 / 30)
}

test('a trench soldier hides until set to rise, aims for his while, then fires until he is hit', () => {
  const soldier = new TrenchSoldier()
  assert.deepEqual(soldier.states, ['idle', 'move', 'aim', 'attack', 'dead'])
  live(soldier, 5)
  assert.equal(soldier.state, 'idle')
  assert.equal(soldier.standing, false, 'hidden, he cannot be hit')
  soldier.setState('aim')
  assert.equal(soldier.standing, true)
  live(soldier, trench.aimTime - .1)
  assert.equal(soldier.state, 'aim')
  live(soldier, .2)
  assert.equal(soldier.state, 'attack')
  live(soldier, 5)
  assert.equal(soldier.state, 'attack', 'he keeps firing')
})

test('a dead soldier stays down until a new soldier takes the post', () => {
  const soldier = new TrenchSoldier()
  soldier.setState('dead')
  assert.equal(soldier.standing, false)
  live(soldier, trench.fallTime + .1)
  soldier.setState('move')
  assert.equal(soldier.state, 'dead')
})

test('an occupier walks the way he faces, stands to fire, and stays where he falls', () => {
  const right = new Occupier({ x: 0, initial: 'move' }), left = new Occupier({ x: 50, yaw: Math.PI, initial: 'move' })
  assert.deepEqual(right.states, ['idle', 'move', 'attack', 'dead'])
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
    scale() {}, fillRect() {}, drawImage: (...args) => draws.push(args) }
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  const { default: TrenchSoldierSprite } = await import('/core/actor/soldiers/TrenchSoldierSprite.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  for (const faction of ['nemci', 'cetnici']) for (const scale of [1, .5]) {
    const body = new TrenchSoldier({ x: 10 })
    const view = new TrenchSoldierSprite(body, { faction, scale, inTrench: true, projection: sideProjection({ pxPerMeter: 22, groundY: 500 }) })
    assert.ok(view.image.src.endsWith(faction === 'nemci' ? 'nemac-u-rovu.webp' : `${faction}-spreda.webp`))
    loadAtlas(view, ...(faction === 'nemci' ? [992, 1320] : [216, 320]))
    await view.imageLoaded
    if (faction === 'cetnici') {
      assert.equal(view.frames.length, 4, 'all poses are ready when the image loader finishes')
      assert.equal(view.frames[0].length, 3)
    }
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
    assert.ok(draws.every(([image]) => faction === 'nemci' ? image === view.image : image instanceof HTMLCanvasElement))
  }
})

test('the full front figure steps only as it covers ground', async() => {
  createPageElements()
  const { default: TrenchSoldierSprite } = await import('/core/actor/soldiers/TrenchSoldierSprite.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const projection = sideProjection({ pxPerMeter: 100, groundY: 500 })
  const frameOf = body => {
    const view = new TrenchSoldierSprite(body, { projection })
    loadAtlas(view, 992, 1320)
    body.setState('move')
    body.update(.2)
    view.update(.2)
    let frame
    view.render({ save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage: (_, x) => {
      frame = (x - 4) / 248
    } })
    return frame
  }
  assert.equal(frameOf(new TrenchSoldier()), 0, 'his short first step stays in the first walking pose')
  assert.notEqual(frameOf(new Occupier()), 0, 'walking farther advances the step')
})

test('the redrawn German has a hit reaction and a terminal fall in both games', async() => {
  createPageElements()
  const { default: TrenchSoldierSprite } = await import('/core/actor/soldiers/TrenchSoldierSprite.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  for (const body of [new TrenchSoldier(), new Occupier({ health: 10 })]) {
    const view = new TrenchSoldierSprite(body, { projection: sideProjection({ pxPerMeter: 100, groundY: 500 }) })
    loadAtlas(view, 992, 1320)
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

test('the redrawn Chetnik samples padded poses, flashes only while shooting and holds his grounded fall', async() => {
  createPageElements()
  const { default: TrenchSoldierSprite } = await import('/core/actor/soldiers/TrenchSoldierSprite.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  for (const scale of [1, .5]) {
    const body = new TrenchSoldier()
    const view = new TrenchSoldierSprite(body, { faction: 'cetnici', scale,
      projection: sideProjection({ pxPerMeter: 100, groundY: 500 }) })
    loadAtlas(view, 1512, 196)
    const draws = [], flashes = []
    const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
      drawImage: (...args) => draws.push(args), fillRect: (...args) => flashes.push(args) }
    view.render(ctx)
    assert.deepEqual(draws.at(-1).slice(1, 5), [4, 4, 208, 188])
    body.setState('move')
    view.update(0)
    view.render(ctx)
    assert.deepEqual(draws.at(-1).slice(1, 5), [652, 4, 208, 188])
    body.setState('attack')
    view.update(0)
    view.render(ctx)
    assert.deepEqual(draws.at(-1).slice(1, 5), [1300, 4, 208, 188])
    assert.equal(flashes.length, 1)
    body.update(.08)
    view.update(.08)
    view.render(ctx)
    assert.equal(flashes.length, 1, 'the flash ends before the next shot')
    body.setState('dead')
    body.update(2)
    view.update(2)
    view.render(ctx)
    assert.deepEqual(draws.at(-1).slice(1, 5), [436, 4, 208, 188])
    assert.deepEqual(draws.at(-1).slice(5), [-104, -186, 208, 188])
    assert.equal(flashes.length, 1, 'the fallen soldier never flashes')
  }
})
