import { test } from 'node:test'
import assert from 'node:assert/strict'
import FrontSoldier, { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'

const live = (body, seconds) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) body.update(1 / 30)
}

test('a soldier hides until set to rise, aims for his while, then fires until he is hit', () => {
  const soldier = new FrontSoldier()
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
  const soldier = new FrontSoldier()
  soldier.setState('dead')
  assert.equal(soldier.standing, false)
  live(soldier, frontSoldier.fallTime + .1)
  soldier.setState('move')
  assert.equal(soldier.state, 'dead')
})

test('a soldier walks the way he faces, stands to fire, and stays where he falls', () => {
  const right = new FrontSoldier({ x: 0, initial: 'move' }), left = new FrontSoldier({ x: 50, yaw: Math.PI, initial: 'move' })
  assert.deepEqual(right.states, ['idle', 'move', 'aim', 'attack', 'dead'])
  live(right, 1); live(left, 1)
  assert.ok(Math.abs(right.x - frontSoldier.speed) < 1e-9)
  assert.ok(Math.abs(left.x - (50 - frontSoldier.speed)) < 1e-9)
  right.setState('attack')
  live(right, 1)
  assert.ok(Math.abs(right.x - frontSoldier.speed) < 1e-9, 'he stands while firing')
  right.setState('dead')
  assert.equal(right.alive, false)
  live(right, 1)
  assert.ok(Math.abs(right.x - frontSoldier.speed) < 1e-9)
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

test('rounds quicker than the drawn firing run it on through the burst instead of restarting it', async() => {
  const { default: frontAnimation } = await import('/core/actor/soldiers/frontAnimation.js')
  const { clipSeconds } = await import('/core/actor/sprites/atlasFrame.js')
  const { submachineGunner: art } = await import('/core/actor/soldiers/frontEnemyArt.js')
  const soldier = new FrontSoldier({ shotInterval: clipSeconds(art.clips.attack) / 2 })
  soldier.setState('attack')
  live(soldier, 1)
  assert.equal(frontAnimation(soldier, art, { hitTime: Infinity }).time, soldier.stateTime)
})
