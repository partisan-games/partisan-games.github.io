import { test } from 'node:test'
import assert from 'node:assert/strict'
import { warplane } from '/core/gameplay/bodies/aircraft/Warplane.js'
import { chapter, createRoute, planOf, railwayAt, river, room, segmentLength, tunnel } from '/scenes/ratweek/route.js'

const length = 50000
const segments = length / segmentLength
const route = createRoute(1944)
const laid = Array.from({ length: segments }, (_, index) => route.segment(index))
const things = laid.flatMap(segment => segment.things)

test('the same seed lays the same route, another seed other details of the same plan', () => {
  const again = createRoute(1944)
  assert.deepEqual(Array.from({ length: segments }, (_, index) => again.segment(index)), laid)
  const other = createRoute(7).segment(2)
  assert.notDeepEqual(other, laid[2])
  const kinds = segment => new Set(segment.things.map(({ kind }) => kind))
  assert.deepEqual(kinds(other), kinds(laid[2]), 'the same packages')
  const forgetful = createRoute(1944)
  forgetful.segment(20)
  forgetful.forget(30)
  assert.deepEqual(forgetful.segment(20), laid[20], 'a forgotten segment comes back the same')
})

test('the railway keeps to dry ground and crosses the river only on its bridges, all the way', () => {
  const bridges = route.bridges(0, length)
  laid.forEach((segment, index) => {
    if (planOf(index).river === 0) assert.ok(segment.things.some(({ kind }) => kind === 'bridge'), `the gorge of segment ${index} has its bridges`)
  })
  for (const { u } of bridges) assert.equal(planOf(Math.floor(u / segmentLength)).valley, 'gorge', `the bridge at ${u} is in a gorge, not on a plain`)
  for (let u = 0; u < length; u += 2)
    if (!route.onBridge(u)) assert.ok(route.heightAt(railwayAt(u), u) > -.3, `the track at ${u} is not in the river`)
  for (const { u } of bridges) assert.ok(Math.abs(route.riverAt(u) - railwayAt(u)) < 1, 'each bridge stands where the river crosses')
})

test('the hills under the bomber stay well below its height, and rise higher beyond its reach', () => {
  for (let u = 0; u < length; u += 25) {
    for (let x = -200; x <= 200; x += 10) assert.ok(route.heightAt(x, u) < warplane.height - 15, `${x}, ${u}`)
    assert.ok(route.heightAt(route.valleyAt(u).floor + 200, u) > 30, 'hills close the valley')
  }
})

test('every package stands on dry ground off the railway, nothing on top of anything else', () => {
  for (const kind of ['house', 'station', 'train', 'factory', 'bridge', 'tower', 'flak', 'rifleman', 'fleeing-train'])
    assert.ok(things.some(thing => thing.kind === kind), kind)
  for (const { kind, u, x } of things) {
    if (kind === 'bridge') continue
    assert.ok(Math.abs(x - route.riverAt(u)) > river.half + river.banks, `the ${kind} at ${Math.round(u)} is out of the river`)
    if (!kind.endsWith('train')) assert.ok(Math.abs(x - railwayAt(u)) > 8, `the ${kind} at ${Math.round(u)} is off the railway`)
  }
  const standing = things.filter(({ kind }) => room[kind]).sort((a, b) => a.u - b.u)
  standing.forEach((a, i) => {
    for (const b of standing.slice(i + 1)) {
      if (b.u - a.u > 60) break
      assert.ok(Math.hypot(a.u - b.u, a.x - b.x) >= room[a.kind](a) + room[b.kind](b),
        `the ${a.kind} at ${Math.round(a.u)} and the ${b.kind} at ${Math.round(b.u)} stand apart`)
    }
  })
  for (const siding of route.sidings(0, length))
    for (let u = siding.from; u <= siding.to; u += 2) assert.ok(!route.onBridge(u), `the station at ${Math.round(u)} is off the bridges`)
})

test('the flight begins quiet, and every segment farther brings a stronger defence', () => {
  assert.ok(laid[0].things.every(({ u }) => u > 300), 'nothing at the start')
  const defence = segment => segment.things.filter(({ kind }) => kind === 'rifleman').length
  const total = list => list.reduce((sum, segment) => sum + defence(segment), 0)
  assert.ok(total(laid.slice(40)) > total(laid.slice(0, 10)) * 1.3, 'the same ten kilometres of the plan, defended more later')
})

test('on its kilometre of the plan a train sets off for a tunnel under a spur of the hills, slower than the bomber', () => {
  const index = chapter.findIndex(plan => plan.escape)
  const [train] = laid[index].things.filter(({ kind }) => kind === 'fleeing-train')
  const [{ mouth, end }] = route.tunnels(index * segmentLength, (index + 1) * segmentLength)
  assert.equal(train.tunnel, mouth)
  assert.ok(train.u < mouth - 100, 'it sets off well before the mouth')
  assert.ok(tunnel.speed < warplane.speed)
  assert.equal(route.heightAt(railwayAt(mouth - 1), mouth - 1), 0, 'the railway runs level up to the mouth')
  assert.ok(route.heightAt(railwayAt((mouth + end) / 2), (mouth + end) / 2) > 15, 'and under the spur')
  assert.ok(laid[index].things.every(({ kind, u }) => kind === 'fleeing-train' || u < train.u - 30 || u > end + 10),
    'nothing else stands on its way')
})
