import { test } from 'node:test'
import assert from 'node:assert/strict'
import Character from '/core/gameplay/bodies/characters/Character.js'
import GrenadeHand, { grenades, tossGrenade } from '/core/gameplay/bodies/characters/GrenadeHand.js'

const stickGrenade = grenades.stick

/** A soldier facing +x whose throw lasts 3 s, as the Mixamo throw does, with his hand and grenade, as a scene updates them. */
function thrower() {
  const body = new Character({ actions: { attack: .5, special: 3 } })
  const hand = new GrenadeHand(body)
  const bursts = []
  hand.grenade.onBurst = point => bursts.push(point)
  const play = seconds => {
    for (let i = 0; i < Math.round(seconds * 30); i++)
      for (const part of [hand, body, hand.grenade]) part.update(1 / 30)
  }
  return { body, hand, bursts, play }
}

test('a thrown stick grenade leaves the hand at its release, lands ahead the way he faces and bursts when its fuse burns down', () => {
  const { body, hand, bursts, play } = thrower()
  body.attack('special')
  play(3 - tossGrenade.release - .1)
  assert.equal(hand.grenade.active, false, 'still in his hand')
  play(.2)
  assert.equal(hand.grenade.active, true, 'thrown')
  play(stickGrenade.flight - .05)
  assert.ok(Math.abs(hand.grenade.x - stickGrenade.distance) < 1, `lands ${stickGrenade.distance} m ahead: ${hand.grenade.x}`)
  assert.ok(Math.abs(hand.grenade.z) < 1e-9)
  assert.equal(bursts.length, 0, 'not yet')
  play(stickGrenade.fuse - stickGrenade.flight)
  assert.equal(bursts.length, 1, `bursts ${stickGrenade.fuse} s after the throw`)
  assert.ok(bursts[0].x > stickGrenade.distance, 'where it rolled to')
})

test('one throw lets one grenade go, and none while the last still flies', () => {
  const { body, hand, play } = thrower()
  body.attack('special')
  play(3.1)
  const { x } = hand.grenade
  body.attack('special')
  play(3.1)
  assert.ok(hand.grenade.x > x, 'the first flies on, not thrown again from his hand')
  assert.equal(body.shotsFired, 0, 'a throw is no shot')
})
