import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'

register('../../setup/ammo-node.js', import.meta.url)
const { route, passDistance } = await import('/scenes/dalmatia/route.js')
const { roadCurve } = await import('/scenes/dalmatia/road.js')
const { carvedGround, tilesAlong, tiles } = await import('/scenes/dalmatia/terrain.js')

const curve = roadCurve(route)
const points = curve.getSpacedPoints(Math.ceil(curve.getLength()))
const step = curve.getLength() / (points.length - 1)
const { height } = carvedGround(curve)
const heights = points.map(({ x, z }) => height(x, z))

test('the road passes each landmark near enough to count it, and runs from the start to the staff', () => {
  const near = place => Math.min(...points.map(({ x, z }) => Math.hypot(x - place.x, z - place.z)))
  for (const landmark of route.landmarks) assert.ok(near(landmark) < passDistance, `${landmark.x}, ${landmark.z}`)
  assert.ok(near(route.start) < .01 && near(route.staff) < .01)
})

test('the car sets out downhill', () => {
  const ahead = Math.round(20 / step)
  assert.ok(heights[0] - heights[ahead] > 1, `${heights[0].toFixed(2)} to ${heights[ahead].toFixed(2)}`)
})

test('the carved ground along the road is gentle enough for the weakest armoured car to climb', () => {
  // the Panhard 178, 8.2 t pulled on two wheels by 105 hp, climbs about 9°; over a wheelbase of 3 m
  const wheelbase = Math.round(3 / step)
  const steepest = Math.max(...heights.slice(wheelbase).map((h, i) => Math.abs(h - heights[i]) / (wheelbase * step)))
  assert.ok(Math.atan(steepest) * 180 / Math.PI < 8, `${(Math.atan(steepest) * 180 / Math.PI).toFixed(1)}°`)
})

test('there is land under the road and on either side of it as far as the haze hides', () => {
  const squares = tilesAlong(curve)
  const covered = (x, z) => squares.some(c => Math.abs(x - c.x) <= tiles.size / 2 && Math.abs(z - c.z) <= tiles.size / 2)
  for (let u = 0; u <= 1; u += .01) {
    const at = curve.getPointAt(u), way = curve.getTangentAt(u)
    for (const aside of [-tiles.reach + 1, 0, tiles.reach - 1])
      assert.ok(covered(at.x - way.z * aside, at.z + way.x * aside), `${at.x.toFixed(0)}, ${at.z.toFixed(0)}`)
  }
})
