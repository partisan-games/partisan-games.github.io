import * as THREE from 'three'
import { bombPull } from '/core/gameplay/bodies/projectiles/Bomb.js'
import { bombFrom } from '/core/gameplay/bodies/aircraft/FreePlane.js'

/** Seconds between the points a bomb's fall is followed by, and the most it is followed. */
const step = .05, longest = 30

/**
 * Where a bomb `plane` let go now would come down on the ground `groundAt(x, z)` gives: it leaves at the plane's speed
 * along its nose and falls as a `FallingBomb`. Null when it would not land in `longest` seconds.
 */
export function bombFall(plane, groundAt) {
  const level = Math.cos(plane.pitch) * plane.speed, pull = bombPull(plane.gravity)
  const vx = Math.cos(plane.yaw) * level, vz = -Math.sin(plane.yaw) * level
  const { y } = bombFrom(plane), vy = Math.sin(plane.pitch) * plane.speed
  for (let t = step; t <= longest; t += step) {
    const x = plane.x + vx * t, z = plane.z + vz * t, height = y + vy * t - pull * t * t / 2
    const ground = groundAt(x, z)
    if (height <= ground) return { x, y: ground, z }
  }
  return null
}

/**
 * A ring on the ground where the next bomb would come down, as wide as it wrecks whole (`lethal` metres), so the
 * player can aim the hand bombs; shown only while the plane flies with bombs left.
 */
export default class BombMark {
  constructor(plane, groundAt, lethal, canDrop = () => true) {
    Object.assign(this, { plane, groundAt, canDrop })
    const geometry = new THREE.RingGeometry(lethal * .8, lethal, 32).rotateX(-Math.PI / 2)
    const material = new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: .8, depthTest: false })
    this.mesh = new THREE.Mesh(geometry, material)
    this.mesh.renderOrder = 1
    this.update()
  }

  update() {
    const { plane, mesh } = this
    const fall = plane.alive && plane.airborne && plane.bombsLeft && this.canDrop() ? bombFall(plane, this.groundAt) : null
    mesh.visible = Boolean(fall)
    // a little above the ground, which the ring would sink into between the land's samples
    if (fall) mesh.position.set(fall.x, fall.y + .5, fall.z)
  }

  end() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}
