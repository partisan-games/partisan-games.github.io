import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, Object3D, Quaternion, Vector3 } from 'three'
import wheelMotion, { maxSteer } from '/core3d/actor/derived/wheelMotion.js'

const axle = [0, 0, -1]
const radius = .5

test('tracked wheels follow their own belt through a pivot, a curve and reverse, each at its own radius', () => {
  const mesh = new Group()
  const make = (trackSide, radius) => Object.assign(new Object3D(), {
    name: `wheel-road-${trackSide}`, userData: { radius, axle, trackSide },
  })
  const left = make('left', .5), right = make('right', .25)
  mesh.add(left, right)
  const pose = { x: 0, z: 0, yaw: 0 }
  const motion = wheelMotion(mesh, () => pose, { halfGauge: 1 })
  const near = (part, angle) => assert.ok(part.quaternion.angleTo(
    new Quaternion().setFromAxisAngle(new Vector3(...axle), angle)) < 1e-7)
  pose.yaw = .25
  motion.update()
  near(left, -.25 / .5)
  near(right, .25 / .25)
  pose.x = 1
  pose.yaw = .5
  motion.update()
  const ahead = Math.cos(.375)
  near(left, (ahead - .5) / .5)
  near(right, (ahead + .5) / .25)
  pose.x = 0
  motion.update()
  near(left, (ahead - Math.cos(.5) - .5) / .5)
  near(right, (ahead - Math.cos(.5) + .5) / .25)
  const stopped = left.quaternion.clone()
  pose.dead = true
  pose.yaw = 1
  motion.update()
  assert.ok(left.quaternion.equals(stopped))
})

/** A model of a steered front axle, a fixed rear one and a wheelbase of 2 metres, at the scale `scale`. */
function vehicle(scale = 1) {
  const mesh = new Group()
  mesh.scale.setScalar(scale)
  const wheel = (name, userData) => Object.assign(new Object3D(), { name, userData })
  const steer = new Object3D()
  steer.name = 'steer-front-left'
  steer.position.set(0, 0, 0)
  const front = wheel('wheel-front-left', { radius, axle })
  steer.add(front)
  const rear = wheel('wheel-rear-left', { radius, axle })
  rear.position.set(-2, 0, 0)
  mesh.add(steer, rear)
  return { mesh, front, rear, steer }
}

test('a wheel rolls by the distance driven over its radius, in either direction, and not at all when the vehicle stands', () => {
  const { mesh, front, rear } = vehicle()
  const pose = { x: 0, z: 0, yaw: 0 }
  const motion = wheelMotion(mesh, () => pose)
  motion.update()
  assert.ok(front.quaternion.equals(new Quaternion()))
  pose.x = 1
  motion.update()
  assert.ok(front.quaternion.angleTo(new Quaternion().setFromAxisAngle(new Vector3(...axle), 1 / radius)) < 1e-9)
  assert.ok(rear.quaternion.angleTo(front.quaternion) < 1e-9)
  pose.x = .5
  motion.update()
  assert.ok(front.quaternion.angleTo(new Quaternion().setFromAxisAngle(new Vector3(...axle), .5 / radius)) < 1e-9)
  const resting = front.quaternion.clone()
  motion.update()
  assert.ok(front.quaternion.equals(resting))
})

test('the wheel radius is measured in the scale of the model', () => {
  const { mesh, front } = vehicle(2)
  const pose = { x: 0, z: 0, yaw: 0 }
  const motion = wheelMotion(mesh, () => pose)
  pose.x = 1
  motion.update()
  assert.ok(front.quaternion.angleTo(new Quaternion().setFromAxisAngle(new Vector3(...axle), 1 / (2 * radius))) < 1e-9)
})

test('the front wheels steer by the curve the wheelbase follows, within the limit, and reversing steers the other way', () => {
  const { mesh, steer, rear } = vehicle()
  const pose = { x: 0, z: 0, yaw: 0 }
  const motion = wheelMotion(mesh, () => pose)
  const steered = () => new Vector3(1, 0, 0).applyQuaternion(steer.quaternion)
  // 1 metre ahead while turning left by .1 rad: the wheels point left of ahead (+x turned about +y)
  pose.x = 1
  pose.yaw = .1
  motion.update()
  const angle = Math.atan2(-steered().z, steered().x)
  // it drove along the middle heading of the turn
  assert.ok(Math.abs(angle - Math.atan(2 * .1 / Math.cos(.05))) < 1e-9)
  assert.ok(rear.quaternion.angleTo(new Quaternion()) > 0, 'the fixed axle rolls')
  pose.x += 1
  pose.yaw = .1 + 1
  motion.update()
  const sharp = Math.atan2(-steered().z, steered().x)
  assert.ok(Math.abs(sharp - maxSteer) < 1e-9)
  // backing up while the yaw grows steers the wheels the other way
  pose.x -= 1
  pose.yaw += .1
  motion.update()
  assert.ok(Math.atan2(-steered().z, steered().x) < 0)
  // turning on the spot keeps the last angle
  const kept = steer.quaternion.clone()
  pose.yaw += .3
  motion.update()
  assert.ok(steer.quaternion.equals(kept))
})

test('a dead vehicle stops its wheels, and a model without wheels has no motion', () => {
  const { mesh, front } = vehicle()
  const pose = { x: 0, z: 0, yaw: 0, dead: true }
  const motion = wheelMotion(mesh, () => pose)
  pose.x = 3
  motion.update()
  assert.ok(front.quaternion.equals(new Quaternion()))
  assert.equal(wheelMotion(new Group(), () => pose), null)
})

test('opposite-steering axles use half the wheelbase and still roll forward together', () => {
  const { mesh, front, rear, steer } = vehicle()
  const rearSteer = Object.assign(new Object3D(), { name: 'steer-rear-left', userData: { steerFactor: -1 } })
  rearSteer.position.copy(rear.position)
  rear.position.set(0, 0, 0)
  mesh.add(rearSteer)
  rearSteer.add(rear)
  const pose = { x: 0, z: 0, yaw: 0 }
  const motion = wheelMotion(mesh, () => pose)
  pose.x = 1
  pose.yaw = .1
  motion.update()
  const expected = Math.atan(.1 / Math.cos(.05))
  assert.ok(Math.abs(steer.rotation.y - expected) < 1e-9)
  assert.ok(Math.abs(rearSteer.rotation.y + expected) < 1e-9)
  assert.ok(front.quaternion.angleTo(new Quaternion()) > 0)
  assert.ok(front.quaternion.angleTo(rear.quaternion) < 1e-9)
})

test('a half-track steers its front wheels by the wheelbase to the middle of its belts, which have no wheels', () => {
  const mesh = new Group()
  const steer = Object.assign(new Object3D(), { name: 'steer-front-left' })
  steer.add(Object.assign(new Object3D(), { name: 'wheel-front-left', userData: { radius, axle } }))
  // each belt's origin lies at the middle of the vehicle, but its body from 1 to 3 metres behind the front axle
  for (const name of ['track-left', 'track-right']) {
    const belt = new Mesh(new BoxGeometry(2, .2, .2).translate(-2, 0, 0))
    belt.name = name
    mesh.add(belt)
  }
  mesh.add(steer)
  const pose = { x: 0, z: 0, yaw: 0 }
  const motion = wheelMotion(mesh, () => pose)
  pose.x = 1
  pose.yaw = .1
  motion.update()
  const pointed = new Vector3(1, 0, 0).applyQuaternion(steer.quaternion)
  assert.ok(Math.abs(Math.atan2(-pointed.z, pointed.x) - Math.atan(2 * .1 / Math.cos(.05))) < 1e-9)
})
