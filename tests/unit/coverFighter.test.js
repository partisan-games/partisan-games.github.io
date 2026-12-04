import { test } from 'node:test'
import assert from 'node:assert/strict'
import CoverFighter, { coverFighter, machineGunNest } from '/core/gameplay/controllers/CoverFighter.js'
import FrontSoldier, { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Body from '/core/gameplay/bodies/Body.js'

const play = (soldier, fighter, seconds, dt = 1 / 30) => {
  for (let t = 0; t < seconds; t += dt) {
    fighter.update(dt)
    soldier.update(dt)
  }
}

test('a waiting soldier rises to fire at a living target, and ducks after his burst', () => {
  const dead = new Body(), alive = new Body({ health: 1000 })
  dead.takeHit(dead.health.maximum)
  const soldier = new FrontSoldier()
  const fighter = new CoverFighter(soldier, { targets: [dead, alive], random: () => 0 })
  fighter.update(1 / 30)
  assert.equal(soldier.state, 'aim')
  assert.equal(soldier.target, alive)
  play(soldier, fighter, frontSoldier.aimTime + coverFighter.burst + .1)
  assert.notEqual(soldier.state, 'attack')
})

test('he does not rise with no one left to fire at, nor while he runs to cover', () => {
  const soldier = new FrontSoldier()
  const fighter = new CoverFighter(soldier, { targets: [], random: () => 0 })
  fighter.update(1)
  assert.equal(soldier.state, 'idle')
  fighter.targets.push(new Body())
  soldier.moveTo({ x: 10, z: 0 })
  fighter.update(1)
  assert.equal(soldier.state, 'move')
})

test('he fires only at a target within his range', () => {
  const far = new Body({ x: 60, health: 1000 }), near = new Body({ x: 40, health: 1000 })
  const soldier = new FrontSoldier()
  const fighter = new CoverFighter(soldier, { targets: [far], range: 50, random: () => 0 })
  fighter.update(1 / 30)
  assert.equal(soldier.state, 'idle')
  fighter.targets.push(near)
  fighter.update(1 / 30)
  assert.equal(soldier.target, near)
})

test('he fires only at a target he sees', () => {
  const hidden = new Body({ x: 10, health: 1000 })
  const soldier = new FrontSoldier()
  const fighter = new CoverFighter(soldier, { targets: [hidden], sees: () => false, random: () => 0 })
  fighter.update(1 / 30)
  assert.equal(soldier.state, 'idle')
})

test('a round into his cover ducks him, and pinned he does not rise until his time is out', () => {
  const soldier = new FrontSoldier()
  const fighter = new CoverFighter(soldier, { targets: [new Body({ health: 1000 })], random: () => 0 })
  fighter.update(1 / 30)
  assert.equal(soldier.state, 'aim')
  fighter.pin()
  assert.equal(soldier.state, 'idle', 'he ducks')
  play(soldier, fighter, coverFighter.pinned - .1)
  assert.equal(soldier.state, 'idle', 'he stays down while pinned')
  play(soldier, fighter, .2)
  assert.equal(soldier.state, 'aim', 'then he rises again')
})

test('a burst of a machine gun nest at 100 m does several times the harm a rifleman does', () => {
  /** The harm one burst of a soldier with `firearm` and of `burst` seconds does to a man 100 m away. */
  const harm = ({ firearm, burst }) => {
    const target = new Body({ x: 100, health: 1e6 })
    const soldier = new FrontSoldier({ firearm })
    const fighter = new CoverFighter(soldier, { targets: [target], burst, random: () => 0 })
    play(soldier, fighter, frontSoldier.aimTime + burst + .5)
    return 1e6 - target.health.current
  }
  const rifleman = harm({ burst: coverFighter.burst })
  assert.ok(rifleman > 0)
  assert.ok(harm(machineGunNest) > 4 * rifleman)
})

test('told to open fire, as his group does together, he rises at once, unless pinned', () => {
  const soldier = new FrontSoldier()
  const fighter = new CoverFighter(soldier, { targets: [new Body({ health: 1000 })], random: () => .99 })
  fighter.pin()
  fighter.openFire()
  assert.equal(soldier.state, 'idle')
  fighter.pinned = 0
  fighter.openFire()
  assert.equal(soldier.state, 'aim')
})
