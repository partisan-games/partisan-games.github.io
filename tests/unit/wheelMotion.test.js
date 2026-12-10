import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, Object3D, Quaternion, Vector3 } from 'three'
import wheelMotion, { maxSteer } from '/core3d/actor/derived/wheelMotion.js'

const axle = [0, 0, -1]
const radius = .5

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
