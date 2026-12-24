import { Vector3 } from 'three'
import * as partNames from '/core3d/assets/partNames.js'

/**
 * Move the coupling rods of a model, the parts `rod-<axle>-<side>`, as the wheel `wheel-<axle>-<side>` they couple
 * turns, so each stays where its crank pin is: the rod does not turn but goes round a circle of the crank's radius.
 * `crank` in its extras is the vector from the wheel's middle to its pin as the model is drawn, `scripts/glb-wheels.py`
 * writes it; the rod stands where it is in the model while the wheel is not turned, and moves by the pin's own
 * move once it is. Call after the wheels have turned. Null when the model has no rods.
 */
export default function rodMotion(mesh) {
  const rods = []
  mesh.traverse(part => {
    const wheel = partNames.wheelOfRod(part.name) && part.userData.crank && mesh.getObjectByName(partNames.wheelOfRod(part.name))
    // the rod and its wheel hang from one parent, so the wheel's turn and the rod's place are in the same frame
    if (wheel?.parent === part.parent) rods.push({ part, wheel, rest: part.position.clone(), crank: new Vector3(...part.userData.crank) })
  })
  if (!rods.length) return null
  const pin = new Vector3()
  return {
    update() {
      for (const { part, wheel, rest, crank } of rods) part.position.copy(rest).add(pin.copy(crank).applyQuaternion(wheel.quaternion)).sub(crank)
    },
    dispose() {
      for (const { part, rest } of rods) part.position.copy(rest)
    },
  }
}
