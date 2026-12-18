import assert from 'node:assert/strict'
import { test } from 'node:test'
import SoldierAI, { soldierRoute } from '/core/gameplay/controllers/SoldierAI.js'
import SoldierGroup from '/core/gameplay/controllers/SoldierGroup.js'
import CoverPlaces from '/core/gameplay/controllers/CoverPlaces.js'
import FixedPostAI from '/core/gameplay/controllers/FixedPostAI.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'

test('the route contract copies waypoints and distinguishes direct, indirect, and unreachable trips', () => {
  const a = { x: 0, z: 0 }, b = { x: 3, z: 4 }, corner = { x: 3, z: 0 }
  assert.deepEqual(soldierRoute(() => [], a, b), { to: b, via: [] })
  const path = soldierRoute(() => [corner], a, b)
  corner.x = 0
  assert.deepEqual(path, { to: b, via: [{ x: 3, z: 0 }] })
  assert.equal(soldierRoute(() => null, a, b), null)
})

test('a soldier stops firing on lost sight, searches the copied location, and stops searching when it expires', () => {
  const body = { x: 0, z: 0, alive: true }
  const target = { x: 2, z: 4, alive: true }
  let visible = true, shot = true, allowed = false, firing = null
  const changes = []
  const ai = new SoldierAI(body, {
    scene: {
      candidates: () => [target], sees: () => visible, clearShot: () => shot, allowFire: () => allowed,
      options: ({ target, memory }) => !target && memory.last
        ? [{ kind: 'search', score: 2, reason: 'last-known', route: soldierRoute(() => [], body, memory.last) }] : [],
    },
    profile: { memory: 1, stay: 0 },
    actions: {
      firingAt: () => firing,
      ceaseFire: () => {
        firing = null
      },
      fight: (_, target) => {
        firing = target
      },
      order: option => changes.push(option),
    },
  })
  ai.update(.1)
  assert.equal(ai.target, target)
  assert.equal(firing, null, 'the scene limit does not hide a visible target')
  allowed = true
  ai.update(.1)
  assert.equal(firing, target)
  shot = false
  ai.update(.1)
  assert.equal(firing, null)
  shot = true
  ai.update(.1)
  assert.equal(firing, target)
  visible = false
  target.x = 9
  ai.update(.1)
  assert.equal(firing, null)
  assert.equal(ai.intent.kind, 'search')
  assert.equal(changes.at(-1).route.to.x, 2)
  ai.update(0)
  assert.equal(ai.intent.kind, 'search')
  ai.update(1)
  assert.equal(ai.intent.kind, 'hold')
})

test('a minor score change keeps the current aim, while pinning interrupts it on the next step', () => {
  let score = 2
  const commands = []
  const ai = new SoldierAI({ alive: true }, {
    scene: { candidates: () => [], options: () => [
      { kind: 'advance', score: 2 }, { kind: 'search', score },
    ] },
    actions: { order: intent => commands.push(intent.kind), ceaseFire() {} },
  })
  ai.update(.5)
  score = 2.4
  ai.update(.5)
  ai.update(.5)
  assert.deepEqual(commands, ['advance'])
  ai.pin()
  ai.update(.01)
  assert.deepEqual(commands, ['advance', 'shelter'])
  assert.equal(ai.intent.reason, 'pinned')
})

test('cover filters distance and capacity, tries a second route, and releases only the owning soldier', () => {
  const cover = new CoverPlaces()
  const spots = [0, 1, 2, 3, 4].map(x => ({ spot: x, at: { x, z: 0 }, score: x }))
  const asked = []
  const find = owner => cover.select(owner, { x: 0, z: 0 }, spots, {
    reach: 3, limit: 2, allowed: ({ x }) => x > 0, sheltered: () => true, visible: () => true,
    route: (_, at) => {
      asked.push(at.x)
      return at.x === 1 ? null : []
    },
  })
  assert.equal(find('first').spot, 2)
  assert.deepEqual(asked, [1, 2])
  cover.release(2, 'second')
  assert.equal(find('second').spot, 3)
  cover.invalidate(2)
  assert.equal(find('third').spot, 2)
})

test('equal headcounts can hold or advance by local readiness, with at most one mover and no stale orders', () => {
  const target = { x: 9, z: 0, alive: true }
  const members = [0, 1, 2, 55].map(x => ({
    body: { x, z: 0, alive: true, state: 'idle', inCover: true },
    ai: { pinned: 0, target, memory: { last: { x: 9, z: 0, target } } },
  }))
  const [first, second, third, distant] = members
  distant.ai.target = null
  const group = new SoldierGroup()
  third.ai.pinned = 1
  group.update(1, members)
  assert.equal(group.allows(first), false)
  third.ai.pinned = 0
  group.update(1, members)
  assert.equal(group.allows(first), true)
  assert.equal(group.allows(second), false)
  first.travel = {}
  group.update(1, members)
  assert.equal(group.allows(second), false)
  for (const member of members) member.ai.target = null
  group.update(3, members)
  assert.equal(group.contacts.size, 0)
  assert.equal(group.allows(second), false)
})

test('an activated fixed post can fire again after pinning, and stops when removed', () => {
  const body = new FrontSoldier()
  const target = { x: 15, z: 0, alive: true }
  const post = new FixedPostAI(body, {
    targets: [target], range: 20, sees: () => true, clearShot: () => true, random: () => 0,
  })
  post.openFire()
  assert.equal(body.state, 'aim')
  post.pin(.5)
  assert.equal(body.state, 'idle')
  post.update(.1)
  assert.equal(body.state, 'idle')
  post.update(.5)
  assert.equal(body.state, 'aim')
  post.end()
  post.openFire()
  assert.equal(body.state, 'idle')
})
