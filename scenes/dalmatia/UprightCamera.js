import * as THREE from 'three'
import ChaseCamera from '/core3d/actor/ChaseCamera.js'

const up = new THREE.Vector3(0, 1, 0), ahead = new THREE.Vector3()
/**
 * Off the gas the camera follows `coasting` times as fast, so it gently catches up the car it fell behind while the car
 * sped up; it eases to that, and back, over about 1 / `ease` seconds (owner).
 */
const follow = { coasting: 2, ease: 1.5 }

/** Turns `quaternion` to the heading of `mesh` alone, without its roll or pitch. */
function headingOf(mesh, quaternion) {
  ahead.set(0, 0, 1).applyQuaternion(mesh.quaternion)
  return quaternion.setFromAxisAngle(up, Math.atan2(ahead.x, ahead.z))
}

/**
 * The camera of `chase`, behind its car as before, turned only with the car's heading and never lower than `above`
 * metres over the ground `groundAt`, so that a car on its side or back is still seen from above and behind, not from
 * under the land (owner); `throttle` tells whether the driver is on the gas.
 */
export default class UprightCamera extends ChaseCamera {
  constructor({ chase, groundAt, above = 1.5, throttle = () => true }) {
    const car = chase.mesh
    const heading = { position: car.position, quaternion: headingOf(car, new THREE.Quaternion()) }
    super({ camera: chase.camera, mesh: heading, offset: chase.offset, lookAt: chase.lookAt, speed: chase.speed })
    Object.assign(this, { car, groundAt, above, throttle, base: chase.speed })
  }

  update(delta, state) {
    const wanted = this.base * (this.throttle() ? 1 : follow.coasting)
    this.speed += (wanted - this.speed) * Math.min(1, delta * follow.ease)
    headingOf(this.car, this.mesh.quaternion)
    super.update(delta, state)
    const { position } = this.camera, floor = this.groundAt(position.x, position.z) + this.above
    if (position.y >= floor) return
    position.y = floor
    this.camera.lookAt(this.currentLookAt)
  }
}
