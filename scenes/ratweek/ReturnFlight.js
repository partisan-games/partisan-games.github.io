import * as THREE from 'three'

const { smootherstep } = THREE.MathUtils

/**
 * The shots of the flight home, cut one after another, each `seconds` long through a lens of `fov` degrees, a long
 * one drawing the plane near from afar as a film does (owner: cinematic, with a good camera). The camera stands `at`
 * metres `ahead` of the plane, to the `outside` of its turn and `up` from it, in the plane's heading. One that
 * `follows` flies with the plane, gliding from `at` to `to` as the shot goes on: here round the banking bomber from
 * behind to its belly. One that does not stays over the ground where the shot put it and turns after the plane, as it
 * flies past and then away to the horizon.
 */
const shots = [
  { seconds: 3.5, fov: 50, follows: true, at: { ahead: -16, outside: 6, up: 2 }, to: { ahead: 8, outside: 20, up: -4 } },
  { seconds: 3, fov: 35, follows: false, at: { ahead: 90, outside: 12, up: -10 } },
  { seconds: 4, fov: 30, follows: false, at: { ahead: -20, outside: -6, up: 6 } },
]
const length = shots.reduce((sum, { seconds }) => sum + seconds, 0)
/** It leans into its turn over `turnSeconds`, a wide sweep rather than a jerk, and climbs at `climb` of its full climb. */
const homeward = { turnSeconds: 4, climb: .3 }
/** The camera looks `lead` metres ahead of the plane, and turns after it in `lag` seconds, as a hand-held one does. */
const aim = { lead: 4, lag: .15 }

/**
 * The bomber turns away from the valley and heads for its base: it banks to the side with more room and drifts that
 * way, as it does when steered, its heading following its course, while the camera films it from shot to shot. The
 * world scrolls on by `scroll` metres a second, what is left of its course along the valley. It is `done` once the
 * last shot ends.
 */
export default class ReturnFlight {
  constructor(plane, camera) {
    Object.assign(this, { plane, camera })
    this.turn = plane.x > 0 ? -1 : 1
    plane.limit = Infinity
    this.time = 0
    this.shot = -1
    this.cameraAt = new THREE.Vector3()
    this.lookAt = new THREE.Vector3()
    this.target = new THREE.Vector3()
  }

  get done() {
    return this.time >= length
  }

  /** How fast the ground runs under it along the valley: what its speed leaves after its drift across. */
  get scroll() {
    const { speed, velocity } = this.plane
    return Math.sqrt(Math.max(0, speed ** 2 - velocity.x ** 2))
  }

  /** It leans ever more into its turn, its heading following its course over the ground. */
  steer() {
    const across = this.turn * smootherstep(this.time, 0, homeward.turnSeconds)
    this.plane.steer({ across, climb: homeward.climb })
    this.plane.yaw = Math.atan2(this.scroll, this.plane.velocity.x)
  }

  /** The index of the shot playing at `time`, and how far into it, from 0 to 1. */
  shotAt(time) {
    let start = 0
    for (const [index, { seconds }] of shots.entries()) {
      if (time < start + seconds || index === shots.length - 1) return { index, progress: Math.min(1, (time - start) / seconds) }
      start += seconds
    }
  }

  /** Where `at` of a shot is from the plane, in the world. */
  place({ ahead, outside, up }) {
    const { x, y, z, yaw } = this.plane
    const right = outside * -this.turn
    return this.cameraAt.set(x + Math.cos(yaw) * ahead + Math.sin(yaw) * right, y + up,
      z - Math.sin(yaw) * ahead + Math.cos(yaw) * right)
  }

  /** Films the plane `dt` later, the ground having come `groundStep` metres at a camera that stays over it. */
  film(dt, groundStep) {
    this.time += dt
    const { index, progress } = this.shotAt(this.time)
    const shot = shots[index], cut = index !== this.shot
    const { camera, plane } = this
    if (shot.follows) {
      const ease = smootherstep(progress, 0, 1), { at, to = at } = shot
      this.place({ ahead: at.ahead + (to.ahead - at.ahead) * ease, outside: at.outside + (to.outside - at.outside) * ease,
        up: at.up + (to.up - at.up) * ease })
    } else if (cut) this.place(shot.at)
    else this.cameraAt.z += groundStep
    if (cut) {
      this.shot = index
      camera.fov = shot.fov
      camera.updateProjectionMatrix()
    }
    const { x, y, z } = plane.ahead(aim.lead)
    this.target.set(x, y, z)
    if (cut) this.lookAt.copy(this.target)
    else this.lookAt.lerp(this.target, 1 - Math.exp(-dt / aim.lag))
    camera.position.copy(this.cameraAt)
    camera.lookAt(this.lookAt)
  }
}
