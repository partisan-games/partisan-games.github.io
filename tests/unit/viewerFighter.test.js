import { test } from 'node:test'
import assert from 'node:assert/strict'
import ViewerFighter from '/core/gameplay/controllers/ViewerFighter.js'
import SideSoldier, { sideSoldiers, sideGun } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import { frontSoldier, viewerTarget } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Health from '/core/gameplay/Health.js'

const dt = 1 / 30
const gun = { ...sideGun('kar98k'), bullets: false, waits: true }
const soldier = () => new SideSoldier({ kind: { ...sideSoldiers.germanInfantry, kneel: undefined, weapon: gun } })
const play = (body, fighter, seconds) => {
  for (let t = 0; t < seconds - 1e-9; t += dt) {
    body.update(dt)
    fighter.update(dt)
  }
}

test('a hidden soldier rises, aims his while, fires his rounds at the viewer, each dealing its share, and hides', () => {
  const health = new Health()
  const body = soldier()
  const fighter = new ViewerFighter(body, { target: viewerTarget(health), rise: 1, aimTime: 1.5, rounds: 2, random: () => 0 })
  assert.equal(fighter.risen, false)
  play(body, fighter, dt)
  assert.ok(fighter.risen && body.aiming && body.state === 'idle', 'he rises to aim')
  fighter.rise = 0
  play(body, fighter, 1.5)
  assert.equal(body.state, 'attack')
  assert.equal(health.current, 100, 'his first round waits for his rifle')
  play(body, fighter, 2 * gun.interval + .1)
  assert.equal(body.shotsFired, 2)
  assert.ok(Math.abs(100 - health.current - 2 * gun.damage * frontSoldier.hitShare) < 1e-9)
  assert.equal(body.state, 'idle')
  assert.equal(fighter.risen, false)
})

test('a burst ends after its seconds, and he stops firing at a fallen viewer', () => {
  const health = new Health()
  const body = soldier()
  const fighter = new ViewerFighter(body, { target: viewerTarget(health), burst: 1 })
  fighter.fire()
  play(body, fighter, 1.1)
  assert.equal(body.state, 'idle')
  fighter.fire()
  health.damage(1000)
  play(body, fighter, dt)
  assert.equal(body.state, 'idle')
})

test('a dead soldier neither rises nor fires, nor counts as risen', () => {
  const health = new Health()
  const body = soldier()
  const fighter = new ViewerFighter(body, { target: viewerTarget(health), rise: 1, random: () => 0 })
  fighter.raise()
  body.setState('dead')
  play(body, fighter, 5)
  fighter.fire()
  play(body, fighter, 5)
  assert.equal(fighter.risen, false)
  assert.equal(body.shotsFired, 0)
  assert.equal(health.current, 100)
})

test('a gunner who fires again stays up between his bursts, aiming their pause', () => {
  const health = new Health()
  const body = soldier()
  const fighter = new ViewerFighter(body, { target: viewerTarget(health), burst: 1, again: .5 })
  fighter.fire()
  play(body, fighter, 1.1)
  assert.ok(fighter.risen && body.aiming && body.state === 'idle')
  play(body, fighter, .5)
  assert.equal(body.state, 'attack')
})
