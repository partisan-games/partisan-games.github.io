import { test } from 'node:test'
import assert from 'node:assert/strict'
import blast from '/core/gameplay/blast.js'
import { hits } from '/core/gameplay/durability.js'

const body = (x, z, { alive = true, y = 0, length = 2 } = {}) => ({ x, y, z, alive, size: { length } })

test('a hard burst deals its weapon\'s whole damage within its radius across the ground, and none beyond or to the dead', () => {
  const near = body(0, 2.9), off = body(2.2, 2.2), dead = body(0, 1, { alive: false })
  const struck = blast({ x: 0, z: 0 }, [near, off, dead], 'grenade')
  assert.equal(hits.grenade.radius, 3)
  assert.deepEqual(struck, [{ body: near, damage: hits.grenade.damage }])
})

test('a game gives its own radius and damage, counts from a body\'s near edge and measures in the side view', () => {
  const tank = body(4, 0, { y: 9 })
  assert.deepEqual(blast({ x: 0, y: 0 }, [tank], 'bomb', { radius: 1.76 }), [])
  const struck = blast({ x: 0, y: 0 }, [tank], 'bomb', { radius: 3.1, reach: 'edge' })
  assert.deepEqual(struck, [{ body: tank, damage: hits.bomb.damage }], 'across the ground the height does not count')
  assert.deepEqual(blast({ x: 0, y: 0 }, [tank], 'bomb', { radius: 3.1, reach: 'edge', plane: 'xy' }), [])
})

test('a burst that falls off deals it whole within the radius and with the square of the distance beyond, out to its end', () => {
  const close = body(0, 3), twice = body(0, 6), far = body(0, 18)
  const struck = blast({ x: 0, z: 0 }, [close, twice, far], 'rocket', { radius: 3, falls: true, far: 18 })
  assert.deepEqual(struck.map(({ damage }) => damage), [hits.rocket.damage, hits.rocket.damage / 4])
})
