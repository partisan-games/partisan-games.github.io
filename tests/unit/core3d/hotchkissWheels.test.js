import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Quaternion, Texture, Vector3 } from 'three'
import { hotchkissTrackMotion } from '/core3d/actor/derived/HotchkissTracks.js'

test('Hotchkiss end wheels follow their belts in a turn and reverse, freeze dead, and restore their sources', () => {
  const mesh = new Group(), geometry = new BoxGeometry(.2, .6, .6), material = new MeshStandardMaterial()
  const wheels = [], tracks = [], originals = []
  for (const [side, sign] of [['left', -1], ['right', 1]]) {
    const beltMaterial = new MeshStandardMaterial({ map: new Texture() })
    const belt = new Mesh(new BoxGeometry(.3, .1, 3), beltMaterial)
    belt.name = 'track-' + side
    mesh.add(belt)
    tracks.push(belt)
    originals.push(beltMaterial)
    for (let i = 0; i < 2; i++) {
      const wheel = new Mesh(geometry, material)
      wheel.name = 'wheel-end-' + i + '-' + side
      wheel.position.set(sign * .77, .5, i ? 1.8 : -1.8)
      wheel.userData = { moves: 1, trackSide: side, radius: .3, axle: [1, 0, 0] }
      mesh.add(wheel)
      wheels.push(wheel)
    }
  }
  const pose = { x: 0, z: 0, yaw: 0 }, motion = hotchkissTrackMotion(mesh, () => pose)
  pose.x = .15
  motion.update()
  pose.yaw = .1
  motion.update()
  const near = (wheel, distance) => assert.ok(wheel.quaternion.angleTo(
    new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), distance / .3)) < 1e-7)
  near(wheels[0], .15 - .077)
  near(wheels[2], .15 + .077)
  pose.x = 0
  motion.update()
  near(wheels[0], .15 - .15 * Math.cos(.1) - .077)
  const stopped = wheels[0].quaternion.clone(), offset = tracks[0].material.map.offset.x
  pose.dead = true
  pose.x = 3
  motion.update()
  assert.ok(wheels[0].quaternion.equals(stopped))
  assert.equal(tracks[0].material.map.offset.x, offset)
  motion.dispose()
  assert.ok(wheels.every(wheel => wheel.material === material && wheel.quaternion.equals(new Quaternion())))
  assert.ok(tracks.every((track, index) => track.material === originals[index]))
  assert.equal(mesh.children.filter(part => part.isInstancedMesh).length, 0)
})
