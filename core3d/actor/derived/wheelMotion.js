import { Box3, MathUtils, Quaternion, Vector3 } from 'three'
import * as partNames from '/core3d/assets/partNames.js'

/** The most a wheel turns from straight ahead, as a lorry's or a car's of the 1940s: about 30 degrees. */
export const maxSteer = MathUtils.degToRad(30)

const up = new Vector3(0, 1, 0)

/**
 * Roll the wheels of a model, the parts `wheel-<axle>-<side>`, by the distance the vehicle drives between two observed
 * poses, and steer those that hang from a part `steer-<axle>-<side>`. A wheel rolls without slipping, so it turns by the
 * distance over its radius (`radius` in its extras, in the model's units) about its `axle`, which `scripts/glb-wheels.py`
 * signs so that driving forward rolls it forward. The steered wheels turn as the front wheels of a car do, by the angle at
 * which the wheelbase, the distance from the steered axles to the others, follows the curve the vehicle drives, up to
 * `maxSteer`. Opposite-steering rear axles carry `steerFactor: -1` and use half the wheelbase when both axles steer.
 * `readPose` gives the vehicle's `x`, `z` and `yaw` (and `dead`), as for the belts of a tank. Null when the model has no
 * wheels. Tracked wheels declare `trackSide: 'left' | 'right'` in extras; `halfGauge`, in world metres, gives each wheel
 * the same signed turning distance as its belt. Wheels without `trackSide` retain the centreline distance.
 */
export default function wheelMotion(mesh, readPose, { halfGauge = 0 } = {}) {
  const wheels = []
  const steers = []
  mesh.traverse(part => {
    if (partNames.isWheel(part.name) && part.userData.radius) wheels.push(part)
    else if (partNames.isSteer(part.name)) steers.push(part)
  })
  if (!wheels.length) return null
  mesh.updateWorldMatrix(true, true)
  const rolling = wheels.map(part => ({
    part,
    axle: new Vector3(...part.userData.axle),
    radius: part.userData.radius * part.getWorldScale(new Vector3()).y,
    turnOffset: part.userData.trackSide === 'left' ? -halfGauge : part.userData.trackSide === 'right' ? halfGauge : 0,
    driven: 0,
  }))
  const middleOf = places => places.reduce((sum, at) => sum.add(at), new Vector3()).divideScalar(places.length).setY(0)
  const fixed = wheels.filter(part => !steers.includes(part.parent)).map(part => part.getWorldPosition(new Vector3()))
  // a belt's origin is not its middle, which lies where its track meets the ground
  for (const name of partNames.tracks) {
    const belt = mesh.getObjectByName(name)
    if (belt) fixed.push(new Box3().setFromObject(belt, true).getCenter(new Vector3()))
  }
  const steerPlaces = parts => middleOf(parts.map(part => part.getWorldPosition(new Vector3())))
  let wheelbase = 0
  if (steers.length && fixed.length) wheelbase = steerPlaces(steers).distanceTo(middleOf(fixed))
  else {
    // When both axles steer in opposite directions, each follows the arc from the middle of the wheelbase.
    const front = steers.filter(part => (part.userData.steerFactor ?? 1) > 0)
    const rear = steers.filter(part => part.userData.steerFactor < 0)
    if (front.length && rear.length) wheelbase = steerPlaces(front).distanceTo(steerPlaces(rear)) / 2
  }
  const turned = new Quaternion()
  let { x, z, yaw } = readPose()
  let steer = 0
  return {
    update() {
      const pose = readPose()
      const turn = Math.atan2(Math.sin(pose.yaw - yaw), Math.cos(pose.yaw - yaw))
      const heading = yaw + turn / 2
      const ahead = (pose.x - x) * Math.cos(heading) - (pose.z - z) * Math.sin(heading)
      ;({ x, z, yaw } = pose)
      if (pose.dead || Math.abs(ahead) + Math.abs(turn) < 1e-7) return
      for (const wheel of rolling) {
        const { part, axle, radius, turnOffset } = wheel
        wheel.driven += ahead + turnOffset * turn
        part.quaternion.setFromAxisAngle(axle, MathUtils.euclideanModulo(wheel.driven / radius, 2 * Math.PI))
      }
      // turning on the spot has no curve to follow, so the wheels keep their angle
      if (Math.abs(ahead) > 1e-6) steer = MathUtils.clamp(Math.atan(wheelbase * turn / ahead), -maxSteer, maxSteer)
      for (const part of steers) part.quaternion.copy(turned.setFromAxisAngle(up, steer * (part.userData.steerFactor ?? 1)))
    },
    dispose() {
      for (const { part } of rolling) part.quaternion.identity()
      for (const part of steers) part.quaternion.identity()
    },
  }
}
