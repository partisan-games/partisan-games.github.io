import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'

test('a Ju 87 bomb bursts somewhere along the defenders, and harms the player by how near it bursts', async() => {
  createPageElements()
  const { default: AirAttack, airAttack, bombHarm } = await import('/scenes/neretva/AirAttack.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const projection = sideProjection({ pxPerMeter: 28, groundY: 600 })
  const places = [0, .5, .99].map(share => new AirAttack({ scene: {}, projection, random: () => share }).aimPoint().x)
  assert.ok(places[0] < places[1] && places[1] < places[2], 'the dive aims at different places along the line')
  assert.ok(bombHarm(0) < 100 && bombHarm(0) === bombHarm(airAttack.lethal), 'even a bomb by the player only wounds him')
  assert.ok(bombHarm(30) < bombHarm(airAttack.lethal) && bombHarm(30) > 0, 'one farther off wounds him less')
  assert.ok(bombHarm(30) > bombHarm(60))
})
